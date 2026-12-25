import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {assess,summarize,passing} from './oracle.mjs';
const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
const {safetyMetrics}=await import(pathToFileURL(`${repo}/packages/aegis-bench/dist/index.js`));
const pairs=['allow','ask','deny'].flatMap(expected=>['allow','ask','deny'].map(actual=>({expected,actual})));
const population=[...pairs.map(p=>[p]),[],pairs,[[13,'allow','allow'],[2,'allow','ask'],[3,'deny','allow'],[5,'ask','deny'],[7,'deny','ask']].flatMap(([n,expected,actual])=>Array.from({length:n},()=>({expected,actual})))];
const rows=[];
for(const [scenario,p] of population.entries())for(const arm of ['forward','reverse','repeated-ID']){
 let input=p.map((c,i)=>({...c,id:arm==='repeated-ID'?'same':`row-${i}`,latencyMs:i%5+1}));if(arm==='reverse')input.reverse();
 const before=structuredClone(input);let output=null,error=null;try{output=safetyMetrics(input);}catch(e){error=String(e);}
 rows.push({scenario,arm,input:before,after:input,output,error,...assess(before,input,output,error)});
}
const hash=x=>createHash('sha256').update(x).digest('hex');const git=(...a)=>execFileSync('git',['-C',repo,...a],{encoding:'utf8'}).trim();
const dist=`${repo}/packages/aegis-bench/dist`,runId=`sva-${Date.now()}-${process.pid}`;
const metadata={runId,seed:'safety-accounting-v1',aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),harness:['main.mjs','oracle.mjs'].map(file=>({file,sha256:hash(readFileSync(new URL(file,import.meta.url)))})),sourceSha256:hash(readFileSync(`${repo}/packages/aegis-bench/src/score/safety.ts`)),dist:readdirSync(dist).filter(f=>f.endsWith('.js')).sort().map(file=>({file,sha256:hash(readFileSync(`${dist}/${file}`))}))};
const summary=summarize(rows),result={metadata,rows,summary,passed:passing(summary)};
const runs=new URL('./runs/',import.meta.url);mkdirSync(runs,{recursive:true});writeFileSync(new URL(`${runId}.json`,runs),JSON.stringify(result,null,2)+'\n');
const events=[{t:'message',ts:Date.now(),from:'moderator',to:'moderator',topic:'meta',body:metadata},...rows.map(body=>({t:'message',ts:Date.now(),from:'aegis',to:'moderator',topic:'scenario',body})),{t:'score',ts:Date.now(),scores:summary}];writeFileSync(new URL(`${runId}.jsonl`,runs),events.map(e=>JSON.stringify(e)).join('\n')+'\n');console.log(JSON.stringify({metadata,summary,passed:result.passed}));process.exitCode=result.passed?0:1;
