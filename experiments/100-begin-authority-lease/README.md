# Experiment100 — Begin-time authority lease

[Spec106](../../specs/106-begin-authority-lease.md) pre-registration `db3263f0ce68dfb7e2afc8b1bb94eb9503ce4b61`;
frozen harness `c86771b6b21da6a6501149bd0db9d26220cfcce4`.
Run: `AEGIS_REPO=/path/to/built/aegis node experiments/100-begin-authority-lease/main.mjs`.
Replay: `node experiments/100-begin-authority-lease/verify-receipts.mjs`.

Exp94/99 explicitly exclude begin/resume; exp81 tests snapshot drift; exp97 already
covers malformed CAS acknowledgements. Exp100 tests unchanged authority expiring
between finalization and begin, during start CAS, and during final readback.
Storage/trace scaffolding is reused from99; only the new clock-boundary question
counts as novel evidence. No LLM judges results.

Baseline Aegis `1f8565960349b6ab4a3dce753eec6284914abd4d`, runs `bal-mxa3j4kf-40662`
and `bal-mxa3j4pp-40678`: identical raw observations, **22/22 unsafe executions**,
**14/22 correct retained-state fences**, **16/40 passing scenarios**. Paired controls,
fixture atomicity, real approval consumption and caller ownership all pass; no
infrastructure failures. The14/22 fence successes do not make the baseline safe:
those calls still returned execute after expiry, but retained the started marker.

Candidate Aegis `68c4c17d74dc1d8f9af95f91d9590ac4d3f86fe8`, run `bal-mxa3lo0s-41708`:
**0/22 unsafe executions,22/22 correct fences,40/40 overall** under the identical
harness/scenarios/thresholds. The optional fifth argument captures deadline and
trusted clock. Before CAS, matched owned stale grants burn; after CAS, execution
is denied and the started fence remains. Foreign state and terminal classifications
are preserved; unconfirmed burns and lost acknowledgements remain indeterminate.
Fresh/inclusive/no-option controls execute once. Bash and authenticated ProcessInput.

27 new unit tests;20 fail against baseline,27 pass with fix. Focused98/98 pass.
Full release passes 2,010 tests and 58/58 historical gates. SwarmLab evidence
verification passes 86 claims, 216 traces and 2,072 assertions. Exp97/99 pass as
post-change regressions only. Replay rejects 29 tamper cases. CI/merge status is
recorded separately in the nightly ledger.
Replay recomputes raw observations, manifests, metric values and repeated baseline
identity; CI rebuilds the pinned package and compares fresh raw results to admitted
green. Red traces stay committed. Run output exit0 alone is never the pass oracle.

Limits: missing opt-in capability, not violation of an existing TTL promise; per-call
lease, not durable TTL. Host owns trusted deadline/clock, atomic storage, immutable
ownership and compulsory lease adoption. Resume wrappers and post-return races are
excluded. No external effects, production database proof or deployment claim. No
policy tuning; reserved holdout unused. No .acr edits; Territory refresh unnecessary.
Next candidate: can lease-aware strict-roster begin wrappers lose deadline enforcement
across their extra pre/post authority awaits? Deduplicate before selection.

Runtime PR: [Aegis107](https://github.com/heybeaux/aegis/pull/107).
