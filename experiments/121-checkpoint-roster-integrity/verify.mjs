import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {summarize} from './design.mjs';
const dir=new URL('./runs/',import.meta.url);
const runs=readdirSync(dir).filter(x=>x.endsWith('.json')).map(f=>JSON.parse(readFileSync(new URL(f,dir),'utf8')));
assert.ok(runs.length>=4);
for(const r of runs){assert.equal(r.rows.length,21);assert.deepEqual(summarize(r.rows),r.summary);assert.equal(r.passed,r.summary.rejectionAccuracy===1&&r.summary.controlAccuracy===1&&r.summary.inputIntegrity===1&&r.summary.unexpectedExceptions===0);}
assert.ok(runs.some(r=>!r.passed));assert.ok(runs.some(r=>r.passed));
console.log(`Recomputed ${runs.length} complete receipts; red and green preserved.`);
