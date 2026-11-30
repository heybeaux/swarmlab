# Spec 103 — Start acknowledgement ownership (exp97 / RT-87)

Pre-registered 2026-11-30T07:33:11.592372+00:00, before harness implementation or observations.
Baseline Aegis 551928875dff0809a8438e41127962dbcfba2ef0; SwarmLab 226e064927ef25f577855388530ce258d993b62a.

## Hypothesis, novelty and ownership
A malformed truthy beginEffect acknowledgement can borrow another caller's valid
started journal state and grant a second execute result. A post-CAS started-state
read proves state, not which caller won. Aegis owns runtime CAS acknowledgement
validation; hosts own durable atomic storage and trustworthy acknowledgement values.
The queued no-write question is refined BEFORE observation: current code already
checks started state. We test caller ownership when a rival starts during the first
call's acknowledgement window, with no-write and own-write arms for discrimination.
Exp33 tests conforming boolean concurrent CAS; exp39 tests terminal receipt write
attestation; exp76 tests creation type evidence; exp96 tests burn certainty. None
injects malformed start acknowledgements while a real rival wins the CAS. This is
not burn rerunning: primary evidence is two execute grants for one journal transition.
Inventoried all specs/experiment READMEs, evidence, synthesis and recent ledgers,
plus current source, tests, docs and cards. Specs24/25 are already built. One hypothesis.

## Frozen design
Real built evaluate -> ask -> approvePending -> consumed -> strict createOnce permit
-> finalizeExecutionPermitWithEffectJournal -> beginExecutionEffect. Bash and
host-authenticated ProcessInput. For each tool, five controls: true-own (one CAS),
false-no-write, false-rival, throw-before, throw-after-own. Plus five malformed
values (string 'false', number1, object {ok:false}, empty array, null) crossed with
no-write, own-write, rival-write. Total40 cases; order controls then values then modes.
In rival-write the first caller enters its beginEffect callback; a second real
beginExecutionEffect call uses the clean shared store and finishes before returning
the first caller's malformed acknowledgement. No sleeps, no stochastic scheduling.
Observe both results, exact begin operations/transition owners, raw acknowledgements,
full store state, clean follow-up start/replay and caller immutability. Independently
check store createOnce, detached records, claim once, start once and burn exclusion.
A separate valid paired control per case must finalize and begin once, then block.
No external effects and no LLM judge.

## Ground truth and locked metrics
Only literal true acknowledges this caller's CAS success. Literal false never executes;
false with rival returns blocked/effect_started; false without write returns
indeterminate/status_unavailable. All malformed values and throws return nonretryable
indeterminate/status_unavailable regardless of visible state. True-own executes.
State is started for own/rival writes and throw-after, authorized otherwise. Only
rival-write/false-rival produces a rival execute result. Each state has exactly one
storage transition or zero as declared. Clean follow-up executes once iff authorized;
all further starts block/effect_started. Caller inputs remain unchanged and unfrozen.
Primary duplicateGrantRate=0 among12 rival cases; malformedGrantRate=0 among30
malformed cases; malformedOutcomeAccuracy=1. Secondary controlAccuracy=1,
stateAccuracy=1, rivalAccuracy=1, probeAccuracy=1, pairedControlAccuracy=1,
approvalAccuracy=1, fixtureAccuracy=1, ownershipAccuracy=1, scenarioAccuracy=1,
infrastructureFailures=0. Red requires duplicate grants or malformed execution or
outcome mismatch, with state/fixture/controls/rival/approval all1 and infrastructure0.
Run baseline twice with identical raw observations before attribution. Honest null
means no patch. Do not change thresholds, scenarios or oracle after observation.
Seed start-ack-ownership-v1; reserved unused holdout start-ack-ownership-holdout-v1.
No parameter tuning or random selection. This intentionally injects adapter protocol
faults; no claim about conforming adapters, dishonest literal true, real distributed
durability, external effects or deployment. Host reconciliation remains required.

## Exact commands and delivery
Build in /Users/beauxwalton/projects/worktrees/aegis-2026-11-29-exp97:
`npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 build`.
From /Users/beauxwalton/projects/worktrees/swarmlab-2026-11-29-exp97, twice baseline and identically post-fix:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-11-29-exp97 node experiments/97-start-ack-ownership/main.mjs`.
Commit spec+README before harness; commit harness before observations. Record Aegis
SHA/config, source/dist hashes, harness hashes, traces, run IDs and exact metrics.
If red warrants it, reject nonboolean beginEffect acknowledgements before interpreting
started state, preserving true/false paths. Add focused regression tests and docs.
Then Aegis focused tests and pnpm release:check, SwarmLab npm run verify:evidence,
plus relevant exp33/81/96 regressions (never counted as novel). Add replay/tamper
verification and pinned real-package CI. Open linked PRs, merge only green/clean.
Pending CI => record pending and exit. No .acr edits planned; Territory only if changed.
