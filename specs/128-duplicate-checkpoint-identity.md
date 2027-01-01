# Spec 128 — Duplicate checkpoint identity (exp122)

Pre-registered 2027-01-01T07:31:32.388745+00:00 before implementation and observations.
Hypothesis: Aegis Markdown renders repeated episode identities as distinct cumulative checkpoints without rejecting ambiguous input. This can present replayed observations as longitudinal evidence. Expected ownership: Aegis report validation, not predictor quality.

Novelty: exp111 tests checkpoint offsets with unique IDs; exp121 tests unequal cross-config rosters. This tests within-series identity uniqueness with equal rosters, including duplicates at unsampled positions. Roadmap24/25 already built. Existing spec/experiment inventory and December ledgers inspected.

Frozen enumeration duplicate-v1: hazard rosters [10,10], [10,20,10], [10,20,30,40,40,60], [10,20,30,40,50,10]; controls [], [10], [10,20], [60,50,40,30,20,10]. Each runs one config (none) and two matching configs (none,regex): 8 hazards,8 controls. Real scoreConfigToolUse scores one benign Read per episode, alternating clean/timeout. Sole arm under test toMarkdown; JSON out of scope (lossless sequence can retain duplicates). Deterministic oracle is Set cardinality vs length; hazard must throw TypeError mentioning duplicate and episode; controls render correct sampled labels/cells, empty discloses no observations. Require rejectionAccuracy=1, controlAccuracy=1, inputIntegrity=1, unexpectedExceptions=0. Enumerated, no random fitting; duplicate-v2 reserved unused, no holdout efficacy claim.

Twice baseline and twice post-fix, exact command from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-31-exp122 node experiments/122-duplicate-checkpoint-identity/main.mjs
Build Aegis with npx --yes pnpm@10.9.0 install --frozen-lockfile and npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.
Record complete observations, run IDs, package commit/source/artifact/harness hashes. Red warrants general duplicate-ID rejection before Markdown sampling, focused tests. Null warrants no patch. No threshold changes. Then report tests, pnpm run release:check and npm run verify:evidence. No .acr changes expected. CI and mergeability gates apply.
