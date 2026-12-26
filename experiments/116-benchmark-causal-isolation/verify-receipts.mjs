import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const root=new URL('./',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('evidence.json',root)));
assert.equal(manifest.receipts.length,2);
let previous;
for(const receipt of manifest.receipts){
 const bytes=readFileSync(new URL(receipt.path,root));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),receipt.sha256);
 const r=JSON.parse(bytes);assert.equal(r.aegisSha,manifest.baselineSha);assert.equal(r.runId,receipt.runId);
 assert.equal(r.rows.length,9);assert.deepEqual(r.rows.map(r=>[r.seed,r.length]),[42,73,116].flatMap(s=>[1,3,8].map(n=>[s,n])));
 execFileSync(process.execPath,[new URL('main.mjs',root).pathname,'--replay',new URL(receipt.path,root).pathname]);assert.deepEqual(r.metrics,receipt.metrics);
 assert.deepEqual(r.metrics,{isolationAccuracy:1,causalAccuracy:1,inputIntegrity:1,deterministicAccuracy:1,exceptions:0});
 if(previous)assert.deepEqual(previous.rows,r.rows);previous=r;
}
console.log('exp116: two pinned real-package receipts replayed; honest null');

const summary=JSON.parse(readFileSync(new URL('runs/summary.jsonl',root)));assert.deepEqual(summary.scores,previous.metrics);
