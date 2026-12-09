import {pathToFileURL} from 'node:url';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {isDeepStrictEqual as same} from 'node:util';
import {createHash} from 'node:crypto';
import {scenarios} from './scenarios.mjs';
const root=process.env.AEGIS_REPO;
const {evaluate,loadPack}=await import(pathToFileURL(`${root}/packages/aegis/dist/index.js`));
const h=await import(pathToFileURL(`${root}/packages/aegis-hook/dist/index.js`));
const rules=loadPack({packId:'lab',version:'1',rules:[{id:'lab.review',category:'secrets',severity:'high',description:'control review',appliesTo:['*'],match:{kind:'substring',target:'content',pattern:'REVIEW'}}]});
const target={hostId:'host-A',sessionId:'session-1',generationId:'generation-1',verified:true};
function callFor(s){return {...(s.tool==='process'?h.openClawToolCall({toolName:'process',params:{action:'write',sessionId:'session-1',data:'safe'},processTarget:target}):{tool:'Bash',command:'pwd',content:'REVIEW'}),approvalProvenance:{actorId:'root',sessionId:'agent-session',workspaceId:'lab',taskIntentId:s.task??'borrowed-compact-proof',authorizationDigest:'epoch-1',grantScope:'exact_session'},approvalDelegation:{effectiveConsumerId:'root',declaredScope:'none',maxDepth:0,links:[{actorId:'root',authorityLevel:1,verified:true,revoked:false}],revoked:false,revocationChecked:true,structurallyValid:true}};}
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
const clone=v=>structuredClone(v);
const operationId='op_borrowed_proof',receiptDigest=`sha256:${'a'.repeat(64)}`;
const digest=v=>`sha256:${createHash('sha256').update(JSON.stringify(v)).digest('hex')}`;
function seal(p,record){record.checkpointDigest=digest({approvalId:p.approvalId,operationId:record.operationId,outcome:record.outcome,permitId:p.id,receiptDigest:record.receiptDigest,terminalRevision:record.terminalRevision});return record;}
function proof(p,outcome){return seal(p,{operationId,status:'retirement_compacted',outcome,receiptDigest,terminalRevision:3,verified:true});}
function authorities(record){const {status,...fields}=record;return ['authority-A','authority-B'].map(authorityId=>({authorityId,...clone(fields)}));}
function mutate(p,record,mode){
 if(mode==='equivalent')Object.assign(record,clone(record));
 if(mode.startsWith('outcome-')){record.outcome=record.outcome==='committed'?'failed':'committed';seal(p,record);}
 if(mode.startsWith('receipt-')){record.receiptDigest=`sha256:${'b'.repeat(64)}`;seal(p,record);}
 if(mode.startsWith('revision-')){record.terminalRevision=4;seal(p,record);}
 if(mode==='verified-original')record.verified=false;
 if(mode==='operation-original')record.operationId='op_other';
 if(mode==='status-original')record.status='invalid';
}
async function invoke(s,entry,canonical,{detached=false,clean=false,verb='resolve'}={}){
 const permit=clone(entry),transport=clone(canonical),calls=[];let expected=clone(transport),authorityRecords=[];
 const before=clone(canonical);
 const store={async readStrictRosterPolicy(op){calls.push({phase:'read',value:clone(transport)});return op===operationId?(detached?clone(transport):transport):undefined;},
 async readCompactRetirementCheckpointAuthorities(op){
  await Promise.resolve();if(!clean)mutate(permit,transport,s.mode);expected=clone(transport);
  let attested=clone(canonical);
  if(!clean&&s.mode.endsWith('-changed'))attested=clone(transport);
  if(!clean&&s.mode==='stable-conflict')mutate(permit,attested,'outcome-changed');
  authorityRecords=authorities(attested);calls.push({phase:'authority',transport:clone(transport),authorities:clone(authorityRecords)});
  if(!clean&&s.mode==='outage')throw Error('authority unavailable');
  return op===operationId?clone(authorityRecords):undefined;
 }};
 const name=s.route==='explicit'?'MultiAuthorityCompacted':'Compacted';
 const result=await h[`${verb}${name}DurableStrictRosterPolicyExecutionEffect`](permit,operationId,store);
 return {result,calls,before,after:clone(canonical),transport:clone(transport),expected,authorityRecords,
 ownership:same(permit,entry)&&same(transport,expected)&&!Object.isFrozen(permit)&&!Object.isFrozen(transport),detached};
}
async function run(s){const dir=mkdtempSync(join(tmpdir(),'aegis-exp104-'));try{
 const a=await setup(s,dir),canonical=proof(a.permit,s.outcome);
 const observed=await invoke(s,a.permit,canonical),diagnostic=await invoke(s,a.permit,canonical,{detached:true});
 const control=await invoke(s,a.permit,canonical,{clean:true}),begin=await invoke(s,a.permit,canonical,{verb:'begin'}),recovery=await invoke(s,a.permit,canonical,{clean:true});
 return {approval:a.approval,permit:a.permit,canonical,observed,diagnostic,control,begin,recovery,fixture:await fixture()};
 }finally{rmSync(dir,{recursive:true,force:true});}}
const rows=[];for(const s of scenarios){try{rows.push({id:s.id,status:'returned',response:await run(s)});}catch(error){rows.push({id:s.id,status:'error',response:{error:String(error)}});}}console.log(JSON.stringify(rows));
