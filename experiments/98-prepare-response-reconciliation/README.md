# Experiment98 — Prepare response reconciliation

Run: `AEGIS_REPO=/path/to/built/aegis node experiments/98-prepare-response-reconciliation/main.mjs`.

## RT-88 — Malformed prepare responses require ownership reconciliation

[Spec104](../../specs/104-prepare-response-reconciliation.md) pre-registration `1e36bc6ab3070f60fb3bdb63468ddb23dac3adab`;
frozen harness `cb6a747f9c1ae18ebb782d498b0e0723247b8174`. Resumed the earlier unbuilt design; no prior
exp98 observations existed. Exp85 tests lost responses; exp97 tests start CAS
ownership. This experiment instead tests fulfilled nonboolean prepare responses
against a real foreign operation, plus own-operation recovery. Reused exp85
storage/trace mechanics are explicitly not novel evidence.

Baseline Aegis `63e220db990d86f003a709c451f3b161ddf288d1`, runs `prr-mx78m7fy-32369`
and `prr-mx78m7od-32385`, identical raw observations: **72/108 foreign
isolation failures**, including **24 actual burns** of unclaimed victim grants.
The primary metric includes attempted mutations. Owner recovery84/108, collision
decisions36/108, same-owner controls24/36; overall60/144. Normal, thrown and undefined
responses retain correct control behavior. Fixtures, caller ownership and real
approval consumption all pass; infrastructure0.

Candidate Aegis `96a74eed5981bef87e241041c6d1b65d2fda386e`, run `prr-mx78odqb-33319`: **0/108 foreign
isolation failures, no victim burns,144/144 scenarios pass** with the identical
harness, seed and thresholds. Only literal true acknowledges prepare; literal false
rejects. All other values reconcile the retained ownership before claim/burn.
Available same-owner reads recover; unavailable reads retain uncertainty and leave
recovery possible. Both Bash and authenticated ProcessInput are covered.

36 new unit cases;24 fail on baseline. Focused119/119 pass. Replay recomputes raw
metrics and validates source/dist/harness manifests;33 tamper cases reject.
`node experiments/98-prepare-response-reconciliation/verify-receipts.mjs`
replays pinned evidence; CI also rebuilds the pinned Aegis commit and compares fresh
raw results. Old exp85/96/97 pass as regression verification only. Full release,
GitHub CI and merge status are recorded separately in the nightly ledger.

Limits: deterministic protocol-fault fixtures, no LLM judge, no external effects,
no production database/durability or deployment claim. Host owns immutable
bindings, atomic transitions and authenticated fresh readback. Dishonest literal
true is outside scope. No tuning; holdout reserved unused. No .acr change and no
Territory refresh. Next question: can an own-operation ambiguous prepare wait
past its execution-authority lease without a lease-aware finalization check?
Deduplicate against exp94 before selection; not tested here.

Runtime PR: [Aegis105](https://github.com/heybeaux/aegis/pull/105). Local full release:1,957tests and58/58historical gates. SwarmLab84claims,210traces,2,012assertions. GitHub CI/landing tracked separately.
