import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {scenarios,summarize} from './design.mjs';
const dir=new URL('./runs/',import.meta.url);
let count=0;
for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
 const r=JSON.parse(readFileSync(new URL(file,dir),'utf8'));
 assert.deepEqual(r.rows.map(({id,hazard,ids})=>({id,hazard,ids})),scenarios());
 for(const row of r.rows)assert.deepEqual(row.input.toolUse.map(t=>t.overTime.map(p=>p.episodeIndex)),row.ids);
 assert.deepEqual(summarize(r.rows),r.summary);
 const score=JSON.parse(readFileSync(new URL(file+'l',dir),'utf8'));
 assert.deepEqual(score.scores,r.summary);
 const expected=r.metadata.aegisSha==='aac4ecde61869059155b22596e6d41d8abe1fea6'?0:1;
 assert.deepEqual(r.summary,{rejectionAccuracy:expected,controlAccuracy:1,inputIntegrity:1,unexpectedExceptions:0});
 assert.equal(r.passed,expected===1);count++;
}
assert.ok(count>=4);console.log(count+' full receipts rescored');
