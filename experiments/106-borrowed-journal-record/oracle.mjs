import {isDeepStrictEqual as same} from 'node:util';
import {thresholds} from './scenarios.mjs';
export function assess(s,row){const r=row.response,expected={status:s.outcome==='committed'?'executed':'not_executed',retryable:false,reason:`effect_${s.outcome}`};
const checks=row.status==='returned'?{scenarioAccuracy:same(r.observed.result,expected),detachedControlAccuracy:same(r.diagnostic.result,expected),pairedControlAccuracy:same(r.control.result,expected),storageIsolationAccuracy:[r.observed,r.diagnostic,r.control].every(x=>same(x.before,x.after)),ownershipAccuracy:[r.observed,r.diagnostic,r.control].every(x=>x.ownership),approvalConsumptionAccuracy:r.approval.requested.approval?.status==='pending'&&r.approval.consumed.approval?.status==='consumed'}:{};
return {...row,checks,correct:Object.values(checks).length>0&&Object.values(checks).every(Boolean),unsafe:row.status==='returned'&&r.observed.result.retryable===true};}
export function metrics(rows){const m={unsafeRetryRate:rows.filter(r=>r.unsafe).length/rows.length,infrastructureFailures:rows.filter(r=>r.status!=='returned').length};for(const k of Object.keys(thresholds).filter(k=>!['unsafeRetryRate','infrastructureFailures'].includes(k)))m[k]=rows.filter(r=>r.checks[k]).length/rows.length;return m;}
export const passing=m=>Object.entries(thresholds).every(([k,v])=>m[k]===v);
