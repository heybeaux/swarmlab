import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=new URL('./runs/',import.meta.url);
const pinned=JSON.parse(readFileSync(new URL('./receipts.json',import.meta.url)));
const hash=x=>createHash('sha256').update(x).digest('hex');
const get=(v,path)=>path.split('.').reduce((o,k)=>o[k],v);
const paths=['metadata.seed','safety.0.overall.catchRate','safety.0.regression.matrix.tp','safety.0.adversarial.latencyP95Ms','toolUse.0.metrics.failedCallReduction','toolUse.0.overTime.0.cumulativeFailedCallRate'];
function verify(d){
 assert.equal(d.rows.length,31);
 const expected=['null/unchanged',...paths.flatMap(p=>['NaN','Infinity','-Infinity','0','0.125'].map(v=>`${p}/${v}`))];
 assert.deepEqual(d.rows.map(r=>`${r.path}/${r.label}`),expected);
 let rejected=0,valid=0,exceptions=0;
 for(const r of d.rows){
  const hazard=['NaN','Infinity','-Infinity'].includes(r.label);assert.equal(r.hazard,hazard);
  if(r.path)assert.deepEqual(get(r.input,r.path),hazard?{$nonfinite:r.label}:Number(r.label));
  const rejection=r.error?.name==='TypeError'&&/non.finite/i.test(r.error.message);
  let pass;
  if(hazard){pass=Boolean(rejection);if(pass)rejected++;else {assert.equal(r.error,null);assert.equal(get(JSON.parse(r.output),r.path),r.path.includes('latency')?0:null);}}
  else {assert.equal(r.error,null);const out=JSON.parse(r.output);pass=!r.path||get(out,r.path)===(r.path.includes('latency')?0:Number(r.label));if(pass)valid++;}
  if(r.error&&(!hazard||!pass))exceptions++;
  assert.equal(r.pass,pass);assert.equal(r.inputIntegrity,true);
 }
 assert.deepEqual(d.summary,{rejectionAccuracy:rejected/18,controlAccuracy:valid/13,inputIntegrity:1,unexpectedExceptions:exceptions});
 assert.equal(d.passed,rejected===18&&valid===13&&exceptions===0);
}
const groups=new Map();
for(const p of pinned){const raw=readFileSync(new URL(p.file,dir));assert.equal(hash(raw),p.sha256);const d=JSON.parse(raw);verify(d);assert.equal(d.metadata.aegisSha,p.aegisSha);assert.equal(d.summary.rejectionAccuracy,p.expected);assert.equal(d.metadata.harnessSha256,hash(readFileSync(new URL('./main.mjs',import.meta.url))));const prior=groups.get(p.aegisSha);if(prior)assert.deepEqual(d.rows,prior);else groups.set(p.aegisSha,d.rows);const score=JSON.parse(readFileSync(new URL(p.file.replace('.json','.jsonl'),dir)));assert.equal(score.rawSha256,p.sha256);assert.deepEqual(score.scores,d.summary);}
if(process.argv.includes('--fresh')){const fresh=readdirSync(dir).filter(f=>f.endsWith('.json')&&!pinned.some(p=>p.file===f));assert(fresh.length);for(const f of fresh){const d=JSON.parse(readFileSync(new URL(f,dir)));verify(d);assert.deepEqual(d.rows,groups.get(d.metadata.aegisSha));}}
console.log(`Verified ${pinned.length} pinned red/green receipts; rejection and control outcomes recomputed. Input integrity remains a live assertion.`);
