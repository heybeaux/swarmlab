# Spec 128 — Duplicate checkpoint identity (exp122)

Pre-registered 2027-01-01T07:31:32.388745+00:00 before implementation and observations.
Hypothesis: Aegis Markdown renders repeated episode identities as distinct cumulative checkpoints without rejecting ambiguous input. This can present replayed observations as longitudinal evidence. Expected ownership: Aegis report validation, not predictor quality.

Novelty: exp111 tests checkpoint offsets with unique IDs; exp121 tests unequal cross-config rosters. This tests within-series identity uniqueness with equal rosters, including duplicates at unsampled positions. Roadmap24/25 already built. Existing spec/experiment inventory and December ledgers inspected.

Frozen enumeration duplicate-v1: hazard rosters [10,10], [10,20,10], [10,20,30,40,40,60], [10,20,30,40,50,10]; controls [], [10], [10,20], [60,50,40,30,20,10]. Each runs one config (none) and two matching configs (none,regex): 8 hazards,8 controls. Real scoreConfigToolUse scores one benign Read per episode, alternating clean/timeout. Sole arm under test toMarkdown; JSON out of scope (lossless sequence can retain duplicates). Deterministic oracle is Set cardinality vs length; hazard must throw TypeError mentioning duplicate and episode; controls render correct sampled labels/cells, empty discloses no observations. Require rejectionAccuracy=1, controlAccuracy=1, inputIntegrity=1, unexpectedExceptions=0. Enumerated, no random fitting; duplicate-v2 reserved unused, no holdout efficacy claim.

Twice baseline and twice post-fix, exact command from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-31-exp122 node experiments/122-duplicate-checkpoint-identity/main.mjs
Build Aegis with npx --yes pnpm@10.9.0 install --frozen-lockfile and npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.
Record complete observations, run IDs, package commit/source/artifact/harness hashes. Red warrants general duplicate-ID rejection before Markdown sampling, focused tests. Null warrants no patch. No threshold changes. Then report tests, pnpm run release:check and npm run verify:evidence. No .acr changes expected. CI and mergeability gates apply.


### Exp122 — Duplicate checkpoint identity

Synthetic duplicate checkpoint identity: baseline rejects 0/8; candidate rejects 8/8; controls 8/8 both. Two runs each. No predictor efficacy claim. Baseline aac4ecde61869059155b22596e6d41d8abe1fea6; candidate 645aa3d81d35c3570390c221aa461c5897e39e53. Pre-registration f955c3c precedes harness f5ef8db and all runs. Distinct from cross-config roster mismatch: every configuration here has the same roster. Unsampled duplicate identities are checked too. JSON sequence export is out of scope. Full receipts in experiments/122-duplicate-checkpoint-identity/runs; rescore with verify-receipts.mjs. Local report tests 17/17; release and CI gates recorded in nightly ledger.

Aegis PR: https://github.com/heybeaux/aegis/pull/125. Local release:check passed (including 58/58 evidence gates); SwarmLab verify:evidence passed 103 claims,266 traces,2436 assertions. Regression checks are not novel evidence.
