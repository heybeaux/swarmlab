# Spec 111 — Dataset join identity integrity (exp105 / RT-95)

Pre-registered 2026-12-11T07:33:09.236908+00:00, before implementation or baseline observations.
Baseline Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192; SwarmLab 752de211b74e4cedf5afa364c3d81e45ebc55543.

## Hypothesis, importance and novelty
Aegis's dataset builder promotes identity-contradictory or exact-ambiguous outcomes
into usable training labels. Exact lookup checks only toolUseId; fuzzy fallback
ignores explicit IDs/provenance and may override exact ambiguity. This contaminates
the outcome-learning loop even though individual decision/outcome rows are valid.
No existing spec/experiment tests collector join identity. Inventory of all 211
specs/experiment READMEs/synthesis/claims, roadmap, recent ledgers, Aegis source,
tests, docs and cards inspected. Specs24/25 already built. Exp104 and queued journal
transport mutation concern terminal proof ownership; exp60 concerns predictor numeric
input. This tests the evidence join before learning, not prediction/calibration.
Exactly one hypothesis; no runtime tool-execution or external effect claims.

## Frozen design
Invoke real built packages/aegis-collect/dist/build-dataset.js on isolated synthetic
JSONL directories. Valid typed decision/outcome rows; deterministic timestamps.
Twenty modes, each with isError=false/true (40 scenarios):
- exact-conflict-tool/source/agentId/sessionKey/runId (5): same explicit call ID,
  one conflicting identity field. Must stay unjoined.
- fuzzy-conflict-tool/source/agentId/sessionKey/runId (5): no call IDs, one
  conflicting identity field, fuzzy enabled. Must stay unjoined.
- fuzzy-conflict-id: different explicit call IDs, same tool/time. Unjoined.
- exact-ambiguous: two same-ID outcomes, one inside fuzzy window and one outside.
  Unjoined; fuzzy proximity cannot resolve exact ambiguity.
- exact-conflict-fallback: exact-ID candidate has a conflicting sessionKey;
  another anonymous compatible outcome is nearby. Unjoined; explicit contradiction
  cannot be overridden by anonymous fallback.
- exact-legacy: one equal-ID same-tool pair with no provenance. Exact join.
- exact-scoped: one equal-ID pair with matching provenance. Exact join.
- fuzzy-idless: no IDs, same tool/time/provenance. Fuzzy join.
- fuzzy-decision-idless: only outcome has an ID. Fuzzy join.
- fuzzy-outcome-idless: only decision has an ID, no exact candidates. Fuzzy join.
- fuzzy-disabled: no IDs and fuzzy off. Unjoined.
- exact-infra: same-ID pair; when error, errorClass=infra => exact/null/unusable;
  when success => exact/0/usable.
All modes except fuzzy-disabled enable TRUST_FUZZY_JOIN=1, FUZZY_WINDOW_MS=5000.
Each scenario repeats with reversed outcome order; outputs must agree. A separate
paired exact-scoped control with distinct ID accompanies every scenario. Wrong
identity candidates are not malformed records. Both identity directions covered by
paired error/success observations; no random timing or runtime mutation.

## Machine ground truth and locked thresholds
Identity means tool and any mutually present source/agentId/sessionKey/runId.
A known unequal call ID is a contradiction. Missing optional identity remains legacy
compatible. Descriptive provider/model fields are not identity constraints.
Exact ambiguity/contradiction must remain none/null/labelUsable=false, with no
outcomeTimestamp or outcome-derived model/provider/ref/agent metadata.
Valid exact/fuzzy controls preserve boolean failure labels, actual outcome timestamp,
input decision features and decision-side provenance. Infra errors remain null.
Primary falseLabelRate=0 over26 hazardous scenarios; scenarioAccuracy=1 over40.
Secondary pairedControlAccuracy=1, orderAccuracy=1, inputIsolationAccuracy=1,
fixtureAccuracy=1, infrastructureFailures=0. Raw output and input JSONL retained.
Repeat baseline twice and require identical raw observations. Attribute red only
with paired controls/order/isolation/fixture all1 and infrastructure0. An honest
null warrants no patch. Do not tune thresholds after observing results.
Seed dataset-join-identity-v1; reserved unused holdout dataset-join-holdout-v1.
No parameter fitting; holdout required if later tuning is introduced.

## Ownership and bounds
Aegis owns identity compatibility and honest ambiguity at its collector join.
Hosts own authentic event IDs/provenance and complete ingestion. No claim that a
matching ID authenticates events, no retroactive repair of live datasets, no model
quality claim. Duplicate decisions / one-to-one matching, malformed JSON schemas,
missing provenance guarantees, time direction and fuzzy calibration are out of scope.
No .acr change planned; no Territory refresh unless cards change.

## Exact baseline and post-fix commands
In /Users/beauxwalton/projects/worktrees/aegis-2026-12-10-exp105:
`npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-collect... build`
Twice baseline, same command post-fix in /Users/beauxwalton/projects/worktrees/swarmlab-2026-12-10-exp105:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-10-exp105 node experiments/105-dataset-join-identity/main.mjs`
Commit registration first; commit harness before observations. Capture exact source,
dist/package manifests, Aegis SHA, run IDs, trace hashes, CLI logs. After novel work:
focused real-implementation collector tests, pnpm run release:check, SwarmLab
npm run verify:evidence, replay verifier and pinned real-package CI. Linked PRs;
merge only with passing checks and clean mergeability; pending checks recorded.

## Resumed registration — 2026-12-12 UTC

The 2026-12-10 worker committed this design but never built or observed it.
The 2026-12-11 worker resumes the same unique untested experiment, without
claiming a second invention. Both origin/main SHAs are unchanged. All design,
scenarios, thresholds and seed discipline above remain frozen. Commands above
now use date-specific worktrees `aegis-2026-12-11-exp105` and
`swarmlab-2026-12-11-exp105`; this path substitution is the only amendment.

## 2026-12-12 resumption
Same frozen design, still unbuilt and unobserved. Remotes unchanged. Substitute 2026-12-12 worktree paths in commands.

## 2026-12-12 — Exp105: identity contradictions must not become training labels (RT-95)

Resumed the previously unbuilt Spec111 design; no second invention claimed. Registration
0096fae and frozen harness 6e5fcbe precede observations. Real Aegis baseline
795950fd60a7dc14e11e1a531fe24bfaac2fd192 produced identical runs
dji-mxlj066v-75654 and dji-mxlj0evi-75959: 24/26 hazardous labels accepted,
16/40 scenarios correct. Paired controls, order, input isolation and fixtures pass; infra0.
Candidate c90e2e91167a700df2766715bea02aa896c107bb, run dji-mxlj1xud-77813,
passes40/40 with0/26 false labels. Same scenarios, seed, oracle and thresholds.

Aegis now checks tool and mutually present call/source/agent/session/run identity.
Exact contradictions and ambiguity block fuzzy fallback; absent legacy provenance
remains supported. Runtime PR: https://github.com/heybeaux/aegis/pull/112. The old collector tests copied implementation;
they now execute real source.36 focused tests pass;13 fail on baseline.
Full release check passes on retry including58/58 historical gates; first attempt
hit an untouched25ms regex loader probe timeout. No threshold was changed.
Evidence verification passes91claims/231traces/2219assertions. Initial local
verifier setup lacked core dependencies; score adapters also needed the TraceEvent
wrapper. Both were corrected without changing raw observations or experiment code.

Raw input/output/log artifacts and hashed receipts preserve red and green.
verify.mjs independently reconstructs expected rows and metrics from frozen fixtures;
CI rebuilds pinned Aegis and compares fresh observations. CI/merge status is separate
in the nightly ledger. Synthetic valid records prove join behavior, not authenticity,
production ingestion, one-to-one attribution, or model quality. No tuning; holdout unused.
No .acr changes; Territory refresh unnecessary.
Next hypothesis: can duplicate decisions reuse a single outcome as independent labels?
Deduplicate one-to-one attribution against existing evidence before selection.
