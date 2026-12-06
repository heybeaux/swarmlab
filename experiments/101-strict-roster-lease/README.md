# Experiment101 — Strict-roster lease composition

## RT-91 — Authority leases must survive strict-roster composition

[Spec107](../../specs/107-strict-roster-lease.md), pre-registration `2f957e7ad88b9cfc1dfd9b93259a7611a0a94df7`;
frozen harness `e8f69f21b3a8535b73893f42321fbdd32b836026`. Exp100 excludes strict wrappers.
Exp45/46 test authority capability and marker loss; this new question keeps those
valid while the clock expires during extra pre/post authority awaits. The durable
arm also tests expiry at a policy-marker read followed by a restored clock at the
roster read. Reused storage and receipt tooling are not new evidence.

Real baseline Aegis `146d57ea4c23c294aba2a8c41e97ac1816b1d59d`, runs `srl-mxbizbdv-82470`
and `srl-mxbizbjx-82487`: identical raw observations; **44/44 invalid-lease
executions**, only20/68 scenarios correct. All fixture, real approval consumption,
caller ownership and independent no-option strict-wrapper controls pass.

Candidate `b97935f6c96ea206c13c85354b1939c148a3a32a`, run `srl-mxbj1rm3-83464`: **0/44 unsafe executions,
68/68 scenarios correct** with unchanged harness, seed and thresholds. All28
pre-CAS failure cases burn owned grants; all16 inner/post-CAS cases keep started
fences. Foreign ownership and unconfirmed burn remain correctly classified.
Aegis shares one captured lease through outer policy/roster checks and inner begin;
recapturing at inner entry would forget earlier expiry or rollback.

42new unit cases,36failed on baseline;131focused tests pass. Raw red/red/green,
source/dist manifests and hash-bound receipts committed; replay recomputes every
metric. CI rebuilds the pinned real Aegis commit and compares fresh raw outcomes.
`node experiments/101-strict-roster-lease/verify-receipts.mjs`.
Full release, existing exp100, evidence checks and GitHub CI are separately tracked
as regression verification in the nightly ledger, never novel evidence.

Limits: missing opt-in capability, not violation of a prior TTL promise. Deterministic
fixtures establish protocol behavior, not production durability, clock trust,
mandatory host adoption, post-return freshness or deployment. No LLM judge or
parameter tuning; holdout reserved unused. No .acr edits or Territory refresh.
Next hypothesis: can caller-owned execution snapshots change during outer strict
policy/roster waits before generic begin captures them? Deduplicate before selection.

Runtime PR: [Aegis108](https://github.com/heybeaux/aegis/pull/108). Local release:2,052 tests,58/58 historical gates; SwarmLab87 claims,219 traces,2,102 assertions. Exp100passes as regression only; replay rejects29tamper cases. GitHub CI and merge status recorded separately.
