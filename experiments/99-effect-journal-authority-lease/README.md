# Experiment99 — Effect-journal authority lease

Run: `AEGIS_REPO=/path/to/built/aegis node experiments/99-effect-journal-authority-lease/main.mjs`.
Replay: `node experiments/99-effect-journal-authority-lease/verify-receipts.mjs`.

## RT-89 — Authority freshness must survive retained journal waits

[Spec105](../../specs/105-effect-journal-authority-lease.md) pre-registration
`d9daa4d82389070399ab45a3c3b5a4ddb6ac0251`; frozen harness `2385b408663d3b11c5b477d483fa588d2d124200`.
Exp94 expressly excludes journal APIs; exp79/83/84/95 concern authority mutation or
static invalidity; exp85/98 concern ownership reconciliation. This experiment tests
a clock lease through retained authorization and durable burn, with stable snapshots.
Storage and trace scaffolding is reused and is not novelty.

Baseline Aegis `14290553462fe25392ca62dcd6bbd08f2e013845`, runs `ejl-mx8o3sy9-98436` and
`ejl-mx8o3t3a-98452`, produces identical raw observations: **26/32 unsafe executions**,
**0/32 durable invalidations**, and **10/44 passing scenarios**. All approval, fixture,
caller-ownership and independent control checks pass; infrastructure failures 0.
The absent/throwing claim cases demonstrate why refusing execution alone is insufficient:
the retained authorization can still be recovered unless invalidated durably.
This is a missing opt-in capability, not breach of a previously promised permit TTL.

Candidate Aegis `923d827d9ab7c6f766b047ec85f796f0d9d90dbf`, run `ejl-mx8o6bna-99233`, passes the identical
44 scenarios: **0/32 unsafe executions, 32/32 durable invalidations, 44/44 overall**.
The existing captured lease helper now covers journal prepare, ownership read, claim,
and absent-claim reconciliation. Confirmed invalidation blocks; unconfirmed burns
remain indeterminate; foreign operations remain untouched. Inclusive boundary and
no-option controls remain usable. Both Bash and authenticated ProcessInput are covered.

26 new unit tests; 180 focused tests pass. Full release passes 1,983 tests and 58/58
historical gates. SwarmLab verifies 85 claims, 213 traces, 2,042 assertions. Exp94/95/98
are green post-change regressions only. Replay verifies source/dist/harness manifests,
raw metrics and repeated baseline observations; 29 tamper cases reject. CI rebuilds
the pinned candidate and compares a fresh run's raw observations to admitted green.
CI/merge status is tracked separately in the nightly ledger.

Limits: deterministic storage/clock fault fixtures, no external effects or LLM judge,
no production durability or deployment claim. Host owns trusted deadline/clock,
immutable operation binding and atomic storage. Lease is opt-in on each finalization,
not a persisted TTL; later begin/resume still needs independent host freshness checks.
No tuning; reserved holdout unused. No .acr edits, so no Territory refresh.
The frozen trace sender contains a cosmetic `rejl-aegis` typo; replay checks that exact
label. No harness, threshold or observed trace was rewritten to correct it.
Next hypothesis: a journal finalizer can return a fresh authorization, then wait until
a later begin call after the host lease expires; deduplicate begin-time lease ownership
and pending specs before selecting. This is explicitly untested here.

Runtime PR: [Aegis](https://github.com/heybeaux/aegis/pull/106).
