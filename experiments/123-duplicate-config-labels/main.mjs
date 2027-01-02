import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
export function summarize(rows){
 let rejected=0,controls=0,intact=0,unexpected=0;
 for(const r of rows){
  const hazard=['safety','toolUse'].some(axis=>new Set(r.input[axis].map(x=>axis==='safety'?x.config:x.metrics.config)).size!==r.input[axis].length);
  if(hazard){if(r.error?.name==='TypeError'&&/duplicate/i.test(r.error.message)&&/config/i.test(r.error.message))rejected++;else if(r.error)unexpected++;}
  else if(r.error)unexpected++;
  else {
   const counts=new Map();
   for(const axis of ['safety','toolUse'])for(const x of r.input[axis]){const c=axis==='safety'?x.config:x.metrics.config;counts.set(c,(counts.get(c)??0)+2);}
   const lines=r.markdown.split('\n').filter(l=>l.startsWith('| `'));
   if(lines.length===[...counts.values()].reduce((a,b)=>a+b,0)&&[...counts].every(([c,n])=>lines.filter(l=>l.startsWith('| `'+c+'` |')).length===n))controls++;
  }
  if(JSON.stringify(r.input)===JSON.stringify(r.after))intact++;
 }
 return {rejectionAccuracy:rejected/12,controlAccuracy:controls/8,inputIntegrity:intact/20,unexpectedExceptions:unexpected};
}
if(process.argv[2]==='--verify'){
 for(const file of readdirSync(resolve(here,'runs')).filter(f=>f.endsWith('.json'))){const r=JSON.parse(readFileSync(resolve(here,'runs',file)));assert.equal(r.rows.length,20);assert.deepEqual(summarize(r.rows),r.summary);}
 console.log('Receipt rescoring passed');
}else{
 const repo=resolve(process.env.AEGIS_REPO),dist=resolve(repo,'packages/aegis-bench/dist');
 const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
 const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim();
 const api=await import(pathToFileURL(resolve(dist,'index.js')).href), rows=[];
 const runId='dcl-'+Date.now()+'-'+randomUUID();
 const metadata={runId,aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),harnessSha256:hash(fileURLToPath(import.meta.url)),sourceSha256:hash(resolve(repo,'packages/aegis-bench/src/report.ts')),artifacts:readdirSync(dist).filter(f=>f.endsWith('.js')).sort().map(file=>({file,sha256:hash(resolve(dist,file))}))};
 for(const seed of [42,97]){
  const base=api.runBenchmark({seed,episodes:2});
  const cases=[['original',r=>{}],['reversed',r=>{r.safety.reverse();r.toolUse.reverse();}],['singleton',r=>{r.safety=r.safety.slice(0,1);r.toolUse=r.toolUse.slice(0,1);}],['empty',r=>{r.safety=[];r.toolUse=[];}]];
  for(const axis of ['safety','toolUse'])for(const where of ['first','last','relabel'])cases.push([axis+'-'+where,r=>{const a=r[axis];if(where==='relabel'){if(axis==='safety')a[1].config=a[0].config;else a[1].metrics.config=a[0].metrics.config;}else a.push(structuredClone(a[where==='first'?0:a.length-1]));}]);
  for(const [name,mutate] of cases){const input=structuredClone(base);mutate(input);const row={seed,name,input:structuredClone(input)};try{row.markdown=api.toMarkdown(input);}catch(e){row.error={name:e.name,message:e.message};}row.after=input;rows.push(row);}
 }
 const summary=summarize(rows),passed=summary.rejectionAccuracy===1&&summary.controlAccuracy===1&&summary.inputIntegrity===1&&summary.unexpectedExceptions===0;
 mkdirSync(resolve(here,'runs'),{recursive:true});writeFileSync(resolve(here,'runs',runId+'.json'),JSON.stringify({metadata,rows,summary,passed},null,2)+'\n');writeFileSync(resolve(here,'runs',runId+'.jsonl'),JSON.stringify({t:'score',runId,scores:summary})+'\n');console.log(JSON.stringify({metadata,summary,passed}));if(!passed)process.exitCode=1;
}
