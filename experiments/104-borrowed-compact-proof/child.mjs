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
