export const experiment='98-prepare-response-reconciliation';
export const seed='prepare-response-reconciliation-v1',holdoutSeed='prepare-response-reconciliation-holdout-v1';
export const acknowledgements=['normal','lost','undefined','null','string','zero','one','object','array'];
export const scenarios=['bash','process'].flatMap(tool=>[
 ...['distinct','same'].flatMap(binding=>['unclaimed','claimed','started'].flatMap(occupancy=>acknowledgements.map(ack=>({tool,binding,occupancy,ack,arm:'collision',id:`${tool}-${binding}-${occupancy}-${ack}`})))),
 ...acknowledgements.flatMap(ack=>['available','unavailable'].map(read=>({tool,ack,read,arm:'control',id:`${tool}-control-${ack}-${read}`})))
]);
export const thresholds={foreignMutationRate:0,collisionDecisionAccuracy:1,ownerRecoveryAccuracy:1,challengerRecoveryAccuracy:1,sameOwnerControlAccuracy:1,ownershipAccuracy:1,approvalConsumptionAccuracy:1,fixtureAccuracy:1,scenarioAccuracy:1,infrastructureFailures:0};
