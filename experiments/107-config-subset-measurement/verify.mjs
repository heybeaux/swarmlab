import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const base='experiments/107-config-subset-measurement/';
const hash=x=>createHash('sha256').update(x).digest('hex');
const files=readdirSync(base+'runs').filter(f=>f.endsWith('.jsonl')).sort();
execFileSync(process.execPath,[base+'main.mjs','--replay'],{stdio:'inherit'});
const receipts=files.map(file=>{const bytes=readFileSync(base+'runs/'+file);const rows=bytes.toString().trim().split('\n').map(JSON.parse);return {file,sha256:hash(bytes),runId:rows[0].runId,aegisSha:rows[0].aegisSha,metrics:rows.at(-1).metrics};});
if(process.argv.includes('--record')){
 writeFileSync(base+'receipts.json',JSON.stringify(receipts,null,2)+'\n');
 for(const r of receipts)writeFileSync(base+r.runId+'.evidence.jsonl',JSON.stringify({t:'score',ts:0,scores:r.metrics})+'\n');
}else{
 for(const pinned of JSON.parse(readFileSync(base+'receipts.json'))){
  const actual=receipts.find(r=>r.file===pinned.file);if(JSON.stringify(actual)!==JSON.stringify(pinned))throw Error('receipt changed');
  const score=JSON.parse(readFileSync(base+pinned.runId+'.evidence.jsonl'));if(JSON.stringify(score.scores)!==JSON.stringify(actual.metrics))throw Error('evidence changed');
 }
}
// Require every population-selection pair once, rather than merely counting rows.
for(const f of files){
 const r=readFileSync(base+'runs/'+f,'utf8').trim().split('\n').map(JSON.parse).slice(1,-1);
 const ids=r.map(x=>JSON.stringify([x.population,x.selection]));if(new Set(ids).size!==30)throw Error('duplicate scenario');
}
