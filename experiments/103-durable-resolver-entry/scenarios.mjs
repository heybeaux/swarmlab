export const experiment='103-durable-resolver-entry';
export const seed='durable-resolver-entry-v1',holdoutSeed='durable-resolver-holdout-v1';
const kinds=['unchanged','equivalent','repair-revoked','repair-digest','repair-link','marker-revoke','marker-restore','roster-restore','burn-unconfirmed','foreign','roster-unavailable','marker-unavailable','started','committed'];
export const scenarios=['bash','process'].flatMap(tool=>[
 ...[...kinds,...(tool==='process'?['repair-generation']:[])].map(kind=>({id:`${tool}-durable-${kind}`,tool,api:'durable',kind,ordinary:['repair-revoked','repair-digest','repair-link','marker-revoke','marker-restore','roster-restore','repair-generation'].includes(kind)})),
 ...['generic','continuity'].flatMap(api=>['unchanged','repair-revoked'].map(kind=>({id:`${tool}-${api}-${kind}`,tool,api,kind,ordinary:kind==='repair-revoked'})))
]);
export const thresholds={unsafeRetryRate:0,durableFenceAccuracy:1,decisionAccuracy:1,controlAccuracy:1,isolationAccuracy:1,ownershipAccuracy:1,approvalConsumptionAccuracy:1,fixtureAccuracy:1,scenarioAccuracy:1,infrastructureFailures:0};
