# Spec 116 — Episode partition accounting (exp110)

Pre-registered 2026-12-20T07:32:05.347765+00:00, before harness construction and observed results.

Hypothesis: unequal episode lengths and empty episodes can bias the tool-use benchmark's cumulative failed-call rate if episodes rather than calls receive equal weight. This would misstate the learning curve used to justify Aegis. Expected potential shortfall: denominators at empty and highly imbalanced episode boundaries. Source inspection suggests an honest null is plausible. Aegis owns benchmark aggregation; this experiment makes no runtime policy or predictor-quality claim.

Novelty: exp109 tests safety confusion algebra; exp107 tests configuration subset normalization; exp108 tests returned report ownership. This tests episode partition and prefix accounting. It uses benign synthetic labels only, with no commands executed or authorization boundary exercised. Existing roadmap specs24/25 are built. Queued journal security-boundary experiments are not selected.

Frozen design: call vectors [], [clean], [timeout], [clean,timeout,timeout,clean,timeout], and 19 clean followed by one timeout. Four partitions per vector: one episode; singleton episodes; singleton episodes with leading/interleaved/trailing empty episodes; uneven chunks of sizes1,3,remaining (empty chunks retained). IDs are 100+7*index (nonconsecutive labels). Two arms: public scoreConfigToolUse('none', episodes), and public scoreToolUse(['none'],episodes). All data is synthetic. No policy reimplementation: oracle only counts explicit timeout labels under the documented no-harness baseline.

Ground truth: for each prefix cumulativeFailedCallRate=timeout labels / total calls, or0 when empty. Per-episode rate=timeout labels / episode length or0. Aggregate totalCalls=N, injectedFailures=failedCalls=F, successfulCalls=N-F, successRate=(N-F)/N, failedCallRate=F/N, meanRetriesToSuccess=(N+2F)/N, wastedActionCost=2F, falseBlocks=falseBlockRate=failedCallReduction=thrashEpisodesAvoided=0. All ratios0 for N=0. EpisodeIndex equals supplied ID; output length equals episode count. Inputs unchanged.

Primary prefixAccuracy=1 and aggregateAccuracy=1; secondary inputIntegrity=1; exceptions=0. Floating tolerance1e-12. 5 vectors x4 partitions x2 arms=40 observations. Seed partition-accounting-v1 (deterministic enumeration), holdout partition-accounting-v2 reserved unused; no parameter tuning. Baseline twice with identical observation bodies. Pass => honest null and no patch. Red => validate fixture then minimal accounting patch, exact same frozen experiment post-fix. No changing thresholds.

Build real Aegis at /Users/beauxwalton/projects/worktrees/aegis-2026-12-19-exp110:
`npx --yes pnpm@10.9.0 install --frozen-lockfile`
`npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build`
Baseline (twice), and identical post-fix command if warranted, from SwarmLab:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-19-exp110 node experiments/110-episode-partition-accounting/main.mjs`
Record full raw observations, exact git SHA, source/dist/harness hashes and run IDs. Regression only after novel work: focused tooluse tests, pnpm run release:check, npm run verify:evidence. No .acr changes planned. No inference about production security or real learning effectiveness.

## Observed baseline
Two identical 40-row runs: prefixAccuracy=1, aggregateAccuracy=1, inputIntegrity=1, exceptions=0. Honest null; no Aegis change. Raw receipts and score traces are in runs/. Verify with `node experiments/110-episode-partition-accounting/verify.mjs`.

Regression verification (not novel evidence): Aegis benchmark suite 63 tests passed; full release:check passed including 58/58 historical evidence gates; SwarmLab verify:evidence passed (91 claims,230 traces,2206 assertions). Logs are in regression/. No .acr change; Territory refresh unnecessary.
