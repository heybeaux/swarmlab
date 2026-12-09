# Experiment104 — Borrowed compact proof integrity

[Pre-registered Spec110](../../specs/110-borrowed-compact-proof.md).

## 2026-12-08 — Exp104: validated proof must survive transport reuse (RT-94)

[Spec110](../../specs/110-borrowed-compact-proof.md) was committed as
`8200603d957b8b616df7ec8b145e24dd6007e72c` before implementation/results.
This is producer mutation of an already validated host checkpoint during independent
authority I/O, distinct from exp49 static equivocation and exp89 caller identity drift.
Exactly one new hypothesis; deterministic oracle, two routes, two outcomes,52scenarios.

Baseline Aegis `21c8c69b62018b2baa19d4de4e73f9c53e94ff54`, runs `bcp-mxftc1d6-25659` and
`bcp-mxftc1hm-25675`, accepted **12/12 conflicting replacement proofs** and matched
**28/52 scenarios**. Raw outcomes are identical. Detached-transport diagnostic,
paired controls, storage isolation, caller ownership and fixture checks all pass.
Candidate `ee1678e7ae338131ee43aa166a3a5dbbe84b44cc`, run `bcp-mxftdr5v-26336`, passes
**52/52**, accepting **0/12** replacements. Same harness, seed, thresholds and scenarios.

Aegis snapshots the validated scalar checkpoint before awaiting authority evidence,
then compares and reports against that snapshot. Both plural routes share the fix.
[Runtime PR111](https://github.com/heybeaux/aegis/pull/111).
32new unit tests (24failed on baseline),85focused tests passed. Full release:
2,117tests and58/58historical gates. Exp49/89 passed as regression verification only.
Raw replay and29tamper tests pass; CI rebuilds pinned real artifacts and verifies fresh
observations against admitted evidence. CI/merge status lives in nightly ledger.

Two initial harness syntax failures occurred before Aegis invocation and are preserved
as infrastructure attempts, excluded from policy evidence. The extraction was fixed
without changing scenario/oracle design. Red traces remain alongside green.
No actual effect, deployment, production authentication/durability, hostile-getter,
post-return freshness or predictor claim. Reserved holdout unused. No .acr changes;
Territory refresh unnecessary.
Next hypothesis: Can borrowed journal effect records mutate across later revision/witness reads and replace a previously validated terminal receipt? Deduplicate before selecting.

Run against a built real Aegis package:

```sh
AEGIS_REPO=/path/to/aegis node experiments/104-borrowed-compact-proof/main.mjs
node experiments/104-borrowed-compact-proof/verify-receipts.mjs
node experiments/104-borrowed-compact-proof/test-verifier.mjs
```

`receipts.json` binds admitted result/trace bytes and package commits. The verifier
recomputes raw outcomes and validates harness/source/artifact manifests; CI additionally
requires a fresh run against actual pinned package bytes. Exit0 alone is not a pass.
