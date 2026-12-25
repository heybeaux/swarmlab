import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('evidence.json',root)));
assert.equal(manifest.receipts.length,4);
const groups=new Map();
for(const p of manifest.receipts){
 const file=new URL(p.path,root);const bytes=readFileSync(file);assert.equal(createHash('sha256').update(bytes).digest('hex'),p.sha256);
 const r=JSON.parse(bytes);assert.equal(r.aegisSha,p.aegisSha);assert.deepEqual(r.metrics,p.metrics);assert.equal(r.runId,p.runId);
 execFileSync(process.execPath,[new URL('main.mjs',root).pathname,'--replay',file.pathname]);
 const previous=groups.get(r.aegisSha);if(previous)assert.deepEqual(previous.rows,r.rows);else groups.set(r.aegisSha,r);
}
assert.equal(groups.size,2);
for(const [sha,r] of groups)assert.deepEqual(r.metrics,{availabilityAccuracy:sha===manifest.candidateSha?1:0,numericAccuracy:1,inputIntegrity:1,exceptions:0,cells:56});
console.log('exp115: four pinned receipts replayed; repeat observations identical; red and green preserved');
