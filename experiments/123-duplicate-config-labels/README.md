# Spec 129 — Duplicate configuration labels (exp123)

Pre-registered 2027-01-02T07:31:46.704065+00:00 before implementation or observations.
Hypothesis: Markdown accepts duplicate configuration labels within safety or tool-use rows, leaving conflicting measurements indistinguishable. Aegis owns report validation. No predictor efficacy claim.
Novelty: exp112 covers units, exp121 cross-config episode rosters, exp122 within-series episode IDs. This tests row-key uniqueness within each axis, not episode identity; JSON remains a lossless array and is out of scope. Inventory of specs/README headings and December ledgers checked; roadmap24/25 already implemented.

Frozen design config-label-v1: real runBenchmark seeds 42 and 97, two episodes. For each seed independently duplicate first safety row, duplicate last safety row, duplicate first tool-use row, duplicate last tool-use row, and relabel the second row to first in each axis (6 hazards). Controls: original result, both axes reversed, one row per axis, empty axes (4 controls). Same config in different axes is permitted. Ground truth: Set cardinality of row labels equals row count independently per axis. Reject hazards with TypeError mentioning duplicate and config; controls must render every row label with exact occurrence count (safety twice, tool-use twice when nonempty episodes). Preserve inputs in every case. Primary rejectionAccuracy=1; secondary controlAccuracy=1, inputIntegrity=1, unexpectedExceptions=0. No LLM judge. Enumerated seeds, no tuning, seed 173 reserved unused; no held-out efficacy claim.

Run twice baseline and twice after warranted fix, exact command from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2027-01-01-exp123 node experiments/123-duplicate-config-labels/main.mjs
Build real Aegis first: npx --yes pnpm@10.9.0 build (after frozen install).
Record full inputs/outputs/errors, run IDs, commit and source/artifact/harness SHA256s. If null do not patch. If red add general per-axis uniqueness validation before Markdown rendering with focused regressions, rerun unchanged corpus. Then npm run verify:evidence, focused tests and pnpm run release:check. .acr changes not expected. CI/clean mergeability required before merge.


## Exp123 — Duplicate configuration labels (2027-01-01)

Pre-registration 2bd71cd froze two seeds, 12 hazards and 8 controls before implementation.
Real Aegis aac4ecde accepted all 12 duplicate-label hazards twice (rejectionAccuracy 0),
while all controls passed. Aegis cf109137 rejects all 12 twice (rejectionAccuracy 1),
with controlAccuracy/inputIntegrity 1 and unexpectedExceptions 0 throughout.
The general fix validates unique configuration labels independently within each Markdown
axis. Shared labels across axes are valid; JSON arrays remain lossless and unchanged.
Full inputs, Markdown/errors, source/artifact/harness hashes and run IDs are committed in
experiments/123-duplicate-config-labels/runs; rescore with main.mjs --verify.
This establishes report identity integrity for the enumerated corpus, not predictor efficacy,
production validity, or a held-out generalization result. No threshold tuning.
