import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {score,summarize} from './main.mjs';
const manifest=JSON.parse(readFileSync(new URL('./evidence.json',import.meta.url)));
assert.equal(manifest.receipts.length,4);
for(const entry of manifest.receipts) {
 const raw=readFileSync(new URL('./runs/'+entry.file,import.meta.url));
 assert.equal(createHash('sha256').update(raw).digest('hex'),entry.sha256);
 const r=JSON.parse(raw);assert.equal(r.aegisSha,entry.aegisSha);
 for(const o of r.observations)assert.equal(JSON.stringify(score(o.input,o.markdown)),JSON.stringify(o.score));
 assert.deepEqual(summarize(r.observations),entry.metrics);
 assert.equal(entry.metrics.nonzeroAndSignAccuracy,r.aegisSha===manifest.candidateSha?1:0.5);
}
console.log('Four content-addressed receipts independently rescored');
