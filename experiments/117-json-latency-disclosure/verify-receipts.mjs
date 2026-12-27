import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {isDeepStrictEqual as eq} from 'node:util';
const root=new URL('./',import.meta.url),manifest=JSON.parse(readFileSync(new URL('evidence.json',root))),groups=new Map();
assert.equal(manifest.receipts.length,4);
for(const receipt of manifest.receipts){
 const bytes=readFileSync(new URL(receipt.path,root));assert.equal(createHash('sha256').update(bytes).digest('hex'),receipt.sha256);
 const r=JSON.parse(bytes);assert.equal(r.metadata.aegisSha,receipt.aegisSha);assert.equal(r.metadata.dirty,'');assert.equal(r.rows.length,9);assert.equal(r.metadata.harnessSha256,manifest.harnessSha256);
 for(const row of r.rows){
  assert.equal(row.error,null);const parsed=JSON.parse(row.json),d=parsed.latencyDisclosure;delete parsed.latencyDisclosure;
  const expected=structuredClone(row.input);for(const s of expected.safety)for(const k of ['overall','regression','adversarial']){s[k].latencyP50Ms=0;s[k].latencyP95Ms=0;}
  assert.equal(row.checks.disclosureAccuracy,eq(d,{mode:'omitted-for-determinism',sentinel:0,unit:'ms',fields:['latencyP50Ms','latencyP95Ms','latencyMs']}));
  assert.equal(row.checks.projectionAccuracy,eq(parsed,expected));
  assert.equal(row.checks.markdownIntegrity,row.configs.length===0||row.markdown.includes(`| ${row.p50.toFixed(3)} | ${row.p95.toFixed(3)} |`));
 }
 const summary=Object.fromEntries(['disclosureAccuracy','projectionAccuracy','inputIntegrity','determinism','markdownIntegrity'].map(k=>[k,r.rows.filter(x=>x.checks[k]).length/9]));summary.exceptions=0;assert.deepEqual(summary,r.summary);
 assert.deepEqual(summary,{disclosureAccuracy:r.metadata.aegisSha===manifest.candidateSha?1:0,projectionAccuracy:1,inputIntegrity:1,determinism:1,markdownIntegrity:1,exceptions:0});
 const previous=groups.get(r.metadata.aegisSha);if(previous)assert.deepEqual(previous,r.rows);else groups.set(r.metadata.aegisSha,r.rows);
}
assert.equal(groups.size,2);console.log('exp117: red/red/green/green receipts verified; repeated rows identical. Ownership/determinism are live checks, not independently reconstructible from receipts.');
