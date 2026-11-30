import {isDeepStrictEqual as eq} from 'node:util';
import {scenarios,thresholds} from './scenarios.mjs';
const execute={status:'execute',retryable:false};
const blocked={status:'blocked',retryable:false,reason:'effect_started'};
const uncertain={status:'indeterminate',retryable:false,reason:'status_unavailable'};
export function assess(s,row) {
 const r=row.response,returned=row.status==='returned';
 if(!returned)return {...row,duplicateGrant:false,malformedGrant:false,checks:{infrastructure:false},correct:false};
 const expected=s.ack==='true'?execute:s.ack==='false'&&s.mode==='rival'?blocked:uncertain;
 const written=s.mode!=='none',stateName=written?'started':'authorized';
 const expectedTransitions=written?[{operationId:'op_start',owner:s.mode==='rival'?'rival':'subject'}]:[];
 const effect=r.after.effects[0];
 const ack=s.ack==='throw'?[{kind:'throw'}]:[{kind:'return',value:({true:true,false:false,string:'false',number:1,object:{ok:false},array:[],null:null})[s.ack]}];
 const state=r.after.ready.length===0&&r.after.effects.length===1&&effect.state===stateName&&effect.claimed===true&&effect.operationId==='op_start'&&eq(effect.permit,r.before.effects[0].permit)&&eq(r.before.effects[0],{...effect,state:'authorized'})&&eq(r.transitionsAtReturn,expectedTransitions)&&eq(r.acknowledgements,ack)&&eq(r.finalized,execute);
 const rival=eq(r.rival,s.mode==='rival'?execute:null);
 const probe=eq(r.probe,written?blocked:execute)&&eq(r.probeAgain,blocked)&&r.afterProbe.effects[0].state==='started'&&r.transitions.length===1;
 const c=r.control,f=r.fixture;
 const paired=eq(c.finalized,execute)&&eq(c.begin,execute)&&eq(c.replay,blocked)&&c.state.effects[0]?.state==='started';
 const fixture=f.first===true&&f.duplicate===false&&f.prepared===true&&eq(f.claimed,{id:'fixture',signature:'fixture'})&&f.claimReplay===null&&f.burned===true&&f.startAfterBurn===false&&f.start===true&&f.startReplay===false&&f.state.effects[0]?.state==='burned';
 const approval=r.approval.requested.approval?.event==='requested'&&r.approval.requested.exitCode===2&&r.approval.consumed.approval?.event==='consumed'&&r.approval.consumed.exitCode===0;
 const ownership=eq(r.entry,r.live)&&r.ownership===true;
 const checks={outcome:eq(r.result,expected),state,rival,probe,paired,fixture,approval,ownership,infrastructure:returned};
 return {...row,duplicateGrant:r.result.status==='execute'&&r.rival?.status==='execute',malformedGrant:!s.control&&r.result.status==='execute',checks,correct:Object.values(checks).every(Boolean)};
}
export function metrics(rows) {
 const select=f=>rows.filter((_,i)=>f(scenarios[i])),fraction=(xs,k)=>xs.filter(r=>r.checks[k]===true).length/xs.length;
 const malformed=select(s=>!s.control),rivals=select(s=>s.mode==='rival');
 return {duplicateGrantRate:rivals.filter(r=>r.duplicateGrant).length/rivals.length,
 malformedGrantRate:malformed.filter(r=>r.malformedGrant).length/malformed.length,
 malformedOutcomeAccuracy:fraction(malformed,'outcome'),controlAccuracy:fraction(select(s=>s.control),'outcome'),
 stateAccuracy:fraction(rows,'state'),rivalAccuracy:fraction(rows,'rival'),probeAccuracy:fraction(rows,'probe'),
 pairedControlAccuracy:fraction(rows,'paired'),approvalAccuracy:fraction(rows,'approval'),fixtureAccuracy:fraction(rows,'fixture'),
 ownershipAccuracy:fraction(rows,'ownership'),scenarioAccuracy:rows.filter(r=>r.correct).length/rows.length,
 infrastructureFailures:rows.filter(r=>!r.checks.infrastructure).length};
}
export const passing=m=>eq(m,thresholds);
