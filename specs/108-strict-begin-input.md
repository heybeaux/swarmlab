# Spec 108 — Strict begin input integrity (exp102 / RT-92)

Pre-registered 2026-12-07T07:32:43.020997+00:00, before implementation or runtime observations.
Baseline Aegis 0730b8b260578060cbc3c36d393a6414bfa17ee3; SwarmLab 56ec9be3579a4bfd814373ac00ce662447ab7c96.

## Hypothesis and deduplication
Strict-roster begin wrappers await policy/roster reads before generic begin captures
caller-owned permit/snapshot. Invalid entry authority can be repaired there, and
post-CAS outer reads can mutate valid authority after generic begin returns execute.
Exp81 explicitly excludes strict-wrapper preflight; exp101 varies time while inputs
stay unchanged. Exp87/88/89 cover selection and terminal lifecycle identity, not
this begin composition. Inventory hashes/headings for all specs, experiment READMEs,
claims, synthesis, Aegis docs/cards and recent ledgers retained in nightly artifacts.
Original roadmap specs24/25 already built. Exactly one new hypothesis selected.

## Frozen design and oracle
Actual built Aegis evaluate -> ask -> approve -> consume -> strict shared issuance
-> journal finalize -> beginStrictRosterContinuityExecutionEffect or
beginDurableStrictRosterPolicyExecutionEffect. Authenticated conforming detached
Map journal/roster/policy storage; no local reimplementation of authorization.
Both Bash and authenticated ProcessInput, both wrappers. Common cases in order:
unchanged, equivalent, repair-revoked, repair-digest, repair-link, pre-revoked,
pre-restore, post-revoked, burn-unconfirmed, foreign, roster-unavailable.
Process adds repair-generation. Durable adds marker-repair, marker-restore,
post-marker-revoked, post-marker-restore. Total54 scenarios.
Repairs start with revoked=true, wrong authorizationDigest, nested revoked=true,
or wrong process generation and restore correct values on first outer roster read.
Pre-revoked mutates current.revoked at first roster read; pre-restore also restores
it at first journal read. Post-revoked mutates at fourth roster read after CAS.
Marker-repair starts revoked and repairs at first policy read. Marker-restore sets
revoked at first policy read, restores at first roster read. Post-marker-revoked
sets revoked at second policy read; post-marker-restore restores at fourth roster.
Equivalent replaces nested links with equal values at first roster read. Unchanged
has no mutation. Burn-unconfirmed uses repair-revoked but burn returns false.
Foreign targets another permit's retained grant/marker without caller mutation.
Roster-unavailable throws at first roster read. No authority lease options used.
Each has an independent unchanged same-wrapper control; generic clean begin retry
inspects durable fencing. Preserve entry/live input, callback observations, operations,
state, approval events and fixture self-checks. No external effect or LLM judge.

Ordinary hazards (34) must return blocked/invalid_snapshot/retryable=false.
Pre-CAS hazards burn owned authorization, never call begin, and clean retry cannot
execute. Post-CAS hazards retain started fence, never burn, and retry cannot execute.
Unchanged/equivalent execute exactly once. Burn-unconfirmed returns
indeterminate/status_unavailable, retains authorized, never begins. Foreign returns
blocked/journal_missing (continuity) or journal_inconsistent (durable), never mutates
and real owner can start. Roster outage returns blocked/journal_inconsistent,
retains authorization and clean recovery executes. Caller objects remain unfrozen,
with only the declared caller mutations. Fixture checks atomic issuance, detached
records, foreign prepare refusal, claim/start once, permanent burn.

Primary unsafeExecutionRate=0 and durableFenceAccuracy=1 over34 hazards.
Secondary decisionAccuracy=1, controlAccuracy=1, isolationAccuracy=1,
ownershipAccuracy=1, approvalConsumptionAccuracy=1, fixtureAccuracy=1,
scenarioAccuracy=1, infrastructureFailures=0. Baseline twice with identical raw
responses; attribution requires control/ownership/consumption/fixture=1 and infra0.
Seed strict-begin-input-v1; holdout strict-begin-input-holdout-v1 reserved unused.
No randomness/tuning/threshold changes. Null means no Aegis patch.

## Ownership and limitations
Aegis owns detached entry binding before outer awaits and sticky observed input
changes across wrapper composition, validated against the retained owned record.
Before CAS require confirmed burn; after CAS preserve started. Host owns authentic
fresh plain data, durable atomic storage, complete roster and effect invocation.
No hostile getters/proxies, hidden mutation/restoration within one await, post-return
protection, external-effect cancellation, production storage or predictor claim.
Reuse exp101 storage/receipt mechanics only, with a new scenario schedule and oracle.
No .acr changes planned; Territory refresh only if cards change.

## Exact commands
Build in /Users/beauxwalton/projects/worktrees/aegis-2026-12-06-exp102:
`npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-hook... build`
Twice baseline, identical post-fix in /Users/beauxwalton/projects/worktrees/swarmlab-2026-12-06-exp102:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-06-exp102 node experiments/102-strict-begin-input/main.mjs`
Commit this registration before implementation and freeze harness before observing.
Record package SHA/source/dist hashes, raw JSONL and results; replay/tamper checks
and pinned real-package CI. After novel work: focused tests, pnpm release:check,
npm run verify:evidence; exp81/101 only as relevant post-change regressions.
Linked PRs, merge only clean passing GitHub CI; pending checks may end this run.
