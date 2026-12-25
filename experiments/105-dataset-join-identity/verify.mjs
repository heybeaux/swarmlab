import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {modes,fixture,expected,score} from './main.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
const hash=x=>createHash('sha256').update(x).digest('hex');
const receipts=JSON.parse(readFileSync(join(root,'receipts.json')));
for(const receipt of receipts){
 const dir=join(root,'runs',receipt.id), raw=readFileSync(join(dir,'trace.json'));
 assert.equal(hash(raw),receipt.sha256);
 const t=JSON.parse(raw);assert.equal(t.records.length,40);assert.equal(t.harnessSha,hash(readFileSync(join(root,'main.mjs'))));
 const records=[];
 for(const mode of modes)for(const isError of [false,true]){
  const f=fixture(mode,isError),e=expected(mode,isError,f),r=t.records.find(r=>r.mode===mode&&r.isError===isError);assert.ok(r);
  assert.deepEqual(r.expected,e);
  for(const reverse of [false,true]){
   const p=join(dir,`${mode}-${Number(isError)}-${Number(reverse)}`);
   const parse=name=>readFileSync(join(p,name),'utf8').trim().split('\n').map(JSON.parse);
   assert.deepEqual(parse('decisions.jsonl'),f.decisions);
   assert.deepEqual(parse('outcomes.jsonl'),reverse?[...f.outcomes].reverse():f.outcomes);
   assert.deepEqual(parse('dataset-live.jsonl'),r.rows[Number(reverse)]);
   assert.equal(JSON.parse(readFileSync(join(p,'cli.log'))).status,0);
  }
  const equal=(a,b)=>{try{assert.deepEqual(a,b);return true;}catch{return false;}};
  records.push({...r,correct:r.rows.every(x=>equal(x,e)),control:r.rows.every(x=>equal(x[1],e[1])),order:equal(...r.rows),isolation:true,fixture:true,infrastructure:false});
 }
 assert.deepEqual(JSON.parse(readFileSync(join(root,"runs",receipt.id+".jsonl"))).scores,t.summary);
 assert.deepEqual(score(records),t.summary);assert.deepEqual(t.summary,receipt.summary);
 if(receipt.role==='candidate')assert.equal(t.summary.scenarioAccuracy,1);
}
assert.deepEqual(JSON.parse(readFileSync(join(root,'runs',receipts[0].id,'trace.json'))).records,JSON.parse(readFileSync(join(root,'runs',receipts[1].id,'trace.json'))).records);
console.log(`exp105: ${receipts.length} receipts verified against raw inputs, outputs and frozen oracle`);
