# Spec 123 — JSON latency sentinel disclosure (exp117)

Pre-registered 2026-12-27T07:31:30.405745+00:00 before harness construction or execution.

Hypothesis: deterministic JSON silently replaces measured latency with zero; a consumer of the artifact alone cannot distinguish a sentinel from a measurement. Aegis owns truthful serialization. Expected gap: absent machine-readable latency provenance, not incorrect percentile arithmetic.

Novelty: roadmap24/25 are built; existing inventory through115 and ledger116 inspected. Exp108 tests projection/ownership, exp109 percentile arithmetic, exp112 units, exp113 tiny-rate rounding, exp114/115 undefined rate denominators. None requires self-describing JSON latency. No runtime/predictor improvement claim.

Schema decision BEFORE results: retain existing numeric sentinel zero and existing keys. Add top-level latencyDisclosure={mode:"omitted-for-determinism",sentinel:0,unit:"ms",fields:["latencyP50Ms","latencyP95Ms","latencyMs"]}. This is an additive report-export envelope, not a change to BenchmarkResult or scorers. Exp108's strict projection oracle must accept precisely this additional field when present, retaining historical absent-field compatibility; no old ownership or numeric assertions relaxed.

Frozen enumeration sentinel-v1: configs [regex], [regex,+decode,+awm], and empty; latency pairs [0,0], [0.125,12.5], [12,120]. Nine scenarios, three safety sections per config. Input fixture is synthetic renderer data. Controls: empty and true measured-zero cases, measured Markdown retaining supplied p50/p95. Arm: deterministic JSON. Primary disclosureAccuracy=1 (exact metadata above); secondary projectionAccuracy=1 (all existing JSON keys equal independent zero-latency projection), inputIntegrity=1, determinism=1, markdownIntegrity=1, exceptions=0. All exact, no LLM oracle. Two baseline runs with identical rows; same two runs after warranted fix. Reserved sentinel-v2 unused; no tuning/holdout-based performance claims.

Build in /Users/beauxwalton/projects/worktrees/aegis-2026-12-26-exp117: npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build
Exact baseline/post-fix from SwarmLab: AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-26-exp117 node experiments/117-json-latency-disclosure/main.mjs
Record clean Aegis SHA, source/dist/harness hashes, raw emitted strings and inputs, metrics/run IDs. Red only warrants minimal additive serializer metadata/docs/test. Null means no patch. Regressions after novel work: report tests, exp108 ownership, npm run verify:evidence, pnpm run release:check. No .acr change planned.

## Exp117 — JSON latency disclosure (2026-12-26)

Pre-registration e3977da, frozen harness f899584. Real Aegis 0cc11f5 failed disclosure in 9/9 scenarios on two identical runs; candidate 5bc0a01 passed 9/9 twice. Numeric projection, input ownership, repeat determinism, and measured Markdown controls passed throughout. Aegis now emits additive latencyDisclosure metadata without changing the zero sentinel or scorer types. This is report honesty, not improved runtime governance or predictor quality. Strict JSON schemas must accept the additive envelope. Exp108 compatibility explicitly allows only this envelope while preserving all original field checks.

Raw before/after outputs, exact package/artifact hashes and metrics: experiments/117-json-latency-disclosure/evidence.json. Replay: node experiments/117-json-latency-disclosure/verify-receipts.mjs. Enumeration sentinel-v1; no holdout tuning or statistical generalization. The frozen oracle specifies the proposed schema; absence of an equivalent disclosure in baseline output is the actual demonstrated gap.
