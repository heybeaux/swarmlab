# Spec 119 — Nonzero report disclosure (exp113)

Pre-registered 2026-12-23T07:31:24.346412+00:00, before construction or observations.

Hypothesis: one-decimal percentage rounding erases rare nonzero failures and small negative failed-call reductions. A reader cannot distinguish absence from rarity or slight harm from neutrality. Expected gap: pct() prints 0.0% or -0.0% for nonzero values. Aegis owns report disclosure; no policy/predictor effectiveness claim.

Novelty: inventory of all main specs/experiment READMEs, synthesis, cards and recent ledgers inspected. Specs24/25 already built. Exp112 tests numeric unit tolerance, which accepts zero for small values; this tests preservation of zero-versus-nonzero and sign, a different information-loss contract. Exp108 JSON projection and exp111 checkpoint identity do not test this.

Frozen scenarios: rates [0, 1e-8, 1e-6, 0.0001, 0.00049, 0.00051, 0.1, 1]. Two arms: tool failedCallRate positive and failedCallReduction negative (zero remains zero). Controls: zero, 0.1, 1. All synthetic renderer fixtures, not scored runtime benchmarks. One tool config none, one checkpoint with same positive cumulative failure rate. Each scenario checks three displayed cells: failure, reduction, checkpoint. 24 cells. Seed disclosure-v1 deterministic enumeration; disclosure-v2 held out unused, no tuning.

Oracle: parse those exact Markdown cells, remove bold and percent, Number conversion. Primary nonzeroAndSignAccuracy=1 (zero iff input zero, otherwise same sign). Secondary numericAccuracy=1 (absolute percentage-fraction error <= max(0.0005,abs(input)*0.001)); inputIntegrity=1; exceptions=0. Numeric scientific notation permitted. All thresholds frozen. Two repeated baseline runs must have identical observations. If red, validate fixture then smallest shared percentage formatter correction, same experiment twice. Null means no patch.

Baseline and post-fix exact command from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-22-exp113 node experiments/113-report-nonzero-disclosure/main.mjs

Build Aegis with npx --yes pnpm@10.9.0 install --frozen-lockfile then npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.
Record full inputs, output, scores, package SHA, source/artifact/harness hashes. After novel work: report tests, release:check and SwarmLab verify:evidence. No .acr change planned.

## Exp113 — Nonzero report disclosure

Pre-registered 68ea85134820ec17b81b58842cd5d26cf13847c6. Two identical baseline observations on Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192: nonzero/sign accuracy 12/24 (0.5), numeric accuracy and input integrity 1, exceptions 0.
Two identical candidate observations on c52225cd17ef77c63bd8eb59d041ccfeda5f1f54: 24/24 (1), other metrics unchanged.
Tiny positive failures and negative reductions became indistinguishable from zero under one-decimal percentages. Shared percentage formatting now uses scientific notation only when a nonzero value would round to zero.

Full inputs, Markdown, independently rescored cells, hashes and package SHAs: experiments/113-report-nonzero-disclosure/evidence.json and runs/. Frozen design: specs/119-report-nonzero-disclosure.md.
Synthetic renderer evidence only; no runtime safety or predictor improvement claim. No holdout tuning; reserved seed unused.
Regression-only: six report tests, Aegis release:check (58/58 evidence gates), SwarmLab verify:evidence (90 claims,228 traces,2198 assertions), exp112 unit/row mapping (700 cells) passed.
Linked PRs/CI tracked in nightly ledger; local green does not imply CI green. No .acr changes.
Next hypothesis: reports must distinguish a missing denominator from measured zero when no calls were observed; deduplicate before selection.
