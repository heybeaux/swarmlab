import {pathToFileURL} from 'node:url';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {isDeepStrictEqual as same} from 'node:util';
import {scenarios} from './scenarios.mjs';
const root=process.env.AEGIS_REPO;
const {evaluate,loadPack}=await import(pathToFileURL(`${root}/packages/aegis/dist/index.js`));
const h=await import(pathToFileURL(`${root}/packages/aegis-hook/dist/index.js`));
const rules=loadPack({packId:'lab',version:'1',rules:[{id:'lab.review',category:'secrets',severity:'high',description:'control review',appliesTo:['*'],match:{kind:'substring',target:'content',pattern:'REVIEW'}}]});
const target={hostId:'host-A',sessionId:'session-1',generationId:'generation-1',verified:true};
function callFor(s){return {...(s.tool==='process'?h.openClawToolCall({toolName:'process',params:{action:'write',sessionId:'session-1',data:'safe'},processTarget:target}):{tool:'Bash',command:'pwd',content:'REVIEW'}),approvalProvenance:{actorId:'root',sessionId:'agent-session',workspaceId:'lab',taskIntentId:s.task??'begin-lease',authorizationDigest:'epoch-1',grantScope:'exact_session'},approvalDelegation:{effectiveConsumerId:'root',declaredScope:'none',maxDepth:0,links:[{actorId:'root',authorityLevel:1,verified:true,revoked:false}],revoked:false,revocationChecked:true,structurallyValid:true}};}
const decision=d=>({exitCode:d.exitCode,approval:d.approval??null});
const deferred=()=>{let resolve;const promise=new Promise(r=>{resolve=r;});return {promise,resolve};};
// Storage mechanics only: no authorization validation or Aegis policy.
function storage(){
 const ready=new Map(),effects=new Map(),issued=new Set(),operations=[];
 let hook=async()=>{},claimFails=false,burnFailure=null,ackLoss=false;
 const clone=v=>v===undefined?undefined:structuredClone(v);
 const state=()=>({ready:[...ready.values()].map(clone),effects:[...effects.values()].map(clone),issued:[...issued].sort()});
 const store={
  async create(r){operations.push({op:'create',record:clone(r)});if(ready.has(r.id))return false;issued.add(r.id);ready.set(r.id,clone(r));return true;},
  async createOnce(r){operations.push({op:'createOnce',record:clone(r)});if(issued.has(r.id))return false;issued.add(r.id);ready.set(r.id,clone(r));return true;},
  async take(id){const r=ready.get(id);ready.delete(id);return clone(r);},
  async prepareEffect(id,operationId){operations.push({op:'prepare',id,operationId});await hook('prepare');const existing=effects.get(operationId);if(existing)return existing.permit.id===id;const r=ready.get(id);if(!r)return false;ready.delete(id);effects.set(operationId,{operationId,permit:clone(r),state:'authorized',claimed:false});if(ackLoss)throw Error('ack lost after commit');return true;},
  async claimPreparedEffect(operationId){operations.push({op:'claim',operationId});await hook('claim');if(claimFails)throw Error('claim unavailable before commit');const e=effects.get(operationId);if(!e||e.claimed||e.state!=='authorized')return; e.claimed=true;return clone(e.permit);},
  async readEffect(operationId){operations.push({op:'read',operationId});await hook('read');return clone(effects.get(operationId));},
  async burnEffect(operationId){operations.push({op:'burn',operationId});await hook('burn');if(burnFailure==='throws')throw Error('burn unavailable');if(burnFailure==='false')return false;const e=effects.get(operationId);if(!e||e.state==='committed'||e.state==='started')return false;e.state='burned';return true;},
  async beginEffect(operationId){operations.push({op:'begin',operationId});await hook('begin');const e=effects.get(operationId);if(!e||!e.claimed||e.state!=='authorized')return false;e.state='started';return true;},
  async commitEffect(operationId){const e=effects.get(operationId);if(!e||e.state!=='started')return false;e.state='committed';return true;},
 };
 return {store,state,operations,setHook:f=>{hook=f;},configure:o=>{claimFails=o.claimFails??false;burnFailure=o.burnFailure??null;ackLoss=o.ackLoss??false;}};
}
async function fixture(){
 const a=storage(),r={id:'fixture',signature:'fixture'},s=a.store;
 const first=await s.createOnce(r),duplicate=await s.createOnce(r);r.signature='caller-change';
 const prepared=await s.prepareEffect('fixture','op_fixture'),claimed=await s.claimPreparedEffect('op_fixture'),claimReplay=await s.claimPreparedEffect('op_fixture')??null;
 const samePrepare=await s.prepareEffect('fixture','op_fixture'),beforeForeign=a.state(),foreignPrepare=await s.prepareEffect('other','op_fixture'),afterForeign=a.state();
 const burned=await s.burnEffect('op_fixture'),startAfterBurn=await s.beginEffect('op_fixture');
 const b=storage();await b.store.createOnce({id:'start'});await b.store.prepareEffect('start','op_start');await b.store.claimPreparedEffect('op_start');
 const start=await b.store.beginEffect('op_start'),startReplay=await b.store.beginEffect('op_start');
 return {first,duplicate,prepared,claimed,claimReplay,samePrepare,foreignPrepare,beforeForeign,afterForeign,burned,startAfterBurn,start,startReplay,state:a.state()};
}
async function setup(s,dir,st=storage(),issuance='issuance-1'){
 const call=callFor(s),evaluation=evaluate(call,rules),requested=decision(h.decide(evaluation,{call,approvalDir:dir}));
 h.approvePending(requested.approval.id,dir);
 const consumed=decision(h.decide(evaluation,{call,approvalDir:dir})),id=consumed.approval.id;
 const clean={approvalId:id,authorizationDigest:'epoch-1',effectiveConsumerId:'root',links:[{actorId:'root',authorityLevel:1,verified:true,revoked:false}],revoked:false,revocationChecked:true,structurallyValid:true,...(s.tool==='process'?{processTarget:structuredClone(target)}:{})};
 const permit=await h.createExecutionPermitWithStore(call,evaluation,id,st.store,{requireAtomicIssuance:true,issuanceId:issuance});

 return {call,evaluation,approval:{requested,consumed},clean,st,permit};
}


const execute={status:'execute',retryable:false};
async function run(s){const dir=mkdtempSync(join(tmpdir(),'aegis-exp100-'));try{
 const f=await setup(s,dir),st=f.st,op='op_lease';
 let foreign=null;
 if(s.kind==='foreign-expired')foreign=await setup({...s,task:'foreign'},join(dir,'foreign'),st,'foreign');
 const subject=foreign??f;
 const finalized=await h.finalizeExecutionPermitWithEffectJournal(subject.permit,subject.clean,op,st.store,{validUntilMs:200,nowMs:()=>100});
 if(['already-started','already-committed'].includes(s.kind))await h.beginExecutionEffect(f.permit,f.clean,op,st.store);
 if(s.kind==='already-committed')await st.store.commitEffect(op);
 let clock=['expired-entry','burn-unconfirmed','foreign-expired','already-started','already-committed'].includes(s.kind)?201:100,throws=false,stage='entry',reads=0;
 const clockReads=[],transitions=[];
 const now=()=>{clockReads.push({stage,value:throws?'throws':Number.isFinite(clock)?clock:String(clock)});if(throws)throw Error('clock unavailable');return clock;};
 const options=s.kind==='legacy'?undefined:{validUntilMs:s.kind==='deadline-invalid'?NaN:200,nowMs:now};
 let expectedDeadline=options?.validUntilMs,expectedNow=options?.nowMs;
 const before=st.state(),entry=structuredClone({permit:f.permit,current:f.clean});st.operations.length=0;
 const adapter={...st.store,
  async readEffect(operationId){reads++;stage=reads===1?'read':'post-read';
   if(reads===1&&s.kind==='read-expired')clock=201;
   if(reads===1&&s.kind==='read-regressed')clock=99;
   if(reads===2&&s.kind==='post-read-expired')clock=201;
   if(reads===2&&s.kind==='begin-restore')clock=100;
   transitions.push({stage,clock:Number.isFinite(clock)?clock:String(clock)});
   if(s.kind==='read-unavailable')throw Error('unavailable');return st.store.readEffect(operationId);},
  async beginEffect(operationId){stage='begin';const underlying=await st.store.beginEffect(operationId);
   if(s.kind==='fresh')clock=150;else if(s.kind==='boundary')clock=200;
   else if(['legacy','begin-expired','begin-restore','deadline-expanded','clock-replaced','begin-ack-loss'].includes(s.kind))clock=201;
   else if(s.kind==='begin-nan')clock=NaN;else if(s.kind==='begin-throws-clock')throws=true;
   if(s.kind==='deadline-expanded'){options.validUntilMs=1000;expectedDeadline=1000;}
   if(s.kind==='clock-replaced'){options.nowMs=()=>0;expectedNow=options.nowMs;}
   transitions.push({stage,underlying,clock:Number.isFinite(clock)?clock:String(clock)});
   if(s.kind==='begin-ack-loss')throw Error('lost after start');return underlying;},
  async burnEffect(operationId){stage='burn';transitions.push({stage});if(s.kind==='burn-unconfirmed')return false;return st.store.burnEffect(operationId);}
 };
 const result=await h.beginExecutionEffect(f.permit,f.clean,op,adapter,options);
 const after=st.state(),operations=structuredClone(st.operations),ownership=same(entry,{permit:f.permit,current:f.clean})&&!Object.isFrozen(f.permit)&&!Object.isFrozen(f.clean)&&(!options||(!Object.isFrozen(options)&&Object.is(options.validUntilMs,expectedDeadline)&&options.nowMs===expectedNow));
 const recoveryBegin=await h.beginExecutionEffect(subject.permit,subject.clean,op,st.store);
 const control=await setup({...s,task:'paired-control'},join(dir,'control'));
 const controlResult=await h.finalizeExecutionPermitWithEffectJournal(control.permit,control.clean,'op_control',control.st.store);
 const controlBegin=await h.beginExecutionEffect(control.permit,control.clean,'op_control',control.st.store);
 const controlReplay=await h.beginExecutionEffect(control.permit,control.clean,'op_control',control.st.store);
 return {approval:f.approval,permit:f.permit,finalized,entry,before,result,after,operations,transitions,clockReads,ownership,recovery:{begin:recoveryBegin,after:st.state()},control:{approval:control.approval,result:controlResult,begin:controlBegin,replay:controlReplay},fixture:await fixture()};
 }finally{rmSync(dir,{recursive:true,force:true});}}
const rows=[];for(const s of scenarios){try{rows.push({id:s.id,status:'returned',response:await run(s)});}catch(error){rows.push({id:s.id,status:'error',response:{error:String(error)}});}}console.log(JSON.stringify(rows));
