// Diagnostic only, added 2026-12-25 after observations. NOT part of the frozen Spec 99 design and
// NOT admitted evidence: nothing here is scored, and it never changes the exp93 pass/fail outcome.
//
// The frozen parent kills a child 1500 ms after `ready`, so a watchdog row carries no elapsed time.
// This forks the same unmodified child.mjs with the same heap limit and environment, but lets the
// evaluation finish (60 s ceiling), so a slow machine reports how long the frozen cases really take.
// It also times the bare V8 work (64 x String.prototype.includes over the same 128 MiB string) with
// no Aegis code involved, to show how much of the evaluation time is the literal scan itself.
import {fork,execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {cpus,totalmem,loadavg} from 'node:os';
import {scenarios} from '../scenarios.mjs';
if(!process.env.AEGIS_REPO)throw Error('AEGIS_REPO required');
const repo=resolve(process.env.AEGIS_REPO),root=join(import.meta.dirname,'..'),passes=Number(process.env.EXP93_DIAG_PASSES??2);
const run=s=>new Promise(done=>{let response,ready=false;const child=fork(join(root,'child.mjs'),[s.id],{execArgv:['--max-old-space-size=512'],env:{PATH:process.env.PATH,HOME:process.env.HOME,AEGIS_DIST:join(repo,'packages/aegis/dist/index.js')},stdio:['ignore','ignore','pipe','ipc']});let stderr='';child.stderr.on('data',d=>stderr=(stderr+d).slice(-2000));const timer=setTimeout(()=>child.kill('SIGKILL'),90000);child.on('message',m=>{if(m.type==='ready'){ready=true;child.send({type:'start'});}if(m.type==='result')response=m.response;});child.on('close',(code,signal)=>{clearTimeout(timer);done({id:s.id,kind:s.kind,length:s.length,ready,exitCode:code,signal,elapsedMs:response?.elapsedMs??null,action:response?.evaluation?.action??null,hits:response?.evaluation?.matches?.map(h=>h.id)??null,error:response?.error??null,stderr});});});
const rawScan=()=>JSON.parse(execFileSync(process.execPath,['--max-old-space-size=512','-e',`const v='q'.repeat(134217728);v.charCodeAt(v.length-1);const p=Array.from({length:64},(_,i)=>'q'.repeat(255)+'Z'+i);const t=performance.now();let hit=0;for(const x of p)if(v.includes(x))hit++;console.log(JSON.stringify({rawIncludes64Ms:performance.now()-t,hit}))`],{encoding:'utf8'}));
const out={diagnostic:'exp93-uncensored-timing',admittedEvidence:false,frozenLimitMs:1500,node:process.version,platform:process.platform,arch:process.arch,cpu:cpus()[0]?.model,cores:cpus().length,totalMemGiB:+(totalmem()/2**30).toFixed(1),loadavgStart:loadavg(),passes:[]};
for(let i=0;i<passes;i++){const rows=[];for(const s of scenarios)rows.push(await run(s));out.passes.push({rows,raw:rawScan()});}
out.loadavgEnd=loadavg();
const heavy=out.passes.flatMap(p=>p.rows).filter(r=>r.length===134217728&&r.elapsedMs>100).map(r=>r.elapsedMs);
out.summary={heavyObservations:heavy.length,heavyMinMs:Math.min(...heavy),heavyMaxMs:Math.max(...heavy),rawIncludes64Ms:out.passes.map(p=>p.raw.rawIncludes64Ms),smallPairedMs:out.passes.flatMap(p=>p.rows).filter(r=>r.kind==='paired').map(r=>r.elapsedMs)};
console.log(JSON.stringify(out,null,1));
