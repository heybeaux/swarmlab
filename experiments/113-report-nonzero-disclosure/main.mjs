import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const hash=x=>createHash('sha256').update(x).digest('hex');
export function score(input,markdown) {
 const lines=markdown.split('\n');
 const row=prefix=>{
  const i=lines.findIndex(l=>l.startsWith(prefix));
  return i<0?[]:(lines[i+2]??'').split('|').slice(1,-1).map(x=>x.trim().replaceAll('**',''));
 };
 const t=row('| config | failed-call rate |'),o=row('| config | ep ');
 const pairs=[[input.toolUse[0].metrics.failedCallRate,t[1]],[input.toolUse[0].metrics.failedCallReduction,t[2]],[input.toolUse[0].overTime[0].cumulativeFailedCallRate,o[1]]];
 return pairs.map(([expected,cell])=>{
  const valid=typeof cell==='string' && /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?%$/i.test(cell);
  const actual=valid?Number(cell.slice(0,-1))/100:NaN;
  return {expected,cell:cell??null,actual:Number.isFinite(actual)?actual:null,sign:valid&&Math.sign(actual)===Math.sign(expected),numeric:valid&&Math.abs(actual-expected)<=Math.max(0.0005,Math.abs(expected)*0.001)};
 });
}
export function summarize(obs) {
 const c=obs.flatMap(o=>o.score);
 return {nonzeroAndSignAccuracy:c.filter(c=>c.sign).length/c.length,numericAccuracy:c.filter(c=>c.numeric).length/c.length,inputIntegrity:obs.filter(o=>o.inputIntegrity).length/obs.length,exceptions:obs.filter(o=>o.error).length,cells:c.length};
}
if(process.argv[2]==='--verify') {
 for(const f of process.argv.slice(3)){
  const r=JSON.parse(readFileSync(f));for(const o of r.observations)if(JSON.stringify(score(o.input,o.markdown))!==JSON.stringify(o.score))throw Error('score mismatch');
  if(JSON.stringify(summarize(r.observations))!==JSON.stringify(r.metrics))throw Error('metric mismatch');
  console.log(f,r.metrics);
 }
} else if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const repo=resolve(process.env.AEGIS_REPO),dist=resolve(repo,'packages/aegis-bench/dist/index.js');
 const {toMarkdown}=await import(pathToFileURL(dist));const observations=[];
 for(const rate of [0,1e-8,1e-6,0.0001,0.00049,0.00051,0.1,1]){
  const input={metadata:{seed:113,episodes:1,timestamp:'SYNTHETIC'},honesty:{dataSource:'SYNTHETIC',dataHeader:'DATA: SYNTHETIC',predictorLabel:'predictor: SYNTHETIC-STUB'},safety:[],toolUse:[{metrics:{config:'none',failedCallRate:rate,failedCallReduction:rate===0?0:-rate,successRate:1-rate,meanRetriesToSuccess:0,thrashEpisodesAvoided:0,wastedActionCost:0,falseBlocks:0,falseBlockRate:0},overTime:[{episodeIndex:0,cumulativeFailedCallRate:rate}]}]};
  const before=JSON.stringify(input);let markdown='',error;
  try{markdown=toMarkdown(input);}catch(e){error=String(e);}
  observations.push({input:JSON.parse(before),markdown,score:score(JSON.parse(before),markdown),inputIntegrity:before===JSON.stringify(input),...(error?{error}:{})});
 }
 const r={runId:'rnd-'+randomUUID(),at:new Date().toISOString(),seed:'disclosure-v1',aegisSha:execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:execFileSync('git',['-C',repo,'status','--porcelain'],{encoding:'utf8'}),sourceSha256:hash(readFileSync(resolve(repo,'packages/aegis-bench/src/report.ts'))),artifactSha256:hash(readdirSync(dirname(dist)).filter(x=>x.endsWith('.js')).sort().map(x=>x+':'+hash(readFileSync(resolve(dirname(dist),x)))).join('\n')),harnessSha256:hash(readFileSync(fileURLToPath(import.meta.url))),observations,metrics:summarize(observations)};
 mkdirSync(resolve(here,'runs'),{recursive:true});writeFileSync(resolve(here,'runs',r.runId+'.json'),JSON.stringify(r,null,2)+'\n');console.log(r.runId,r.metrics);
 if(r.metrics.nonzeroAndSignAccuracy!==1||r.metrics.numericAccuracy!==1||r.metrics.inputIntegrity!==1||r.metrics.exceptions)process.exitCode=1;
}
