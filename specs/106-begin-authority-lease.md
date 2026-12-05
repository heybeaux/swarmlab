# Spec 106 — Begin-time authority lease (exp100 / RT-90)

Pre-registered 2026-12-05T07:32:07.434335+00:00, before harness implementation or observations.
Baseline Aegis 1f8565960349b6ab4a3dce753eec6284914abd4d; SwarmLab 64efe4a70a2fa1aa0b33880cf3601bf63c00529a.

## Hypothesis and novelty
A validly finalized retained grant can start after its host authority deadline, or
expire while beginExecutionEffect awaits storage. Exp94 and99 explicitly exclude
begin/resume. Exp81 checks mutable snapshot drift; exp97 checks CAS acknowledgement
ownership, already covering the stale queue suggestion about truthy responses.
Here the authority fields and conforming CAS stay unchanged while time advances.
This is an absent opt-in capability, not violation of an existing TTL contract.
Inventory of all specs, experiment READMEs, claims, synthesis, Aegis docs/cards and
recent ledgers saved in nightly artifacts. Specs24/25 and original roadmap built.

## Frozen design
Real Aegis evaluate -> ask -> approve -> consume -> strict issuance -> journal
finalize while fresh -> beginExecutionEffect with optional fifth argument
{validUntilMs:200, nowMs}. Fixed entry clock100 unless explicitly expired.
Bash and authenticated ProcessInput; for each, these 20 cases in order:
fresh, boundary, legacy, expired-entry, read-expired, begin-expired,
post-read-expired, begin-restore, read-regressed, begin-nan, begin-throws-clock,
deadline-invalid, deadline-expanded, clock-replaced, burn-unconfirmed,
read-unavailable, foreign-expired, begin-ack-loss, already-started, already-committed.
Fresh advances to150 in begin; boundary200; legacy201 without options.
Read faults occur on first read; begin faults after the actual CAS; post-read faults
on second read. Begin-restore expires201 at CAS then restores100 at second read.
Deadline-expanded and clock-replaced mutate options at CAS while clock201.
Burn-unconfirmed expires at entry and returns false without burn. Read-unavailable
throws before first read. Foreign-expired targets another permit's authorized grant.
Begin-ack-loss commits start then expires and throws. Terminal controls start or
commit before the tested call with expired lease. Total40 cases, independent paired
no-lease controls each. No randomness, external effect, sleeps or LLM judge.
Seed begin-authority-lease-v1, reserved holdout begin-authority-lease-holdout-v1 unused.

## Machine oracle, locked metrics
Fresh/boundary/legacy execute exactly once. Ordinary invalid lease cases return
blocked/invalid_snapshot/nonretryable. Entry/read invalidity burns the owned grant
without begin attempt; invalidity at/after CAS retains started fence and never burns
or rolls it back. Subsequent no-lease begin cannot execute in either case.
Burn-unconfirmed and read-unavailable return indeterminate/status_unavailable;
foreign-expired returns blocked/journal_missing with no mutations and owner can start.
Lost begin ack returns indeterminate, retains started and cannot retry execution.
Already-started/committed preserve respective terminal reason and never mutate.
Caller permit/current/options remain unchanged and unfrozen except declared mutations.
Primary unsafeExecutionRate=0 and durableFenceAccuracy=1 over ordinary invalid cases.
Secondary decisionAccuracy=1, controlAccuracy=1, isolationAccuracy=1,
ownershipAccuracy=1, approvalConsumptionAccuracy=1, fixtureAccuracy=1,
scenarioAccuracy=1, infrastructureFailures=0. Fixture checks atomic issuance,
detached records, foreign prepare refusal, claim/start once and burn prohibition.
Baseline twice with identical raw rows. Attribution requires control/fixture/ownership/
approval accuracy1 and infrastructure0. Honest null => no speculative patch.
No thresholds or schedules tuned after results.

## Ownership and limits
Aegis owns optional captured lease, sticky clock failures at awaited authority/storage
boundaries and refusal to start stale authority. Hosts own deadline, clock, atomic
storage, immutable ownership and compulsory options on every invocation. Not durable
TTL, not cancellation of externally started effects, not coverage of other wrappers
or post-return races. Before-CAS burn requires matched owned authorized record;
after-CAS denial must retain started fence. Reuse exp99 storage/trace mechanics only.
No .acr changes planned, Territory only if changed.

## Exact commands and order
Build: `cd /Users/beauxwalton/projects/worktrees/aegis-2026-12-04-exp100 && pnpm install --frozen-lockfile && pnpm --filter @heybeaux/aegis-hook... build`.
Baseline twice and identical post-fix from /Users/beauxwalton/projects/worktrees/swarmlab-2026-12-04-exp100:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-04-exp100 node experiments/100-begin-authority-lease/main.mjs`.
Commit preregistration first; freeze harness before observations. Preserve red/red/green
JSONL and metrics, package SHA/source/dist and harness manifests. Focused tests,
full pnpm release:check and npm run verify:evidence after novel work. Add replay,
tamper tests and pinned real-package CI. Linked PRs, clean passing CI before merge;
pending checks terminal status allowed. Record uncertainty separately from memory.

Build environment correction before observations: installed pnpm is too old for the lockfile. Use `npx --yes pnpm@10.9.0` for all pnpm commands; no lockfile changes.
