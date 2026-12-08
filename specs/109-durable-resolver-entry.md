# Spec 109 — Durable resolver entry authority (exp103 / RT-93)

Pre-registered 2026-12-08T07:32:53.240993+00:00, before implementation or observations.
Baseline Aegis 19d73ad6dabfe0178f46c9284f40f87c3ed56068;
SwarmLab f57dc6952692e0b7eacfb3241ea31b6e50c86bd4.

## Hypothesis and novelty
The durable strict-roster resolver awaits policy and roster reads before generic
resolve captures caller authority. Invalid entry authority can be repaired there,
and an observed revocation can disappear before retry permission is granted.
Aegis must preserve entry authority and observed drift when composing retry decisions.
Exp81 explicitly excludes strict-wrapper preflight; exp102 tests begin/CAS execute
permission, not read-side retry permission. Exp89 concerns terminal lifecycle
identity. This tests a distinct public API and grant, with no begin during resolution.
Generic and continuity resolve are controls: their entry capture already precedes
roster I/O. Specs24/25 and roadmap work already implemented. The complete document
inventory (263 specs/READMEs/claims/docs/cards) is retained in nightly artifacts.

## Frozen design
Real built Aegis evaluate -> ask -> approve -> consume -> atomic shared issuance ->
journal finalize. Detached authenticated plain-data Map storage and valid roster
and durable policy. No local policy reimplementation or LLM judge.
Bash and authenticated ProcessInput; durable resolver cases in order:
unchanged, equivalent, repair-revoked, repair-digest, repair-link, marker-revoke,
marker-restore, roster-restore, burn-unconfirmed, foreign, roster-unavailable,
marker-unavailable, started, committed. Process adds repair-generation.
Generic and continuity each run unchanged and repair-revoked for both tools.
Total37 cases; 17 ordinary hazards. Every case has a paired unchanged same-API
control. Fixture self-checks enforce detached records, one-time claim/start,
permanent burn and foreign-operation isolation.

Repairs start invalid and restore revoked/digest/nested link/process generation at
first roster read. marker-revoke sets revoked at policy read; marker-restore also
restores at first roster read. roster-restore sets revoked at first roster read and
restores at journal read (observable at separate outer boundaries for durable).
Equivalent replaces nested links with equal values. burn-unconfirmed repairs revoked
but burn returns false. Foreign targets another permit's retained record/marker.
Outages throw at named first read. started/committed establish those states before
resolver entry then revoke at policy read. No clock/lease option or parameter tuning.

## Oracle and locked thresholds
Ordinary hazards return not_executed/invalid_snapshot/retryable=false, burn the owned
authorization exactly once, never begin during resolution, and clean recovery cannot
execute. unchanged/equivalent return not_executed/not_started/retryable=true and
leave authorized; clean begin succeeds. Failed burn returns indeterminate/
journal_unavailable/retryable=false, leaves authorized. Foreign returns indeterminate/
journal_inconsistent for durable; leaves other owner's state and owner can begin.
Roster outage returns indeterminate/journal_inconsistent, marker outage returns
indeterminate/journal_unavailable; neither burns and clean recovery can begin.
Started returns indeterminate/effect_started; committed returns executed/
effect_committed; both nonretryable, preserved state, no burn, no recovery execute.
Paired clean resolver is retryable on repeated reads, then begin succeeds once.
Caller input remains unfrozen and unchanged except declared fixture mutations.

Primary unsafeRetryRate=0, durableFenceAccuracy=1 (17 hazards).
Secondary decisionAccuracy=1, controlAccuracy=1, isolationAccuracy=1,
ownershipAccuracy=1, approvalConsumptionAccuracy=1, fixtureAccuracy=1,
scenarioAccuracy=1, infrastructureFailures=0. Record raw responses and recompute.
Baseline twice; identical raw outcomes required. Attribution requires fixture,
controls, ownership, consumption all1, infra0. Null warrants no patch.
Seed durable-resolver-entry-v1, reserved unused holdout durable-resolver-holdout-v1.
Deterministic exhaustive roster; no thresholds selected from outcomes.

## Ownership and limits
Aegis owns detached entry binding and sticky observed drift through outer policy/
roster waits and inner retry validation. Preserve terminal history, require confirmed
burn, never burn foreign state. Host owns authenticated complete fresh plain data,
linearizable durable storage and invoking begin before external effects. This does
not prove deployment, production storage, hidden ABA within one await, hostile
getters/proxies, post-return safety or external-effect cancellation.
Reuse storage/receipt plumbing only; scenario schedule and retry oracle are new.

## Exact commands and ordering
Commit registration before implementation and freeze runnable harness before results.
In /Users/beauxwalton/projects/worktrees/aegis-2026-12-07-exp103:
`npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-hook... build`
Twice baseline and same post-fix command in SwarmLab worktree:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-07-exp103 node experiments/103-durable-resolver-entry/main.mjs`
Record source/dist hashes, exact package SHA, JSONL and results; committed receipts,
raw replay, tamper checks and pinned real-package CI. After novel work: focused tests,
`pnpm run release:check`, `npm run verify:evidence`; exp81/102 as relevant regressions.
Linked PRs, merge only clean passing checks. No .acr changes planned; refresh
Territory only if cards change. Pending checks may end run without merge.
