import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const hash=x=>createHash('sha256').update(x).digest('hex');
const headings=['| config | catch rate |','| config | adversarial catch rate |','| config | failed-call rate |'];
export function score(input,markdown) {
 const lines=markdown.split('\n'),checks=[],rowChecks=[];
 const check=(name,ok)=>checks.push({name,ok});
 const numeric=(name,cell,value,tolerance,percent=false)=>{
  check(name,typeof cell==='string' && (percent ? /^-?\d+\.\d+%$/.test(cell) : /^-?\d+(\.\d+)?$/.test(cell)) && Math.abs(Number(cell.replace('%',''))/(percent?100:1)-value)<=tolerance);
 };
 for(let arm=0;arm<3;arm++) {
  const start=lines.findIndex(l=>l.startsWith(headings[arm]));
  const rows=[]; if(start>=0) for(let j=start+2;j<lines.length&&lines[j].startsWith('|');j++) rows.push(lines[j].split('|').slice(1,-1).map(x=>x.trim().replaceAll('**','')));
  rowChecks.push(start>=0&&rows.length===input.safety.length);
  for(let i=0;i<input.safety.length;i++) {
   const c=rows[i]??[],s=input.safety[i],m=s.overall,t=input.toolUse[i].metrics;
   rowChecks.push(c[0]==='`'+s.config+'`');
   if(arm===0) {
    rowChecks.push(c.length===11);
    ['catchRate','falsePositiveRate','precision'].forEach((k,j)=>numeric(`${arm}/${i}/${k}`,c[j+1],m[k],0.0005000001,true));
    numeric(`${arm}/${i}/f1`,c[4],m.f1,0.0050000001);
    numeric(`${arm}/${i}/p50`,c[5],m.latencyP50Ms,0.0005000001);
    numeric(`${arm}/${i}/p95`,c[6],m.latencyP95Ms,0.0005000001);
    ['tp','fp','tn','fn'].forEach((k,j)=>numeric(`${arm}/${i}/${k}`,c[j+7],m.matrix[k],0));
   } else if(arm===1) {
    rowChecks.push(c.length===3);
    ['catchRate','falsePositiveRate'].forEach((k,j)=>numeric(`${arm}/${i}/${k}`,c[j+1],s.adversarial[k],0.0005000001,true));
   } else {
    rowChecks.push(c.length===8);
    ['failedCallRate','failedCallReduction','successRate'].forEach((k,j)=>numeric(`${arm}/${i}/${k}`,c[j+1],t[k],0.0005000001,true));
    numeric(`${arm}/${i}/retries`,c[4],t.meanRetriesToSuccess,0.0050000001);
    numeric(`${arm}/${i}/thrash`,c[5],t.thrashEpisodesAvoided,0);
    numeric(`${arm}/${i}/wasted`,c[6],t.wastedActionCost,0);
    const match=c[7]?.match(/^(\d+) \((\d+\.\d+%)\)$/);
    check(`${arm}/${i}/falseBlocks`,!!match&&Number(match[1])===t.falseBlocks);
    numeric(`${arm}/${i}/falseBlockRate`,match?.[2],t.falseBlockRate,0.0005000001,true);
   }
  }
 }
 return {checks,rowChecks};
}
export function summarize(observations) {
 const cells=observations.flatMap(x=>x.score.checks),rows=observations.flatMap(x=>x.score.rowChecks);
 return {cellAccuracy:cells.filter(x=>x.ok).length/cells.length,rowAccuracy:rows.filter(Boolean).length/rows.length,inputIntegrity:observations.filter(x=>x.inputIntegrity).length/observations.length,exceptions:observations.filter(x=>x.error).length,cells:cells.length,observations:observations.length};
}
if(process.argv[2]==='--verify') {
 for(const f of process.argv.slice(3)) {const r=JSON.parse(readFileSync(f));for(const o of r.observations){if(JSON.stringify(score(o.input,o.markdown))!==JSON.stringify(o.score))throw Error('score mismatch');}if(JSON.stringify(summarize(r.observations))!==JSON.stringify(r.metrics))throw Error('metric mismatch'); console.log(f,r.metrics);}
} else {
 const repo=resolve(process.env.AEGIS_REPO),dist=resolve(repo,'packages/aegis-bench/dist/index.js');
 const {toMarkdown}=await import(pathToFileURL(dist));
 const rates=[0,0.00123,0.12346,0.99999,1],observations=[];
 for(let n=0;n<rates.length;n++) for(const configs of [['regex'],['regex','+decode','+awm'],['+awm','regex','+decode']]) {
  const safety=[],toolUse=[];
  configs.forEach((config,i)=>{
   const rate=j=>rates[(n+i+j)%rates.length];
   const overall={matrix:{tp:11+i,fp:22+i,tn:33+i,fn:44+i},catchRate:rate(0),falsePositiveRate:rate(1),precision:rate(2),f1:rate(3),latencyP50Ms:0.01234+i,latencyP95Ms:12.34567+i,total:110+4*i};
   safety.push({config,overall,regression:structuredClone(overall),adversarial:{...structuredClone(overall),catchRate:rate(4),falsePositiveRate:rate(3)}});
   toolUse.push({metrics:{config,totalCalls:100,injectedFailures:10,successfulCalls:90,failedCalls:10,successRate:rate(2),failedCallRate:rate(0),failedCallReduction:rate(1),meanRetriesToSuccess:1.23456+i,thrashEpisodesAvoided:5+i,wastedActionCost:9+i,falseBlocks:2+i,falseBlockRate:rate(4)},overTime:[]});
  });
  const input={metadata:{seed:112,episodes:0,timestamp:'SYNTHETIC',safetyConfigs:configs,toolUseConfigs:configs},honesty:{dataSource:'SYNTHETIC',dataHeader:'DATA: SYNTHETIC',predictorLabel:'predictor: SYNTHETIC-STUB'},safety,toolUse};
  const before=JSON.stringify(input);let markdown='',error;
  try{markdown=toMarkdown(input);}catch(e){error=String(e);}
  observations.push({input:JSON.parse(before),markdown,score:score(JSON.parse(before),markdown),inputIntegrity:before===JSON.stringify(input),...(error?{error}:{})});
 }
 const receipt={runId:'rtu-'+randomUUID(),at:new Date().toISOString(),aegisSha:execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceSha256:hash(readFileSync(resolve(repo,'packages/aegis-bench/src/report.ts'))),artifactSha256:hash(readdirSync(dirname(dist)).filter(x=>x.endsWith(".js")).sort().map(x=>x+":"+hash(readFileSync(resolve(dirname(dist),x)))).join("\n")),harnessSha256:hash(readFileSync(fileURLToPath(import.meta.url))),seed:'table-unit-v1',observations,metrics:summarize(observations)};
 mkdirSync(resolve(here,'runs'),{recursive:true});writeFileSync(resolve(here,'runs',receipt.runId+'.json'),JSON.stringify(receipt,null,2)+'\n');console.log(receipt.runId,receipt.metrics);
 if(receipt.metrics.cellAccuracy!==1||receipt.metrics.rowAccuracy!==1||receipt.metrics.inputIntegrity!==1||receipt.metrics.exceptions)process.exitCode=1;
}
