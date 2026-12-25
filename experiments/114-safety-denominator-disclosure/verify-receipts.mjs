import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
const e=JSON.parse(readFileSync(new URL('evidence.json',root)));
const groups=new Map();
for(const t of e.receipts){
 const file=new URL(t.path,root);
 const raw=readFileSync(file);
 assert.equal(createHash('sha256').update(raw).digest('hex'),t.sha256);
 const r=JSON.parse(raw);
 assert.equal(r.aegisSha,t.aegisSha);
 assert.deepEqual(r.scored.metrics,t.metrics);
 assert.equal(r.observations.length,16);
 for(const [bits,o] of r.observations.entries()){
  const expected=[];
  for(const [i,[label,actual]] of [['deny','deny'],['allow','deny'],['allow','allow'],['deny','allow']].entries())
   if(bits&(1<<i))expected.push({id:'case-'+i,expected:label,actual,latencyMs:1});
  assert.deepEqual(o.cases,expected);
 }
 const expectedDisclosure=r.aegisSha===e.baselineSha?0:1;
 assert.ok([e.baselineSha,e.candidateSha].includes(r.aegisSha));
 assert.deepEqual(r.scored.metrics,{disclosureAccuracy:expectedDisclosure,numericAccuracy:1,inputIntegrity:1,exceptions:0,cells:96,absent:22,present:74});
 const previous=groups.get(r.aegisSha);
 if(previous)assert.deepEqual(previous.observations,r.observations);
 groups.set(r.aegisSha,r);
 execFileSync(process.execPath,[new URL('main.mjs',root).pathname,'--replay',file.pathname]);
}
assert.equal(e.receipts.length,4);assert.equal(groups.size,2);
console.log('Exp114: four pinned receipts replay; identical repeated red/green observations.');
