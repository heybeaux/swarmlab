import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const here=dirname(fileURLToPath(import.meta.url));
const hash=x=>createHash('sha256').update(x).digest('hex');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const configs=['none','regex','regex+decode','regex+decode+awm'];
const selections=[...configs.slice(1).map(x=>[x]),configs.slice(1),configs.slice(1).reverse()];
const populations={empty:[],good:[null],rule:['malformed_args'],predictor:['downstream_error'],mixed:['malformed_args','downstream_error',null],repeated:Array(8).fill(['malformed_args','downstream_error',null]).flat()};
function episodes(modes){return [{id:0,calls:modes.map((injectedFailure,i)=>({tool:'Read',path:`fixture-${i%3}`,call:{tool:'Read',paths:[`fixture-${i%3}`]},injectedFailure,thrash:0.1}))}];}
export function score(rows){
 const keys=['reductionAccuracy','subsetAccuracy','controlAccuracy','keyAccuracy','inputIntegrity'];
 return Object.fromEntries([...keys.map(k=>[k,rows.filter(r=>r.checks[k]).length/rows.length]),['infrastructureFailures',0]]);
}
export function checks(row){
 const n=row.episodes.flatMap(e=>e.calls).filter(c=>c.injectedFailure!==null).length;
 const correct=entries=>entries.every(([,v])=>Math.abs(v.metrics.failedCallReduction-(n===0?0:(n-v.metrics.failedCalls)/n))<=1e-12);
 return {reductionAccuracy:correct(row.output),subsetAccuracy:row.output.every(([k,v])=>equal(v,new Map(row.control).get(k))),controlAccuracy:correct(row.control),keyAccuracy:equal(row.output.map(([k])=>k),row.selection),inputIntegrity:equal(row.episodes,row.after)};
}
if(process.argv.includes('--replay')){
 for(const f of readdirSync(join(here,'runs')).filter(f=>f.endsWith('.jsonl'))){
  const records=readFileSync(join(here,'runs',f),'utf8').trim().split('\n').map(JSON.parse); const end=records.pop(); const meta=records.shift();
  if(records.length!==30)throw Error('row count');
  for(const row of records){if(!equal(row.episodes,episodes(populations[row.population]))||!equal(row.checks,checks(row)))throw Error('oracle mismatch');}
  if(!equal(score(records),end.metrics)||meta.harnessSha256!==hash(readFileSync(fileURLToPath(import.meta.url))))throw Error('receipt mismatch');
  console.log(f,end.metrics);
 }
}else{
 const repo=resolve(process.env.AEGIS_REPO); const git=(...a)=>execFileSync('git',['-C',repo,...a],{encoding:'utf8'}).trim();
 const {scoreToolUse}=await import(pathToFileURL(join(repo,'packages/aegis-bench/dist/index.js')));
 const rows=[];
 for(const [population,modes] of Object.entries(populations))for(const selection of selections){
  const input=episodes(modes), before=structuredClone(input); const control=[...scoreToolUse(configs,input)]; const output=[...scoreToolUse(selection,input)];
  const row={population,selection,episodes:before,after:input,control,output}; row.checks=checks(row); rows.push(row);
 }
 const runId=`subset-${Date.now()}-${process.pid}`;const metrics=score(rows);
 const meta={runId,seed:'subset-v1',aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),harnessSha256:hash(readFileSync(fileURLToPath(import.meta.url))),sourceSha256:hash(readFileSync(join(repo,'packages/aegis-bench/src/score/tooluse.ts'))),dist:readdirSync(join(repo,'packages/aegis-bench/dist')).filter(f=>f.endsWith('.js')).map(f=>({file:f,sha256:hash(readFileSync(join(repo,'packages/aegis-bench/dist',f)))}))};
 const summary={metrics,passed:Object.entries(metrics).every(([k,v])=>v===(k==='infrastructureFailures'?0:1))};
 mkdirSync(join(here,'runs'),{recursive:true});writeFileSync(join(here,'runs',runId+'.jsonl'),[meta,...rows,summary].map(x=>JSON.stringify(x)).join('\n')+'\n');console.log(JSON.stringify({runId,...summary}));process.exitCode=summary.passed?0:1;
}
