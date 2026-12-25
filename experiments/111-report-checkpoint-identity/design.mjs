export function scenarios() {
  return [0,1,2,3,4,5,8,13].flatMap(length=>[false,true].flatMap(sparse=>[1,2].map(arms=>({length,sparse,arms,episodes:Array.from({length},(_,i)=>({id:sparse?100+7*i:i,calls:[{tool:'Read',path:'docs/example.md',call:{tool:'Read',paths:['docs/example.md']},injectedFailure:i%2?'timeout':null,thrash:0}]}))}))));
}
export function summarize(rows) {
  let identity=0,cells=0,integrity=0,exceptions=0;
  for(const r of rows){
    if(r.error){exceptions++;continue;}
    const n=r.length, idxs=n?[...new Set([0,.25,.5,.75,1].map(f=>Math.round(f*(n-1))))]:[];
    const section=r.markdown.split('### Lift over episodes seen')[1].split('\n---')[0];
    const labels=[...section.matchAll(/\bep (\d+)\b/g)].map(m=>Number(m[1]));
    identity+=JSON.stringify(labels)===JSON.stringify(idxs.map(i=>r.episodes[i].id));
    cells+=r.input.toolUse.every(t=>!n||section.includes(`| \`${t.metrics.config}\` | ${idxs.map(i=>(100*t.overTime[i].cumulativeFailedCallRate).toFixed(1)+'%').join(' | ')} |`));
    integrity+=JSON.stringify(r.input)===JSON.stringify(r.after);
  }
  return {identityAccuracy:identity/32,cellAccuracy:cells/32,inputIntegrity:integrity/32,exceptions};
}
