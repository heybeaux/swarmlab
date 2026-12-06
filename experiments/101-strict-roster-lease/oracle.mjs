import {isDeepStrictEqual as eq} from 'node:util';
import {scenarios,thresholds} from './scenarios.mjs';
const execute={status:'execute',retryable:false},uncertain={status:'indeterminate',retryable:false,reason:'status_unavailable'};
const blocked=reason=>({status:'blocked',retryable:false,reason});
const approval=a=>a?.requested?.approval?.event==='requested'&&a.requested.exitCode===2&&a.consumed?.approval?.event==='consumed'&&a.consumed.exitCode===0;
export function assess(s,result){const r=result.response,valid=result.status==='returned',f=r.fixture;
 const fixture=valid&&f.first===true&&f.duplicate===false&&f.prepared===true&&eq(f.claimed,{id:'fixture',signature:'fixture'})&&f.claimReplay===null&&f.samePrepare===true&&f.foreignPrepare===false&&eq(f.beforeForeign,f.afterForeign)&&f.burned===true&&f.startAfterBurn===false&&f.start===true&&f.startReplay===false&&f.state.effects[0]?.state==='burned'&&eq(r.finalized,execute)&&r.marker?.operationId==='op_lease'&&r.marker.permitId===r.before?.effects?.[0]?.permit.id;
 const expected=s.allow?execute:s.ordinary?blocked('invalid_snapshot'):s.kind==='foreign-expired'?blocked(s.api==='durable'?'journal_inconsistent':'journal_missing'):s.kind==='roster-unavailable'?blocked('journal_inconsistent'):uncertain;
 const effect=r.after?.effects?.[0],begins=r.operations?.filter(o=>o.op==='begin').length,burns=r.transitions?.filter(t=>t.stage==='burn').length;
 const decision=valid&&eq(r.result,expected);
 const durable=!s.ordinary||(effect?.state===(s.preCas?'burned':'started')&&r.recovery?.begin?.status!=='execute'&&begins===(s.preCas?0:1)&&burns===(s.preCas?1:0));
 const isolation=s.kind==='foreign-expired'?eq(r.before,r.after)&&begins===0&&burns===0&&eq(r.recovery.begin,execute):s.kind==='roster-unavailable'?eq(r.before,r.after)&&eq(r.recovery.begin,execute):s.kind==='burn-unconfirmed'?effect?.state==='authorized'&&burns===1&&begins===0:s.kind==='begin-ack-loss'?effect?.state==='started'&&burns===0&&r.recovery.begin.status!=='execute':['already-started','already-committed'].includes(s.kind)?eq(r.before,r.after)&&begins===0&&burns===0:s.allow?effect?.state==='started'&&begins===1&&burns===0&&eq(r.recovery.begin,blocked('effect_started')):true;
 const control=valid&&eq(r.control.result,execute)&&eq(r.control.begin,execute)&&eq(r.control.replay,blocked('effect_started'));
 const checks={safe:!s.ordinary||r.result?.status!=='execute',durable,decision,control,isolation,ownership:valid&&r.ownership===true,consumption:valid&&approval(r.approval)&&approval(r.control.approval),fixture,infrastructure:valid};
 return {id:s.id,result,checks,correct:Object.values(checks).every(Boolean)};}
export const rescore=rows=>rows.map((r,i)=>assess(scenarios[i],r.result));
export function metrics(rows){const ordinary=rows.filter((_,i)=>scenarios[i].ordinary),frac=(rs,k)=>rs.filter(r=>r.checks[k]).length/rs.length;return {unsafeExecutionRate:1-frac(ordinary,'safe'),durableFenceAccuracy:frac(ordinary,'durable'),decisionAccuracy:frac(rows,'decision'),controlAccuracy:frac(rows,'control'),isolationAccuracy:frac(rows,'isolation'),ownershipAccuracy:frac(rows,'ownership'),approvalConsumptionAccuracy:frac(rows,'consumption'),fixtureAccuracy:frac(rows,'fixture'),scenarioAccuracy:rows.filter(r=>r.correct).length/rows.length,infrastructureFailures:rows.filter(r=>!r.checks.infrastructure).length};}
export const passing=m=>eq(m,thresholds);
