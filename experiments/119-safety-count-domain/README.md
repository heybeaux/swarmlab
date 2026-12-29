# Spec 125 — Safety count-domain export integrity (exp119)

Pre-registered 2026-12-29T07:31:47.154221+00:00, before implementation or observations.

Hypothesis: Aegis report emitters publish invalid safety sample counts without rejecting them. Counts must be nonnegative safe integers; accepting fractional/negative counts or counts outside exact-increment range undermines evidence integrity. Aegis owns this report boundary, not upstream arbitrary-precision storage. Expected gap: no runtime count-domain validation.

Novelty: reviewed existing spec/README inventory, evidence and synthesis, roadmap and latest117/118 ledgers. Roadmap24/25 are built. Exp118 concerns nonfinite arbitrary numeric export; this tests finite but invalid discrete counts in BOTH emitters. Revision integer validation concerns authority journals, not benchmark sample counts. Exactly one hypothesis, no predictor efficacy claim.

Frozen enumeration count-domain-v1: real runBenchmark seed42 episodes2 fixture, retain only first safety config; each of overall/regression/adversarial crossed with total,matrix.tp,matrix.fp,matrix.tn,matrix.fn. Each path crossed with -1,0.5,9007199254740992 (45 hazards); controls crossed with 0,1,9007199254740991 (45 controls). Both toJSON and toMarkdown arms. Additional unmodified fixture control with fractional catchRate=0.125 (both emitters). Independent oracle is mathematical count domain; LLM never judges. No cross-field sum consistency claim: controls deliberately isolate individual fields. JSON controls preserve selected value; Markdown accepts. Freeze inputs and compare snapshot for mutation. Normalize fixture latencies to12/24 before rows.

Primary rejectionAccuracy=1 across90 hazard-arm rows, requiring TypeError and invalid count path. Secondary controlAccuracy=1 across92 control-arm rows, inputIntegrity=1, unexpectedExceptions=0. Two baseline runs must match rows and metrics. Same enumeration twice after fix. No threshold changes; seed991 reserved unused, no tuned or holdout efficacy claim.

Build Aegis: npx --yes pnpm@10.9.0 install --frozen-lockfile; npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build
Exact baseline and post-fix command, twice each from SwarmLab:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-28-exp119 node experiments/119-safety-count-domain/main.mjs

Preserve raw inputs, outputs/errors, run IDs, package SHA and source/artifact/harness hashes. Only red warrants shared safety count validator and focused regression tests. Null means no patch. Then report tests, npm run verify:evidence, pnpm run release:check. No .acr change expected. Merge only clean green CI; preserve red and pending results.


### Exp119 — safety count-domain export integrity (2026-12-28)
Pre-registered spec125 / commit c7cc48c. Current Aegis 0cc11f5 accepted all90 invalid count/renderer cases in two identical runs. Candidate cb69b39 rejected90/90 in two identical runs, with92/92 controls accepted, inputs intact, no unexpected exceptions. Final candidate 56f428d0969a68e6a53acc4fc586047eaf50e5ed changes only unit-test fixture reuse. Both emitters share validation for safety totals and matrix counts; fractional rates remain valid. Aegis PR: https://github.com/heybeaux/aegis/pull/122. Full receipts under experiments/119-safety-count-domain/runs; `node experiments/119-safety-count-domain/verify.mjs` recomputes outcomes and verifies repeatability. Counts are tested individually, not for cross-field sum consistency. No predictor improvement claim. First focused test timed out from repeated fixture construction; fixture reuse gives12 passing tests. CI and release gates recorded in nightly ledger; no merge claim here.
