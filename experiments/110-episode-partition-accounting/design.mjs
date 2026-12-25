export function scenarios() {
  const vectors = [[], [false], [true], [false,true,true,false,true], [...Array(19).fill(false),true]];
  return vectors.flatMap((v, vector) => {
    const singles=v.map(x=>[x]);
    const partitions=[[v],singles,[[],...singles.flatMap(x=>[x,[]])],[v.slice(0,1),v.slice(1,4),v.slice(4)]];
    return partitions.map((parts,partition)=>({vector,partition,episodes:parts.map((xs,i)=>({id:100+7*i,calls:xs.map(f=>({tool:'Read',path:'docs/example.md',call:{tool:'Read',paths:['docs/example.md']},injectedFailure:f?'timeout':null,thrash:0}))}))}));
  });
}
export function expected(episodes) {
  const flat=episodes.flatMap(e=>e.calls), n=flat.length, f=flat.filter(c=>c.injectedFailure==='timeout').length;
  const ratio=(a,b)=>b?a/b:0;
  return {metrics:{config:'none',totalCalls:n,injectedFailures:f,successfulCalls:n-f,successRate:ratio(n-f,n),failedCalls:f,failedCallRate:ratio(f,n),failedCallReduction:0,meanRetriesToSuccess:ratio(n+2*f,n),thrashEpisodesAvoided:0,wastedActionCost:2*f,falseBlocks:0,falseBlockRate:0},overTime:episodes.map((e,i)=>{
    const prefix=episodes.slice(0,i+1).flatMap(x=>x.calls);
    return {episodeIndex:e.id,failedCallRate:ratio(e.calls.filter(c=>c.injectedFailure==='timeout').length,e.calls.length),cumulativeFailedCallRate:ratio(prefix.filter(c=>c.injectedFailure==='timeout').length,prefix.length)};
  })};
}
export function equal(a,b) {
  if(typeof a==='number'&&typeof b==='number')return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-12;
  if(a&&b&&typeof a==='object'&&typeof b==='object') return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
  return a===b;
}
export function summarize(rows) {
  return {prefixAccuracy:rows.filter(r=>equal(r.output?.overTime,expected(r.episodes).overTime)).length/40,aggregateAccuracy:rows.filter(r=>equal(r.output?.metrics,expected(r.episodes).metrics)).length/40,inputIntegrity:rows.filter(r=>equal(r.episodes,r.after)).length/40,exceptions:rows.filter(r=>r.error).length};
}
