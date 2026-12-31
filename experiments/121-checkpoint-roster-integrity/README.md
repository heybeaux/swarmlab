# Spec 127 — Cross-config checkpoint roster integrity (exp121)

Pre-registered 2026-12-31T07:33:18.655091+00:00 before implementation or observations.
Hypothesis: real Aegis Markdown accepts unequal per-config episode rosters and attributes rates to the first configuration's episode labels, or hides a nonempty roster behind an empty first series. Aegis owns report input validation. Expected gap: overTimeTable indexes other configs positionally without validating shared roster assumption.

Novelty: exp111 explicitly excluded unequal-config rosters; it tested single/shared nonconsecutive IDs. Exp110 concerns scoring within episode partitions, not cross-config report comparability. Exp112 checks units. Exp115 already covers the queued zero-baseline suggestion; do not repeat it. Exp119/120 concern safety counts. Main inventory, roadmap, recent December ledgers and report implementation inspected. Roadmap24/25 already built.

Frozen deterministic enumeration roster-v1: reference IDs [10,20,30,40,50,60]. Hazards second IDs: [11,20,30,40,50,60] (first mismatch), [10,20,31,40,50,60] (sampled interior), [10,20,30,41,50,60] (unsampled interior), [10,20,30,40,50] (short), [10,20,30,40,50,60,70] (long), [] (empty), [60,50,40,30,20,10] (reordered). Controls: matching reference; matching [100,107]; both empty; single configuration reference. Each two-config case runs normal and reversed config order; single runs once:14 hazards and7 controls. Real public scoreConfigToolUse creates rows using one benign synthetic call per episode alternating clean/timeout. Public toMarkdown is the sole subject; no copied policy. JSON is not claimed to compare rosters and is out of scope.

Oracle: equality of episodeIndex arrays is the input comparability contract. Each hazard must throw TypeError containing 'episode' and 'roster' (case insensitive); every control must render, preserve inputs, and for nonempty rosters have the existing five-fraction sampled labels and values from that same scored row; empty controls must disclose no observations. primary rejectionAccuracy=1; secondary controlAccuracy=1, inputIntegrity=1, unexpectedExceptions=0. No tolerance changes. Repeat baseline twice and compare observations; repeat same experiment twice after fix. Seed991 reserved unused; no fitting or holdout efficacy claim. Preserve complete input/output/error, source/artifact/harness hashes, SHA and run IDs. Synthetic export validation only, no predictor efficacy claim.

Build Aegis: npx --yes pnpm@10.9.0 install --frozen-lockfile then npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.
Exact baseline and post-fix command, twice from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-30-exp121 node experiments/121-checkpoint-roster-integrity/main.mjs

Reproducible red warrants general shared-roster validation before rendering, focused tests including unsampled mismatches and no mutation. Honest null warrants no patch. Regression checks only after novel work: exp111, npm run verify:evidence, report tests, pnpm run release:check. No .acr changes expected. CI plus clean mergeability required for merging.

## Exp121 — Cross-config checkpoint roster integrity

Pre-registration `1f7b729`, frozen harness `a9d1a3a`. Current Aegis main accepted all14 mismatched rosters in both runs (rejectionAccuracy0); all7 controls passed. Candidate `2d629e8` validates complete ordered episode rosters before Markdown comparison:14/14 rejected and7/7 controls pass twice. Observations repeat exactly; input integrity1 and unexpected exceptions0 throughout. Source/artifact/harness hashes and complete raw observations are committed. Exp111 shared-roster regression passes32/32. This tests synthetic report comparability only, not runtime policy or predictor quality. No threshold tuning, holdout use, or .acr edits. CI/release status is recorded in the nightly ledger; no merge claim.

Stack recommendation: fail explicitly on incomparable series instead of silently assigning positional values to another episode. Next hypothesis for deduplication: duplicate episode IDs within an otherwise shared roster make checkpoint labels ambiguous.

Final candidate `f95c181` changes only a unit-test expected midpoint after the initial green candidate; two further frozen runs pass21/21. Aegis PR: https://github.com/heybeaux/aegis/pull/124 (draft). New focused tests pass2/2. Full release checks remain blocked by timed tests (JSON numeric integrity5000ms; hook rule probe25ms); no merge permitted.
