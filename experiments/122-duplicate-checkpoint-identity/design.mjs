
export function scenarios(){
 const rosters=[[10,10],[10,20,10],[10,20,30,40,40,60],[10,20,30,40,50,10],[],[10],[10,20],[60,50,40,30,20,10]];
 return rosters.flatMap((ids,i)=>[1,2].map(n=>({id:i+'-'+n,hazard:new Set(ids).size!==ids.length,ids:Array.from({length:n},()=>ids)})));
}
export function summarize(rows){
 let rejected=0,controls=0,intact=0,unexpected=0;
 for(const r of rows){
  intact+=JSON.stringify(r.input)===JSON.stringify(r.after)?1:0;
  const expectedError=r.error?.name==='TypeError'&&/duplicate/i.test(r.error.message)&&/episode/i.test(r.error.message);
  if(r.hazard){rejected+=expectedError?1:0;if(r.error&&!expectedError)unexpected++;}
  else{
   if(r.error){unexpected++;continue;}
   const points=r.input.toolUse[0].overTime,md=r.markdown.split('### Lift over episodes seen')[1];
   if(!points.length){controls+=md.includes('No episode observations.')&&!/ep \d+/.test(md)?1:0;continue;}
   const idx=[...new Set([0,.25,.5,.75,1].map(f=>Math.round(f*(points.length-1))))];
   const header='| config | '+idx.map(i=>'ep '+points[i].episodeIndex).join(' | ')+' |';
   let ok=md.includes(header);
   for(const t of r.input.toolUse){
    const line='| \`'+t.metrics.config+'\` | '+idx.map(i=>(t.overTime[i].cumulativeFailedCallRate*100).toFixed(1)+'%').join(' | ')+' |';
    ok&&=md.includes(line);
   }
   controls+=ok?1:0;
  }
 }
 return {rejectionAccuracy:rejected/rows.filter(r=>r.hazard).length,controlAccuracy:controls/rows.filter(r=>!r.hazard).length,inputIntegrity:intact/rows.length,unexpectedExceptions:unexpected};
}
