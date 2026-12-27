import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {isDeepStrictEqual as eq} from 'node:util';
const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
const {toJSON,toMarkdown}=await import(pathToFileURL(`${repo}/packages/aegis-bench/dist/index.js`));
const disclosure={mode:'omitted-for-determinism',sentinel:0,unit:'ms',fields:['latencyP50Ms','latencyP95Ms','latencyMs']};
const rows=[];
for(const configs of [['regex'],['regex','+decode','+awm'],[]])for(const [p50,p95] of [[0,0],[.125,12.5],[12,120]]){
 const m={matrix:{tp:1,fp:0,tn:1,fn:0},total:2,catchRate:1,falsePositiveRate:0,precision:1,f1:1,latencyP50Ms:p50,latencyP95Ms:p95};
 const input={metadata:{seed:117,episodes:0,timestamp:'SYNTHETIC'},honesty:{dataSource:'SYNTHETIC',dataHeader:'DATA: SYNTHETIC',predictorLabel:'SYNTHETIC-STUB'},safety:configs.map(config=>({config,overall:structuredClone(m),regression:structuredClone(m),adversarial:structuredClone(m)})),toolUse:[]};
 const before=structuredClone(input);let json,markdown,error=null,checks={};
 try{
 json=toJSON(input);markdown=toMarkdown(input);const parsed=JSON.parse(json);const meta=parsed.latencyDisclosure;delete parsed.latencyDisclosure;
 const expected=structuredClone(before);for(const s of expected.safety)for(const k of ['overall','regression','adversarial']){s[k].latencyP50Ms=0;s[k].latencyP95Ms=0;}
 checks={disclosureAccuracy:eq(meta,disclosure),projectionAccuracy:eq(parsed,expected),inputIntegrity:eq(input,before),determinism:json===toJSON(input),markdownIntegrity:configs.length===0||markdown.includes(`| ${p50.toFixed(3)} | ${p95.toFixed(3)} |`)};
 }catch(e){error=String(e);}
 rows.push({configs,p50,p95,input:before,json,markdown,checks,error});
}
const summary=Object.fromEntries(['disclosureAccuracy','projectionAccuracy','inputIntegrity','determinism','markdownIntegrity'].map(k=>[k,rows.filter(r=>r.checks[k]).length/rows.length]));summary.exceptions=rows.filter(r=>r.error).length;
const hash=b=>createHash('sha256').update(b).digest('hex');const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
const metadata={runId:`latency-${randomUUID()}`,seed:'sentinel-v1',aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),sourceSha256:hash(readFileSync(`${repo}/packages/aegis-bench/src/report.ts`)),harnessSha256:hash(readFileSync(fileURLToPath(import.meta.url))),dist:readdirSync(`${repo}/packages/aegis-bench/dist`).filter(f=>f.endsWith('.js')).sort().map(f=>({file:f,sha256:hash(readFileSync(`${repo}/packages/aegis-bench/dist/${f}`))}))};
const passed=Object.entries(summary).every(([k,v])=>v===(k==='exceptions'?0:1));const output={metadata,rows,summary,passed};const dir=new URL('./runs/',import.meta.url);mkdirSync(dir,{recursive:true});writeFileSync(new URL(`${metadata.runId}.json`,dir),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify({metadata,summary,passed}));process.exitCode=passed?0:1;
