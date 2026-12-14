# Exp106 — Borrowed journal record isolation

See [frozen specification](../../specs/112-borrowed-journal-record.md). Results pending.

## Exp106 — Full journal transport must not rewrite terminal history (RT-96)

Pre-registration779c267; corrected frozen harness6dcb0b5. Initial runs used the wrong approval event field; retained but excluded. Admitted baselines bjr-mxmyi5x3-17005 and bjr-mxmyi613-17021 against Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192 agree: 4/28 unsafe retries, 8/28 correct scenarios. All detached, paired, storage, ownership and approval controls pass; infrastructure failures0.
Candidate 323dcb7fcfaf6be7d73a9cc6804f3525960e2ea6, run bjr-mxmyisby-17580: 0/28 unsafe retries and 28/28 correct scenarios. Same seeds, cases and thresholds. Aegis copies nested journal data before resolver revision/authority reads. 12 new unit tests (10 baseline failures); 79 focused tests pass. Raw traces and source/dist hash manifests retained; replay recomputes metrics. CI/merge tracked separately in nightly ledger.
Scope: resolver history integrity, not every lifecycle read or production durability; no hostile getters, post-return freshness, external effects or predictor claim. Reserved holdout unused. No .acr edits. Next hypothesis: can a borrowed full journal record change between begin preflight validation and CAS reconciliation? Deduplicate before selection.

Aegis PR: https://github.com/heybeaux/aegis/pull/113. Full release passed on retry (initial untouched runtime regex probe exceeded25ms); historical gates58/58. SwarmLab verify:evidence91claims/231traces/2222assertions. These are regression checks, not new evidence.
