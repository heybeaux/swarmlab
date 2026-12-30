import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=new URL('./runs/',import.meta.url),groups=new Map();
for(const name of readdirSync(dir).filter(n=>n.endsWith('.json'))){
 const r=JSON.parse(readFileSync(new URL(name,dir)));assert.equal(r.rows.length,38);
 const get=(o,p)=>p.split('.').reduce((x,k)=>x[k],o);
 let rejected=0,controls=0,exceptions=0;
 for(const row of r.rows){
  assert.equal(get(row.input,row.path+'.total'),row.value);
  const hazard=BigInt(row.value)!==Object.values(get(row.input,row.path+'.matrix')).reduce((a,b)=>a+BigInt(b),0n);assert.equal(row.hazard,hazard);
  const correct=hazard?row.error?.name==='TypeError'&&row.error.message.includes(row.path):row.error===null&&(row.arm!=='json'||get(JSON.parse(row.output),row.path+'.total')===row.value&&JSON.stringify(get(JSON.parse(row.output),row.path+'.matrix'))===JSON.stringify(get(row.input,row.path+'.matrix')));
  assert.equal(row.correct,!!correct);if(hazard&&correct)rejected++;if(!hazard&&correct)controls++;
  if(row.error&&(!hazard||row.error.name!=='TypeError'))exceptions++;
 }
 assert.equal(r.metrics.rejectionAccuracy,rejected/18);assert.equal(r.metrics.controlAccuracy,controls/20);assert.equal(r.metrics.unexpectedExceptions,exceptions);
 const group=groups.get(r.aegisSha)||[];group.push(r);groups.set(r.aegisSha,group);
}
assert.equal(groups.size,2);
for(const group of groups.values()){assert.equal(group.length,2);assert.deepEqual(group[0].rows,group[1].rows);assert.deepEqual(group[0].metrics,group[1].metrics);}
assert.deepEqual([...groups.values()].map(g=>g[0].metrics.rejectionAccuracy).sort(),[0,1]);
console.log('exp120: four receipts replayed; red/red and green/green rows identical. Mutation check is live-only.');
