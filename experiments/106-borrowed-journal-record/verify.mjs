import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {scenarios} from './scenarios.mjs';
import {assess,metrics,passing} from './oracle.mjs';
const hash=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
function replay(r){const raw=readFileSync(r.trace);assert.equal(hash(raw),r.traceSha256);const events=raw.toString().trim().split('\n').map(JSON.parse);const meta=events[0].body;assert.deepEqual(meta.scenarios,scenarios);assert.equal(meta.aegis.sha,r.aegisSha);assert.equal(meta.aegis.manifestSha256,r.manifestSha256);assert.equal(hash(JSON.stringify(meta.aegis.manifest)),r.manifestSha256);assert.equal(meta.aegis.dirty,'');for(const f of meta.harnessManifest)assert.equal(hash(readFileSync(new URL(f.file,import.meta.url))),f.sha256);const rows=events.filter(e=>e.topic==='scenario').map(e=>e.body);assert.equal(rows.length,scenarios.length);const scores=metrics(rows.map((row,i)=>{assert.equal(row.id,scenarios[i].id);return assess(scenarios[i],row)}));assert.deepEqual(scores,r.summary);assert.deepEqual(scores,events.at(-1).scores);assert.equal(passing(scores),r.passed);return rows.map(r=>r.response.observed.result);}
const admitted=JSON.parse(readFileSync(new URL('./receipts.json',import.meta.url)));const outcomes=admitted.map(replay);assert.deepEqual(outcomes[0],outcomes[1]);assert.equal(admitted[0].passed,false);assert.equal(admitted[2].passed,true);
if(process.argv[2]){const fresh=JSON.parse(readFileSync(process.argv[2]));assert.equal(fresh.aegisSha,admitted[2].aegisSha);assert.equal(fresh.passed,true);assert.deepEqual(replay(fresh),outcomes[2]);}
console.log('exp106 hash-bound raw replay passed');
