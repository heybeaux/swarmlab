# Spec 113 — Configuration subset measurement invariance (exp107)
Pre-registered 2026-12-16T07:32:08.237558+00:00 before experiment build or runs.

Hypothesis: omitting the display-only `none` configuration from scoreToolUse silently zeros the failed-call-reduction headline. The same episode population must have the same counterfactual denominator irrespective of requested output columns. Aegis owns this public benchmark API and its regression corpus; this is measurement correctness, not runtime policy or predictor improvement.

Novelty: specs24/25 already built; exp105 concerns identity joins in label collection; exp106 concerns journal lifetime. Existing benchmark tests include the baseline in every reduction assertion. This experiment varies selected output configurations while holding episodes fixed, not labels, verdicts, thresholds or seeds.

Frozen design: public built @heybeaux/aegis-bench scoreToolUse; six episode populations: empty, good-only, rule-only, predictor-only, mixed, repeated mixed. Calls are inert synthetic Read fixtures; no tools execute. Each tested with full four-config control, each singleton real config, all three real configs, and reversed real configs (30 rows). No randomness; seed label subset-v1. Reserved holdout subset-v2 unused unless tuning; no tuning planned.

Oracle: baseline failure count equals count of non-null injectedFailure fields; for each returned config expected reduction is (baselineCount - observed failedCalls)/baselineCount, or0 if baselineCount=0. Full-control rows must match this independently counted denominator. Subset result must equal full-control result byte-for-byte, including overTime; requested key order must be preserved; input episodes unchanged. Primary reductionAccuracy=1, subsetAccuracy=1; secondary controlAccuracy=1, keyAccuracy=1, inputIntegrity=1, infrastructureFailures=0. Absolute floating comparison tolerance1e-12. Every threshold required. Baseline twice must have identical rows. Store all raw observations, source/build hashes and exact Aegis SHA. A null warrants no patch.

Build Aegis in /Users/beauxwalton/projects/worktrees/aegis-2026-12-15-exp107:
`npx --yes pnpm@10.9.0 install --frozen-lockfile`
`npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build`
Baseline twice, then identical post-fix command from SwarmLab worktree:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-15-exp107 node experiments/107-config-subset-measurement/main.mjs`
After novel work: focused tooluse tests, full `pnpm run release:check`, SwarmLab `npm run verify:evidence`. No .acr change planned. Preserve red; CI required to merge. No claim of live tool or model performance from synthetic data.

## 2026-12-15 — Exp107: output columns must not change the denominator

Pre-registration `ed77136`, frozen harness `a0c3be0`. Real public Aegis benchmark
API on baseline `795950fd60a7dc14e11e1a531fe24bfaac2fd192` reports correct reduction
and subset parity in **15/30** cases, identically twice. Full controls, input integrity
and key ordering pass30/30. Candidate `7984a9abdff4f0e94e873762ae1d90491f1d33cb` passes **30/30**
with the same six populations and five selections.

The benchmark previously used zero baseline failures whenever callers omitted `none`.
It now computes that counterfactual privately; returned configurations remain unchanged.
This improves measurement correctness, not runtime policy or trained predictor quality.
Two focused regression tests added; the subset test fails on baseline. Raw red/green
observations and hash-bound receipts live in [exp107](README.md).
No threshold tuning or holdout use; no .acr changes or Territory refresh. CI/merge
state is recorded separately in the nightly ledger.
Next hypothesis: Does report serialization preserve a caller's measured results without mutation? Deduplicate before selecting.

Validation: 8 focused tests pass (1 fails on baseline); full Aegis release check passes, including 58/58 historical gates. SwarmLab evidence verification passes:91claims,231traces,2216assertions. These are regression checks, not novel evidence. Runtime-package PR: https://github.com/heybeaux/aegis/pull/114.
