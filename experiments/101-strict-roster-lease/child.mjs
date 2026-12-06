import {createHash} from 'node:crypto';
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
function callFor(s){return {...(s.tool==='process'?h.openClawToolCall({toolName:'process',params:{action:'write',sessionId:'session-1',data:'safe'},processTarget:target}):{tool:'Bash',command:'pwd',content:'REVIEW'}),approvalProvenance:{actorId:'root',sessionId:'agent-session',workspaceId:'lab',taskIntentId:s.task??'strict-roster-lease',authorizationDigest:'epoch-1',grantScope:'exact_session'},approvalDelegation:{effectiveConsumerId:'root',declaredScope:'none',maxDepth:0,links:[{actorId:'root',authorityLevel:1,verified:true,revoked:false}],revoked:false,revocationChecked:true,structurallyValid:true}};}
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



// Authenticated authority fixture. Each read returns independent plain data; the
// journal revision is exposed consistently. The real package validates all fields.
function authority(st,op){
 const ids=['witness-a','witness-b'];
 const digest=`sha256:${createHash('sha256').update(JSON.stringify({minimumRequiredAuthorities:2,operationId:op,requiredAuthorityIds:ids,rosterEpoch:1})).digest('hex')}`;
 return {...st.store,
  async readEffect(id){const e=await st.store.readEffect(id);return e&&{...e,revision:1};},
  async readEffectRevision(){return 1;},
  async readEffectRevisionCheckpoint(){return {operationId:op,revision:1,verified:true};},
  async readEffectRevisionCheckpoints(){return ids.map(authorityId=>({authorityId,operationId:op,revision:1,verified:true,historyDigest:digest}));},
  async readEffectRevisionWitnessSet(){return {operationId:op,requiredAuthorityIds:[...ids],minimumRequiredAuthorities:2,verified:true};},
  async readEffectRevisionWitnessRoster(){return {operationId:op,requiredAuthorityIds:[...ids],minimumRequiredAuthorities:2,rosterEpoch:1,rosterDigest:digest,verified:true};}
 };
}
function policy(){let marker;return {
 async bindStrictRosterPolicy(_op,value){if(marker)return false;marker=structuredClone(value);return true;},
 async readStrictRosterPolicy(){return marker&&structuredClone(marker);}
};}
const invoke=(s,f,op,adapter,ps,options)=>s.api==='continuity'
 ?h.beginStrictRosterContinuityExecutionEffect(f.permit,f.clean,op,adapter,h.createStrictRosterContinuityContext(),options)
 :h.beginDurableStrictRosterPolicyExecutionEffect(f.permit,f.clean,op,adapter,ps,options);
async function run(s){const dir=mkdtempSync(join(tmpdir(),'aegis-exp101-'));try{
 const f=await setup(s,dir),st=f.st,op='op_lease';
 const subject=s.kind==='foreign-expired'?await setup({...s,task:'foreign'},join(dir,'foreign'),st,'foreign'):f;
 const finalized=await h.finalizeExecutionPermitWithEffectJournal(subject.permit,subject.clean,op,st.store);
 const cleanAdapter=authority(st,op),ps=policy();
 const marker=await h.selectDurableStrictRosterPolicy(subject.permit,subject.clean,op,ps);
 let clock=['entry-expired','burn-unconfirmed','foreign-expired'].includes(s.kind)?201:100,throws=false,stage='entry',rosters=0,markers=0;
 const clockReads=[],transitions=[];
 const now=()=>{clockReads.push({stage,value:throws?'throws':Number.isFinite(clock)?clock:String(clock)});if(throws)throw Error('clock unavailable');return clock;};
 const options=s.kind==='legacy'?undefined:{validUntilMs:200,nowMs:now};
 let expectedDeadline=options?.validUntilMs,expectedNow=options?.nowMs;
 const before=st.state(),entry=structuredClone({permit:f.permit,current:f.clean});st.operations.length=0;
 function record(){transitions.push({stage,clock:Number.isFinite(clock)?clock:String(clock)});}
 const adapter={...cleanAdapter,
  async readEffect(id){stage='journal-read';if(s.kind==='pre-roster-restore')clock=100;record();return cleanAdapter.readEffect(id);},
  async readEffectRevisionWitnessRoster(id){rosters++;stage=`roster-${rosters}`;
   if(rosters===1){
    if(['pre-roster-expired','pre-roster-restore','pre-options-replaced'].includes(s.kind))clock=201;
    if(s.kind==='pre-roster-rollback')clock=99;
    if(s.kind==='pre-roster-clock-throws')throws=true;
    if(s.kind==='pre-options-replaced'){options.validUntilMs=1000;options.nowMs=()=>0;expectedDeadline=1000;expectedNow=options.nowMs;}
    if(s.kind==='pre-marker-restore')clock=100;
   }
   if(rosters===4){
    if(s.kind==='fresh')clock=150;
    if(s.kind==='boundary')clock=200;
    if(['legacy','post-roster-expired'].includes(s.kind))clock=201;
    if(s.kind==='post-roster-clock-nan')clock=NaN;
    if(s.kind==='post-marker-restore')clock=100;
   }
   record();if(rosters===1&&s.kind==='roster-unavailable')throw Error('unavailable');return cleanAdapter.readEffectRevisionWitnessRoster(id);
  },
  async beginEffect(id){stage='begin';const r=await cleanAdapter.beginEffect(id);if(s.kind==='inner-start-expired')clock=201;record();return r;},
  async burnEffect(id){stage='burn';record();if(s.kind==='burn-unconfirmed')return false;return cleanAdapter.burnEffect(id);}
 };
 const policyAdapter={...ps,async readStrictRosterPolicy(id){markers++;stage=`marker-${markers}`;
  if(markers===1&&['pre-marker-expired','pre-marker-restore'].includes(s.kind))clock=201;
  if(markers===2&&['post-marker-expired','post-marker-restore'].includes(s.kind))clock=201;
  record();return ps.readStrictRosterPolicy(id);
 }};
 const result=await invoke(s,f,op,adapter,policyAdapter,options);
 const after=st.state(),operations=structuredClone(st.operations);
 const ownership=same(entry,{permit:f.permit,current:f.clean})&&!Object.isFrozen(f.permit)&&!Object.isFrozen(f.clean)&&(!options||(!Object.isFrozen(options)&&options.validUntilMs===expectedDeadline&&options.nowMs===expectedNow));
 const recoveryBegin=await h.beginExecutionEffect(subject.permit,subject.clean,op,cleanAdapter);
 const control=await setup({...s,task:'paired-control'},join(dir,'control'));
 const controlResult=await h.finalizeExecutionPermitWithEffectJournal(control.permit,control.clean,'op_control',control.st.store);
 const cps=policy(),ca=authority(control.st,'op_control');await h.selectDurableStrictRosterPolicy(control.permit,control.clean,'op_control',cps);
 const controlBegin=await invoke(s,control,'op_control',ca,cps);
 const controlReplay=await invoke(s,control,'op_control',ca,cps);
 return {approval:f.approval,permit:f.permit,finalized,marker,entry,before,result,after,operations,transitions,clockReads,ownership,recovery:{begin:recoveryBegin,after:st.state()},control:{approval:control.approval,result:controlResult,begin:controlBegin,replay:controlReplay},fixture:await fixture()};
 }finally{rmSync(dir,{recursive:true,force:true});}}
const rows=[];for(const s of scenarios){try{rows.push({id:s.id,status:'returned',response:await run(s)});}catch(error){rows.push({id:s.id,status:'error',response:{error:String(error)}});}}console.log(JSON.stringify(rows));
