export function scenarios() {
 const ref=[10,20,30,40,50,60], rows=[];
 const pairs=[...[[11,20,30,40,50,60],[10,20,31,40,50,60],[10,20,30,41,50,60],[10,20,30,40,50],[10,20,30,40,50,60,70],[],[60,50,40,30,20,10]].map(ids=>({hazard:true,ids:[ref,ids]})),...[[ref,ref],[[100,107],[100,107]],[[],[]]].map(ids=>({hazard:false,ids}))];
 for(const [i,p] of pairs.entries())for(const reverse of [false,true])rows.push({id:`${i}-${reverse}`,hazard:p.hazard,ids:reverse?[...p.ids].reverse():p.ids});
 rows.push({id:'single',hazard:false,ids:[ref]});return rows;
}
export function summarize(rows){
 let rejected=0,controls=0,integrity=0,unexpectedExceptions=0;
 for(const r of rows){
  integrity+=JSON.stringify(r.input)===JSON.stringify(r.after);
  const expectedError=r.error?.name==='TypeError'&&/episode/i.test(r.error.message)&&/roster/i.test(r.error.message);
  if(r.hazard){rejected+=expectedError?1:0;if(r.error&&!expectedError)unexpectedExceptions++;continue;}
  if(r.error){unexpectedExceptions++;continue;}
  const section=r.markdown.split('### Lift over episodes seen')[1];
  const ids=r.ids[0],n=ids.length,idxs=n?[...new Set([0,.25,.5,.75,1].map(f=>Math.round(f*(n-1))))]:[];
  const labels=[...section.matchAll(/\bep (\d+)\b/g)].map(m=>+m[1]);
  const cells=r.input.toolUse.every(t=>!n||section.includes('| `'+t.metrics.config+'` | '+idxs.map(i=>(100*t.overTime[i].cumulativeFailedCallRate).toFixed(1)+'%').join(' | ')+' |'));
  controls+=JSON.stringify(labels)===JSON.stringify(idxs.map(i=>ids[i]))&&cells&&(n>0||section.includes('No episode observations.'))?1:0;
 }
 return {rejectionAccuracy:rejected/14,controlAccuracy:controls/7,inputIntegrity:integrity/21,unexpectedExceptions};
}
