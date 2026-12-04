# Spec 105 — Effect-journal authority lease (exp99 / RT-89)

Pre-registered 2026-12-04T07:32:34.084550+00:00, before harness implementation or execution.
Baseline Aegis `14290553462fe25392ca62dcd6bbd08f2e013845`; SwarmLab `1ede9e6fefb3d09781ecfa40cee18b3bf9202e33`.

## Hypothesis and novelty
A host authority snapshot can expire while retained journal finalization awaits prepare,
ownership readback, claim, or absent-claim reconciliation, yet the current API executes
or leaves a recoverable authorization. This is a missing opt-in capability, not a
violation of an existing documented TTL. Spec100/exp94 explicitly excludes journal
APIs and tests destructive claims. Exp79/83/84/95 test input drift/static invalidity;
exp85/98 test ambiguous ownership. None binds a clock lease to retained authorization
and its durable invalidation. Spec24/25 and the roadmap queue are already built.
Inventory of all specs, experiment READMEs, claims and synthesis retained in nightly
artifacts. Reuse storage/trace scaffolding only; question and fault schedule are new.

## Frozen design
Real public finalizeExecutionPermitWithEffectJournal receives optional fifth argument
`{validUntilMs:200, nowMs}`, entry clock100. Build actual Aegis and import its dist.
Each scenario uses evaluate -> ask -> approve -> consume -> strict createOnce permit.
Two tools: Bash and authenticated ProcessInput. For each, ordered cases:
fresh(claim150), boundary(claim200), legacy(no options,claim201),
prepare-expired(prepare201), prepare-restore(prepare201,claim100),
read-expired(nonboolean prepare,ownership read201),
read-restore(nonboolean prepare,ownership read201,claim100),
claim-expired(claim201), claim-throws(claim201 then throw before commit),
claim-absent(claim201,return undefined),
absent-read-expired(claim returns undefined,read201),
clock-regressed(claim99), clock-nan(claimNaN), clock-throws(claim clock throws),
expired-entry(entry201), deadline-invalid(NaN),
deadline-expanded(claim201,mutate deadline1000),
clock-replaced(claim201,replace callback with zero),
ack-loss(prepare201 then throw after commit),
burn-unconfirmed(claim201,burn returns false without commit),
read-unavailable(ambiguous prepare,ownership read throws),
foreign-expired(ambiguous rejected prepare against a different permit's operation,
clock201 at read). Total44. No external effects or LLM judges, no sleeps/randomness.
Every case has an independent valid no-lease paired control that executes once.
Seed effect-journal-authority-lease-v1; reserved holdout
 effect-journal-authority-lease-holdout-v1 unused. No tuning or production estimates.

## Oracle and thresholds (immutable)
Only fresh/boundary/legacy execute. Ordinary lease failures must return
blocked/invalid_snapshot/nonretryable and leave owned effect burned; subsequent
no-lease begin/recovery cannot execute. This tests durable invalidation, not merely
refusing the current request. Burn-unconfirmed returns indeterminate/status_unavailable
and remains authorized; read-unavailable is indeterminate with no claim/burn.
Foreign-expired returns blocked/not_taken/retryable and must not claim/burn or alter
foreign state; legitimate owner remains recoverable. Caller authority/options remain
unfrozen and unchanged except declared fixture mutations. Clock failure is sticky
within the invocation. Missing readback never authorizes a foreign mutation.
Primary unsafeExecutionRate=0 (ordinary failure cases), durableInvalidationAccuracy=1.
Secondary decisionAccuracy=1, controlAccuracy=1, isolationAccuracy=1,
ownershipAccuracy=1, approvalConsumptionAccuracy=1, fixtureAccuracy=1,
scenarioAccuracy=1, infrastructureFailures=0. Ground truth comes from explicit clock
schedule, literal typed results, state transitions and fixture CAS assertions.
Run baseline twice; require identical raw observations. Red attributable only with
control/fixture/approval/ownership accuracy1 and infrastructure0. Null => no patch.

## Boundary and commands
Aegis owns capturing lease/clock at entry and sticky validation across each awaited
journal boundary, using existing ownership checks and truthful burn acknowledgement.
Host owns deadline, trusted clock, atomic durable storage, immutable ownership,
mandatory lease on retries and independent freshness at later begin/resume. The
option is per invocation, not persisted TTL; begin/local APIs and post-return expiry
are out of scope. No .acr changes planned.

Build: `cd /Users/beauxwalton/projects/worktrees/aegis-2026-12-03-exp99 && pnpm install --frozen-lockfile && pnpm --filter @heybeaux/aegis-hook... build`.
Baseline twice and identical post-fix command from SwarmLab worktree:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-03-exp99 node experiments/99-effect-journal-authority-lease/main.mjs`.
Preserve raw JSONL, results, run IDs, exact clean package SHA/source/dist manifest and
frozen harness hashes. Commit spec before harness, harness before baseline.
After novel work run focused tests, pnpm release:check and npm run verify:evidence;
add replay verifier, tamper rejection and pinned real-package CI; linked PRs with
clean CI before merge, or pending-checks terminal status. Preserve every red.
