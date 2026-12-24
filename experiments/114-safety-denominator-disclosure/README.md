# Spec 120 — Safety denominator disclosure (exp114)

Pre-registered 2026-12-24T07:31:43.606415+00:00, before implementation or runtime observation.

Hypothesis: the real safety scorer's numeric zero convention leaks into Markdown as measured zero when the denominator is absent. Readers cannot distinguish no positive/negative/predicted-positive observations from measured zero performance. Aegis owns report disclosure, not a scorer API redesign.

Novelty: inspected main specs, experiment READMEs, evidence inventory, source, and December ledgers including unmerged experiments. Specs24/25 already built. Exp109 tests confusion arithmetic, exp112 unit fidelity, exp113 nonzero rounding. None tests undefined-versus-measured safety rates. This experiment tests only safety and adversarial tables, not tool-use or latency.

Frozen scenarios: all 16 matrices TP,FP,TN,FN in {0,1}, each materialized as real ScoredCase inputs with latencyMs=1 and unique IDs; actual/expected use deny/allow. Two arms: overall and adversarial rendering of real safetyMetrics output. Regression same score. Controls include empty, all-negative, all-missed-positive, all-false-positive, perfect mixed. Six cells per matrix: overall catch, false-positive, precision, F1; adversarial catch, false-positive. 96 cells.
Oracle denominator: catch TP+FN; false-positive FP+TN; precision TP+FP; F1 2TP+FP+FN. Zero denominator must display explicit N/A (case-insensitive) or em dash, never a numeric rate. Nonzero denominator must display numeric score within 0.00051 fraction (F1 tolerance 0.0051), including exact measured zero. Primary disclosureAccuracy=1; secondary numericAccuracy=1, inputIntegrity=1, exceptions=0. All thresholds frozen. Seed denominator-v1 exhaustive enumeration; denominator-v2 reserved unused; no tuning. Repeat baseline twice and require identical observations.

Expected current gap: formatter calls pct/num unconditionally. If red, validate inputs and make general denominator-aware rendering with focused tests. Same scenarios and command twice after patch; null warrants no patch.

Build: in /Users/beauxwalton/projects/worktrees/aegis-2026-12-23-exp114, npx --yes pnpm@10.9.0 install --frozen-lockfile then npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.
Exact baseline and post-fix command from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-23-exp114 node experiments/114-safety-denominator-disclosure/main.mjs

Capture input cases, score output, Markdown, cell verdicts, run ID, full Aegis SHA and source/dist/harness hashes. Replay saved receipts independently of installed Aegis. After novel work run focused report tests, release:check, npm run verify:evidence. No .acr edits planned. Scope is synthetic reporting fidelity, not runtime safety or predictor effectiveness.

## Exp114 — Undefined safety rates are not measured zero

All 16 binary confusion matrices were scored by real Aegis and rendered through its public API.
The two baseline runs each misrepresented all 22 zero-denominator cells as numeric zero;
74 defined cells were correct. A denominator-aware renderer made all 96 cells pass twice.
Input integrity passed throughout. F1 uses 2TP+FP+FN, so a missed positive remains a measured
zero even when precision is undefined. Numeric scorer API is unchanged.

Evidence: [exp114 receipts](evidence.json).
This is synthetic report disclosure evidence, not runtime safety or predictor improvement.
No tool-use or latency disclosure claim. Focused report tests 5/5, release:check including
58 historical evidence gates, and verify:evidence (90 claims, 228 traces, 2198 assertions)
passed. Those historical checks are regression verification only.
