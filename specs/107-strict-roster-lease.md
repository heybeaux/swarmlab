# Spec 107 — Strict-roster lease composition (exp101 / RT-91)

Pre-registered 2026-12-06T07:32:45.010232+00:00, before implementation and observations.
Baseline Aegis 146d57ea4c23c294aba2a8c41e97ac1816b1d59d; SwarmLab c1d51e54f915ce864ac730d91b9f121f82975b0e.

## Hypothesis and deduplication
Strict-roster begin wrappers cannot carry a host freshness lease across their extra
pre/post authority waits. Passing an option to generic begin alone cannot protect
an outer post-check or remember expiry observed before a restored inner clock.
This is a missing opt-in capability, not an existing TTL contract violation.
Exp100 explicitly excludes wrappers; exp45/46 test roster capability/policy loss,
exp81 mutable snapshots. Here authority data and capabilities stay valid and stable,
while deterministic time changes at wrapper boundaries. Specs24/25 and roadmap
experiments already built. All specs/README headings, claims, Aegis source/tests/docs/cards
inventoried in nightly artifacts; only this question selected. Reused storage and
trace machinery are not novelty. Mechanism under test is composed lease continuity.

## Frozen design
Real evaluate -> ask -> approve -> consume -> strict issuance -> journal finalize.
Then beginStrictRosterContinuityExecutionEffect(..., continuity, options) or
beginDurableStrictRosterPolicyExecutionEffect(..., policyStore, options).
A conforming in-memory journal maintains revision truth, authenticated witness
roster/checkpoints and (durable arm) a marker selected using the real public API.
Both Bash and authenticated ProcessInput; both wrappers; these 15 ordered cases:
fresh, boundary, legacy, entry-expired, pre-roster-expired, pre-roster-restore,
pre-roster-rollback, pre-roster-clock-throws, pre-options-replaced,
inner-start-expired, post-roster-expired, post-roster-clock-nan,
burn-unconfirmed, foreign-expired, roster-unavailable.
Durable wrapper additionally: pre-marker-expired, pre-marker-restore,
post-marker-expired, post-marker-restore. Total68 cases.
Clock100/deadline200, expiry201, rollback99. Fresh advances150 at outer post-roster;
boundary200 there; legacy201 without options. Entry-expired/burn-unconfirmed/foreign
start201. Pre-roster faults on first roster read; restore to100 at first journal read.
Inner-start expiry after actual CAS; post-roster faults on fourth roster read.
Pre-options replaces deadline1000 and clock returning0 while original clock201.
Marker faults on first/second marker read; restore100 on following roster read.
Burn-unconfirmed returns false without a write. Roster-unavailable throws on first
roster read. Foreign case calls with a different permit but actual owner's marker.
Each case has an independent no-option strict-wrapper control. No sleep/randomness,
external effect or LLM judge. Seed strict-roster-lease-v1; reserved holdout
strict-roster-lease-holdout-v1 unused; no tuning.

## Machine oracle and fixed thresholds
Fresh/boundary/legacy execute once; replay blocks effect_started. Ordinary lease
faults return blocked/invalid_snapshot/nonretryable. Pre-CAS faults burn the owned
grant without CAS; inner/post faults retain started with no burn. Clean generic
recovery cannot execute for either. Burn-unconfirmed returns indeterminate/
status_unavailable, keeps authorized and recovery can execute (host quarantine needed).
Foreign: no mutations, owner recovery executes; continuity returns journal_missing,
durable returns journal_inconsistent due to marker mismatch. Roster-unavailable:
blocked/journal_inconsistent, no mutation, clean recovery executes.
Primary unsafeExecutionRate=0 over44 ordinary fault cases. Secondary
 durableFenceAccuracy=1, decisionAccuracy=1, controlAccuracy=1, isolationAccuracy=1,
 ownershipAccuracy=1, approvalConsumptionAccuracy=1, fixtureAccuracy=1,
 scenarioAccuracy=1, infrastructureFailures=0. Thresholds never changed after results.
Raw states, transitions, clock samples, approval decisions, package/source/dist/harness
hashes preserved. Repeated baseline must match raw observations. Fixture sanity
checks prove atomic issuance, claim/start exclusivity, burn fences and foreign isolation.

## Ownership and exact commands
Aegis owns optional captured lease shared across outer/inner checks and sticky faults.
Host owns authenticated deadlines/clocks/roster, atomic durable storage, mandatory
adoption and immediate execution. No persisted TTL, clock trust, database durability,
post-return freshness, predictor or deployment claim.
Build: `npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-hook... build` in Aegis worktree.
Baseline twice and post-fix (identical command from SwarmLab worktree):
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-05-exp101 node experiments/101-strict-roster-lease/main.mjs`.
Freeze harness commit before first run. Patch only after reproducible red. Then focused
tests, `npx --yes pnpm@10.9.0 run release:check`, `npm run verify:evidence` and exp100
regression. Linked PRs and actual pinned-package CI; merge only passing clean heads.
Null results receive no Aegis patch. No planned .acr edits; Territory refresh only if changed.
