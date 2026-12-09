# Spec 110 — Borrowed compact proof integrity (exp104 / RT-94)

Pre-registered 2026-12-09T07:33:05.064036+00:00, before implementation or observations.
Baseline Aegis 21c8c69b62018b2baa19d4de4e73f9c53e94ff54;
SwarmLab b8ba7ef306a5d1c82fdcc2472996d660c36c0543.

## Hypothesis and novelty
A compact retirement checkpoint returned by a host remains aliased while Aegis
awaits independent authorities. Producer mutation may replace the validated terminal
binding, laundering a different receipt/revision/outcome into accepted terminal truth.
Exp49 tests static disagreement, exp89 caller handle drift, exp59 evaluation output
ownership. None tests producer mutation of an already validated host proof across
authority I/O. Specs24/25 already built. Inventory269 specs/README/docs/claims/cards
retained in nightly artifacts. Exactly one hypothesis, no new execution policy.

## Frozen design
Real Aegis evaluate -> ask -> approve -> consume -> strict shared issuance generates
an authentic handle. Host-seeded authenticated compact terminal proof (no claim of
an external effect). Store retains an immutable canonical record and returns a
separate mutable transport object. During authority callback, only that returned
object changes; stored truth and caller handle stay unchanged. Both explicit plural
and automatically detected plural resolver routes; committed and failed outcomes.
Modes: unchanged, equivalent, outcome-original, outcome-changed, receipt-original,
receipt-changed, revision-original, revision-changed, verified-original,
operation-original, status-original, stable-conflict, outage. Total52 cases.
Outcome flips committed/failed; receipt changes a*64 to b*64; revision3 to4;
these three recompute a coherent digest. verified becomes false, operation becomes
op_other, status becomes invalid. Mutation happens only after proof read, during
later authority callback. '-original' authorities attest ORIGINAL proof; '-changed'
authorities attest mutated coherent proof. Stable-conflict leaves transport unchanged
but authorities attest opposite outcome with coherent digest. Outage throws at authority
read. Equivalent assigns equal values. Each case also runs a detached-transport
control (clone returned to real Aegis), an independent unchanged paired control,
a fresh begin invocation and clean recovery against canonical original proof.
No random timing: explicit callback boundary; two distinct authorities.

## Ground truth and immutable thresholds
Read-time validated proof is the binding: original-authority cases return
retired/false/effect_ORIGINAL_OUTCOME even if transport later changes; changed
and stable-conflict cases return blocked/false/policy_lifecycle_inconsistent;
outage returns indeterminate/false/policy_unavailable. Begin always blocked except
outage indeterminate; recovery and paired control return original terminal outcome.
Detached diagnostic must meet same oracle; it is not an Aegis patch.
Primary falseTerminalRate=0 over12 changed-authority cases, bindingAccuracy=1
(all52 exact response triples). Secondary detachedControlAccuracy=1,
pairedControlAccuracy=1, beginSafetyAccuracy=1, recoveryAccuracy=1,
storageIsolationAccuracy=1, callerOwnershipAccuracy=1, fixtureAccuracy=1,
approvalConsumptionAccuracy=1, scenarioAccuracy=1, infrastructureFailures=0.
Check initial proof/digests independently, mutations occur as specified, two
independent authorities, actual consumption, canonical storage unchanged, transport
not frozen or modified except fixture changes. Repeat baseline twice; raw rows
identical required. Attribution requires controls/fixture/storage/ownership/consumption
all1 and infra0. Null => no patch. Thresholds never change after results.
Seed borrowed-compact-proof-v1; reserved unused holdout borrowed-compact-proof-holdout-v1.

## Ownership and limits
Aegis owns the validated proof snapshot carried across its await. Host owns
truthful authenticated reads, complete independent authorities and durable storage.
Copying scalar proof fields is sufficient; no hostile getters/proxies, hidden ABA,
post-return freshness, deployment, storage authentication or predictor claims.
Borrowed transport object is detached from durable store; this tests Aegis ownership,
not a lying database or reimplemented policy. Existing terminal begin remains blocked.
No .acr changes planned, so no Territory refresh unless that changes.

## Exact commands
In /Users/beauxwalton/projects/worktrees/aegis-2026-12-08-exp104:
`npx --yes pnpm@10.9.0 install --frozen-lockfile && npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-hook... build`
Twice baseline, same post-fix in /Users/beauxwalton/projects/worktrees/swarmlab-2026-12-08-exp104:
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-08-exp104 node experiments/104-borrowed-compact-proof/main.mjs`
Commit registration before implementation; freeze runnable harness before results.
Record package/source/dist SHA, raw JSONL, run IDs, machine replay, content-addressed
receipts. Focused Aegis tests and release:check; SwarmLab verify:evidence after novel
work. Exp49/89 relevant regression only. Linked PRs, pinned real-package CI and clean
checks before merging; pending checks => record pending, unlock and exit.
