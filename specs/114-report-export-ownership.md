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
