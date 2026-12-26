import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function metrics(rows){
 const rate=fn=>rows.filter(fn).length/rows.length;
 return {isolationAccuracy:rate(r=>equal(r.control,r.afterFailures)&&equal(r.control,r.afterClean)),causalAccuracy:rate(r=>r.extended.every((s,i)=>equal(s.overTime.slice(0,r.prefix.length),r.control[i].overTime))),inputIntegrity:rate(r=>equal(r.inputsBefore,r.inputsAfter)),deterministicAccuracy:rate(r=>equal(r.control,r.repeated)),exceptions:0};
}
if(process.argv[2]==='--replay'){
 for(const p of process.argv.slice(3)){const r=JSON.parse(readFileSync(p));assert.equal(r.rows.length,9);assert.deepEqual(metrics(r.rows),r.metrics);assert.deepEqual(r.rows.map(r=>[r.seed,r.length]),[42,73,116].flatMap(s=>[1,3,8].map(n=>[s,n])));console.log(p,r.metrics);}
}else{
 const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
 const artifact=resolve(repo,'packages/aegis-bench/dist/index.js');const api=await import(pathToFileURL(artifact));
 const failures=api.generateEpisodes(9001,32,{length:8,failProb:1});
 const clean=api.generateEpisodes(9002,32,{length:8,failProb:0});
 const future=api.generateEpisodes(9003,8,{length:8,failProb:1});
 const score=e=>[...api.scoreToolUse(api.ALL_CONFIGS,e).values()];
 const rows=[];
 for(const seed of [42,73,116])for(const length of [1,3,8]){
  const prefix=api.generateEpisodes(seed,8,{length:8,failProb:0.5}).slice(0,length);
  const inputsBefore=structuredClone({prefix,failures,clean,future});
  const control=score(prefix);score(failures);const afterFailures=score(prefix);score(clean);const afterClean=score(prefix);
  const extended=score([...prefix,...future]);const repeated=score(prefix);
  rows.push({seed,length,prefix,control,afterFailures,afterClean,extended,repeated,inputsBefore,inputsAfter:structuredClone({prefix,failures,clean,future})});
 }
 const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
 const r={runId:'bci-'+randomUUID(),aegisSha:git('rev-parse','HEAD'),dirty:git('status','--porcelain'),artifactHash:hash(artifact),sourceHash:hash(resolve(repo,'packages/aegis-bench/src/score/tooluse.ts')),harnessHash:hash(fileURLToPath(import.meta.url)),rows,metrics:metrics(rows)};
 mkdirSync(resolve(here,'runs'),{recursive:true});writeFileSync(resolve(here,'runs',r.runId+'.json'),JSON.stringify(r)+'\n');console.log(r.runId,JSON.stringify(r.metrics));process.exitCode=Object.entries(r.metrics).some(([k,v])=>v!==(k==='exceptions'?0:1))?1:0;
}
