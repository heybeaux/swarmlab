# Spec 117 — Report checkpoint identity (exp111)

Pre-registered 2026-12-21T07:31:56.219060+00:00, before construction or execution.

Hypothesis: Markdown's over-time table labels array offsets as episode IDs, misattributing rates when scored episode IDs are nonconsecutive; an empty series may invent an ep0 checkpoint. Aegis owns faithful report rendering. Expected shortfall is report labeling, not scoring or runtime policy. No tool execution or security boundary exercised.

Novelty: exp108 tests export ownership and JSON projection; exp110 tests numeric prefix/partition accounting and scorer IDs. Neither checks the Markdown checkpoint-to-episode association. Specs24/25 already built. Current inventory captured separately; recent branch designs108/110 inspected. This tests a new output contract, not reseeding either experiment.

Frozen scenarios: lengths 0,1,2,3,4,5,8,13 crossed with IDs i and 100+7*i; each episode contains one benign synthetic call alternating clean/timeout. Two arms: report for none only and for none plus regex. Use real public scoreConfigToolUse and toMarkdown. Controls: contiguous IDs with nonempty series. Synthetic report metadata and no safety rows; same episode roster across configs, as required by reporter. 32 observations. No unequal-config rosters tested.

Oracle: checkpoints are unique sorted rounded offsets at fractions 0,.25,.5,.75,1 for nonempty arrays, then labels must be the supplied episodeIndex values at those offsets. Each cell must equal the corresponding cumulativeFailedCallRate formatted to one decimal percent. Empty series must have no ep label. Primary identityAccuracy=1; secondary cellAccuracy=1, inputIntegrity=1, exceptions=0. All required, exact equality, frozen thresholds. Two baseline runs with identical rows. Seed report-checkpoint-identity-v1 (enumerated); holdout-v2 reserved unused, no tuning. Red requires fixture validation before patch; null means no patch.

Build real Aegis: `npx --yes pnpm@10.9.0 install --frozen-lockfile` then `npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build` in /Users/beauxwalton/projects/worktrees/aegis-2026-12-20-exp111.
Exact baseline command (twice) and same post-fix command from SwarmLab:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-20-exp111 node experiments/111-report-checkpoint-identity/main.mjs`
Record full inputs/Markdown, source and built-artifact hashes, git SHA, run IDs, and machine scores. Post-novel regressions: report unit tests, pnpm run release:check, npm run verify:evidence. No predictor, policy or production improvement claim. No .acr changes planned.

## Exp111 — Report checkpoint identity (2026-12-20)

Pre-registration 2c0c066; frozen harness 1b8af63. Real Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192 reproduced identityAccuracy 0.4375 (14/32) twice. Nonconsecutive IDs were rendered as offsets; empty series invented ep0. Numeric cells and input integrity remained 1, exceptions0. Patch 1e11ce6c63b7637cd75c98a77b820ac5b0fd10fb labels checkpoints from scored episodeIndex and explicitly reports no observations for empty series. Identical harness and 32 scenarios passed twice: all three accuracy metrics1, exceptions0. Independent receipt replay checks frozen roster, scorer IDs and repeatability.

Aegis owns this report-rendering fix. Same-roster config series only; unequal rosters are outside this experiment. All data synthetic. This demonstrates report correctness, not predictor or runtime-policy effectiveness. No thresholds tuned; holdout unused. Red and green traces are preserved under experiments/111-report-checkpoint-identity/runs. Next hypothesis: reproducibility footer preserves explicitly selected benchmark configuration.

Regression checks: report6/6, full Aegis release:check including58/58 evidence gates passed; SwarmLab verify:evidence claims91/traces232/assertions2214 passed. Fresh-worktree dependencies installed after first verifier attempt lacked @swarmlab/core. CI pending.
