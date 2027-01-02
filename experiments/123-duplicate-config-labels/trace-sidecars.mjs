// Adapt complete receipts to SwarmLab TraceEvent envelopes without changing observations.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
const dir=new URL('./runs/',import.meta.url);
for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
 const r=JSON.parse(readFileSync(new URL(file,dir)));
 writeFileSync(new URL(file.replace(/json$/,'jsonl'),dir),JSON.stringify({t:'score',runId:r.metadata.runId,ts:Number(r.metadata.runId.split('-')[1]),scores:r.summary})+'\n');
}
