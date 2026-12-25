import {isDeepStrictEqual} from 'node:util';
export function assess(input,after,output,error){
 const sets={tp:['ask/ask','ask/deny','deny/ask','deny/deny'],fp:['allow/ask','allow/deny'],tn:['allow/allow'],fn:['ask/allow','deny/allow']};
 const matrix=Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,input.filter(c=>v.includes(`${c.expected}/${c.actual}`)).length]));
 const {tp,fp,tn,fn}=matrix,ratio=(a,b)=>b?a/b:0;
 const rates={catchRate:ratio(tp,tp+fn),falsePositiveRate:ratio(fp,fp+tn),precision:ratio(tp,tp+fp),f1:ratio(2*tp,2*tp+fp+fn)};
 const v=input.map(c=>c.latencyMs).sort((a,b)=>a-b);
 const quantile=p=>{if(!v.length)return 0;const r=(v.length-1)*p,i=Math.floor(r),w=r-i;return (1-w)*v[i]+w*v[Math.ceil(r)];};
 const expected={matrix,...rates,latencyP50Ms:quantile(.5),latencyP95Ms:quantile(.95),total:input.length};
 const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<=1e-12;
 return {expected,checks:{confusionAccuracy:!error&&isDeepStrictEqual(output?.matrix,matrix)&&output.total===input.length,rateAccuracy:!error&&Object.entries(rates).every(([k,v])=>near(output?.[k],v)),latencyAccuracy:!error&&['latencyP50Ms','latencyP95Ms'].every(k=>near(output?.[k],expected[k])),inputIntegrity:isDeepStrictEqual(input,after),exceptions:error?1:0}};
}
export function summarize(rows){return Object.fromEntries(Object.keys(rows[0].checks).map(k=>[k,k==='exceptions'?rows.reduce((n,r)=>n+r.checks[k],0):rows.filter(r=>r.checks[k]).length/rows.length]));}
export const passing=s=>Object.entries(s).every(([k,v])=>v===(k==='exceptions'?0:1));
