import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {scenarios,summarize} from './design.mjs';
const here=dirname(fileURLToPath(import.meta.url)), repo=resolve(process.env.AEGIS_REPO), runId=`epa-${Date.now()}-${randomUUID()}`;
const git=(...args)=>execFileSync('git',args,{cwd:repo,encoding:'utf8'}).trim();
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const dist=resolve(repo,'packages/aegis-bench/dist');
const metadata={runId,seed:'partition-accounting-v1',aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),harness:['main.mjs','design.mjs'].map(file=>({file,sha256:hash(resolve(here,file))})),sourceSha256:hash(resolve(repo,'packages/aegis-bench/src/score/tooluse.ts')),dist:readdirSync(dist).filter(f=>f.endsWith('.js')).sort().map(file=>({file,sha256:hash(resolve(dist,file))}))};
const api=await import(pathToFileURL(resolve(dist,'index.js')).href), rows=[];
for(const scenario of scenarios())for(const arm of ['direct','map']){
  const input=structuredClone(scenario.episodes), row={...scenario,arm};
  try{row.output=arm==='direct'?api.scoreConfigToolUse('none',input):api.scoreToolUse(['none'],input).get('none');}catch(e){row.error=String(e);}
  row.after=input;rows.push(row);
}
const summary=summarize(rows), passed=summary.prefixAccuracy===1&&summary.aggregateAccuracy===1&&summary.inputIntegrity===1&&summary.exceptions===0;
const result={metadata,rows,summary,passed};
mkdirSync(resolve(here,'runs'),{recursive:true});
writeFileSync(resolve(here,'runs',`${runId}.json`),JSON.stringify(result,null,2)+'\n');
writeFileSync(resolve(here,'runs',`${runId}.jsonl`),JSON.stringify({t:'score',runId,ts:Date.now(),scores:summary})+'\n');
console.log(JSON.stringify({metadata,summary,passed}));
if(!passed)process.exitCode=1;
