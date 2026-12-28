import {readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
const {runBenchmark,toJSON}=await import(pathToFileURL(`${repo}/packages/aegis-bench/dist/index.js`));
const paths=['metadata.seed','safety.0.overall.catchRate','safety.0.regression.matrix.tp','safety.0.adversarial.latencyP95Ms','toolUse.0.metrics.failedCallReduction','toolUse.0.overTime.0.cumulativeFailedCallRate'];
const base=runBenchmark({seed:42,episodes:2});
for(const s of base.safety)for(const section of ['overall','regression','adversarial']){s[section].latencyP50Ms=12;s[section].latencyP95Ms=24;}
const encode=v=>JSON.stringify(v,(_,x)=>typeof x==='number'&&!Number.isFinite(x)?{$nonfinite:String(x)}:x);
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const get=(v,path)=>path.split('.').reduce((o,k)=>o[k],v);
const rows=[];
const cases=[{path:null,label:'unchanged',value:null,hazard:false},...paths.flatMap(path=>[NaN,Infinity,-Infinity,0,.125].map(value=>({path,label:String(value),value,hazard:!Number.isFinite(value)})))];
for(const c of cases){
 const input=structuredClone(base);
 if(c.path){const keys=c.path.split('.');const key=keys.pop();keys.reduce((o,k)=>o[k],input)[key]=c.value;}
 const before=structuredClone(input);freeze(input);
 let output=null,error=null;
 try{output=toJSON(input);}catch(e){error={name:e.name,message:e.message};}
 const rejection=error?.name==='TypeError'&&/non.finite/i.test(error.message);
 const valid=!error&&(!c.path||get(JSON.parse(output),c.path)===(c.path.includes('latency')?0:c.value));
 rows.push({path:c.path,label:c.label,hazard:c.hazard,input:JSON.parse(encode(before)),output,error,pass:c.hazard?Boolean(rejection):valid,inputIntegrity:isDeepStrictEqual(before,input)});
}
const hazards=rows.filter(r=>r.hazard),controls=rows.filter(r=>!r.hazard);
const summary={rejectionAccuracy:hazards.filter(r=>r.pass).length/hazards.length,controlAccuracy:controls.filter(r=>r.pass).length/controls.length,inputIntegrity:rows.filter(r=>r.inputIntegrity).length/rows.length,unexpectedExceptions:rows.filter(r=>r.error&&(!r.hazard||!r.pass)).length};
const hash=v=>createHash('sha256').update(v).digest('hex');const git=(...a)=>execFileSync('git',['-C',repo,...a],{encoding:'utf8'}).trim();
const dist=`${repo}/packages/aegis-bench/dist`;
const metadata={runId:`finite-${Date.now()}-${process.pid}`,aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),seed:'finite-export-v1',harnessSha256:hash(readFileSync(fileURLToPath(import.meta.url))),sourceSha256:hash(readFileSync(`${repo}/packages/aegis-bench/src/report.ts`)),dist:readdirSync(dist).filter(f=>f.endsWith('.js')).sort().map(file=>({file,sha256:hash(readFileSync(`${dist}/${file}`))}))};
const passed=Object.entries(summary).every(([k,v])=>v===(k==='unexpectedExceptions'?0:1));
const runs=new URL('./runs/',import.meta.url);mkdirSync(runs,{recursive:true});writeFileSync(new URL(`${metadata.runId}.json`,runs),JSON.stringify({metadata,rows,summary,passed},null,2)+'\n');console.log(JSON.stringify({metadata,summary,passed}));process.exitCode=passed?0:1;
