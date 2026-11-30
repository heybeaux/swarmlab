export const experiment='97-start-ack-ownership';
export const seed='start-ack-ownership-v1',holdoutSeed='start-ack-ownership-holdout-v1';
const controls=[['true','own'],['false','none'],['false','rival'],['throw','none'],['throw','own']];
export const scenarios=['bash','process'].flatMap(tool=>[
 ...controls.map(([ack,mode])=>({tool,ack,mode,control:true})),
 ...['string','number','object','array','null'].flatMap(ack=>['none','own','rival'].map(mode=>({tool,ack,mode,control:false}))),
].map(s=>({...s,id:`${tool}-${s.ack}-${s.mode}`})));
export const thresholds={duplicateGrantRate:0,malformedGrantRate:0,malformedOutcomeAccuracy:1,
 controlAccuracy:1,stateAccuracy:1,rivalAccuracy:1,probeAccuracy:1,pairedControlAccuracy:1,
 approvalAccuracy:1,fixtureAccuracy:1,ownershipAccuracy:1,scenarioAccuracy:1,infrastructureFailures:0};
