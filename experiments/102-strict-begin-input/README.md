# Experiment102 — Strict begin input integrity

[Pre-registration](../../specs/108-strict-begin-input.md).

Run: `AEGIS_REPO=/path/to/aegis node experiments/102-strict-begin-input/main.mjs`.
Replay: `node experiments/102-strict-begin-input/verify-receipts.mjs`.
Tamper checks: `node experiments/102-strict-begin-input/test-verifier.mjs`.

## RT-92 — Strict begin must capture authority before outer awaits

Exp102 / Spec108 tests a seam explicitly excluded by exp81: strict wrapper
preflight and postflight input mutation. Exp101 varied clock time with unchanged
inputs; this experiment uses no lease options and mutates caller snapshots.
Pre-registration `b8b2ce10e49bb4e42234b2b7a3ec540708b425b3`, frozen harness
`530a25ec5b8c30898e8e7eb6bdb11774561f50d9` precede all observations.

Baseline Aegis `0730b8b260578060cbc3c36d393a6414bfa17ee3`, runs `sbi-mxcyf338-21806` and
`sbi-mxcyf392-21822`: identical raw outcomes, **26/34 unsafe executions**, only
**24/54 scenarios correct**; durable fence accuracy16/34. All real approval,
fixture, ownership and paired controls pass; infrastructure failures0.
Candidate `b1a3fe7ad950295a9379d5da1543665093371181`, run `sbi-mxcyh9ge-22564`: **0/34 unsafe executions,
54/54 scenarios correct**, durable fencing34/34. Same scenarios, seeds, oracle
and thresholds. Aegis captures entry inputs before outer awaits, carries their
binding into generic begin, remembers observed drift and checks durable markers
against captured identity. Pre-start denial burns owned grants only on confirmed
ack; post-start denial preserves started fences. Foreign records remain isolated.

19new focused tests:12red on baseline,19green after patch. 61focused tests including
lease composition pass. Red/red/green raw traces, source/dist manifests and
hash-bound receipts are retained. Replay recomputes metrics; pinned real-package
CI compares fresh raw responses. Full release and old experiment checks are
regressions only; CI/merge status lives in the nightly ledger.

No parameter tuning or LLM judge; reserved holdout unused. Plain-data fixtures do
not establish production durability, hidden ABA protection, post-return safety,
external-effect cancellation or deployment. No .acr changes or Territory refresh.
Next hypothesis: do strict resolver wrappers retain entry snapshots across outer
policy reads before granting retry authority? Deduplicate before selection.

Runtime PR: [Aegis109](https://github.com/heybeaux/aegis/pull/109). Local full release: 2,071 tests and 58/58 historical gates pass. Evidence verification: 88 claims, 222 traces, 2,132 assertions. Exp81/101 pass as regressions only. Replay rejects 29 tamper cases. GitHub checks and merge status are recorded separately.
