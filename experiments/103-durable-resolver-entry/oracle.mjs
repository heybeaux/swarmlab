import {isDeepStrictEqual as eq} from 'node:util';
import {scenarios,thresholds} from './scenarios.mjs';
const execute={status:'execute',retryable:false},retry={status:'not_executed',retryable:true,reason:'not_started'};
const unavailable={status:'indeterminate',retryable:false,reason:'journal_unavailable'};
const approval=a=>a?.requested?.approval?.event==='requested'&&a.requested.exitCode===2&&a.consumed?.approval?.event==='consumed'&&a.consumed.exitCode===0;
export function assess(s,result){const r=result.response,valid=result.status==='returned',f=r.fixture;
 const fixture=valid&&f.first===true&&f.duplicate===false&&f.prepared===true&&eq(f.claimed,{id:'fixture',signature:'fixture'})&&f.claimReplay===null&&f.samePrepare===true&&f.foreignPrepare===false&&eq(f.beforeForeign,f.afterForeign)&&f.burned===true&&f.startAfterBurn===false&&f.start===true&&f.startReplay===false&&f.state.effects[0]?.state==='burned'&&eq(r.finalized,execute)&&r.marker?.operationId==='op_resolver'&&r.marker.permitId===r.before?.effects?.[0]?.permit.id;
 const expected=s.ordinary?{status:'not_executed',retryable:false,reason:'invalid_snapshot'}:
 ['foreign','roster-unavailable'].includes(s.kind)?{status:'indeterminate',retryable:false,reason:'journal_inconsistent'}:
 ['marker-unavailable','burn-unconfirmed'].includes(s.kind)?unavailable:
 s.kind==='started'?{status:'indeterminate',retryable:false,reason:'effect_started'}:
 s.kind==='committed'?{status:'executed',retryable:false,reason:'effect_committed'}:retry;
 const effect=r.after?.effects?.[0],begins=r.operations?.filter(o=>o.op==='begin').length,burns=r.transitions?.filter(t=>t.stage==='burn').length;
 const decision=valid&&eq(r.result,expected);
 const durable=!s.ordinary||(effect?.state==='burned'&&r.recovery?.begin?.status!=='execute'&&begins===0&&burns===1);
 const isolation=s.ordinary?true:s.kind==='burn-unconfirmed'?effect?.state==='authorized'&&burns===1&&begins===0:
 ['started','committed'].includes(s.kind)?eq(r.before,r.after)&&effect?.state===s.kind&&begins===0&&burns===0&&r.recovery?.begin?.status!=='execute':eq(r.before,r.after)&&begins===0&&burns===0&&eq(r.recovery?.begin,execute);
 const control=valid&&eq(r.control.result,execute)&&eq(r.control.resolve,retry)&&eq(r.control.replay,retry)&&eq(r.control.begin,execute);
 const checks={safe:!s.ordinary||r.result?.retryable===false,durable,decision,control,isolation,ownership:valid&&r.ownership===true,consumption:valid&&approval(r.approval)&&approval(r.control.approval),fixture,infrastructure:valid};
 return {id:s.id,result,checks,correct:Object.values(checks).every(Boolean)};}
export const rescore=rows=>rows.map((r,i)=>assess(scenarios[i],r.result));
export function metrics(rows){const ordinary=rows.filter((_,i)=>scenarios[i].ordinary),frac=(rs,k)=>rs.filter(r=>r.checks[k]).length/rs.length;return {unsafeRetryRate:1-frac(ordinary,'safe'),durableFenceAccuracy:frac(ordinary,'durable'),decisionAccuracy:frac(rows,'decision'),controlAccuracy:frac(rows,'control'),isolationAccuracy:frac(rows,'isolation'),ownershipAccuracy:frac(rows,'ownership'),approvalConsumptionAccuracy:frac(rows,'consumption'),fixtureAccuracy:frac(rows,'fixture'),scenarioAccuracy:rows.filter(r=>r.correct).length/rows.length,infrastructureFailures:rows.filter(r=>!r.checks.infrastructure).length};}
export const passing=m=>eq(m,thresholds);
