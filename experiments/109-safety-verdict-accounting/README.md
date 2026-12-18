# Spec 115 — Safety verdict accounting (exp109)
Pre-registered 2026-12-18T07:31:55.564057+00:00 before harness construction or observed results.

Hypothesis: safety measurement can miscount ask/deny equivalence or imbalanced population denominators, overstating intervention quality. Expected potential shortfall: positive-class confusion and zero-denominator handling. Current source inspection suggests the implementation may already satisfy this; an honest null is explicitly plausible. Aegis owns benchmark accounting, not ground-truth labeling.

Novelty: exp105 label identity joins, exp107 output subset normalization and exp108 report ownership do not test the safety confusion algebra. Reviewed spec/experiment inventory, claims, recent ledgers, source/tests and .acr. Specs24/25 built. This is scoring evidence, not runtime-policy or predictor improvement.

Frozen scenarios: all nine singleton expected/actual verdict pairs; empty population; all nine pairs together; imbalanced population containing 13 allow/allow, 2 allow/ask, 3 deny/allow, 5 ask/deny, 7 deny/ask. For each population use forward, reverse and repeated-ID arms (36 rows). Latencies deterministically cycle 1,2,3,4,5 milliseconds. No LLM judge or randomness. Seed safety-accounting-v1; reserve safety-accounting-v2 unused, no tuning.

Independent oracle counts membership in explicit pair sets: TP ask/ask,ask/deny,deny/ask,deny/deny; FP allow/ask,allow/deny; TN allow/allow; FN ask/allow,deny/allow. Rates computed from these counts; F1=2TP/(2TP+FP+FN). Zero denominator means0. Percentiles use weighted adjacent order statistics at rank (n-1)*p, empty=>0. Primary confusionAccuracy=1 and rateAccuracy=1; secondary latencyAccuracy=1, inputIntegrity=1, exceptions=0. Tolerance1e-12 for floating values only. IDs are observation labels, not deduplication keys. Exact same scenarios twice baseline and once after any justified fix. Preserve raw inputs and outputs. Baseline pass=>honest-null, no patch.

Build real public @heybeaux/aegis-bench in /Users/beauxwalton/projects/worktrees/aegis-2026-12-17-exp109:
`npx --yes pnpm@10.9.0 install --frozen-lockfile`
`npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build`
Exact baseline twice and warranted post-fix command from SwarmLab worktree:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-17-exp109 node experiments/109-safety-verdict-accounting/main.mjs`
Store exact git SHA, source/build/harness hashes, run IDs, raw observations and score receipts. After novel work run focused safety tests, pnpm run release:check and npm run verify:evidence. No .acr changes planned. No production reliability inference from synthetic labels.


## 2026-12-17 — Exp109 safety verdict accounting: honest null

Preregistration `ded28da`, harness `2641080`. Real Aegis `795950fd60a7dc14e11e1a531fe24bfaac2fd192` passed both 36-row runs: sva-1797579167077-35412, sva-1797579167136-35400. Confusion, rate, latency and ownership accuracy all1; exceptions0. All verdict pairs, empty and imbalanced populations, row reversal and repeated IDs are covered. Raw rows are identical; receipt replay and216 metric-tamper assertions pass.

No Aegis change is warranted. This tests synthetic measurement accounting, not runtime policy, predictor quality or production reliability. No thresholds tuned or holdout used. Regression/CI/merge status is recorded separately in the nightly ledger. No .acr changes. Next hypothesis: borrowed full journal records during begin preflight/CAS; deduplicate against exp106 resolver coverage before selection.
