# Spec 121 — Tool-use reduction availability (exp115)

Pre-registered 2026-12-25T07:31:48.633364+00:00 before experiment implementation or observations.

Hypothesis: the real tool-use scorer's zero convention for a zero-failure baseline is rendered as measured zero improvement. A report must distinguish an unavailable relative reduction from a measured zero. Aegis owns report disclosure; retain the numeric scorer contract. Expected gap: toolUseTable unconditionally formats failedCallReduction.

Novelty: main inventory includes all specs and experiment READMEs, synthesis and claims; December ledgers and unmerged exp107/112/113/114 checked. Exp107 varies output config selection and explicitly expects numeric zero for zero denominators. Exp114 concerns safety-class denominators. This tests the availability of the tool-use counterfactual comparison, without changing scorer semantics. Specs24/25 and roadmap reliability experiments already built.

Frozen scenarios: seeds 42, 73, 115 crossed with failProb 0 and 1, generateEpisodes(seed, 4, {length: 8, failProb}), plus empty episodes. Full four-config control and reverse-order full configs. 14 rows, 56 reduction cells. Score with real public scoreToolUse, then render toMarkdown. Oracle independently counts non-null injectedFailure fields. When count=0 headline cell must be explicit N/A or em dash. Otherwise numeric cell must agree with (count - scored failedCalls)/count within 0.00051 fraction; measured zero must remain numeric zero. Primary availabilityAccuracy=1; secondary numericAccuracy=1, inputIntegrity=1, exceptions=0. No thresholds may change. Two baseline repeats must have identical observations. Seed 991 held out unused; no fitting or tuning. No runtime/model quality claims.

Baseline and post-fix exact command from SwarmLab worktree:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-24-exp115 node experiments/115-tool-reduction-availability/main.mjs
Run twice at each revision. Build in Aegis worktree: npx --yes pnpm@10.9.0 install --frozen-lockfile then npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.

Record inputs, scores, Markdown, verdicts, run IDs, SHA and source/build/harness hashes. Preserve reproducible red. Null means no patch. If red, minimal general report fix plus focused regression; rerun same frozen design, then release:check and SwarmLab verify:evidence. No .acr edits planned. Compare receipts independently in replay.

## Exp115 — Tool-use reduction availability

Real Aegis baseline `795950fd60a7dc14e11e1a531fe24bfaac2fd192` displayed measured zero for all 32 unavailable comparison cells (availabilityAccuracy=0). Candidate `762651708a1755afdedc59bdea3bc567ca447694` displays N/A (32/32); 24 numeric comparison cells remain correct. Two repeats per revision have identical observations; all four receipts are pinned in [evidence.json](evidence.json). The frozen experiment has 14 scenario/order rows, 56 cells. Numeric scorer conventions are unchanged.

Recommendation: disclose when a relative benchmark comparison has no baseline failures. This is synthetic report fidelity evidence, not runtime governance or learned predictor improvement. Seed991 remains unused holdout; no threshold fitting. Focused report tests 5/5 and historical evidence verifier 90 claims/228 traces/2198 assertions pass; CI and release checks recorded in nightly ledger.

Replay: `node experiments/115-tool-reduction-availability/verify-receipts.mjs`.

Aegis candidate PR: https://github.com/heybeaux/aegis/pull/118
