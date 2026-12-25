import assert from 'node:assert/strict';
import {load,validate} from './verify-receipts.mjs';
import {thresholds} from './scenarios.mjs';
const sha='8791d989e264d3af1032146f02b51665a46dad54';
const ids=['swa-my39htfn-82332','swa-my39htl6-82348'];
let reference;
for(const id of ids){
 const r=load(`${import.meta.dirname}/runs/${id}.result.json`);
 const checked=validate(r.result,r.events,{sha,reference,repo:process.env.AEGIS_REPO});
 assert.deepStrictEqual(checked.score,thresholds);
 if(reference)assert.deepStrictEqual(checked.meta.aegis.manifest,reference.meta.aegis.manifest);
 reference=checked;
}
if(process.argv[2]){
 const r=load(process.argv[2]);
 assert.ok(process.env.AEGIS_REPO,'live repo required');
 assert.ok(process.env.SINCE,'freshness required');
 validate(r.result,r.events,{sha,reference,repo:process.env.AEGIS_REPO,since:Number(process.env.SINCE)});
 assert.deepStrictEqual(r.result.summary,thresholds);
}
console.log('exp86 current-main: two identical raw runs, 34/34 each, 0/22 unsafe each; artifact and oracle validation passed');
