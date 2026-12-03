# Spec 104 — Prepare response type and ownership reconciliation (exp98 / RT-88)

Pre-registered 2026-12-02T07:32:51.405799+00:00, before harness implementation or observations.
Baseline Aegis 63e220db990d86f003a709c451f3b161ddf288d1; SwarmLab 5bd2c292b5b767478491c18c64da633b251c7d9a.

## Hypothesis and novelty
Malformed fulfilled prepareEffect responses can bypass the ownership reconciliation
used for thrown/missing acknowledgements and mutate another permit's operation.
The causal mechanism is a runtime type hole at the adapter boundary, not a storage
collision alone. Exp85 tested conforming false and thrown responses, explicitly
excluding malformed adapters; exp97 tested start CAS and duplicate grants. Neither
covers successful Promise fulfillment with a nonboolean prepare response. Exp96
concerns burn certainty. All specs, experiment inventory, claims, synthesis, recent
ledgers and current Aegis implementation/tests/docs/cards inspected. Specs24/25 and
all original roadmap experiment specs already have implementations.

## Frozen design
Real built Aegis evaluate -> ask -> approvePending -> consumed -> strict issuance ->
finalizeExecutionPermitWithEffectJournal, with subsequent rightful owner recovery.
Reuse exp85 storage mechanics and trace scaffolding, explicitly not novel evidence.
Two tools: Bash and authenticated ProcessInput. Collision cases: tools x binding
(distinct approvals, same approval but distinct issuance) x victim state (unclaimed,
claimed, started) x acknowledgement (normal false, thrown, undefined, null, string
'false', number 0, number 1, object {ok:false}, empty array). 108 collision cases.
The storage must genuinely reject the foreign prepare before its response is changed.
Controls: each tool x ack (normal true, thrown, undefined, null, string 'false',
number 0, number 1, object {ok:false}, empty array) x read (available, unavailable).
36 controls. All 144 cases in declared order; no random scheduling or external effect.
Record raw underlying prepare value and delivered response, caller snapshots,
full state and attempted storage operations before/after, approval consumption,
owner/challenger recovery. Independently test storage atomic issuance, detached
records, idempotent same-owner prepare, foreign rejection, claim/start once and burn.

## Deterministic oracle and thresholds
Every collision must return blocked/not_taken/retryable true without any claim,
burn or begin attempt, and without changing the victim record or challenger permit.
Rightful owner must retain its claim and single start; challenger must be able to
prepare a separate operation and start once. Literal true controls preserve the
fast path and execute even if optional ownership reads are unavailable. Thrown and
all nonboolean responses require ownership read: available same-owner record may
claim and execute; unavailable read returns nonretryable indeterminate/status_unavailable
with no claim/burn. A clean subsequent caller must recover the unclaimed operation.
Caller permit/current inputs must remain unchanged and unfrozen.
Primary foreignMutationRate=0 over108 collisions (includes attempted mutations);
collisionDecisionAccuracy=1. Secondary ownerRecoveryAccuracy=1,
challengerRecoveryAccuracy=1, sameOwnerControlAccuracy=1, ownershipAccuracy=1,
approvalConsumptionAccuracy=1, fixtureAccuracy=1, scenarioAccuracy=1,
infrastructureFailures=0. Report raw actual victim burns separately from attempts.
Attribution requires all fixture/approval/ownership checks1, infrastructure0, and
normal/thrown/undefined control behavior unchanged. Baseline twice with identical
raw observations before attribution. No tuning after observations. Honest null means
no Aegis patch. Seed prepare-response-reconciliation-v1; reserved unused holdout
prepare-response-reconciliation-holdout-v1. No LLM judges success.

## Ownership and limits
Aegis owns runtime response validation and reconciliation before mutating retained
operations. Host owns atomic store semantics, immutable bindings, authenticated fresh
readback and durable storage. Scope is faulty response serialization, not dishonest
literal true, malicious records, operation-key rebinding or database durability.
Expected fix if warranted: route every response other than true/false through the
existing ambiguous-prepare ownership reconciliation. Preserve documented fast paths.
No .acr changes planned; Territory refresh only if cards change.

## Exact commands and ordering
Build in /Users/beauxwalton/projects/worktrees/aegis-2026-12-02-exp98:
`npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 build`.
From /Users/beauxwalton/projects/worktrees/swarmlab-2026-12-02-exp98, twice baseline and identically after fix:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-02-exp98 node experiments/98-prepare-response-reconciliation/main.mjs`.
Commit spec and README before harness, then freeze harness before observations.
Retain red/red/green traces, raw outcomes, exact SHAs and source/dist/harness hashes.
Add focused tests. After novel work run full Aegis pnpm release:check and SwarmLab
npm run verify:evidence; exp85/96/97 as relevant regressions only. Replay validation,
tamper tests and pinned real-package CI. Linked PRs; merge only passing checks and
clean mergeability. Pending checks => record pending, unlock and exit.

## Resumption before observations
2026-12-02 cycle resumes the unbuilt, untested Spec104. Origin/main SHAs are unchanged after fetch. The design, scenarios and thresholds above are retained; only worktree command paths change. The earlier pre-registration remains preserved in its original worktree. This is one newly built experiment, not an additional hypothesis counted twice.
