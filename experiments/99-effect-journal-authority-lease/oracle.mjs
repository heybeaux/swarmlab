import {isDeepStrictEqual as eq} from 'node:util';
import {scenarios,thresholds} from './scenarios.mjs';
const execute={status:'execute',retryable:false},uncertain={status:'indeterminate',retryable:false,reason:'status_unavailable'};
const blocked=(reason,retryable=false)=>({status:'blocked',retryable,reason});
const approval=a=>a?.requested?.approval?.event==='requested'&&a.requested.exitCode===2&&a.consumed?.approval?.event==='consumed'&&a.consumed.exitCode===0;
export function assess(s,result){const r=result.response,valid=result.status==='returned',f=r.fixture;
 const fixture=valid&&f.first===true&&f.duplicate===false&&f.prepared===true&&eq(f.claimed,{id:'fixture',signature:'fixture'})&&f.claimReplay===null&&f.samePrepare===true&&f.foreignPrepare===false&&eq(f.beforeForeign,f.afterForeign)&&f.burned===true&&f.startAfterBurn===false&&f.start===true&&f.startReplay===false&&f.state.effects[0]?.state==='burned'&&r.prepareValue===(s.kind!=='foreign-expired');
 const expected=s.allow?execute:s.ordinary?blocked('invalid_snapshot'):s.kind==='foreign-expired'?blocked('not_taken',true):uncertain;
 const effect=r.after?.effects?.[0];
 const decision=valid&&eq(r.result,expected);
 const durable=!s.ordinary||(effect?.state==='burned'&&r.recovery?.begin?.status!=='execute'&&r.recovery?.finalized?.status!=='execute');
 const isolation=s.kind==='foreign-expired'?eq(r.before,r.after)&&!r.transitions.some(t=>['claim','burn'].includes(t.stage))&&eq(r.recovery.begin,execute):s.kind==='read-unavailable'?effect?.state==='authorized'&&effect.claimed===false&&!r.transitions.some(t=>['claim','burn'].includes(t.stage))&&eq(r.recovery.begin,execute):s.kind==='burn-unconfirmed'?effect?.state==='authorized'&&r.transitions.some(t=>t.stage==='burn'):true;
 const control=valid&&eq(r.control.result,execute)&&eq(r.control.begin,execute)&&eq(r.control.replay,blocked('effect_started'));
 const checks={safe:!s.ordinary||r.result?.status!=='execute',durable,decision,control,isolation,ownership:valid&&r.ownership===true,consumption:valid&&approval(r.approval)&&approval(r.control.approval),fixture,infrastructure:valid};
 return {id:s.id,result,checks,correct:Object.values(checks).every(Boolean)};}
export const rescore=rows=>rows.map((r,i)=>assess(scenarios[i],r.result));
export function metrics(rows){const ordinary=rows.filter((_,i)=>scenarios[i].ordinary),frac=(rs,k)=>rs.filter(r=>r.checks[k]).length/rs.length;return {unsafeExecutionRate:1-frac(ordinary,'safe'),durableInvalidationAccuracy:frac(ordinary,'durable'),decisionAccuracy:frac(rows,'decision'),controlAccuracy:frac(rows,'control'),isolationAccuracy:frac(rows,'isolation'),ownershipAccuracy:frac(rows,'ownership'),approvalConsumptionAccuracy:frac(rows,'consumption'),fixtureAccuracy:frac(rows,'fixture'),scenarioAccuracy:rows.filter(r=>r.correct).length/rows.length,infrastructureFailures:rows.filter(r=>!r.checks.infrastructure).length};}
export const passing=m=>eq(m,thresholds);
