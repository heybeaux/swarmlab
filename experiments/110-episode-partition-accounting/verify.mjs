import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {scenarios,expected,equal,summarize} from './design.mjs';
const directory=new URL('./runs/',import.meta.url), files=readdirSync(directory).filter(f=>f.endsWith('.json'));
assert(files.length>=2,'two baseline receipts required');
let first;
for(const file of files){
 const r=JSON.parse(readFileSync(new URL(file,directory)));
 assert.equal(r.metadata.aegisSha,'795950fd60a7dc14e11e1a531fe24bfaac2fd192');
 assert.equal(r.metadata.dirty,''); assert.equal(r.rows.length,40);
 const planned=scenarios().flatMap(s=>['direct','map'].map(arm=>({...s,arm})));
 r.rows.forEach((row,i)=>{assert(equal(row.episodes,planned[i].episodes));assert.equal(row.arm,planned[i].arm);assert.equal(row.vector,planned[i].vector);assert.equal(row.partition,planned[i].partition);assert(equal(row.output,expected(row.episodes)));assert(equal(row.after,row.episodes));assert(!row.error);});
 assert.deepEqual(summarize(r.rows),{prefixAccuracy:1,aggregateAccuracy:1,inputIntegrity:1,exceptions:0});
 assert.deepEqual(r.summary,summarize(r.rows)); assert.equal(r.passed,true);
 if(first)assert.deepEqual(r.rows,first);else first=r.rows;
 const event=JSON.parse(readFileSync(new URL(file.replace(/json$/,'jsonl'),directory),'utf8'));assert.equal(event.runId,r.metadata.runId);assert.deepEqual(event.scores,r.summary);
}
console.log(`Verified ${files.length} receipts; 40 observations each, exact repeated rows.`);
