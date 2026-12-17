# Spec 114 — Report export ownership (exp108)
Pre-registered 2026-12-17T07:31:43.078882+00:00 before harness construction or package observations.

Hypothesis: latency normalization during JSON export can mutate caller-owned measurements or make subsequent Markdown depend on export order. Aegis owns its report API; loss of measured latency compromises evidence even when numeric scoring is correct. Expected shortfall is in-place sentinel normalization or shared nested output references; this is a falsifiable hypothesis, not an observed bug.

Novelty: reviewed existing spec titles, experiment inventory, claims and report tests. Exp105 concerns label joins, exp106 journal ownership, exp107 scoring denominators. Existing report tests assert headers; this design tests ownership across report composition. Specs24/25 are already built. No runtime policy or predictor claim.

Frozen scenarios: six synthetic result populations (empty; one config; three configs; shared safety metrics across sections; shared metrics across configurations; eight over-time checkpoints). Arms: fresh mutable control; JSON then Markdown then JSON on mutable input; same sequence on recursively frozen input. Deterministic seed label report-ownership-v1; no random sampling, tuning, or holdout used. Reserved v2 cannot be used to tune v1 thresholds.

Machine oracle: deep equality of input before/after; JSON equals independent recursive projection setting only numeric latencyP50Ms/latencyP95Ms/latencyMs to zero; Markdown exactly matches fresh-copy control; repeated JSON identical. Primary inputIntegrity=1 and orderIndependence=1; secondary projectionAccuracy=1 and frozenCompatibility=1, exceptions=0. All required, no tolerance. Preserve full input and emitted strings. Execute twice on baseline and compare scenario rows exactly. Null => no Aegis patch.

Build real public @heybeaux/aegis-bench artifact in /Users/beauxwalton/projects/worktrees/aegis-2026-12-16-exp108:
`npx --yes pnpm@10.9.0 install --frozen-lockfile`
`npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build`
Exact baseline (twice) and warranted post-fix invocation from SwarmLab worktree:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-16-exp108 node experiments/108-report-export-ownership/main.mjs`
Record source/build SHA256, Aegis git SHA, run IDs and raw observations. Post-novel regressions: report tests, pnpm run release:check, npm run verify:evidence. No .acr change expected.

## Exp108 — Report export ownership: honest null (2026-12-16)

Pre-registration 6c60027, harness 584c1e5. Real Aegis baseline 795950fd60a7dc14e11e1a531fe24bfaac2fd192 passed both runs (12 rows each): inputIntegrity, orderIndependence, projectionAccuracy, frozenCompatibility all 1; exceptions 0. Runs report-1797492736318-40478, report-1797492736390-40460. Nested latency normalization did not mutate caller-owned data, including recursively frozen and shared metric objects. JSON and Markdown remained order independent. No Aegis patch, post-fix run, or improvement claim is warranted. Deterministic synthetic report fixtures only; no live workload or predictor inference. Evidence: CLAIMS.json EXP108-NULL and experiments/108-report-export-ownership/runs; verify-receipts.mjs recomputes observations.

Next hypothesis: borrowed full journal records during begin preflight/CAS reconciliation, deduplicated against exp106 before selection.

Regression verification: focused report tests 4/4 passed; verify:evidence claims=91, traces=230, assertions=2208. Full Aegis release:check failed twice on 25ms loader probes (first parity suite / AWS key rule; second determinism test / private-key rule). Logs preserved in regression/. No merge authorized by current evidence. Initial receipt integration used metrics instead of core scores field; corrected receipt adapter without changing raw observations, harness or thresholds.
