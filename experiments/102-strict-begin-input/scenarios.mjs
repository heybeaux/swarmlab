export const experiment='102-strict-begin-input';
export const seed='strict-begin-input-v1',holdoutSeed='strict-begin-input-holdout-v1';
const common=['unchanged','equivalent','repair-revoked','repair-digest','repair-link','pre-revoked','pre-restore','post-revoked','burn-unconfirmed','foreign','roster-unavailable'];
const extra=['marker-repair','marker-restore','post-marker-revoked','post-marker-restore'];
export const scenarios=['bash','process'].flatMap(tool=>['continuity','durable'].flatMap(api=>[...common,...(tool==='process'?['repair-generation']:[]),...(api==='durable'?extra:[])].map(kind=>({id:`${tool}-${api}-${kind}`,tool,api,kind,allow:['unchanged','equivalent'].includes(kind),ordinary:!['unchanged','equivalent','burn-unconfirmed','foreign','roster-unavailable'].includes(kind),preCas:!kind.startsWith('post-')}))));
export const thresholds={unsafeExecutionRate:0,durableFenceAccuracy:1,decisionAccuracy:1,controlAccuracy:1,isolationAccuracy:1,ownershipAccuracy:1,approvalConsumptionAccuracy:1,fixtureAccuracy:1,scenarioAccuracy:1,infrastructureFailures:0};
