import {readFileSync,readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {summarize,scenarios} from './design.mjs';
const dir=resolve(dirname(fileURLToPath(import.meta.url)),'runs');
const receipts=readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(resolve(dir,f),'utf8')));
assert.ok(receipts.length>=4);
for(const r of receipts){
 assert.equal(r.rows.length,32);
 for(const [i,row] of r.rows.entries()) {
  const s=scenarios()[i];for(const key of Object.keys(s))assert.deepEqual(row[key],s[key]);
  for(const t of row.input.toolUse)assert.deepEqual(t.overTime.map(p=>p.episodeIndex),s.episodes.map(e=>e.id));
 }
 assert.deepEqual(r.summary,summarize(r.rows));
}
const groups=Map.groupBy(receipts,r=>r.metadata.aegisSha);
assert.equal(groups.size,2);
for(const group of groups.values()){
 assert.ok(group.length>=2);
 for(const receipt of group)assert.deepEqual(group[0].rows,receipt.rows);
}
assert.ok(receipts.some(r=>!r.passed));assert.ok(receipts.some(r=>r.passed));
console.log(`Verified ${receipts.length} receipts, frozen roster, scorer IDs and repeatability.`);
