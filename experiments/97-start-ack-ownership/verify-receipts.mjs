import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {experiment,seed,holdoutSeed,scenarios,thresholds} from './scenarios.mjs';
import {assess,metrics,passing} from './oracle.mjs';
const root=import.meta.dirname,repoRoot=resolve(root,'../..');
export const hash=v=>`sha256:${createHash('sha256').update(v).digest('hex')}`;
export const receipts=JSON.parse(readFileSync(join(root,'receipts.json'),'utf8'));
const frozenFiles=['scenarios.mjs','oracle.mjs','child.mjs','main.mjs'];
const currentHarness=frozenFiles.map(file=>({file,sha256:hash(readFileSync(join(root,file)))}));
const checkedPath=(base,path)=>{assert.equal(typeof path,'string');assert(!isAbsolute(path));const out=resolve(base,path);assert(!relative(base,out).startsWith('..'));return out;};
// Independently bind every observed static input to its declared scenario. The
// frozen scorer establishes outcomes; this rejects trace relabeling/fixture drift.
function validateInputs(s,r) {
 assert.equal(r.call.tool,s.tool==='bash'?'Bash':'ProcessInput');
 assert.equal(r.evaluation.action,'ask');
 assert.equal(r.entry.permit.approvalId,r.approval.consumed.approval.id);
 assert.deepEqual(r.entry,r.live);
 const c=r.entry.current,p=r.before.effects[0].permit;
 assert.equal(c.approvalId,p.approvalId);assert.equal(c.revoked,false);
 assert.equal(c.revocationChecked,true);assert.equal(c.structurallyValid,true);
 assert.equal(c.authorizationDigest,p.authorizationDigest);assert.equal(c.effectiveConsumerId,p.effectiveConsumerId);assert.deepEqual(c.links,p.links);
 if(s.tool==='process')assert.deepEqual(c.processTarget,p.processTarget);else assert.equal(c.processTarget,undefined);
 assert.deepEqual(r.before.effects,[{operationId:'op_start',permit:p,state:'authorized',claimed:true}]);
 assert.equal(r.before.ready.length,0);
 assert.equal(r.operationsAtReturn.filter(x=>x.op==='burn').length,0);
 assert.deepEqual(r.operationsAtReturn.filter(x=>x.op==='begin'),s.mode==='none'?[]:[{op:'begin',operationId:'op_start',owner:s.mode==='rival'?'rival':'subject'}]);
}
export function validate(result,events,{expectedSha,expectedScores,since=0,artifactRepo}={}) {
 assert.match(result.runId,/^sao-[a-z0-9]+-\d+$/);
 assert.equal(result.trace,`experiments/${experiment}/runs/${result.runId}.jsonl`);
 assert.equal(events.length,scenarios.length+2);
 assert.equal(events[0].t,'message');assert.equal(events[0].topic,'meta');
 const m=events[0].body;
 assert.equal(m.runId,result.runId);assert.equal(m.experiment,experiment);assert.equal(m.seed,seed);assert.equal(m.holdoutSeed,holdoutSeed);assert.equal(m.holdoutUsed,false);
 assert.deepEqual(m.scenarios,scenarios);assert.deepEqual(m.thresholds,thresholds);
 assert.deepEqual(m.harnessManifest,currentHarness);assert.deepEqual(result.harnessManifest,currentHarness);
 assert.equal(m.aegis.sha,expectedSha);assert.equal(result.aegisSha,expectedSha);assert.equal(m.aegis.dirty,'');assert.equal(result.aegisDirty,'');
 assert.equal(m.aegis.manifestSha256,hash(JSON.stringify(m.aegis.manifest)));assert.equal(result.manifestSha256,m.aegis.manifestSha256);
 const admittedResult=[...receipts.baseline,receipts.candidate].find(r=>r.aegisSha===expectedSha);assert(admittedResult);
 if(!artifactRepo)assert.equal(result.manifestSha256,admittedResult.manifestSha256);
 else {
  // Clean CI lacks orphan bundles retained by incremental local tsup builds.
  // Source identity is exact; every artifact actually present is independently hashed.
  const admittedMeta=JSON.parse(readFileSync(checkedPath(repoRoot,admittedResult.trace),'utf8').split('\n')[0]).body;
  const source=manifest=>manifest.filter(f=>!f.file.includes('/dist/'));
  assert.deepEqual(source(m.aegis.manifest),source(admittedMeta.aegis.manifest));
  const walk=p=>readdirSync(p).sort().flatMap(n=>statSync(join(p,n)).isDirectory()?walk(join(p,n)):[join(p,n)]);
  const actual=['aegis','aegis-hook','aegis-collect'].flatMap(p=>[...walk(join(artifactRepo,'packages',p,'src')),...walk(join(artifactRepo,'packages',p,'dist')),join(artifactRepo,'packages',p,'package.json')]).sort().map(f=>({file:relative(artifactRepo,f),sha256:hash(readFileSync(f))}));
  assert.deepEqual(m.aegis.manifest,actual);
 }
 const paths=m.aegis.manifest.map(x=>x.file);assert.equal(new Set(paths).size,paths.length);
 for(const pkg of ['aegis','aegis-hook','aegis-collect']){assert(paths.some(p=>p.startsWith(`packages/${pkg}/src/`)));assert(paths.includes(`packages/${pkg}/dist/index.js`));assert(paths.includes(`packages/${pkg}/package.json`));}
 for(const entry of m.aegis.manifest){checkedPath(repoRoot,entry.file);assert.match(entry.sha256,/^sha256:[a-f0-9]{64}$/);}
 assert.equal(m.startedAt,result.startedAt);
 assert(Number.isSafeInteger(result.startedAt)&&result.startedAt>=since);assert(Number.isSafeInteger(result.endedAt)&&result.endedAt>=result.startedAt&&result.endedAt<=Date.now());
 let last=result.startedAt;
 for(const e of events){assert(Number.isSafeInteger(e.ts)&&e.ts>=last&&e.ts<=result.endedAt);last=e.ts;}
 const raw=events.slice(1,-1).map((e,i)=>{assert.equal(e.t,'message');assert.equal(e.topic,'scenario');assert.equal(e.from,'real-aegis');assert.equal(e.body.id,scenarios[i].id);return e.body;});
 const scored=raw.map((r,i)=>assess(scenarios[i],r));
 for(let i=0;i<raw.length;i++){assert.deepEqual(raw[i].checks,scored[i].checks);assert.equal(raw[i].correct,scored[i].correct);assert.equal(raw[i].duplicateGrant,scored[i].duplicateGrant);assert.equal(raw[i].malformedGrant,scored[i].malformedGrant);validateInputs(scenarios[i],raw[i].response);}
 const scores=metrics(scored);
 assert.equal(events.at(-1).t,'score');assert.deepEqual(events.at(-1).scores,scores);assert.deepEqual(result.summary,scores);assert.deepEqual(scores,expectedScores);assert.equal(result.passed,passing(scores));
 assert.deepEqual(result.failed,scored.filter(r=>!r.correct).map(r=>({id:r.id,checks:r.checks})));
 if(artifactRepo){const git=(...a)=>execFileSync('git',['-C',artifactRepo,...a],{encoding:'utf8'}).trim();assert.equal(git('rev-parse','HEAD'),expectedSha);assert.equal(git('status','--porcelain','--','packages','package.json','pnpm-lock.yaml'),'');for(const f of m.aegis.manifest)assert.equal(hash(readFileSync(checkedPath(artifactRepo,f.file))),f.sha256);}
 return {runId:result.runId,scores,raw};
}
export function verify(result,options){const text=readFileSync(checkedPath(repoRoot,result.trace),'utf8');assert.equal(hash(text),result.traceSha256);return validate(result,text.trim().split('\n').map(JSON.parse),options);}
function admitted(){
 const git=(...a)=>execFileSync('git',['-C',repoRoot,...a],{encoding:'utf8'}).trim();
 const preTime=Number(git('show','-s','--format=%ct',receipts.preregistrationCommit))*1000;
 for(const f of frozenFiles){const blob=execFileSync('git',['-C',repoRoot,'show',`${receipts.frozenHarnessCommit}:experiments/${experiment}/${f}`]);assert.equal(hash(blob),currentHarness.find(x=>x.file===f).sha256);}
 const base=[];
 for(const r of receipts.baseline){assert(r.startedAt>=preTime);base.push(verify(r,{expectedSha:receipts.baseline[0].aegisSha,expectedScores:receipts.baseline[0].summary}));}
 assert.deepEqual(base[0].raw,base[1].raw);assert.equal(base[0].scores.duplicateGrantRate,8/12);assert.equal(base[0].scores.malformedGrantRate,16/30);assert.equal(base[0].scores.scenarioAccuracy,12/40);assert.equal(base[0].scores.infrastructureFailures,0);
 assert(receipts.candidate.startedAt>receipts.baseline[1].endedAt);
 verify(receipts.candidate,{expectedSha:receipts.candidate.aegisSha,expectedScores:thresholds});
 console.log('Admitted red/red/green evidence verified; all raw outcomes rescored.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 admitted();
 const index=process.argv.indexOf('--run');
 if(index>=0){const arg=k=>process.argv[process.argv.indexOf(k)+1];assert(process.argv.includes('--sha')&&process.argv.includes('--since')&&process.argv.includes('--repo'));const r=JSON.parse(readFileSync(process.argv[index+1],'utf8'));verify(r,{expectedSha:arg('--sha'),since:Number(arg('--since')),expectedScores:thresholds,artifactRepo:resolve(arg('--repo'))});console.log(`Fresh real artifact verified: ${r.runId}`);}
}
