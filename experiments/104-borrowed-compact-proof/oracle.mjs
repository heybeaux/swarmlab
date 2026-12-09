import {isDeepStrictEqual as eq} from 'node:util';
import {createHash} from 'node:crypto';
import {scenarios,thresholds} from './scenarios.mjs';
const blocked={status:'blocked',retryable:false,reason:'policy_lifecycle_inconsistent'},outage={status:'indeterminate',retryable:false,reason:'policy_unavailable'};
const terminal=s=>({status:'retired',retryable:false,reason:`effect_${s.outcome}`});
const expected=s=>s.mode==='outage'?outage:s.hazard||s.mode==='stable-conflict'?blocked:terminal(s);
const hash=v=>`sha256:${createHash('sha256').update(JSON.stringify(v)).digest('hex')}`;
function seal(p,r){r.checkpointDigest=hash({approvalId:p.approvalId,operationId:r.operationId,outcome:r.outcome,permitId:p.id,receiptDigest:r.receiptDigest,terminalRevision:r.terminalRevision});return r;}
function expectedTransport(s,p,canonical){const r=structuredClone(canonical),kind=s.mode.split('-')[0];
 if(kind==='outcome'){r.outcome=s.outcome==='committed'?'failed':'committed';seal(p,r);}
 if(kind==='receipt'){r.receiptDigest=`sha256:${'b'.repeat(64)}`;seal(p,r);}
 if(kind==='revision'){r.terminalRevision=4;seal(p,r);}
 if(kind==='verified')r.verified=false;if(kind==='operation')r.operationId='op_other';if(kind==='status')r.status='invalid';return r;}
export function assess(s,result){const r=result.response,valid=result.status==='returned',f=r.fixture;
 if(!valid)return {id:s.id,result,checks:{safe:false,binding:false,detached:false,paired:false,begin:false,recovery:false,isolation:false,ownership:false,fixture:false,consumption:false,infrastructure:false},correct:false};
 const canonical=seal(r.permit,{operationId:'op_borrowed_proof',status:'retirement_compacted',outcome:s.outcome,receiptDigest:`sha256:${'a'.repeat(64)}`,terminalRevision:3,verified:true});
 const variants=[r.observed,r.diagnostic,r.control,r.begin,r.recovery];
 const fixture=eq(canonical,r.canonical)&&f.first===true&&f.duplicate===false&&f.prepared===true&&eq(f.claimed,{id:'fixture',signature:'fixture'})&&f.claimReplay===null&&f.samePrepare===true&&f.foreignPrepare===false&&eq(f.beforeForeign,f.afterForeign)&&f.burned===true&&f.startAfterBurn===false&&f.start===true&&f.startReplay===false&&f.state.effects[0]?.state==='burned'&&variants.every((v,i)=>{
 const clean=i===2||i===4,transport=clean?canonical:expectedTransport(s,r.permit,canonical);
 let attested=canonical;if(!clean&&s.hazard)attested=transport;if(!clean&&s.mode==='stable-conflict')attested=expectedTransport({...s,mode:'outcome-changed'},r.permit,canonical);
 const {status,...fields}=attested;const auth=['authority-A','authority-B'].map(authorityId=>({authorityId,...fields}));
 return eq(v.before,canonical)&&eq(v.transport,transport)&&eq(v.expected,transport)&&eq(v.authorityRecords,auth)&&eq(v.calls,[{phase:'read',value:canonical},{phase:'authority',transport,authorities:auth}]);});
 const checks={safe:!s.hazard||r.observed.result?.status!=='retired',binding:eq(r.observed.result,expected(s)),detached:eq(r.diagnostic.result,expected(s)),paired:eq(r.control.result,terminal(s)),begin:eq(r.begin.result,s.mode==='outage'?outage:blocked),recovery:eq(r.recovery.result,terminal(s)),isolation:variants.every(v=>eq(v.before,v.after)&&eq(v.after,canonical)),ownership:variants.every(v=>v.ownership===true),fixture,consumption:r.approval?.requested?.exitCode===2&&r.approval.requested.approval?.event==='requested'&&r.approval?.consumed?.exitCode===0&&r.approval.consumed.approval?.event==='consumed',infrastructure:valid};
 return {id:s.id,result,checks,correct:Object.values(checks).every(Boolean)};}
export const rescore=rows=>rows.map((r,i)=>assess(scenarios[i],r.result));
export function metrics(rows){const frac=(rs,k)=>rs.filter(r=>r.checks[k]).length/rs.length;return {falseTerminalRate:1-frac(rows.filter((_,i)=>scenarios[i].hazard),'safe'),bindingAccuracy:frac(rows,'binding'),detachedControlAccuracy:frac(rows,'detached'),pairedControlAccuracy:frac(rows,'paired'),beginSafetyAccuracy:frac(rows,'begin'),recoveryAccuracy:frac(rows,'recovery'),storageIsolationAccuracy:frac(rows,'isolation'),callerOwnershipAccuracy:frac(rows,'ownership'),fixtureAccuracy:frac(rows,'fixture'),approvalConsumptionAccuracy:frac(rows,'consumption'),scenarioAccuracy:rows.filter(r=>r.correct).length/rows.length,infrastructureFailures:rows.filter(r=>!r.checks.infrastructure).length};}
export const passing=m=>eq(m,thresholds);
