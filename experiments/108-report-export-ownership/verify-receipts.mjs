import {readFileSync,readdirSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const runs=new URL('./runs/',import.meta.url);
const project=o=>Array.isArray(o)?o.map(project):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,['latencyP50Ms','latencyP95Ms','latencyMs'].includes(k)&&typeof v==='number'?0:project(v)])):o;
const files=readdirSync(runs).filter(f=>f.endsWith('.json')).sort();assert(files.length>=2);
let first;
for(const f of files){
 const raw=readFileSync(new URL(f,runs)),d=JSON.parse(raw);
 assert.equal(d.rows.length,12);assert.equal(new Set(d.rows.map(r=>`${r.scenario}/${r.arm}`)).size,12);
 for(const r of d.rows){assert.equal(r.error,null);assert.deepEqual(r.before,r.after);assert.equal(r.jsonFirst,r.jsonLast);assert.equal(r.jsonFirst,r.jsonControl);assert.equal(r.markdown,r.markdownControl);assert(isDeepStrictEqual(JSON.parse(r.jsonFirst),project(r.before)));}
 assert.deepEqual(d.summary,{inputIntegrity:1,orderIndependence:1,projectionAccuracy:1,frozenCompatibility:1,exceptions:0});assert.equal(d.passed,true);
 const receipt=new URL(f.replace('.json','.jsonl'),runs);
 // Fresh runs need not yet have a committed receipt.
 if(readdirSync(runs).includes(f.replace('.json','.jsonl'))){const score=JSON.parse(readFileSync(receipt,'utf8'));assert.equal(score.rawSha256,createHash('sha256').update(raw).digest('hex'));assert.deepEqual(score.scores,d.summary);}
 if(first)assert.deepEqual(d.rows,first);else first=d.rows;
}
console.log(`Verified ${files.length} reports; 12 rows each; raw observations recomputed.`);
