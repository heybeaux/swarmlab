# Spec 124 — Non-finite benchmark export rejection (exp118)

Pre-registered 2026-12-28T07:39:11.176661+00:00 before harness construction or observations.

Hypothesis: toJSON silently maps NaN and infinities to null, and overwrites invalid latency with zero, losing the distinction between invalid arithmetic and an intentional missing value. Aegis owns export integrity. Expect no finite-number validation at the export boundary. A rejected export is preferable to a plausible invalid report. No predictor efficacy claim.

Novelty: inventory of existing specs, experiment README headings, evidence and synthesis plus latest115/116/117 ledgers inspected. Exp60 validates predictor inputs at evaluate, not benchmark output. Exp108 tests finite projection/ownership, exp117 latency sentinel provenance. This tests invalid numeric export rejection, including pre-projection latency; no additive schema change to valid exports. Roadmap24/25 already built.

Frozen enumeration finite-export-v1: use real runBenchmark seed42 episodes2 as fixture. Cross NaN,+Infinity,-Infinity with paths metadata.seed, safety[0].overall.catchRate, safety[0].regression.matrix.tp, safety[0].adversarial.latencyP95Ms, toolUse[0].metrics.failedCallReduction, toolUse[0].overTime[0].cumulativeFailedCallRate:18 hazards. Controls: unchanged fixture and each path set to0 or0.125:13 controls. Reject hazards with TypeError identifying non-finite data; accept controls with selected non-latency value unchanged, valid latency projected to0. Freeze inputs recursively; input integrity must hold. Oracle is explicit finite classification, never an LLM or reimplemented Aegis policy. Encode non-finite inputs as tagged values in receipts, never lossy JSON null.

Primary rejectionAccuracy=1 across18 hazards. Secondary controlAccuracy=1 across13 controls, inputIntegrity=1, unexpectedExceptions=0. Identical rows on two baseline runs and two post-fix runs (normalize fixture wall-clock latency before modifications to fixed12/24). Thresholds frozen; seed991 reserved unused, no tuning. Rejecting non-finite latency before projection is intentional; valid latency keeps current sentinel behavior. No change to Markdown required.

Build in /Users/beauxwalton/projects/worktrees/aegis-2026-12-27-exp118: npx --yes pnpm@10.9.0 install --frozen-lockfile then npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build.
Exact baseline and post-fix command (twice each) from SwarmLab worktree:
AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-27-exp118 node experiments/118-nonfinite-export/main.mjs

Preserve run IDs, tagged raw inputs, output/errors, source/artifact/harness hashes and real package SHA. Red warrants minimal general export validation and unit tests; null means no patch. After novel work: report tests, exp108 projection/ownership regression, npm run verify:evidence and pnpm run release:check. No .acr change expected. PRs only merge with green checks and clean mergeability.

## Exp118 — Invalid arithmetic must not become plausible JSON

Spec124 pre-registration e73fd09, frozen harness da1113e. Real Aegis baseline
0cc11f59806f20c616dc4a7acc91373cfdcfbc84 rejected0/18 non-finite values in
both runs; all13 finite controls passed. Candidate927dfeff58183083408e9b521152a0bf8899e5f6
rejects18/18 with TypeError before latency projection, and retains13/13 controls
in both unchanged-design runs. Inputs remain intact; no unexpected exceptions.
Receipts pin all four raw observations, source/artifact/harness hashes and package SHAs.
Run IDs and independently recomputed metrics: experiments/118-nonfinite-export/receipts.json.

This is export honesty, not predictor or runtime effectiveness. NaN/Infinity are
tagged losslessly in evidence. Seed991 remains unused; no tuning. No valid schema
change. New validation intentionally rejects invalid latency rather than hiding
it behind a sentinel. No hostile accessor/toJSON or cyclic input guarantees.
Focused report tests12/12 and exp108 live ownership/projection regression pass.
Full release and GitHub CI status belong in nightly ledger/PRs; no merge inferred.
No .acr changes, no Territory refresh. Next candidate: JSON safe-integer count
precision (deduplicate before selection; numeric finiteness alone is insufficient).

Local regression completion: release:check passes2176 tests and58/58 gates; verify:evidence passes103 claims,266 traces,2436 assertions. Aegis PR: https://github.com/heybeaux/aegis/pull/121. CI pending; no merge claim.
