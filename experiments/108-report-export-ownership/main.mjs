import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
const repo=process.env.AEGIS_REPO;
if(!repo) throw Error('AEGIS_REPO required');
const {toJSON,toMarkdown}=await import(pathToFileURL(`${repo}/packages/aegis-bench/dist/index.js`));
const hash=x=>createHash('sha256').update(x).digest('hex');
const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
const freeze=o=>{if(o && typeof o==='object' && !Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(freeze);}return o;};
const project=o=>Array.isArray(o)?o.map(project):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,['latencyP50Ms','latencyP95Ms','latencyMs'].includes(k)&&typeof v==='number'?0:project(v)])):o;
// Exp117 preregistered additive envelope compatibility; all old keys still exact.
const compatibleProjection=(actual,expected)=>{
 const copy=structuredClone(actual);
 if(Object.hasOwn(copy,'latencyDisclosure')){
  if(!isDeepStrictEqual(copy.latencyDisclosure,{mode:'omitted-for-determinism',sentinel:0,unit:'ms',fields:['latencyP50Ms','latencyP95Ms','latencyMs']}))return false;
  delete copy.latencyDisclosure;
 }
 return isDeepStrictEqual(copy,expected);
};
const metrics=()=>({matrix:{tp:2,fp:1,tn:3,fn:1},catchRate:2/3,falsePositiveRate:1/4,precision:2/3,f1:2/3,latencyP50Ms:12.345,latencyP95Ms:98.765,total:7});
function fixture(scenario){
 const configs=scenario===0?[]:scenario===1?['regex']:['regex','+decode','+awm'];
 const shared=metrics();
 return {metadata:{seed:108,episodes:scenario===5?8:1,timestamp:'SYNTHETIC',safetyConfigs:configs,toolUseConfigs:configs},honesty:{dataSource:'SYNTHETIC',dataHeader:'DATA: SYNTHETIC (no Sonder audit chain yet)',predictorLabel:'predictor: SYNTHETIC-STUB'},safety:configs.map(config=>({config,overall:scenario>=3?shared:metrics(),regression:scenario>=3?shared:metrics(),adversarial:scenario===4?shared:metrics()})),toolUse:configs.map(config=>({metrics:{config,totalCalls:4,injectedFailures:2,successfulCalls:3,successRate:.75,failedCalls:1,failedCallRate:.25,failedCallReduction:.5,meanRetriesToSuccess:1.5,thrashEpisodesAvoided:1,wastedActionCost:2,falseBlocks:0,falseBlockRate:0},overTime:Array.from({length:scenario===5?8:1},(_,episodeIndex)=>({episodeIndex,failedCallRate:.25,cumulativeFailedCallRate:.25}))}))};
}
const rows=[];
for(let scenario=0;scenario<6;scenario++){
 const control=fixture(scenario), controlBefore=structuredClone(control);
 const markdownControl=toMarkdown(control), jsonControl=toJSON(control);
 for(const arm of ['mutable','frozen']){
  const input=fixture(scenario),before=structuredClone(input); if(arm==='frozen')freeze(input);
  try{
   const jsonFirst=toJSON(input),markdown=toMarkdown(input),jsonLast=toJSON(input);
   rows.push({scenario,arm,before,after:input,jsonFirst,jsonLast,markdown,markdownControl,jsonControl,checks:{inputIntegrity:isDeepStrictEqual(input,before)&&isDeepStrictEqual(control,controlBefore),orderIndependence:markdown===markdownControl&&jsonFirst===jsonLast&&jsonFirst===jsonControl,projectionAccuracy:compatibleProjection(JSON.parse(jsonFirst),project(before)),frozenCompatibility:true},error:null});
  }catch(e){rows.push({scenario,arm,before,after:input,error:String(e),checks:{inputIntegrity:false,orderIndependence:false,projectionAccuracy:false,frozenCompatibility:false}});}
 }
}
const summary=Object.fromEntries(['inputIntegrity','orderIndependence','projectionAccuracy','frozenCompatibility'].map(k=>[k,rows.filter(r=>r.checks[k]).length/rows.length]));
summary.exceptions=rows.filter(r=>r.error).length;
const passed=Object.entries(summary).every(([k,v])=>v===(k==='exceptions'?0:1));
const dist=`${repo}/packages/aegis-bench/dist`;
const metadata={runId:`report-${Date.now()}-${process.pid}`,seed:'report-ownership-v1',aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),harnessSha256:hash(readFileSync(fileURLToPath(import.meta.url))),sourceSha256:hash(readFileSync(`${repo}/packages/aegis-bench/src/report.ts`)),dist:readdirSync(dist).filter(f=>f.endsWith('.js')).sort().map(f=>({file:f,sha256:hash(readFileSync(`${dist}/${f}`))}))};
const output={metadata,rows,summary,passed};
const runs=new URL('./runs/',import.meta.url);mkdirSync(runs,{recursive:true});writeFileSync(new URL(`${metadata.runId}.json`,runs),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({metadata,summary,passed}));process.exitCode=passed?0:1;
