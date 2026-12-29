import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
const entry=resolve(repo,'packages/aegis-bench/dist/index.js');
const {runBenchmark,toJSON,toMarkdown}=await import(pathToFileURL(entry));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const fixture=runBenchmark({seed:42,episodes:2});fixture.safety=fixture.safety.slice(0,1);
for(const s of fixture.safety)for(const k of ['overall','regression','adversarial'])Object.assign(s[k],{latencyP50Ms:12,latencyP95Ms:24});
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const get=(o,p)=>p.split('.').reduce((v,k)=>v[k],o);
const cases=[];
for(const section of ['overall','regression','adversarial'])for(const field of ['total','matrix.tp','matrix.fp','matrix.tn','matrix.fn'])for(const value of [-1,0.5,9007199254740992,0,1,9007199254740991]){
 const path=`safety.0.${section}.${field}`,input=structuredClone(fixture),parts=path.split('.'),key=parts.pop();get(input,parts.join('.'))[key]=value;
 cases.push({path,value,hazard:value<0||!Number.isSafeInteger(value),input});
}
const control=structuredClone(fixture);control.safety[0].overall.catchRate=0.125;cases.push({path:'safety.0.overall.catchRate',value:0.125,hazard:false,input:control});
const rows=[];
for(const c of cases)for(const [arm,emit] of Object.entries({json:toJSON,markdown:toMarkdown})){
 const before=JSON.stringify(c.input);freeze(c.input);let output=null,error=null;
 try{output=emit(c.input);}catch(e){error={name:e.name,message:e.message};}
 const accepted=error===null;
 const correct=c.hazard?error?.name==='TypeError'&&error.message.includes(c.path):accepted&&(arm!=='json'||get(JSON.parse(output),c.path)===c.value);
 rows.push({...c,arm,output,error,correct:!!correct,intact:JSON.stringify(c.input)===before});
}
const metrics={rejectionAccuracy:rows.filter(r=>r.hazard&&r.correct).length/90,controlAccuracy:rows.filter(r=>!r.hazard&&r.correct).length/92,inputIntegrity:rows.every(r=>r.intact)?1:0,unexpectedExceptions:rows.filter(r=>r.error&&(!r.hazard||r.error.name!=='TypeError')).length};
const receipt={runId:`count-${randomUUID()}`,createdAt:new Date().toISOString(),aegisSha:execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceSha256:hash(resolve(repo,'packages/aegis-bench/src/report.ts')),entrySha256:hash(entry),harnessSha256:hash(fileURLToPath(import.meta.url)),metrics,rows};
const dir=new URL('./runs/',import.meta.url);mkdirSync(dir,{recursive:true});writeFileSync(new URL(`${receipt.runId}.json`,dir),JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({runId:receipt.runId,aegisSha:receipt.aegisSha,metrics}));
assert.equal(rows.length,182);process.exitCode=Object.values(metrics).every((v,i)=>v===(i===3?0:1))?0:2;
