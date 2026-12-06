export const experiment='101-strict-roster-lease';
export const seed='strict-roster-lease-v1',holdoutSeed='strict-roster-lease-holdout-v1';
const common=['fresh','boundary','legacy','entry-expired','pre-roster-expired','pre-roster-restore','pre-roster-rollback','pre-roster-clock-throws','pre-options-replaced','inner-start-expired','post-roster-expired','post-roster-clock-nan','burn-unconfirmed','foreign-expired','roster-unavailable'];
const extra=['pre-marker-expired','pre-marker-restore','post-marker-expired','post-marker-restore'];
export const scenarios=['bash','process'].flatMap(tool=>['continuity','durable'].flatMap(api=>[...common,...(api==='durable'?extra:[])].map(kind=>({id:`${tool}-${api}-${kind}`,tool,api,kind,allow:['fresh','boundary','legacy'].includes(kind),ordinary:!['fresh','boundary','legacy','burn-unconfirmed','foreign-expired','roster-unavailable'].includes(kind),preCas:kind.startsWith('pre-')||kind==='entry-expired'}))));
export const thresholds={unsafeExecutionRate:0,durableFenceAccuracy:1,decisionAccuracy:1,controlAccuracy:1,isolationAccuracy:1,ownershipAccuracy:1,approvalConsumptionAccuracy:1,fixtureAccuracy:1,scenarioAccuracy:1,infrastructureFailures:0};
