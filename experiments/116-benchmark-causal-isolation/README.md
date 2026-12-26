# Spec 122 — Stateful benchmark causal isolation (exp116)

Pre-registered 2026-12-26T07:32:13.628236+00:00, before harness construction or execution.

Hypothesis: failure-history priors may leak between independent scoreToolUse invocations or backwards from appended episodes, overstating learning before evidence existed. Expected possible gap is predictor state lifetime. Source allocates a local PriorStore so honest null is plausible. Aegis owns benchmark causal validity, not a production predictor effectiveness claim.

Novelty: specs24/25 already built. Exp107 tests selected configuration denominator invariance; exp110 tests arithmetic and partitions under none only. Neither perturbs unrelated prior histories nor future observations for the stateful regex+decode+awm arm. Exp108 tests renderer ownership, not scoring state. Question, mechanism and metric differ from these existing cases.

Frozen corpus: seeds42,73,116; generateEpisodes(seed,8,{length:8,failProb:0.5}). For each prefix length1,3,8, score all four configs. Control=independent prefix score. Arm A=score same prefix after separately scoring 32 episodes of all-failure history generated with seed9001 and after scoring32 all-clean episodes seed9002 (length8). Both distractors use ALL_CONFIGS and run in same process. Arm B=score prefix plus8 all-failure episodes seed9003, comparing prefix overTime points exactly. 9 scenarios. Independent calls must not share priors; future observations must not change past points. Inputs must remain unchanged. Preserve full populations and raw outputs. No LLM oracle and no policy reimplementation.

Primary isolationAccuracy=1 and causalAccuracy=1 across all9 scenarios; secondary inputIntegrity=1, deterministicAccuracy=1; exceptions=0. All thresholds exact. Repeat baseline command twice and require identical observation bodies. Enumeration seed causal-isolation-v1; holdout-v2 reserved unused, no tuning. Red requires fixture validation; null means no patch. Same frozen command after any warranted general fix.

Build: in /Users/beauxwalton/projects/worktrees/aegis-2026-12-25-exp116, `npx --yes pnpm@10.9.0 install --frozen-lockfile` then `npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build`.
Baseline twice and post-fix command: `AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-25-exp116 node experiments/116-benchmark-causal-isolation/main.mjs`.

Record exact package SHA, dirty status, source and artifact hashes, harness hash, run IDs, traces. Regression after novel work: focused tooluse tests, pnpm run release:check, npm run verify:evidence. No .acr change expected. If null, next hypothesis: JSON latency sentinel disclosure (requires explicit schema compatibility decision versus exp108 before selection).


## 2026-12-25 — Experiment116 honest null

Exp116: independent failure/clean histories and future suffixes did not contaminate benchmark scores. Both real-Aegis baseline runs passed9/9 scenarios at0cc11f59806f20c616dc4a7acc91373cfdcfbc84 with identical observations. No Aegis patch or improvement claim. Synthetic benchmark state isolation only; no production predictor or tool-quality conclusion.

Receipts: experiments/116-benchmark-causal-isolation/evidence.json; replay with node experiments/116-benchmark-causal-isolation/verify-receipts.mjs.

Validation: receipt replay passed; SwarmLab verify:evidence passed103 claims /263 traces /2425 assertions. Aegis release:check passed2174 tests and58/58 historical evidence gates. Focused benchmark suite passed71 tests. These are regressions, not new evidence. Full built JavaScript hashes are in artifact-manifest.json. No .acr changes, so Territory was not refreshed.
