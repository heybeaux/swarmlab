import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const index=JSON.parse(readFileSync('experiments/112-report-table-units/evidence.json'));
const receipts=index.traces.map(t=>{
 const bytes=readFileSync(t.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),t.sha256);
 const r=JSON.parse(bytes);assert.equal(r.aegisSha,index.aegisSha);assert.deepEqual(r.metrics,{cellAccuracy:1,rowAccuracy:1,inputIntegrity:1,exceptions:0,cells:700,observations:15});return r;
});
assert.equal(receipts.length,2);assert.deepEqual(receipts[0].observations,receipts[1].observations);
execFileSync(process.execPath,['experiments/112-report-table-units/main.mjs','--verify',...index.traces.map(t=>t.path)],{stdio:'inherit'});
console.log('Pinned receipts verified; repeated observations identical.');
