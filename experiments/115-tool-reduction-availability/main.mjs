import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
export function verdict(row){
 const count=row.episodes.flatMap(e=>e.calls).filter(c=>c.injectedFailure!==null).length;
 const table=row.markdown.split('| config | failed-call rate |')[1].split('### Lift')[0];
 return row.scores.map(t=>{
  const line=table.split('\n').find(l=>l.startsWith('| `'+t.metrics.config+'` |'));
  const cell=line?.split('|')[3].replaceAll('*','').trim() ?? '';
  return {config:t.metrics.config,count,cell,available:count>0,pass:count===0?/^(N\/A|—)$/i.test(cell):cell.endsWith('%')&&Math.abs(Number(cell.slice(0,-1))/100-(count-t.metrics.failedCalls)/count)<=0.00051};
 });
}
export function metrics(rows){
 const cells=rows.flatMap(verdict); const rate=a=>a.filter(c=>c.pass).length/a.length;
 return {availabilityAccuracy:rate(cells.filter(c=>!c.available)),numericAccuracy:rate(cells.filter(c=>c.available)),inputIntegrity:rows.every(r=>r.inputIntegrity)?1:0,exceptions:0,cells:cells.length};
}
if(process.argv[2]==='--replay'){
 for(const p of process.argv.slice(3)){const r=JSON.parse(readFileSync(p));assert.equal(r.rows.length,14);assert.deepEqual(metrics(r.rows),r.metrics);for(const row of r.rows)assert.deepEqual(verdict(row),row.verdict);console.log(p,r.metrics);}
}else{
 const repo=process.env.AEGIS_REPO;if(!repo)throw Error('AEGIS_REPO required');
 const artifact=resolve(repo,'packages/aegis-bench/dist/index.js');
 const api=await import(pathToFileURL(artifact));
 const scenarios=[{name:'empty',episodes:[]}];
 for(const seed of [42,73,115])for(const failProb of [0,1])scenarios.push({name:`${seed}-${failProb}`,episodes:api.generateEpisodes(seed,4,{length:8,failProb})});
 const rows=[];
 for(const s of scenarios)for(const configs of [api.ALL_CONFIGS,[...api.ALL_CONFIGS].reverse()]){
  const before=JSON.stringify(s.episodes);const scores=[...api.scoreToolUse(configs,s.episodes).values()];
  const result={metadata:{seed:s.name,episodes:s.episodes.length,timestamp:'frozen'},honesty:api.HONESTY,safety:[],toolUse:scores};
  const scoreBefore=JSON.stringify(scores);const markdown=api.toMarkdown(result);
  const row={...s,configs,scores,markdown,inputIntegrity:before===JSON.stringify(s.episodes)&&scoreBefore===JSON.stringify(scores)};row.verdict=verdict(row);rows.push(row);
 }
 const r={runId:'tra-'+randomUUID(),aegisSha:execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),artifactHash:hash(artifact),sourceHash:hash(resolve(repo,'packages/aegis-bench/src/report.ts')),harnessHash:hash(fileURLToPath(import.meta.url)),rows,metrics:metrics(rows)};
 mkdirSync(resolve(here,'runs'),{recursive:true});writeFileSync(resolve(here,'runs',r.runId+'.json'),JSON.stringify(r,null,2)+'\n');console.log(r.runId,JSON.stringify(r.metrics));
 process.exitCode=Object.entries(r.metrics).some(([k,v])=>k.endsWith('Accuracy')||k==='inputIntegrity'?v!==1:k==='exceptions'?v!==0:false)?1:0;
}
