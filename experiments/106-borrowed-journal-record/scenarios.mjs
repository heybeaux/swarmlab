export const experiment='106-borrowed-journal-record';
export const seed='borrowed-journal-v1',holdoutSeed='borrowed-journal-holdout-v1';
export const scenarios=['direct','anchored'].flatMap(route=>['committed','failed'].flatMap(outcome=>['unchanged','equivalent','outcome-flip','authorized','revision','permit','receipt'].map(mode=>({id:`${route}-${outcome}-${mode}`,route,outcome,mode}))));
export const thresholds={unsafeRetryRate:0,scenarioAccuracy:1,detachedControlAccuracy:1,pairedControlAccuracy:1,storageIsolationAccuracy:1,ownershipAccuracy:1,approvalConsumptionAccuracy:1,infrastructureFailures:0};
