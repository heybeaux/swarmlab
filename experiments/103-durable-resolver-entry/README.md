# Experiment103 — Durable resolver entry authority

[Pre-registration](../../specs/109-durable-resolver-entry.md).

Run: `AEGIS_REPO=/path/to/aegis node experiments/103-durable-resolver-entry/main.mjs`.

Replay: `node experiments/103-durable-resolver-entry/verify-receipts.mjs`.
Tamper checks: `node experiments/103-durable-resolver-entry/test-verifier.mjs`.

## RT-93 — Retry authority must survive durable resolver preflight

Exp103 / Spec109 tests durable strict resolver input capture across outer policy and
roster awaits. This seam was excluded by exp81; exp102 covered begin/CAS execution,
not read-side retry grants. Generic and continuity resolvers serve as controls.
Pre-registration `0f7a92a36ad0867e991ea400185b374255dba148` and frozen harness `6bc7621c3acfbd74d3a95a1e14a94bfa2318156e` precede every observation.

Baseline real Aegis `19d73ad6dabfe0178f46c9284f40f87c3ed56068`, runs `dre-mxedvj22-43997` and
`dre-mxedvj7n-44013`, returned identical raw outcomes: **9/17 unsafe retry grants**,
only **26/37 scenarios correct**, durable fencing8/17. Two additional failed-burn
cases incorrectly returned retry permission instead of uncertainty. Fixture,
approval consumption, caller ownership and paired controls all passed; infra0.
Candidate `b73ef0a24960538e253d1a203e1bb55615c6f286`, run `dre-mxedy75k-44933`, passes **37/37** with
**0/17 unsafe retry grants** and durable fencing17/17. No scenario, seed, oracle or
threshold changed. Red traces remain committed alongside green.

Aegis captures permit/snapshot before policy I/O, checks the durable marker against
captured identity, remembers drift observed after outer reads, and carries that
binding into generic retry validation. Only owned unstarted grants may be burned,
and burn acknowledgement must be true. Started/committed history is preserved.
Public API signatures remain unchanged; host callers retain unfrozen input objects.

[Runtime PR110](https://github.com/heybeaux/aegis/pull/110). 14new unit cases,9red
on baseline;95focused tests green. Full release:2,085tests and58/58historical gates.
Exp81/102 pass as regression verification only. Evidence gate:89claims,225traces,
2,162assertions. Replay recomputes raw observations;29tamper cases rejected. Pinned
real-package CI rebuilds the candidate and compares fresh observable outcomes.
CI and merge state are tracked in the nightly run ledger, separately from local
validation; no merge success is implied by this record.

No LLM judge or tuned parameters; reserved holdout unused. These plain-data fixtures
prove protocol behavior, not production durability/authentication, hidden ABA,
post-return freshness, deployment or external-effect cancellation. No .acr changes;
Territory refresh not needed.
Next hypothesis: Can mutation of a host-returned durable policy marker during later authority reads alter its validated binding? Deduplicate borrowed host-object ownership across lifecycle APIs before selection.
