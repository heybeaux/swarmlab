import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {scenarios,summarize} from './design.mjs';
const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(process.env.AEGIS_REPO),runId=`dci-${Date.now()}-${randomUUID()}`;
const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim();
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const dist=resolve(repo,'packages/aegis-bench/dist');
const metadata={runId,seed:'duplicate-v1',aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),harness:['main.mjs','design.mjs'].map(file=>({file,sha256:hash(resolve(here,file))})),sourceSha256:hash(resolve(repo,'packages/aegis-bench/src/report.ts')),dist:readdirSync(dist).filter(f=>f.endsWith('.js')).sort().map(file=>({file,sha256:hash(resolve(dist,file))}))};
const api=await import(pathToFileURL(resolve(dist,'index.js')).href),rows=[];
for(const scenario of scenarios()){
 const row={...scenario};
 try{
 const configs=['none','regex'].slice(0,scenario.ids.length);
 row.input={metadata:{seed:122,episodes:6,timestamp:'SYNTHETIC',safetyConfigs:[],toolUseConfigs:configs},honesty:api.HONESTY,safety:[],toolUse:configs.map((c,k)=>api.scoreConfigToolUse(c,scenario.ids[k].map((id,i)=>({id,calls:[{tool:'Read',path:'docs/example.md',call:{tool:'Read',paths:['docs/example.md']},injectedFailure:i%2?'timeout':null,thrash:0}]}))))};
  const input=structuredClone(row.input);try {row.markdown=api.toMarkdown(input);} finally {row.after=input;}
 }catch(e){row.error={name:e.name,message:e.message};}
 rows.push(row);
}
const summary=summarize(rows),passed=summary.rejectionAccuracy===1&&summary.controlAccuracy===1&&summary.inputIntegrity===1&&summary.unexpectedExceptions===0;
mkdirSync(resolve(here,'runs'),{recursive:true});
writeFileSync(resolve(here,'runs',`${runId}.json`),JSON.stringify({metadata,rows,summary,passed},null,2)+'\n');
writeFileSync(resolve(here,'runs',`${runId}.jsonl`),JSON.stringify({t:'score',runId,ts:Date.now(),scores:summary})+'\n');
console.log(JSON.stringify({metadata,summary,passed}));if(!passed)process.exitCode=1;
