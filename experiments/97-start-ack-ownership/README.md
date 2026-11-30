# Experiment97 — Start acknowledgement ownership

## RT-87 / exp97 — Started state is not caller ownership

[Spec103](../../specs/103-start-ack-ownership.md), pre-registration `d5beca72c077ea68173d0c9ef455d430fc37d554`;
frozen harness `ffebc0080c949c8e2f94c606d70c8a5998f0d055`. The new question is whether a malformed
start acknowledgement can borrow a rival's successful CAS. Exp33 used conforming
boolean CAS; exp96 measured burn certainty. Reused trace/fixture machinery is not
novel evidence. No-write, own-write and rival-write arms distinguish type evidence
from state evidence; both tools consume real approvals and use strict issuance.

Baseline Aegis `551928875dff0809a8438e41127962dbcfba2ef0`, runs
`sao-mx2yda2o-78487` and `sao-mx2yda8p-78504`:
identical raw observations, **8/12 rival cases with duplicate execute grants**,16/30
malformed responses granted execution,12/40 scenarios correct. All controls, state,
rival, approval, fixture and ownership checks pass; infrastructure failures0. A
no-write truthy response already blocks, confirming why the original queued
no-write question was refined to ownership BEFORE observations.

Candidate Aegis `6785d4202ba2dd3edac49160d6954841b36dce88`, run `sao-mx2yfkrc-80691`:
**0/12 duplicate grants,0/30 malformed grants,40/40 scenarios pass**, with exactly
the same harness hashes, command, scenarios, seed and thresholds. Aegis now rejects
nonboolean start acknowledgements before interpreting visible state. Literal true
and false retain their prior behavior. Uncertainty must not become permission.

30new focused regressions,24fail on baseline;691hook tests pass. Retained red/red/green
JSONL, source/dist manifests, independently recomputed metrics and36tamper rejection
cases are in the experiment directory. Replay with
`node experiments/97-start-ack-ownership/verify-receipts.mjs`.
Full release and old exp33/81/96 runs are regression evidence only; GitHub CI and
landing status are recorded in the nightly ledger and linked PRs.

Limits: deterministic synthetic protocol faults; no database durability, external
side effect or production deployment claim. A dishonest literal true is not detected
by type checks. Host owns atomic storage and reconciliation; no fence is rolled back.
No parameter tuning; holdout reserved unused. No .acr changes or Territory refresh.
Next hypothesis: can malformed prepareEffect acknowledgements blur operation ownership
when another operation already owns the permit? Deduplicate before selection.

Run: `AEGIS_REPO=/path/to/aegis node experiments/97-start-ack-ownership/main.mjs`.
Inspect the result/receipt verifier; runner exit0 alone does not prove green.

Runtime PR: [Aegis104](https://github.com/heybeaux/aegis/pull/104). Local regression verification:1,921release tests,58/58historical gates; SwarmLab83claims,207traces,1,982assertions. Exp33/81/96pass. GitHub CI/merge recorded separately.
