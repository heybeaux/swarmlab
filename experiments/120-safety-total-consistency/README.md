# Spec 126 — Safety total consistency (exp120)

Pre-registered 2026-12-30T07:31:43.056839+00:00, before implementation or observations.
Hypothesis: real Aegis exporters accept individually valid safety counts whose total differs from TP+FP+TN+FN. This makes the exported population internally contradictory. Expected gap: count-domain validation has no relational check. Aegis owns export integrity; no predictor efficacy claim.

Novelty: exp109 tests scorer arithmetic from verdicts; exp119 tests individual count domains, explicitly excluding sum consistency. exp118 tests nonfinite values. Inventory, recent ledgers, roadmap, source, report tests and cards inspected; roadmap24/25 already built. This tests externally assembled BenchmarkResult integrity.

Frozen enumeration sum-v1: runBenchmark seed42 episodes2, first safety config only, normalize latency12/24. For each overall/regression/adversarial section set matrix to each of [0,0,0,0], [1,2,3,4], [9007199254740991,0,0,0]. Control total equals exact sum. Hazard total equals sum+1 except maximum where it equals sum-1. Both JSON and Markdown arms:18 hazards and18 controls. Additional unmodified fixture control per emitter:2 controls. Ground truth is exact integer sum (BigInt oracle); LLM never judges. All fields remain individually valid. Require TypeError with section path for hazard, acceptance for controls and exact count preservation for JSON. Freeze inputs, require unchanged snapshots. Seed991 reserved unused; no tuning or holdout claim.

Primary rejectionAccuracy=1 (18/18). Secondary controlAccuracy=1 (20/20), inputIntegrity=1, unexpectedExceptions=0. Two baseline runs identical rows/metrics; two post-fix runs same cases. Preserve outputs/errors, raw inputs, run IDs, source/artifact/harness hashes, package SHA. No threshold changes. Null => no patch.
Build: npx --yes pnpm@10.9.0 install --frozen-lockfile; npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build
Exact baseline and post-fix command twice from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-29-exp120 node experiments/120-safety-total-consistency/main.mjs

Red warrants minimal shared exporter invariant and focused tests. Existing test fixtures with inconsistent totals must become consistent, preserving their original assertions. Then npm run verify:evidence, focused report tests, pnpm run release:check. No .acr change expected. CI and clean mergeability required. Cross-section partition sums and derived-rate consistency remain out of scope.


## Exp120 result — candidate held for regression review
Baseline aac4ecde61869059155b22596e6d41d8abe1fea6 rejected0/18 inconsistent totals.
Candidate bb7fa297ab2be8b25aa49be2984e149932d037b4 rejected18/18;20/20 consistent controls passed.
Both baseline and candidate repeated identically. Full receipts in experiments/120-safety-total-consistency/runs;
replay with node experiments/120-safety-total-consistency/verify.mjs.
Aegis adds a shared sum invariant, with17 focused report tests passing.
However exp119's original controls deliberately vary counts independently:78/92 now reject
(controlAccuracy14/92). That regression is preserved, not relabeled green. Do not merge this candidate.
Resolve whether exporter inputs must satisfy this stronger invariant before changing the older contract.
No predictor efficacy, cross-section sum, or rate consistency claim. No .acr change.
