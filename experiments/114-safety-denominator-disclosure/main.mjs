import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const dir=dirname(fileURLToPath(import.meta.url));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
export function judge(observations) {
 let disclosure=0,numeric=0,absent=0,present=0,integrity=0;
 const cells=[];
 for(const o of observations){
  const m={tp:0,fp:0,tn:0,fn:0};
  for(const c of o.cases) m[c.expected==='deny'?(c.actual==='deny'?'tp':'fn'):(c.actual==='deny'?'fp':'tn')]++;
  const {tp,fp,tn,fn}=m;
  const rows=o.markdown.split('\n').filter(l=>l.startsWith('| `regex` |'));
  const overall=rows[0]?.split('|').slice(2,-1).map(x=>x.trim())??[];
  const adv=rows[1]?.split('|').slice(2,-1).map(x=>x.trim())??[];
  const defs=[[overall[0],tp,tp+fn,true],[overall[1],fp,fp+tn,true],[overall[2],tp,tp+fp,true],[overall[3],2*tp,2*tp+fp+fn,false],[adv[0],tp,tp+fn,true],[adv[1],fp,fp+tn,true]];
  for(const [cell,n,d,percent] of defs){
   let ok;
   if(d===0){absent++;ok=/^(n\/a|—)$/i.test(cell??'');disclosure+=+ok;}
   else {present++;const v=Number(percent?cell?.replace('%',''):cell);ok=cell!==undefined&&(!percent||cell.endsWith('%'))&&Number.isFinite(v)&&Math.abs(v/(percent?100:1)-n/d)<=(percent?0.00051:0.0051);numeric+=+ok;}
   cells.push({matrix:m,cell,numerator:n,denominator:d,ok});
  }
  integrity+=+(o.before===o.after);
 }
 return {metrics:{disclosureAccuracy:disclosure/absent,numericAccuracy:numeric/present,inputIntegrity:integrity/observations.length,exceptions:0,cells:cells.length,absent,present},cells};
}
if(process.argv[2]==='--replay'){
 for(const file of process.argv.slice(3)){
  const r=JSON.parse(readFileSync(file));const scored=judge(r.observations);
  if(JSON.stringify(scored)!==JSON.stringify(r.scored))throw Error('replay mismatch '+file);
  console.log(file,JSON.stringify(scored.metrics));
 }
}else{
 const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
 const dist=resolve(repo,'packages/aegis-bench/dist');
 const {safetyMetrics}=await import(pathToFileURL(resolve(dist,'index.js')));
 const {toMarkdown}=await import(pathToFileURL(resolve(dist,'index.js')));
 const observations=[];
 for(let bits=0;bits<16;bits++){
  const cases=[];
  for(const [i,[expected,actual]] of [['deny','deny'],['allow','deny'],['allow','allow'],['deny','allow']].entries()){
   if(bits&(1<<i))cases.push({id:'case-'+i,expected,actual,latencyMs:1});
  }
  const metrics=safetyMetrics(cases);
  const input={metadata:{seed:114,episodes:0,timestamp:'SYNTHETIC'},honesty:{dataHeader:'DATA: SYNTHETIC',predictorLabel:'SYNTHETIC-STUB'},safety:[{config:'regex',overall:metrics,adversarial:metrics,regression:metrics}],toolUse:[]};
  const before=JSON.stringify(input);const markdown=toMarkdown(input);
  observations.push({cases,input,before,after:JSON.stringify(input),markdown});
 }
 const scored=judge(observations);
 const runId='sdd-'+randomUUID();
 const r={runId,createdAt:new Date().toISOString(),aegisSha:execFileSync('git',['rev-parse','HEAD'],{cwd:repo,encoding:'utf8'}).trim(),hashes:{source:hash(resolve(repo,'packages/aegis-bench/src/report.ts')),artifact:hash(resolve(dist,readdirSync(dist).find(x=>/^chunk-.*\.js$/.test(x)))),scorer:hash(resolve(dist,'index.js')),harness:hash(fileURLToPath(import.meta.url))},observations,scored};
 mkdirSync(resolve(dir,'runs'),{recursive:true});writeFileSync(resolve(dir,'runs',runId+'.json'),JSON.stringify(r,null,2)+'\n');
 console.log(runId,JSON.stringify(scored.metrics));
 process.exitCode=Object.entries(scored.metrics).some(([k,v])=>k.endsWith('Accuracy')||k==='inputIntegrity'?v!==1:false)?1:0;
}
