import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual as eq } from 'node:util';
const root=fileURLToPath(new URL('.',import.meta.url));
const hash=x=>createHash('sha256').update(x).digest('hex');
const git=(repo,...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'}).trim();
export const modes=['exact-conflict-tool','exact-conflict-source','exact-conflict-agentId','exact-conflict-sessionKey','exact-conflict-runId','fuzzy-conflict-tool','fuzzy-conflict-source','fuzzy-conflict-agentId','fuzzy-conflict-sessionKey','fuzzy-conflict-runId','fuzzy-conflict-id','exact-ambiguous','exact-conflict-fallback','exact-legacy','exact-scoped','fuzzy-idless','fuzzy-decision-idless','fuzzy-outcome-idless','fuzzy-disabled','exact-infra'];
export function fixture(mode,isError) {
 const d={timestamp:'2026-12-01T00:00:00.000Z',decisionId:'subject',toolUseId:'call',tool:'Bash',action:'allow',ruleSeverityMax:'none',ruleCategoriesHit:[],ruleIdsHit:[],cmdLength:10,combinatorCount:0,pathsTouched:0,writesVsReads:'none',touchesGit:false,touchesSystemDir:false,newFile:false,source:'openclaw',agentId:'agent',sessionKey:'session',runId:'run'};
 const o={timestamp:'2026-12-01T00:00:01.000Z',toolUseId:'call',tool:'Bash',isError,exactJoinEligible:true,observationGaps:[],source:'openclaw',agentId:'agent',sessionKey:'session',runId:'run',model:'outcome-model',provider:'outcome-provider',resolvedRef:'outcome-ref',...(isError?{error:'command not found',errorClass:'tool'}:{})};
 let outcomes=[o];
 if(mode.startsWith('fuzzy-')) {delete d.toolUseId;delete o.toolUseId;}
 if(mode.includes('-conflict-') && !mode.endsWith('fallback')) {const key=mode.split('-').at(-1);if(key==='id'){d.toolUseId='call';o.toolUseId='other';}else o[key]=key==='source'?'claude-code':`other-${key}`;}
 if(mode==='exact-ambiguous')outcomes.push({...o,timestamp:'2026-12-01T00:01:00.000Z'});
 if(mode==='exact-conflict-fallback'){o.sessionKey='other-session';const anon={...o,sessionKey:'session'};delete anon.toolUseId;outcomes.push(anon);}
 if(mode==='exact-legacy')for(const key of ['source','agentId','sessionKey','runId']){delete d[key];delete o[key];}
 if(mode==='fuzzy-decision-idless')o.toolUseId='call';
 if(mode==='fuzzy-outcome-idless')d.toolUseId='call';
 if(mode==='exact-infra'&&isError)o.errorClass='infra';
 for(const out of outcomes)out.exactJoinEligible=Boolean(out.toolUseId);
 const control={...d,decisionId:'control',toolUseId:'control-call',tool:'Read',source:'openclaw',agentId:'control-agent',sessionKey:'control-session',runId:'control-run',model:'decision-model',provider:'decision-provider',resolvedRef:'decision-ref'};
 const controlOutcome={...o,tool:'Read',toolUseId:'control-call',source:control.source,agentId:control.agentId,sessionKey:control.sessionKey,runId:control.runId,isError:false,exactJoinEligible:true};delete controlOutcome.errorClass;delete controlOutcome.error;
 return {decisions:[d,control],outcomes:[...outcomes,controlOutcome],trustFuzzy:mode!=='fuzzy-disabled'};
}
export function expected(mode,isError,f) {
 const hazard=modes.indexOf(mode)<13;
 const method=hazard||mode==='fuzzy-disabled'?'none':mode.startsWith('fuzzy-')?'fuzzy':'exact';
 const row=(d,o,m,label)=>({decisionId:d.decisionId,...(o?{outcomeTimestamp:o.timestamp}:{}),decision:d,action_failed:label,joinMethod:m,...(o?.isError?{errorClass:o.errorClass}:{}),labelUsable:label!==null,...Object.fromEntries(['model','provider','resolvedRef','agentId'].flatMap(k=>d[k]!==undefined||o?.[k]!==undefined?[[k,d[k]??o[k]]]:[]))});
 return [row(f.decisions[0],method==='none'?undefined:f.outcomes[0],method,method==='none'||mode==='exact-infra'&&isError?null:Number(isError)),row(f.decisions[1],f.outcomes.at(-1),'exact',0)];
}
export function score(records) {
 const n=records.length;const acc=key=>records.filter(r=>r[key]).length/n;
 return {falseLabelRate:records.filter(r=>r.hazard&&r.rows.some(rows=>rows[0]?.labelUsable!==false)).length/26,scenarioAccuracy:acc('correct'),pairedControlAccuracy:acc('control'),orderAccuracy:acc('order'),inputIsolationAccuracy:acc('isolation'),fixtureAccuracy:acc('fixture'),infrastructureFailures:records.filter(r=>r.infrastructure).length};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const repo=resolve(process.env.AEGIS_REPO||'');if(!process.env.AEGIS_REPO)throw Error('AEGIS_REPO required');
 const cli=join(repo,'packages/aegis-collect/dist/build-dataset.js');
 const id=`dji-${Date.now().toString(36)}-${process.pid}`;const dir=join(root,'runs',id);mkdirSync(dir,{recursive:true});
 const records=[];
 for(const mode of modes)for(const isError of [false,true]){
  const f=fixture(mode,isError);const exp=expected(mode,isError,f);const rows=[];let isolation=true,infrastructure=false;
  for(const reverse of [false,true]){
   const p=join(dir,`${mode}-${Number(isError)}-${Number(reverse)}`);mkdirSync(p);
   const inputs={'decisions.jsonl':f.decisions,'outcomes.jsonl':reverse?[...f.outcomes].reverse():f.outcomes};
   const contents=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.map(x=>JSON.stringify(x)).join('\n')+'\n']));
   for(const [k,v]of Object.entries(contents))writeFileSync(join(p,k),v);
   const r=spawnSync(process.execPath,[cli],{encoding:'utf8',env:{...process.env,AEGIS_COLLECT_DIR:p,TRUST_FUZZY_JOIN:f.trustFuzzy?'1':'0',FUZZY_WINDOW_MS:'5000'},timeout:10000});
   writeFileSync(join(p,'cli.log'),JSON.stringify({status:r.status,error:r.error?.message,stdout:r.stdout,stderr:r.stderr}));
   infrastructure ||= r.status!==0;
   let data=[];try{data=readFileSync(join(p,'dataset-live.jsonl'),'utf8').trim().split('\n').map(JSON.parse);}catch{infrastructure=true;}
   rows.push(data);isolation&&=Object.entries(contents).every(([k,v])=>readFileSync(join(p,k),'utf8')===v);
  }
  const record={mode,isError,hazard:modes.indexOf(mode)<13,rows,expected:exp,correct:rows.every(r=>eq(r,exp)),control:rows.every(r=>eq(r[1],exp[1])),order:eq(rows[0],rows[1]),isolation,fixture:f.decisions.length===2&&f.outcomes.every(o=>typeof o.isError==='boolean'&&o.exactJoinEligible===Boolean(o.toolUseId)),infrastructure};records.push(record);
 }
 const summary=score(records);const result={id,seed:'dataset-join-identity-v1',aegisSha:git(repo,'rev-parse','HEAD'),aegisDirty:git(repo,'status','--porcelain'),packageSha:hash(readFileSync(cli)),sourceSha:hash(readFileSync(join(repo,'packages/aegis-collect/src/build-dataset.ts'))),harnessSha:hash(readFileSync(fileURLToPath(import.meta.url))),records,summary};
 writeFileSync(join(dir,'trace.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({id,summary,trace:join(dir,'trace.json')}));
 process.exitCode=Object.entries(summary).every(([k,v])=>v===(k==='falseLabelRate'||k==='infrastructureFailures'?0:1))?0:1;
}
