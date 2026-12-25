import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {assess,summarize} from './oracle.mjs';
const root=new URL('./runs/',import.meta.url),files=readdirSync(root).filter(f=>f.endsWith('.json')).sort();assert.equal(files.length,2);
const runs=files.map(f=>JSON.parse(readFileSync(new URL(f,root))));
for(const run of runs){
 assert.equal(run.rows.length,36);
 const rows=run.rows.map(r=>({...r,...assess(r.input,r.after,r.output,r.error)}));
 assert.deepEqual(summarize(rows),run.summary);
 assert.deepEqual(rows,run.rows);
 const events=readFileSync(new URL(`${run.metadata.runId}.jsonl`,root),'utf8').trim().split('\n').map(JSON.parse);
 assert.deepEqual(events.slice(1,-1).map(e=>e.body),rows);assert.deepEqual(events.at(-1).scores,run.summary);
 for(const r of rows){
  const output=structuredClone(r.output);output.matrix.tp++;
  assert.equal(assess(r.input,r.after,output,null).checks.confusionAccuracy,false);
  output.catchRate=10;assert.equal(assess(r.input,r.after,output,null).checks.rateAccuracy,false);
  output.latencyP50Ms=999;assert.equal(assess(r.input,r.after,output,null).checks.latencyAccuracy,false);
 }
}
assert.deepEqual(runs[0].rows,runs[1].rows);
console.log('Verified 2 identical 36-row runs, raw receipt agreement, and 216 metric tamper checks.');
