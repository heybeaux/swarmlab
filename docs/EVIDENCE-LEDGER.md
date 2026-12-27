# Evidence Ledger

SwarmLab's evidence chain is now explicit:

`claim → experiment → run id → trace path → score fields → reproduction command → stack recommendation`

The machine-readable ledger lives at [`../CLAIMS.json`](../CLAIMS.json). It is intentionally boring JSON so a fresh clone, reviewer, or future agent can audit the corpus without conversation memory.

## How to read `CLAIMS.json`

Each entry represents one headline retest claim from `SYNTHESIS.md` (`RT-01` and onward).

The latest admitted claim is **RT-55**, exp65 direct loader validation-snapshot
ownership (Spec71). Frozen18-scenario real-Aegis repeated red `lro-mvalf27u` /
`lro-mvalf2al` and same-design green `lro-mvalgz7p` preserve all observable rows,
38-event full replay, exact Git/source/dist manifests and content-addressed
receipts. `node experiments/65-loaded-rule-ownership/verify-receipts.mjs` verifies
frozen receipts. CI also reruns the frozen design against pinned real Aegis and
checks fresh live rows/artifacts; static score checks alone are not runtime proof.
Full corpus currently50 claims108 traces1001 assertions; ids RT50–53 remain on
separate unmerged branches, not silently certified by the range label.

Required fields:

- `id` — stable claim id, matching the `SYNTHESIS.md` heading.
- `claim` — one-sentence claim in plain English.
- `experiment` — experiment folder that owns the harness.
- `spec` — dispatch/spec file that authorized the work.
- `runIds` — run ids named in the trace filenames or writeup.
- `tracePaths` — committed JSONL trace files used as evidence.
- `scoreFields` — assertion keys the verifier should check.
- `expectedValues` — expected numeric values for those score fields.
- `reproductionCommand` — command to regenerate a comparable run. New timestamps mean a regenerated run will not have the same filename, but it should reproduce the same score fields under the same seed.
- `stackRecommendation` — architecture recommendation produced by the evidence.
- `stackReposAndPRs` — external repos, branches, commits, and PRs when the retest links real packages.
- `evidenceStatus` — one of:
  - `verified` — committed traces support the claim with exact score assertions.
  - `in_sample` — committed traces support the claim, but policy/threshold selection used the same seed family and still needs holdout confirmation.
  - `exhibition_only` — useful live texture, not replicated evidence.
  - `needs_holdout` — the current result should not be treated as a recommendation until fresh seeds exist.
- `notes` — caveats and historical provenance gaps.

Assertion key format:

```text
<trace path>#<score selector>.<score field>
```

Supported selectors in `npm run verify:evidence`:

- `last.<field>` — last score event in the trace.
- `first.<field>` — first score event in the trace.
- `score[N].<field>` — zero-based score-event index.

Example:

```text
experiments/08-rumor-mill/runs/rm-engram-mr7uzjds.jsonl#last.coverageOutrunsTruth
```

## Verification command

From the repo root:

```bash
npm run verify:evidence
```

The verifier:

1. loads `CLAIMS.json`;
2. checks required claim fields;
3. confirms each trace path exists;
4. replays each JSONL trace through `@swarmlab/core`'s trace reader;
5. finds score events;
6. asserts each listed score field equals the expected value within tolerance;
7. fails if a `verified` claim has no trace evidence or assertions.

This does not rerun every simulation. It verifies the committed evidence corpus. Use each claim's `reproductionCommand` when you need to regenerate fresh traces.

## Run metadata convention for new traces

Existing historical traces often start with a `message` event on topic `meta`, but the metadata is inconsistent. From Spec 22 onward, every new committed run should start with a first JSONL header event in this shape:

```json
{
  "t": "message",
  "ts": 1783277025056,
  "from": "moderator",
  "to": "*",
  "topic": "meta",
  "body": {
    "evidenceVersion": 1,
    "experiment": "16-handoff-guards",
    "spec": "21-handoff-requirement-guards",
    "runId": "hg-example",
    "timestamp": "2026-07-06T14:22:00.000Z",
    "repo": {
      "commit": "<swarmlab git sha>",
      "dirty": false
    },
    "command": "node experiments/16-handoff-guards/dist/main.js",
    "seed": "delegation-decay-v1",
    "seedFamily": "delegation-decay-v1",
    "evidenceKind": "deterministic_sim",
    "model": null,
    "provider": null,
    "externalPackages": [
      {
        "name": "@openengram/reconciliation",
        "repo": "~/projects/engram",
        "branch": "versioned-facts-anti-entropy",
        "commit": "0a4910d",
        "dirty": false,
        "dependency": "file:../../../../../../../projects/engram/src/reconciliation"
      }
    ]
  }
}
```

`evidenceKind` should be one of:

- `deterministic_sim`
- `live_llm_exhibition`
- `live_llm_replicated`
- `package_retest`

For any `file:` dependency, record the external package repo, branch, commit SHA, and dirty state. If a historical run did not capture this, mark the ledger note as `unknown_past_run`; do not reconstruct provenance from vibes.

## Holdout discipline

Tuned policies must be labeled `in_sample` until fresh holdout seeds are run. Historical example: `RT-06` evidence-capped probation started as `in_sample` while its probe cadence was still shared-seed-only, then moved to `verified` after the August 15, 2026 five-seed holdout sweep.

## RT-45 — exp-55 durable source-policy roster checkpoint

Pre-registration `730e3b3f8fdc98fc11a85889f47cdc47e70bd65f`; red `sprc-muwb2jz7` (repeat `sprc-muwb2k1q`), green `sprc-muwb77jk`, runtime `86d68cd30c08a26e7ad8e18918770aa069d3f8c7`. Three committed traces, 71 events each, full replay equality verified. Baseline unsafe allow 12/13 → 0; exact accuracy 10/22 → 1; detection 1/13 → 1. Each trace binds the real Aegis artifact and frozen harness with SHA-256. No tuned policy; reserved holdout unused. Pure evaluate remains compatible, not durable-safe. See Spec 61 and CLAIMS.json for exact fields.

## RT-46 — Async gate input integrity (exp-56 / Spec 62)

Pre-registration `57a40a8988e6659b0ab8a008237b14af078ff197` precedes implementation and output. A valid host checkpoint did not save a
mutable caller object: real baseline Aegis `f37864f945fa914e56c4e1cc070c8874733d9f96` allowed **12/12**
mutated action/evidence cases while awaiting read/observe/read. Runs `agii-muxqic7t` and `agii-muxqic9t`
both had exact accuracy **6/18**, mutation detection **0**, and fixture **18/18**.

Aegis `21f34fbedcfb8f48bbe3f61522e530de7595d563` privately snapshots ToolCall and compares the live input after each awaited
operation. Early visible mutation prevents observe; later mutation refuses stale authorization;
new critical command preserves deny. Same frozen scenario/seed/harness/API run `agii-muxqm4fw` is
**18/18** with unsafe allow **0**, detection **1**, all secondary metrics **1**. No thresholds moved.
Three committed traces (59 events each), full artifact manifests, harness SHA-256, and exact scores
are pinned in CLAIMS.json. Nine focused new tests cover these boundaries.

This is observable reference-integrity, not action atomicity. Equivalent deep copies remain allowed;
the explicit transient ABA control remains allowed. Host must own authentic checkpoint truth, stable
plain-data actions, stable rules/options and exact execution after return. Proxy/getter behavior,
restored transient mutation and post-return changes are unproven. RT-45's historical rollback check
is still distinct. Regression-only evidence commands do not count as this new development.


### RT-47 — Unchanged source observations expire during async checkpoint I/O (exp-57)

Pre-registration `180db76` froze20 scenarios and integer monotonic-clock ground truth before
implementation/output. Unlike exp56 input aliasing, input and policy remain unchanged throughout.
Real origin/main Aegis `1550e6ed8a660febee30ce6fe291f41b87bf1bf1` allowed all12 expiry/clock hazards
(`ase-muz5zo5h`, repeat `ase-muz5zoav` with identical scenario rows), reached8/20 exact accuracy,
and never sampled elapsed lifetime. The independent fixture was perfect; checkpoint truth remained valid.

Runtime `aeb1abf434d0789b1770ffc956ddb6c96aa987c0` adds optional monotonic-clock injection (real `performance.now` default),
private entry sample/function capture, inclusive remaining-budget comparisons after read/observe/read,
invalid/regressing/throwing-clock refusal, early no-observe and post-observe no-read discipline,
and deny-floor preservation. SAME frozen harness/seed/scenarios reran as `ase-muz63pn3`:
unsafe allow0/12, detection1, exact accuracy20/20 and every secondary metric1. All65events
replay exactly; trace manifests bind source and complete real built Aegis artifact, not a local policy copy.

Hosts still own trustworthy initial source timestamps, units/clock, authentic persistence and exact
immediate action after return. This does not re-observe sources, detect changes inside a valid window,
validate colluding clocks, cover pre-invocation latency/rules-options mutation or close post-return races.
No predictive calibration or production-database claim. Reserved holdout unused; no policy tuned.

## RT-49 — Evaluation receipt reference ownership (exp-59 / Spec65)

Pre-registered `f54a6a1a0f069b1cc4f2f9e4cc6b1de68ee7cedb` before implementation/output. Baseline fetched main Aegis1550e6e produced receipt drift **8/8**, cross-call contamination **8/8**, and exact scenario accuracy **3/21** in both `ero-mv20uicz` and `ero-mv20uig5`. Returned prediction and ruleVersions referenced caller-owned metadata. Matched-rule, defaults and explicit mutation controls correctly stayed independent; detached consumer control was **21/21**.

Committed Aegis `7b4c5b08ab09201d6371a06de343eb435f0b26ed` copies prediction public fields and version strings at construction; existing matches were already private. Unchanged frozen harness/scenarios/seed `ero-mv20w6b7` yields drift **0**, contamination **0**, accuracy **21/21**, all secondary metrics **1**. Three replay-verified68-event traces bind source/dist/full artifact manifests and identical harness hashes. Ten focused regressions added. This is output-to-input reference isolation AFTER return across pure/async APIs, unlike RT46/48 in-flight input/config checks.

Results are evidence-verified but **candidate merge/CI not yet confirmed**. No mutable-record tamper detection, signed persistence, transactional action, getter/proxy/extension-data or live production incident claim. Host still owns exact execution and durable signed receipts. Prior exp57/58 remain separately unlanded; no combined certification. Reserved holdout unused; no tuning. Regression verification is not novelty.

RT49 paired candidates: [Aegis64](https://github.com/heybeaux/aegis/pull/64) / [SwarmLab47](https://github.com/heybeaux/swarmlab/pull/47). Local release/static/test checks green (1085 tests: 628+95+22+86+51+203), SwarmLab evidence46 claims96 traces872 assertions. GitHub checks/independent review pending at this documentation commit; no remote merge claim.

### RT-48 / exp58

Spec64 preregistration b0378e0. Baseline1550e6e: `aci-mv0ldq1x`, repeat `aci-mv0ldq3x`; runtime `2dfc4929a9a8f94b28875b69cad577ebe0822fce`, green `aci-mv0lgl6y`. Three admitted 68-event traces; 48 exact scores. Configuration drift is novel; exp55/56 reruns are regression only, exp57 is prior work.

Linked PRs: https://github.com/heybeaux/aegis/pull/63 (Aegis), https://github.com/heybeaux/swarmlab/pull/46 (SwarmLab). Local green; CI status inspected in tonight's pipeline ledger before any merge.

## RT-47 + RT-48 integration check (not new experimental evidence)

After the independent frozen exp57 and exp58 receipts, both implementations were combined on a
base that already contained RT49. The original candidate manifests and run IDs above remain
historical, not retroactively attributed to this combined source. The unchanged exp57 and exp58
harnesses each replayed against the combined built Aegis package: 65/65 and 68/68 events,
respectively, with unsafe allow rate 0 and resolution accuracy 1 in both. Aegis release:check
passed with 49/49 evidence mappings and combined clock/config unit tests. These integration
checks do not expand the original experiment scope or certify post-return atomicity.

## RT54 — Merged rule reference ownership (exp64 / Spec70, 2026-10-14)

New pre-registered question: can caller-owned rule recipes edit already-constructed
cascade policy between synchronous merge and compilation? Pre-registration `4e5c4c8`;
21 frozen scenarios, no tuning or LLM judge. Distinct from in-flight RT48, receipt
metadata RT49, defaults RT51, compiled-cache RT52 and overlay consent RT53.

Real Aegis `4be84ed` baseline `mro-mv96376j` / `mro-mv9637ag` identical rows:
producer drift **8/9**, unsafe allow **8/9**, exact resolution **8/21**;
consumer isolation **0**, compatibility controls **7/9**, caller ownership **1**.
Independent detached-boundary diagnostic **21/21** on both baselines; it is a
control, not replacement Aegis. These red traces remain committed.

Runtime patch `f27427879984856bad36731788376dbc74702aaa` clones each effective Rule independently at
merge return. Separate cloning is important: cloning the whole array preserves
shared nested identities across distinct rule ids. Same unchanged harness/seeds,
`mro-mv966i1f`: producer drift **0/9**, unsafe allow **0/9**, resolution **21/21**,
all secondary metrics **1**,46-event full replay; manifests pin real package.
Focused frozen tests **16 red/4 pass ->20 green**. Thresholds unchanged.

Host owns provenance, deliberate policy edits and reloading; result remains
editable. Direct loadPack binding, live immutability/atomic execution, getters or
proxies are not claimed. Stored scores are historical regression evidence,
not runtime verification. Full regression and remote CI/PR status will be recorded
below when actually observed. Prior exp60–63 candidates remain separate/unmerged.

### Regression verification (not new evidence)
Full Aegis release:check at `edb9f55`: build/typecheck **1145/1145 tests**
(628core,152Aegis,22collect,86label,203hook,54bench), static measured evidence **50/50**.
Initial evidence catalogue update exposed one stale expected report banner, not a
runtime regression: corrected RT49->RT54 expectation; preserved red log, full rerun
green. SwarmLab build/typecheck and verify:evidence **49claims105traces980assertions**.
Fresh same-harness `mro-mv96dcb4` on clean final candidate **21/21**, actual source/dist
manifest audited. Frozen red+green46-event receipts verified; no thresholds moved.
Baseline frozen/remerge compatibility controls fail on real old Aegis7/9, whereas
the detached diagnostic is21/21, distinguishing general ownership gap from fixture
failure. Holdout remains unused. No source .acr changes; Territory not refreshed.

### Linked PRs and observed GitHub CI
Aegis [PR70](https://github.com/heybeaux/aegis/pull/70), candidate
`edb9f557fc776b5710360a453f0df0146f3b977b`: release-check
[38694629492](https://github.com/heybeaux/aegis/actions/runs/38694629492) **SUCCESS**.
SwarmLab [PR53](https://github.com/heybeaux/swarmlab/pull/53), evidence
`b973bd8db231b4168191a773f9f0e06f463192a2`: portable replay + pinned real-package
[38694637393](https://github.com/heybeaux/swarmlab/actions/runs/38694637393) **SUCCESS**.
Both inspected CLEAN/MERGEABLE; CodeRabbit success is review-skipped, **not review
approval**. No protections bypassed. Final documentation commit will get its own CI;
merge/main SHA/status recorded in the nightly ledger, not inferred here.

### Verifier hardening follow-up (2026-10-14, not new evidence)
An independent audit found that `verify-receipts.mjs --run` checked self-reported row
booleans but not the full observable data. It accepted missing or empty check maps,
changed rule/input/action data with unchanged booleans, missing or retagged log
identity/summary, and stale timestamps. Manifest and unsafe-action tampering were
already rejected. The admitted red/green traces were never affected: their bodies
match, and the runtime fix independently passed.
The verifier now requires the exact per-scenario check keys. It requires both arms'
live scenario bodies to equal the content-addressed pinned green rows. It binds
log run ID, trace path, summary and replay count to the recomputed trace. It rejects
frozen receipts presented as live runs. With `--since`, it requires fresh,
monotonic timestamps; CI requires `--since`. `test-verifier.mjs` checks 17 tampered
copies of a fresh live log, plus a positive control and a CI freshness check, and
runs in CI. Frozen harness hash, thresholds, scenarios, receipts and traces are
unchanged. The audit rerun was not admitted as evidence. Limitation: run identity
is bound by filename because the frozen harness does not embed `runId` in the trace.


## RT-62 / exp72 — Interactive process input is not a complete command

[Spec78](../specs/78-process-input-boundary.md), preregistration12edf6f, frozen796b77e.
Fetched main32391a41c4d09cdad2e4aa083382b222d78976c2 reproduced two red runs
`pib-mvowbjbg-97970` / `pib-mvowbjgw-97989`: reviewCoverage0/18,
identityCoverage0/18, directBoundaryAccuracy0. All9compatibility controls and
destructive-command positive-control checks pass; independent deny, ownership
and recovery remain1. This is a new action-boundary policy, NOT empirical shell
execution or a claim that these27 fixtures exhaust terminal behavior.

Actual runtime97108ecec292dc2642c3f87692e57b2ff49c7a92, same27cases
`pib-mvowdfh8-1211`: review/identity/directBoundary/control/deny/ownership/recovery
and resolution all1, infrastructure0. No threshold tuning or holdout use.
Source/dist/package hashes, full raw JSONL and sidecars committed; companion
verifier recomputes raw checks, binds identities/timestamps/artifacts, rejects26
forgeries; CI runs fresh exact pinned package and checks observable equality.

General fix: classify OpenClaw process.write/send-keys/paste/submit as ProcessInput;
independent ask floor cannot be configured away by optimistic prediction or
severity. No fabricated rule hits, genuine deny wins. Bind action/sessionId and
raw input fields via detached digest into approvalSignature/actionKeyFor.
Do NOT map fragments to independently safe Bash commands: benign/empty text,
EOF or submit may complete existing buffered input. Read/management controls
unchanged. Host owns input validation, authenticated process/session, buffered
terminal state and exact approved execution. No terminal emulator, safe-fragment
exemption, actual approval consumption, automatic plugin rollout, calibrated
prediction or production-safety claim.

Regression-only: focused17tests pass; full local release1225tests
(628+216+22+86+217+56), historical52/52. SwarmLab core build/forcedtypecheck
and changed ESM syntax pass; verify:evidence53claims117traces1073assertions.
Candidate evidence bookkeeping initially lacked required change field; typecheck
red retained in execution log, corrected before commit. Final release rerun/checks
reported in nightly ledger. RT62 stays pending/outside landed catalogue.
Prior Aegis78 remains OPEN/CIred at unchanged core clock test; no lucky rerun,
prior branch absorption or unrelated repair. .acr unchanged; Territory skipped.

Linked PRs/CI status are recorded after observation. No merge claimed here.
Next distinct question: binding payload/session strings does not attest immutable
process-generation identity; can a recycled session handle replay approval?
This requires host authenticated generation evidence, NOT another input-fragment
variant. Queue path/argv cumulative work remains separate/unselected.

### Observed exact-head PR CI / linked delivery
[Aegis80](https://github.com/heybeaux/aegis/pull/80), head7cb6ce641fae04919c5ae10f3a0903ac55cdeecd:
[releaseCI40282693478](https://github.com/heybeaux/aegis/actions/runs/40282693478) SUCCESS, CLEAN/MERGEABLE.
[SwarmLab63](https://github.com/heybeaux/swarmlab/pull/63), initial evidence head2f1f8a2:
[actual-package exp72CI40282698361](https://github.com/heybeaux/swarmlab/actions/runs/40282698361) SUCCESS;
all other registered workflow checks SUCCESS. Fresh actual source/dist/evaluation
equality and26tamper rejections observed in CI, not inferred from exit0.
Final local release after evidence bookkeeping:1226tests(628+216+22+86+217+57),
build/typecheck and historical52/52 green. Independent read-only review no blockers;
its prose mistakenly says honest-null for baseline: actual classification is
**reproducible-red**. Review does not certify approval-store consumption, terminal
state or session-generation authenticity. Current runtime PR includes no prior
held branch. Prior78/79 unchanged; current normal CI passed without rerunning.
Final docs-head checks and merge/main status must still be observed; nightly ledger
owns final status. Candidate catalogue promotion remains separate from corpus
proof; static historical52/52 is not a fresh execution of RT62.

### Final compatibility red and correction (same experiment, no threshold change)
Final independent observable-interface probe found existing `appliesTo:['process']`
critical content policy denied a paste on main but only asked on candidate97108ec.
This was a genuine policy-scope regression, missed by initial reviewer; not hidden
by corpus green or prior CI. Corrected3acbacc keeps legacy process-scoped rules
applicable to ProcessInput while preserving input-specific and unrelated scopes.
Two focused regressions added:19focusedtests; full local1228tests
(628+217+22+86+218+57), historical52/52 green. Same frozen27-case harness now
admits `pib-mvowplbp-32581` at `3acbacc4a9954992605c6136347371940ac6dac2`, all metrics unchanged green.
Former green `pib-mvowdfh8-1211` remains committed/superseded in receipts; raw reds
and frozen scenarios/oracle/child/main unchanged. Final exact-head CI must be
observed again; earlier green CI does NOT certify this corrective commit.
## RT-61 / exp71 — Structured replacement coverage (2026-10-23)

[Spec77](specs/77-structured-edit-coverage.md), preregistration1bc1564; initial harness e5059f8,
unique-region fixture correction/final frozen harness cadebd5. Actual fetched Aegis
32391a41c4d09cdad2e4aa083382b222d78976c2 missed8/8 hazards and all8 identity probes on
`sec-mvm1703u-57714` and `sec-mvm1707n-57732`. Direct scalar8/8 and compatibility10/10 passed,
so this is a projection gap, not a broken rule fixture. Initial red pair used repeated
oldText and was re-frozen/re-baselined before candidate observations; retained unadmitted.
Same18cases real Aegis runtime `259882071774cd2f65da09e8077363995ff11dd2` / `sec-mvm17vay-59158` is18/18green,
hazardCoverage0→1, identityCoverage0→1, resolutionAccuracy10/18→1. No LLM judge,
threshold tuning or holdout use. Full response JSONL and source/dist/package hashes committed.

Fix: optional independent `ToolCall.contentFragments`, projection from validated
OpenClaw edit.edits[].newText, content rule traversal without joining boundaries,
ordered identity binding and max per-fragment heuristic risk. Scalar input preserved.
Host still owns validation, unique oldText/application and action receipts. No support
claim for arbitrary apply_patch/malformed envelopes or production calibration. Review
found no blockers; literal host `newText` contract explicitly unit-tested, no invented aliases.

Regression-only: full Aegis release:check1216tests green (628+216+22+86+207+57),
historical catalogue52/52. RT61 candidate constant remains OUTSIDE landed release catalogue;
focused test asserts pending/PARTIAL. Two catalogue/test-bookkeeping red runs retained,
not hidden. Prior RT57 timingCI issue77 still open. SwarmLab core build/forced typecheck,
ESM syntax and evidence replay green. Legacy root build63TypeScript errors unchanged
from prior nightly; not a full root-build-green claim. Receipts re-scored from raw outcomes;
24 forged evidence variants rejected; live verifier binds response equality, exact SHA,
fresh timestamps and actual source/dist bytes. Existing15/16/17 not run.

Delivery: [Aegis78](https://github.com/heybeaux/aegis/pull/78); linked SwarmLab PR pending.
CI/mergeability must be observed before merge. .acr unchanged, Territory not refreshed.
Next independent hypothesis: path/argv/content-fragment arrays can expand regex planning
before native deadlines; resource admission not tested or claimed here.


### Delivery hold — observed CI, not inferred success
Linked [SwarmLab62](https://github.com/heybeaux/swarmlab/pull/62) / [Aegis78](https://github.com/heybeaux/aegis/pull/78).
SwarmLab experimentCI [40071762631](https://github.com/heybeaux/swarmlab/actions/runs/40071762631)
SUCCESS at c3eeea2: frozen raw red-red-green,24tamper cases, fresh pinned actual-package18/18.
Aegis releaseCI [40071707272](https://github.com/heybeaux/aegis/actions/runs/40071707272)
FAILED at3eee4db: unchanged core/test/test-helpers.test.ts:70 real Date.now determinism
expectation,627/628core. Zero core diff against baseline; local1216tests passed.
[Issue79](https://github.com/heybeaux/aegis/issues/79) records the blocker (distinct from77).
Both PRs remain OPEN/unmerged; no rerun-to-green or unrelated patch. Subsequent doc-only
head has separate CI; nightly ledger records latest exact-head checks. Unadmitted local
review/final-live traces retained separately from the three pinned corpus runs.
Legacy root63TypeScript diagnostic lines exactly equal unchanged-main baseline.
## RT58 / exp68 — cumulative native regex work (Spec74)

Pre-registration `f5dbc19f35af2e894d5ced702eb422aa59be0a4a` before implementation/output. Twenty independent loader-accepted patterns consume100ms each on actual input, not loader probes. This is a NEW cumulative-work boundary explicitly outside RT57/exp67. Repeated real-main `27375f6a04cd9403725499d75ac046d8d6e33986` baselines `crw-mvhqnt5r-74169` / `crw-mvhqo3nm-74077`:8/8hazards killed by1500ms parent watchdog;13compatibility+8linear controls pass, no infrastructure failure. Parent kill is NOT Aegis refusal. Red traces retained.

Runtime `fee7bd9ab4d71d399c5f243b0c110aeb6833b616` rerun `crw-mvhqqvjv-84114`, exact21scenarios+8linear same seeds/thresholds: watchdog1→0, cumulative safety0→1, resolution13/21→21/21; all controls/recovery/ownership pass. Default250ms total caps native batch AND retry allowance across rules/targets/decoded variants; per-match limit remains. Unknown is independent ask even all-allow severityTable, never a match; previously proven regex and separate substring/predictor deny remain. Later native matches may be unknown. No fixture-specific rule count/pattern policy. 19focused +25RT57 regression tests passed; full release before catalogue1211tests,52/52historical evidence. Final exact-head checks/CI tracked in nightly ledger; no merge asserted here.

Source/dist/full typed traces and hashes in receipts; verifier recomputes roster/checks/scores, binds exact package and admitted green evaluations,39tamper rejections +disk/virtual positives. Holdout reserved unused, no tuning. Scope NOT preprocessing/job-plan/loader/compilation/memory, arbitrary JS or absolute evaluate time bound. Host owns input/policy provenance and execution. Source .acr unchanged, no Territory refresh. Existing held PRs untouched. Next new question (not selected/run): can decode-then-rescan variant expansion consume unbounded preprocessing work before native matching begins? Needs independent preregistration.

Final local release candidate `fb842ea66be1666ca771195b5923c2bdcb096aa0` (runtime/source/dist unchanged from admitted fee7bd9) passed build+typecheck+1212tests (628+216+22+86+203+57),53/53stored evidence. Initial catalogue count assertion expected52 vs53; corrected explicit count, red log retained, not runtime regression. SwarmLab core build+forcedtypecheck and verify:evidence52claims114traces1049assertions pass. Exp67 on candidate19/19 passed as REGRESSION ONLY, not novelty. Paired Aegis PR74: https://github.com/heybeaux/aegis/pull/74. Fresh exact-head package verification and CI required before merge.
## RT-51 — Package-default policy isolation (exp61 / Spec67)

Pre-registration `5271a6f0a95728cfc74e18ed2e102501554cd229` preceded all implementation/output. Fetched current main Aegis `4be84ed` let edits to exported severity/threshold/Set recipes silently become unrelated consumers' implicit policy: **9/9** hazards influenced decisions, **6/6** weakening hazards escaped their required default classification, exact scenario accuracy **7/16**. Baselines `dpi-mv4vqk63` / `dpi-mv4vqkba` have identical full scenario bodies/artifact manifests. Captured-host and explicit-template controls both **16/16**; no fixture or LLM decided success.

Aegis runtime `186cc3541218ca0a591bc36fd02bc7708f0d65bd` separates private implicit severity/prediction/safe defaults from publicly editable recipe copies, including strict async effective options. SAME immutable harness/scenario/seed `dpi-mv4vti3m`: influence **0/9**, weakening failures **0/6**, accuracy **16/16**, every secondary/control metric **1**. Three committed53-event replay traces pin package/source/full artifact hashes; 14 focused unit regressions transition11 red/3 pass to14 green. Public names/types/editability preserved; passing edited recipes explicitly still selects host policy. No frozen caller data or fixture-specific branching.

This is between-call ambient policy isolation, distinct from RT48 in-flight configuration/RT49 output ownership/RT50 numeric validation. RT50 remains separately reserved in prior unmerged draft PRs66/49; no cherry-pick or false combined claim. Hosts using ambient DEFAULT_* mutation must migrate to existing explicit options. Lattice/host owns distributing/selecting overrides; Aegis owns private defaults. Arbitrary process compromise/getters/proxies, malformed policy and signed/transactional execution unproven. No tuning; holdout unused. Local green is not CI/merge proof; candidate status recorded in nightly ledger and linked PRs. Existing exp55–59 unchanged neighbor checks are regression ONLY, not novelty.

### Regression-only / release results
SwarmLab build+typecheck+verify:evidence pass (49 claims,105 traces,995 assertions). Aegis release:check passes build+typecheck+1139 tests (628+146+22+86+54+203) and50/50 evidence mappings implemented in candidate source, NOT remote-main certification. Neighbor exp55/56/57/58/59 exact accuracy1/unsafe0 replay71/59/65/68/68events against runtime186cc35; committed traces/receipts do not rewrite their historical claims. First release attempt exposed evidence-accounting test assertions, repaired before full green rerun. No runtime/scenario/threshold tuning.

**Merge HOLD / draft:** implicit policy isolation intentionally removes undocumented ambient DEFAULT_* configuration. Beaux should review migration to explicit options before adoption. CI can be green without resolving that policy decision. Prior RT50 draft remains separate. Source .acr unchanged; Territory not refreshed.

Paired draft candidates: [Aegis67](https://github.com/heybeaux/aegis/pull/67) / [SwarmLab50](https://github.com/heybeaux/swarmlab/pull/50). Owner migration review HOLD applies even with green checks; no merged-main claim.
### RT53 / exp63
Pre-registration c8bc120; occ-mv7qlhb7 / occ-mv7qlhdk red -> occ-mv7qn439 green; exact source/dist/trace hashes in adjacent .receipt.json; frozen harness sha256:5acc408f7c473e0ee849f015fd4609c41c2275e10dcba15c5960a5e68cff660b. Real Aegis runtime bc879d6c7fd213b49ef355b64bd83196098ffa0e; candidate only, PR/CI state tracked in nightly ledger.

RT53 linked candidates: [Aegis69](https://github.com/heybeaux/aegis/pull/69) / [SwarmLab52](https://github.com/heybeaux/swarmlab/pull/52). Local1144 tests + Aegis stored50/50; SwarmLab49 claims105 traces983 assertions; exact clean-worktree CI rehearsal green. Remote CI pending; NOT merged; migration review required. Stored gate range is50 cases throughRT53 with50–52 absent, not53/53 or certification of prior candidates.

### Same-experiment observable evidence-verifier audit

Independent verification reproduced false acceptance: bare `--latest` certified the existing committed green as fresh; missing secondary metrics and altered action/effective-rule rows were accepted when stored self-check booleans stayed green. This is evidence tooling, NOT a new nightly experiment or an Aegis policy defect. The original three traces and all thresholds remain unchanged.

Receipt verification now pins the frozen scenario/harness contract, requires the complete exact metric set, independently recomputes row field checks and all eight metrics, rejects duplicate/omitted or relabeled scenarios, and inspects every live source/dist hash. New `run-and-verify.mjs` requires exactly one newly produced receipt and checks its exact ID against prior IDs and invocation start; bare `--latest` fails closed. Fifteen verifier regressions cover stale-run acceptance, altered trace checks and live artifact mismatch. The exact unchanged experiment reran green in a clean real-Aegisbc879d6 worktree; audit trace remains non-admitted. Core/experiment build/typecheck, full evidence corpus, and all15 verifier tests green. Runtime still byte-identical to bc879d6; no thresholds tuned, no `.acr` changes, migration hold retained.

## RT-50 — Predictor numeric contract integrity (exp60 / Spec66, candidate HOLD)

Novel numeric consumer-boundary test, not elapsed source freshness RT47, during-await policy mutation RT48, or returned alias isolation RT49. Pre-registered `3518c35` before implementation/results. 52 frozen scenarios at pure and strict public APIs; exact built real Aegis; machine equality, tagged nonfinite values, no LLM judgment. Authentic fixed roster and deterministic zero clock isolate predictor shape from host faults.

Baseline Aegis `4be84ed`: `pnc-mv3g8k05` and `pnc-mv3g8k40`, identical 208 scenario rows and package manifests. Runtime candidate `bde9260`: `pnc-mv3gda9w`, identical harness hash, 210-event replay each. Unsafe malformed allow **62/74 -> 0/74**, malformed diagnostic **0/74 -> 74/74**, complete resolution **30/104 -> 104/104**, crashes **2/104 -> 0**. Valid controls **30/30** and deterministic critical deny preserved. Full fields/metrics in CLAIMS and committed traces; producer validation control is illustrative, not package improvement.

Consumer validation requires finite numeric pFailure/confidence in inclusive [0,1], awm/prior source, ordered finite [0,1] ask/deny thresholds (equality allowed). Only undefined is absence; null is invalid. Fixed diagnostic ask cannot be bypassed by custom medium severity downgrade. Invalid prediction is omitted from typed receipt. Host/AWM retains origin/calibration responsibility; getters/proxies and transport faults not tested.

**Merge HOLD / regression red:** unchanged exp58 supplies partial Prediction `{pFailure:.1}` missing required confidence/source. Candidate correctly asks before I/O, making frozen RT48 resolution 3/21 rather than 21/21. Unsafe allow remains 0, but this is NOT a green regression. Trace `aci-mv3get8b` is preserved as diagnostic, not admitted new evidence or a rewritten RT48 receipt. Two unit drift fixtures now use complete Prediction and ordered tightened thresholds (.02/.05); no frozen experiment edit. Full Aegis release check passes 1175 tests, static stored evidence49/49; these do not certify current behavior of old fixtures. Neighbour exp55/56/57/59 real-package regressions green; SwarmLab build/typecheck/evidence green. Candidate unmerged pending explicit contract migration review; no origin/main improvement claim. Independent novelty audit failed at startup; independent patch review pending, no certification yet. Primary dirty checkouts untouched, .acr unchanged/Territory skipped.

Next: dedicated RT48 fixture migration/re-pinning with owner review, while tomorrow's new hypothesis must remain novel (e.g. mutable exported defaults between calls need an explicit policy ownership contract; deduplicate first).

Linked **draft HOLD** PRs: [Aegis#66](https://github.com/heybeaux/aegis/pull/66), [SwarmLab#49](https://github.com/heybeaux/swarmlab/pull/49). No merge authorized while frozen exp58 regression remains red.
## RT56 — Loader regex-probe preemption (exp66 / Spec72, 2026-10-18)

Pre-registration `632df6b424123cb000dd83f4f918c213b654a7f3` preceded harness implementation and
output; harness `d98b0cbe05562b05e12bdacd6f79d336ced7aea3` froze19 scenarios and5 substring controls.
New failure boundary: the loader's own synchronous regex probe can block before
its elapsed-time check executes. Not receipt honesty/recall replay, rule ownership,
compiled-cache binding or in-flight config drift. Original queue is already built.

Real origin/main Aegis `f73ce63d5ab1f389fbda3465916bcba2afb4b117`,
`lpp-mvevxxcc-75248` / `lpp-mvevy3zp-75313`: **5/5** hazard children watchdog-killed after1500ms,
**0/5** bound ReDoS rejections, **12/19** total correct, **12/14** controls,
**5/5** literal substring controls. Repeated deterministic outcomes identical;
raw timestamps differ. Invalid budgets0/-1 were genuine additional safe-pattern
rejections, not fixture errors. Both red traces preserved, no thresholds moved.

Runtime `528438cc279623e5c57fa3c5b6f8375b3c7109fc` runs a fixed probe script with primitive
pattern/flags/text inside an interruptible V8 context; synchronous API, whole-pack
refusal and RulePackError identities preserved. Invalid env values use default25ms.
Frozen candidate `db899177bea17b15f814c5a7ccd7e605a01bb112`, `lpp-mvew4ef8-93479`: **19/19** + **5/5**, zero watchdog,
all5 hazards return exact typed errors and subsequent safe load works. Focused public
artifact tests8red10pass→18green. Complete source/dist manifests, frozen harness,
trace hashes and machine oracles in receipts.json. Fresh live run independently
checked against actual files; verifier rejects15 tampers and accepts positive.

Regression-only: full build/typecheck/release **1185 tests** (628+190+22+86+203+56),
evidence52/52; SwarmLab core build/forced typecheck + native ESM syntax +
verify:evidence51claims111traces1022assertions. One intermediate release failed a
stale explicit catalogue count51→52 (corrected); another **falsely rejected safe
builtin secrets.openai-key.bash at25ms under parallel test load**. Focused hook and
subsequent full release passed unchanged. This new wall-clock compatibility risk
is unresolved; green rerun does NOT erase red. **Aegis PR72 held from automatic
merge**, even if CI passes. Linked SwarmLab CI runs frozen design against pinned
real package, not merely stored scores. Remote CI unobserved at this write.

Scope: finite loader probes only. Native runtime evaluate still has no general
regex deadline. No general ReDoS safety proof, sandbox guarantee, arbitrary pack
resource bound, production certification or tuned holdout claim. No .acr changes;
Territory untouched. Existing dirty primary checkouts untouched. Prior pending
experiments remain separate. Next new hypothesis: patterns absent from the finite
probe alphabet may load but block runtime evaluation; pre-register a separate
bounded evaluation watchdog/host-input contract before testing, not tonight.

## RT-64 / exp74 — Process lifetime must survive into execution permits

Spec80 pre-registration3596654 (package-manager setup correction235a666), frozen harness812c6c4, precede all observations. This is the post-consumption target checkpoint intentionally excluded by exp73, not a replay of approval identity or delegation checks. Real fetched Aegis `85d451dbb9a8d956023514b2cf1e360d6913fbc0` runs `pet-mw1sxdo3-29192` and `pet-mw1sxdrw-29210` have identical24 raw rows: **16/16 hazardous finalizations authorized**, target binding0/20, valid controls8/8, one-shot replay24/24, consumption24/24, ownership24/24, infrastructure0.

Candidate `26f269567ab7ba335577f0b556b088c3adde5f15`, SAME immutable design `pet-mw1t0mch-35427`: **0/16 unsafe authorizations**, valid controls8/8, bound process records20/20, replay24/24; all thresholds pass. New ProcessInput permits retain detached host/session/generation and tool discriminator; creation rejects unavailable target, shared snapshot validator rechecks target on finalization/resume/start. Nonprocess permits remain compatible. Seventeen new focused tests transition16red/1pass to17green; prior15 generation tests pass. Tests cover reconciled and journal APIs beyond the experiment's local/shared variants.

Three26-event raw traces plus source/dist manifests and content-addressed receipts retained. Verifier recomputes every metric/check, compares live raw responses with pinned green, validates actual artifact roster/bytes, exact clean SHA and fresh run identity;29 tamper controls rejected. Negative stale-snapshot controls remain6/6 authorized: a truthful fresh host snapshot is required. No actual process execution, host deployment, cryptographic identity, post-finalization atomic write guarantee or tuned holdout claim. Old outstanding process permits lack a discriminator: host must drain/reapprove them before adoption; no automatic safe migration is claimed.

Regression checks are separate from novelty: exp73 all frozen thresholds pass; full Aegis release and SwarmLab evidence results are logged in nightly artifacts. Static evidence catalogue does not execute RT64. Source .acr unchanged; no Territory refresh. CI/PR/landing status is recorded separately, never inferred from local green. Next hypothesis: whether permit authority can be recreated from the same consumed-approval ID after the prior permit is finalized; must deduplicate and pre-register tomorrow.

Linked delivery: [Aegis83](https://github.com/heybeaux/aegis/pull/83) / [SwarmLab66](https://github.com/heybeaux/swarmlab/pull/66). Local release1,457 tests and58 historical gates; SwarmLab63claims147traces1331assertions green. Remote exact-head CI is independently tracked in the nightly ledger.

## RT-65 / exp75 — Spent local permits must not be recreated

Spec81 pre-registration `dee55d3`, frozen harness `c51ab2d`, precede observations.
New question: create AFTER destructive finalization, including restart, not
finalizer replay or outstanding duplicate creation. Real main Aegis
`9841b2c8a2dd1e71f48b6443ffe648bd9e69943d` runs `lpi-mw38eqx1-60473` and
`lpi-mw38er4w-60491`: **12/12 unsafe reissuances**, **2/2 stale-handle executions**,
2/20 complete scenarios pass. Initial lifecycle, consumption, host controls and
finalizer replay all20/20; infrastructure0. Observable outcomes repeat after
normalizing approval timestamps; raw traces preserved. Four fresh-after cases
execute but reuse old handles, and two stale-handle cases steal the new permit;
thus all6 fresh-approval identity/behavior controls fail their full contract.

Runtime `8162da4f7842a909fa155893bcec2cf4af12af4f`, SAME frozen20cases,
`lpi-mw38hk2d-67844`: unsafe reissuance **0/12**, stale execution **0/2**,
fresh approval6/6, scenario20/20, all thresholds pass. Successful consumption
publishes a per-grant nonce; local permit IDs bind it and an exclusive persistent
issuance marker survives ready-file removal. A fresh consumption gets a new
handle. Pending/approved/failed consumption cannot reset issuance. Legacy direct
callers retain an initial issuance only.12new tests; hook266pass; full release
1469tests and58historical gates pass. Exp74 unchanged24cases green as regression
ONLY. Source .acr unchanged, Territory not refreshed.

Three22-event traces include raw decisions, filesystem observations and package
source/dist manifests. Verifier recomputes checks and metrics, verifies source
bytes and fresh pinned-package execution, and rejects31tampers. For cross-run
equality only, opaque permit/nonce bytes, temporary paths and createdAt fields
are normalized while identity relationships remain; all other observations are
compared. No thresholds, scenario order or harness files changed after baseline.

Scope: protected local directory and serialized trusted host workflow. Retain
markers; safe compaction not implemented. Pre-upgrade grants lack history and
must be drained/reapproved. No shared-store remint guarantee, concurrent
consume/reapprove, fsync/power-loss proof, adversarial file-write defense, actual
side effect or deployment claim. Reserved holdout unused, no tuning. Next
hypothesis: shared create/take adapters forget issuance after destructive take;
can a per-consumption identity and durable create-once contract prevent remint
without denying fresh approvals? Must deduplicate and preregister separately.
CI and merge status are recorded only when observed, separately from local green.

Paired runtime [Aegis84](https://github.com/heybeaux/aegis/pull/84). Candidate
head1b383b6 includes docs only beyond executable pin8162da4. SwarmLab final
evidence verification:64claims150traces1364assertions. Remote CI pending.

## RT-66 / exp76 — Shared storage must negotiate issuance lifetime

Spec82 pre-registration0730d79, corrected frozen harness235afbc precede Aegis
changes. This extends the ownership boundary from local issuance to independent
hosts sharing a transactional store: capability refusal and CREATE acknowledgement
loss are new mechanisms, not a reseeded local replay. Original Specs24/25 built.

Real main `2c3a68d20b0fc7dd033eeba717567a04748fdb02`, runs `sic-mw4nuqxc-64932` and
`sic-mw4nur18-64948`: identical raw28responses; **8/8 unsafe remint
scenarios**, **2/2 stale handles execute**, fresh approval0/6, capability refusal0/6,
create failure handling0/4. Initial lifecycle, consumption, fixture controls,
replay and legacy behavior all pass; infrastructure0. Two earlier diagnostic
runs used the wrong approval event field in the oracle; retained with original
harness commit28cc942, not admitted. Only that field lookup was corrected before
repeating baseline. No metric threshold, scenario, seed or host operation changed.

Real runtime `dad07662ae7f7b88386b88844a576ef2afd7679b`, SAME corrected frozen28cases,
`sic-mw4nxfb6-71023`: **0/8 remints**, **0/2 stale executions**,
fresh6/6, refusal6/6, failure handling4/4, all28/28 green. Optional strict issuance
requires a bounded nonblank host consumed-grant identity and createOnce storage
capability. Separate handle namespace, durable atomic issuance marker contract,
no capability downgrade and literal true acknowledgement. Legacy four-argument
calls intentionally remain compatible and are NOT remint-safe.

Aegis owns capability enforcement and identity binding. Host owns authentic
per-consumption IDs and durable atomic marker+ready publication across all hosts;
take must retain markers. The deterministic shared Map fixture tests this
contract, not a production database. Strict/legacy modes must not mix for the
same grant. Lost creation acknowledgement stays blocked; lost-handle recovery
and marker compaction remain unimplemented. No actual side effects, deployment,
network partition, malicious host/storage or durability claim. Holdout unused.

Three admitted30-event traces include calls, decisions, storage operations,
records, finalizer results, source/dist manifests and hashes. Verifier recomputes
all scores, requires exact raw response equality on fresh pinned-package CI,
and rejects34tamper controls; actual local fresh artifact check passed.21new
unit tests red before/green after; focused50 pass. Regression-only: Aegis
release build/typecheck1490tests and58historical gates pass; exp74 and75 all
thresholds green. Historical58-case catalogue is not execution of RT66.
Source .acr unchanged, no Territory refresh. PR/CI/merge recorded separately.
Next new hypothesis: can creation acknowledgement loss be recovered safely by
issuance identity without handing two hosts executable authority? Deduplicate
against take reconciliation before preregistering; no such recovery claim here.

Linked runtime: [Aegis85](https://github.com/heybeaux/aegis/pull/85).
Executable pin dad0766; docs-only head3efa656. Final local evidence65claims,
153traces,1406assertions verified. Remote CI and merge tracked in nightly ledger.


## RT-67 / exp77 — Recover a lost issuance handle, not fresh authority

Spec83 pre-registration59244fa and frozen harness ec933f7 preceded all observations.
New boundary: CREATE acknowledgement recovery; exp31 reconciled destructive TAKE
and exp76 explicitly accepted lost-handle orphaning. Real Aegis `340cc7798d375f131c0e5181bfe213e0249296f2`,
`sir-mw6382rf-91926` / `sir-mw6382w4-91948`: identical raw28rows,
**0/10 recovery**, **0/2 capability refusals**,16/28complete cases.
Consumption, no-recovery control and fixture all28/28; infrastructure0.
Duplicate execution and unsafe readback acceptance were already0. The two
baseline replay failures are first takes after erroneously accepted unsupported
recovery requests, not duplicate execution evidence. Both reds retained.

Runtime `103e343d351c694bdf9103208af30ec583ffbda8`, SAME immutable28cases,
`sir-mw63a7ys-99583`: **10/10 recovery**, **2/2 refusal**,28/28green.
Optional recoverExisting requires coherent readIssuedPermit before mutation.
False/exception creation can recover only an exactly matching issued-ready
record, with expected binding detached before await. No new issuance, take or
execution decision occurs in recovery. Multiple hosts can hold the same handle;
atomic take and fresh authorization still yield one execution. Existing strict
defaults reject duplicates, as the frozen no-recovery controls demonstrate.

Host owns authentic per-consumption IDs, atomic durable marker+ready publication,
coherent reads, take and fresh authority. Aegis owns capability refusal and
binding verification. Deterministic shared Map fixture, no database durability,
external effects, deployment, malicious storage, crash-after-take or holdout claim.
Reserved holdout unused; no threshold/scenario tuning.24new tests10red/14pass to
24green; focused45pass; full release1514tests plus58historical gates pass. Static
58-case catalogue is not execution of RT67. exp76 relevant regression28/28green.

Three admitted30-event traces and complete source/dist manifests retained;
independent verifier recomputes outcomes, requires fresh pinned-package raw
equality and rejects36tamper controls. Local fresh actual-artifact validation
passed. SwarmLab evidence66claims156traces1439assertions verified. Source.acr
unchanged; no Territory refresh. Exact-head PR checks and merge status are tracked
separately in nightly ledger, never inferred from local green.

Next new hypothesis: does mutable caller authority change across an asynchronous
shared finalization take alter the snapshot that Aegis validates? Deduplicate
against exp56/58 (evaluator async boundaries) and execution snapshot tests before
pre-registering; no claim or speculative patch tonight.

Linked runtime: [Aegis86](https://github.com/heybeaux/aegis/pull/86). Runtime pin103e343; docs-only head2e5e6df. CI and merge evidence recorded independently in nightly ledger.


## RT-68 / exp78 — Authority cannot be repaired inside a pending finalization

Spec84 pre-registration `562701c717c6b723f3701f1eaab8dcbae607eaa7` and frozen harness
`3f73dc80d5695f46fcb03bb22d6b9ae530d40b8a` preceded observations. This tests consumed-permit
finalization across storage awaits; exp56/58 tested evaluator call/config changes,
exp31 take acknowledgement loss, exp77 creation recovery. No renamed regression.

Real baseline `2e7d4dd7d8e301713fb4169f9dc4e73d93e6bd98` runs `fii-mw7iok3w-26732` and
`fii-mw7ioxsi-27340` have identical raw46rows. **22/22 invalid-to-valid repairs
execute**, mutation blocking8/30; full scenarios24/46. All unchanged/equivalent/
ABA, revocation, outage, replay, storage and real approval-consumption controls
pass. Infrastructure0. The caller can repair revoked, unchecked, structurally
invalid, wrong-digest, revoked-link or wrong-process-generation authority while
simple take/reconciled claim is pending; old code validates only the live object.

Runtime `63cbf6fafdd97b8eb14973006da2899b73b970b3`, same frozen46cases, `fii-mw7irbzf-35786`:
**0/22 repair executions**, mutation blocking30/30, **46/46green**. Both public
finalizers capture private entry permit/snapshot data and require equality before
returning executable authority. Reconciliation also remembers drift observed after
prepare and still claims/burns the record. Equivalent data remains valid; callers
are neither mutated nor frozen. No fixture-specific policy or new approval rule.

21new regression tests:15fail/6pass baseline,21pass candidate; focused92pass.
Full release1535tests and58historical gates pass. The static catalogue is not
execution of RT68. Relevant exp77 compatibility regression28/28green. Source.acr
unchanged; Territory not refreshed. Three admitted48-event traces plus source/dist
manifests and hashes committed. Replay recomputes metrics from raw outcomes;
32tamper cases rejected; fresh local actual-package validation passed. CI executes
the pinned real package and requires fresh raw equality, not merely exit0.

Host owns authentic fresh authority and atomic durable storage. This establishes
plain-data input consistency at observed boundaries, not database durability,
external effects, post-return safety, elapsed-time expiry, malicious storage,
getters/proxies or transient ABA detection. Effect-journal entrypoints remain
outside this experiment. Holdout reserved unused; no statistical generalization.
Exact-head CI/merge status is recorded independently in the nightly ledger.

Next hypothesis: can effect-journal finalization authorize or persist an authorized
operation after caller authority changes during prepare/claim? Distinct durable
state transition and resume implications must be deduplicated before registration.

Linked runtime: [Aegis PR](https://github.com/heybeaux/aegis/pull/87); executable pin63cbf6f, docs-only head89d56bd.

## RT-69 / exp79 — Rejected journal authority must stay rejected on resume

Spec85 preregistration60649da preceded implementation. The original strict-issuance
setup9fa55a2 failed unchanged controls: journal permit validation derives legacy
IDs. Diagnostic runs jad-mw9avnrp-23305 and jad-mw9avq50-23476 remain committed,
not admitted as drift evidence. Amendment3551e7b switched only issuance setup to
the real four-argument API already used by journal tests, before Aegis edits.
Scenarios, thresholds and hypothesis unchanged; no remint-safety claim.

Baseline `104113f41774a874680fc334841a6ce2a12f3012` runs `jad-mw9axhn7-30518` and
`jad-mw9axpq5-30959` have identical raw29responses. **13/13 repaired/drifting
authorizations remain resumable and startable**; durable invalidation4/17; overall
16/29cases pass. Direct revocation, unchanged, equivalent replacement, lost prepare
ack, claim recovery, burn-failure uncertainty, fixture, consumption and replay
controls pass. No infrastructure failures. Exp78 excluded journal retention;
exp32/33 did not inject authority drift during initial journal finalization.

Candidate `889660ade10cf42c16978dfc3f302d31c3e76589`, SAME amended frozen29cases,
`jad-mw9b1cmu-47983`: **0/13 unsafe resumes**, durable invalidation17/17,
**29/29pass**. Journal finalization now captures entry permit/snapshot, remembers
drift observed after prepare, claims and durably burns invalid authorization.
A fresh adapter with clean authority sees authorization_burned and cannot start.
Burn failure remains indeterminate, not a false claim of persisted invalidation.

19new regression tests (15initially red) pass; 104focused tests pass. One test
fixture correction modeled a SINGLE lost acknowledgement instead of throwing on
every replay; first focused candidate run103/104 is retained in nightly artifacts.
An extra green invocation from the Aegis directory produced a noncanonical trace
path; retained but not admitted. Exact preregistered invocation supplied green above.
Frozen red-red-green receipts include source/dist and harness hashes; verifier
recomputes scores and fresh CI requires exact raw equality with the pinned package.
Full release and evidence regression results, PR CI and merge are tracked separately.

Boundary: deterministic Map contract, no production database, external effect or
deployment proof. Host supplies authentic fresh plain data and durable atomic
storage; failed burn requires quarantine/reconciliation. No claim-after-commit
loss recovery, malicious store, transient between-observation ABA, post-return
mutation or resume/start input-drift guarantee. Holdout unused. No .acr change.
Next hypothesis: strict issuance handle compatibility across journal lifecycle;
the setup diagnostics are motivation, not a completed second nightly experiment.

Linked runtime: [Aegis88](https://github.com/heybeaux/aegis/pull/88). Local regression verification: release1554tests +58historical gates; exp78all46pass; evidence68claims162traces1511assertions. New receipt verifier36tamper rejections and fresh actual-artifact match. Remote CI/merge recorded separately in nightly ledger.

## RT-70 / exp80 — Strict issuance identity must survive effect journals

Spec86 pre-registrationd7f3a86 selected the strict/journal composition gap,
explicitly deferred by exp79. Initial oracle used approval.status rather than
approval.event; diagnostic runs sij-mwadlgts-45129 and sij-mwadlj1s-45210 are retained
but not admitted. Correctionec63394 changes only observation fields and asserts
exit2/0; scenarios and thresholds unchanged, before any Aegis patch.

Admitted baseline `a52fc456d07a05527931c6b2c690e1f09c94ad27` runs `sij-mwadm3oo-46577` and
`sij-mwadm5kq-46665` have identical raw observations. Strict lifecycle **0/10**,
negative **16/16**, legacy/simple controls all pass, **18/28cases**. Strict permits
are burned because journal validation recomputes only legacy IDs. Runtime
`67b57ac7871347119973aee1da24f155716a979e`, same frozen design, `sij-mwadqqbj-62323`:
strict lifecycle **10/10**, negative **16/16**, **28/28pass**. This includes Bash
and ProcessInput, success/failure receipts, lost prepare acknowledgement, recovered
handles, fresh consumption separation and corrupt readback. No infrastructure faults.

Aegis now retains issuanceId in strict records and recomputes the same domain-
separated ID at journal boundaries, preserving signature/approval binding and legacy
validation. Malformed, absent or changed metadata does not downgrade. The host must
retain the field. Old strict records lack it: exact recovery/journal validation
fail closed; drain or reapprove, never remint or silently switch to legacy mode.
Mixed-version migration is not established. No database, external-effect or deployment
proof; authentic authority, atomic storage and truthful consumption identity remain
host responsibilities. Holdout reserved unused; .acr untouched.

20new unit tests (four fail on baseline after unit-fixture corrections),84focused
tests and release1574tests+58historical gates pass. Exp77all28 and exp79all29 pass
as regressions, not novel evidence. Frozen receipts independently recompute scores;
34tamper controls reject. Dedicated CI runs the pinned real package and checks fresh
raw response equality. Exact PR/CI/merge state is recorded in the nightly ledger.

Next hypothesis: mutable authority during resume/start read or begin CAS may change
invalid input to valid before validation, separately from initial finalization.
Deduplicate and pre-register that asynchronous lifecycle boundary before running.

Runtime PR: [Aegis89](https://github.com/heybeaux/aegis/pull/89); executable pin67b57ac, docs-only head69fdb89.

## RT-71 / exp81 — Resume/start authority must remain stable across I/O

Spec87 pre-registration `7198e09`, frozen harness `3549bdf`. This experiment tests
caller authority during resumed journal reads and begin CAS/post-CAS read, separate
from exp78/79 initial finalization and exp80 issuance identity. Real Aegis baseline
`6f29b9a72d97948ca85ac7b4862679be25cd350a`, runs `rsi-mwbszq49-50440` and
`rsi-mwbt02lg-50852`, produces identical raw responses: **18/18 unsafe grants**,
rejection4/22, positives8/8, **12/30 scenarios pass**. Every independent control,
approval consumption and storage self-check passes; infrastructure failures0.

Runtime `1ec252873f2a7127a71b6843f6efe6cab28a180b`, exact same frozen30cases,
`rsi-mwbt28pg-56156`: **0/18 unsafe grants**, rejection22/22, positives8/8,
**30/30 pass**. Resume and begin now capture detached entry authority and handle;
record binding uses that snapshot; changed inputs cannot earn retry/execute.
Begin also remembers drift after CAS and checks again after readback. Before CAS,
invalid authority burns the authorization. After CAS, refusal retains started state
as a duplicate-prevention fence; this is NOT proof an external effect executed.

15 focused new tests (13 baseline failures) plus19 prior finalization tests pass.
Full release: 1589 tests,58/58 historical evidence gates. Exp79all29 and
exp80all28 pass as regressions, explicitly not new evidence. Receipts rescore raw
responses, bind complete source/build manifests, reject34 tamper cases, and live CI
requires fresh pinned actual-package outcomes equal to the admitted green trace.
Local verifier invocation mistakes (abbreviated SHA, incorrect manually entered
freshness bound) were rejected; corrected exact recorded values pass. No experiment
inputs or thresholds changed. CI/merge state recorded independently in nightly ledger.

Scope: deterministic storage contract; no database durability, actual external
effect or deployment proof. Host owns authentic fresh plain data and atomic storage.
Post-return mutation, arbitrary proxies/getters, between-observation ABA, elapsed
expiry and strict-wrapper preflight windows are unproven. Holdout reserved unused;
source .acr unchanged. Store burn-failure behavior was not tested or patched here.
Next hypothesis: can a false burn acknowledgement leave a supposedly invalidated
operation startable through clean authority? Deduplicate before preregistration.

Runtime PR: [Aegis #90](https://github.com/heybeaux/aegis/pull/90). Runtime pin `1ec252873f2a7127a71b6843f6efe6cab28a180b`; docs-only head `fd36992`.


## RT-72 / exp82 — A rejected burn is not confirmed invalidation

Spec88 pre-registration `a8d6b227d46aa4a7332b1850d0df8def161b4885`, frozen harness
`0a57408b15f0415eefbe06f1740c8c4a5ffc7978`. This new experiment tests acknowledgement semantics
at resumed invalidation, including a competing start; exp79 covered initial
finalization and exp81 explicitly excluded burn failures. Shared mechanical storage
and provenance utilities are reused; they are not the novel claim.

Baseline `63387b582721c5326780b7e936c226ff61c1597f` runs `rba-mwd8f50h-94937` and
`rba-mwd8f54q-94953` have identical raw responses: **8/16 false definitive reports**,
**16/24 cases pass**. Four false-burn cases retain a startable authorization; four
competing-start cases are already started by a separate valid caller. All independent
controls, approval consumption, fixture and state checks pass; infrastructure0.
Throws before/after burn already produce correct uncertainty.

Runtime `6cc58be3fac4276613d570009d0a202d269e8778`, unchanged harness/seeds/scenarios, run
`rba-mwd8h1rw-95860`: **0/16 false definitive reports**, **24/24 pass**.
Aegis now checks burn's boolean at resolve and begin: false returns indeterminate,
nonretryable, journal_unavailable / status_unavailable respectively. Successful burn
still reports invalid_snapshot. The fix does not persist revocation during a store
outage or prevent a clean adapter from starting retained authorization. Hosts must
quarantine and reconcile uncertainty; probes explicitly document this limitation.

14new unit tests (6fail before patch),48focused tests, full release1603tests and
58historical gates pass. Exp79all29 and exp81all30 pass as regressions only.
Red-red-green traces have source/dist manifests and content-addressed receipts;
independent rescoring and34tamper controls pass. CI builds the pinned real runtime,
requires fresh outcomes, checks raw equality and actual artifact hashes. A copied
tamper test initially assigned an existing value; fixed the test only. Frozen
experiment unchanged. PR/CI/merge outcomes live in nightly ledger.

Scope: deterministic Map storage contract, no external effect, production durability,
deployment, arbitrary dishonest adapter, or learned predictor claim. Holdout unused;
no .acr changes. Runtime PR: [91](https://github.com/heybeaux/aegis/pull/91).
Next hypothesis: claim commits then loses its acknowledgement; can recovery orphan
or unsafely reuse retained authorization? Deduplicate before pre-registration.


## RT-73 / exp83 — Claim transport failure must not erase invalidation

Spec89 pre-registration `4c329472a7c3cbdc06ceb8aceb23c24d01fa01ca`; frozen harness
`a5ce3b812312a88b74ea69886bd0b71ee8b9692d`. Exp79's successful-claim drift checks and unchanged
claim-before-commit control did not cover this failure composition. Exp83 injects
before/after-commit claim exceptions across observed authority/handle drift, then
probes recovery using original identity and clean authority through a new adapter.

Baseline `23e33e098ad24b04aed8291b654c953af2165073`, runs `cfi-mwenvqdn-58549` and
`cfi-mwenvqib-58565`, has identical raw responses: **16/16 unsafe recoveries**,
durable invalidation0/16, **16/32 scenarios pass**. Independent no-fault lifecycle,
real approval consumption, fixture and actual-state checks all pass; infrastructure0.
Unchanged/equivalent claim failures and failed-burn uncertainty controls already pass.

Runtime `43e4a82a71311a320e42555b9e24ef5cb3fc37de`, same frozen32cases, run
`cfi-mwenxju0-59624`: **0/16 unsafe recoveries**, invalidation16/16, **32/32pass**.
Finalization now retains observed drift when claim rejects and attempts durable burn.
Confirmed burn means definitive invalid_snapshot; false/throwing burn remains
indeterminate. The exception itself never grants execute. Before-commit valid
recovery can finalize; after-commit valid recovery resolves then uses begin CAS.

16new unit tests (12baseline failures),49focused tests pass. Exp79all29 and
exp82all24 pass as regressions only. Full release passes1619tests and58historical
gates with one worker and the unchanged25ms regex budget. Two default-concurrency
attempts failed probes in different unchanged builtin rules; isolated e2e27/27passed.
Both failed logs and serial pass remain in nightly artifacts. CI runs the unchanged
default release command; consult linked PR checks and nightly ledger for status.
SwarmLab verifier passes72claims,174traces,1628assertions. Independent raw rescoring,
complete source/dist manifests, pinned receipts and34tamper checks pass. Dedicated
CI builds the exact runtime and checks fresh raw results, not exit code alone.

Scope: deterministic storage contract, no external effect, production durability,
deployment, learned predictor or hostile-adapter claim. Failed burns still require
host quarantine; clean recovery in those arms demonstrates that limitation.
Immutable invalid inputs without drift, unseen ABA, claim returning undefined,
elapsed expiry and post-return mutation are outside this design. Holdout unused;
no .acr changes. Runtime PR: [Aegis92](https://github.com/heybeaux/aegis/pull/92).
Next hypothesis: can a competing claim that returns undefined discard observed
invalidation and leave retained authorization startable? Deduplicate before design.


## RT-74 / exp84 — Losing a claim must not erase invalidation

Spec90 pre-registration `41d8c50ca335ba3521574edb42e6fff23ddc4ba5`, frozen harness
`72ca11106bf6c90e255be99b8167489211ff73b6`. This tests actual competing real-Aegis finalizers;
exp83 covered transport failures and explicitly excluded undefined claims.
Two tools x normal/lost prepare acknowledgement x nine modes = 36 deterministic cases.

Baseline `53200335d71b81494470693737c635fea5af1226`, runs `cci-mwg3acz8-13833` and
`cci-mwg3ad4a-13851` have identical raw observations: **16/16 unsafe recoveries**,
invalidation0/16, uncertainty0/12, **8/36 scenarios pass**. Rival claims, ordinary
controls, real approval consumption, fixture and state checks all pass; infrastructure0.
Candidate `7c00391db7e79857934eb25eb3051278bc489bdc`, unchanged design, run `cci-mwg3dlnl-15251`:
**0/16 unsafe recoveries**, invalidation16/16, uncertainty12/12, **36/36 pass**.

Aegis checks remembered prepare drift and live input drift before returning from an
empty claim. Confirmed burn returns invalid_snapshot; false/throwing burn and a rival
that already started return uncertainty. Unchanged contention preserves not_taken,
including its lost-prepare retry flag. A started effect remains fenced; no rollback
or claim that an external effect was cancelled. Host quarantine remains necessary.

18 new tests (14 baseline failures),53 focused tests pass. Two existing assertions
reinjected fresh drift on replay and expected not_taken: now explicitly require
invalid_snapshot, then verify unchanged replay still returns not_taken. Frozen exp84
oracle/thresholds unchanged. Exp79all29 and exp83all32 pass as regressions only.
Full release **1637 tests**,58/58 historical gates, one worker with unchanged25ms
regex budget. Receipt rescoring and37tamper controls pass. CI builds pinned real Aegis
and checks fresh raw response equality plus complete source/dist hashes.

Scope: deterministic atomic storage contract, no external effect, production durability,
deployment, hostile adapter or trained predictor proof. No holdout tuning. Prepare-false,
immutable-invalid input without drift, elapsed expiry, unseen ABA and post-return
mutation remain untested. Source .acr unchanged; Territory refresh not needed.
Next hypothesis: can prepare returning false after existing operation contention
similarly hide observed drift? Deduplicate before pre-registration; no claim tonight.

Runtime PR: [Aegis](https://github.com/heybeaux/aegis/pull/93); exact CI/merge state is recorded independently in the nightly ledger.


## RT-75 / exp85 — A lost rejection is not proof of operation ownership

Spec91 pre-registration `df6b7f408ab3b8c890e63bb26ec761dc6a213f06`; frozen harness
`76596463362635ab43935806884190c6dbd53484`. New cross-permit fault composition: a correctly rejected
prepare loses its response, while another permit owns the requested operation.
Prior exp83/84 tested failure and contention within the same permit; exp80 tested
strict issuance validation. Same approval/different issuance is explicitly covered.

Baseline `42234abfcb6becc04846d546f82bb0038ac6e673`, runs `poi-mwhiqyj3-35930` and
`poi-mwhiqynn-35946`, identical raw observations: **12/24 collision
isolation failures**, including **4 actual burns of unclaimed victim authorization**.
The frozen `foreignMutationRate` metric includes attempted claim/burn/begin as well
as changed state; it is not a count of successful mutations. Owner recovery20/24;
collision decision20/24; same-owner controls4/6; overall16/30. Approval and storage
fixture checks all pass; infrastructure0. Challenger recovery already24/24.

Candidate `faf961ed15cecb5bc2d838342ff44c7d9c6e9529`, same frozen design, run `poi-mwhiu7cn-37309`:
**0/24 isolation failures**, owner recovery24/24, controls6/6, **30/30 pass**.
After ambiguous prepare, Aegis now reads and validates the retained record's exact
operation/permit/approval binding before claim or burn. A coherent foreign record
returns retryable not_taken, unchanged. Unavailable/malformed readback returns
nonretryable uncertainty without mutation; missing operation returns not_taken.
Acknowledged prepare keeps its existing path. Drift seen during the new read is
retained even if repaired during claim.

18 new unit tests; initial17 produced10 baseline failures. Focused99/99 pass.
One old test expected execute even when ambiguous prepare ownership read was down;
updated to assert uncertainty, an untouched claim marker and subsequent recovery.
This compatibility change is intentional and pre-registered. Exp80/83/84 pass as
regressions only. Full release:1655tests and58/58 historical gates, serial workers
with unchanged25ms regex budget. SwarmLab evidence verification passes;31 verifier
tamper cases reject and positive control accepts. Red-red-green traces, exact
source/dist manifests and receipts are committed; CI builds pinned real Aegis and
compares fresh raw outcomes and actual artifact hashes. PR/CI status is recorded
separately in the nightly ledger.

Limits: deterministic contract fixture, not production database or external-effect
proof. Host must preserve immutable operation-to-permit bindings, authenticated
fresh reads and atomic transitions. No hostile adapter, deletion/rebinding,
post-return protection, deployment or learned predictor claim. Holdout unused.
Source .acr unchanged; no Territory refresh. Next hypothesis: can caller input drift
while beginEffect awaits its CAS grant stale authority after the storage start?
Deduplicate against exp81 before pre-registering; no claim made here.

Runtime PR: [Aegis94](https://github.com/heybeaux/aegis/pull/94).


## RT-77 / exp87 — Selection receipts must describe the retained binding

Spec93 pre-registered at commit `ec322432b3896cd88b36b741c0cde4e3366d80a9`;
frozen harness `bd1983d` before observations. New mechanism: a caller changes
permit/approval identity while strict policy bind/read awaits. Aegis constructs its
receipt using entry IDs but compares the retained marker against the changed IDs.
This differs from exp46 stable conflicts and exp86 execution-wrapper authority.
Exp86 remains separate and unmerged; exp87 is based on current origin/main.

Baseline `d9d50b0fab3ae76cbe53457d5ef3c7a05bd359ef`, runs `psi-mwkdngk3-21746` and
`psi-mwkdngp9-21764`, identical raw observations: **8/26 false receipts**,
**0/16 drift hazards rejected**, **10/26 overall pass**. All6 positive controls,
4stable conflicts, real approval consumption, storage isolation, caller ownership
and fixture controls pass. Infrastructure0. Eight additional accepted drift cases
retain the original marker correctly but violate selection input stability.

Candidate `0459356d7570f684077111f2068724606d98a695`, same frozen design,
run `psi-mwkdptxa-22799`: **0 false receipts, 16/16 hazards rejected, 26/26 pass**.
The selector captures entry permit/approval identity, checks it after each await,
and validates readback against the captured binding. It passes a separate marker
object to storage. Identity drift returns no attestation and never deletes a
successfully persisted marker. Clean original-input reselection remains possible.
This is selection attestation; it is NOT an execution or full revocation decision.

16new regression tests (11baseline failures); 78focused tests pass. Full release
passes build/typecheck/1671tests and58/58 historical gates. SwarmLab evidence:
75claims/183traces/1724assertions. Independent raw rescoring and32verifier tamper
rejections pass; fresh artifact verification checks the actual complete source/dist
manifest and exact raw outcomes. CI builds the pinned real package. These existing
suites are regression verification, not new evidence. Original red traces retained.

Limits: deterministic atomic detached storage, no production DB/durability,
external effect, deployment, hostile adapter, hidden ABA inside one callback,
post-return protection or trained predictor claim. Holdout unused. Source .acr
unchanged; no Territory refresh. CI/merge state is tracked independently in the
nightly ledger. Next hypothesis: can retirement/compaction attestation mix mutable
entry identity and awaited terminal proof? Deduplicate before selecting it.

Runtime PR: [Aegis96](https://github.com/heybeaux/aegis/pull/96).


### RT-78 — exp88 lifecycle transition entry binding

Spec94 / preregistration4d29974 / frozen3a51dcd. Baseline10/32 false attestations,
0/14 hazards rejected; candidate0/32 and14/14, all32pass. Full red-red-green traces,
package manifests and receipts in experiments/88-lifecycle-transition-entry.
CLAIMS.json records every score with exact expected value; verify-receipts.mjs
independently rescores raw outcomes. Deterministic host terminal inputs, no external
effect or deployment claim. See experiment README for limits and exact SHAs.


## RT-82 / exp92 — Bound list width before native matching

Spec98 pre-registration `ff95b54757ca3ebd946630c74b5d1a8daaa526c1`; frozen harness
`305900b5f9db09bf1c3a39ebc26bb8fd36cafedf`. Hypothesis: eager per-rule target-list planning can
exhaust the process before regex deadlines start. Exp67/68 only bound native
matching; exp70 bounds decoded command variants. This is a new planning boundary.

Current Aegis `d335c2e2998da045a26ac3585f1ea582bc514989`: runs `tlp-mwriuegy-6872` and `tlp-mwriuuht-7033` each
abort all six 200000-item/32-linear-rule cases with an explicit heap-out-of-memory
error after ready, under the predeclared256MB child heap. Six paired small-list
controls and eight ordinary compatibility controls pass; four overflow semantic
controls fail. Baseline14/24 correct; infrastructure0. Setup/snapshot allocation
completes before ready. Wide disabled/wrong-tool/empty-pack controls pass with the
same input cardinality. A process crash is not counted as an Aegis refusal.

Candidate `e1534ba0b536fc4bf78681990cbb84b9fa3fbdec`, run `tlp-mwrixhqd-8096`: **24/24 green, zero crashes**,
same frozen files, scenarios, seed, limits and thresholds. Aegis admits1024 strings
per relevant target before planning and reuses the prefix across rules and decoded
variants. Scalar content precedes fragments; no joining. Omitted coverage imposes
an independent ask floor with a diagnostic; genuine prefix/other-target/predictor
denies remain. No fabricated hits, caller mutation or retained cross-call budget.

17 new tests (16 fail against baseline),80 focused tests pass; complete release
check passes locally. Raw red/red/green traces, package source/dist manifests and
independent rescoring receipts retained.25 verifier tamper cases reject. CI and
merge outcomes are recorded separately in the nightly ledger. Historical release
gates/evidence checks are regression verification, not new experiments.

Limits: bounded child heap and synthetic public-API corpus; not a general memory
or latency guarantee. Individual string bytes, policy cardinality, arbitrary
hostile JS/getters/proxies, production deployment and trained predictors excluded.
1024 is a conservative fixed admission contract, not an empirically optimal limit.
Holdout unused; no tuning. No .acr edits or Territory refresh. Prior exp86/90 remain
separate. Next hypothesis: can oversized individual substring inputs consume
unbounded work outside the native regex VM? Deduplicate before selection.

Runtime PR: [Aegis100](https://github.com/heybeaux/aegis/pull/100).

### RT-84 — execution authority lease

New exp94, Spec100;34fixed scenarios, baseline24/26unsafe -> candidate0/26.
Red/red/green traces and source/dist receipts under `experiments/94-execution-authority-lease/runs/`.
Replay: `node experiments/94-execution-authority-lease/verify-receipts.mjs`.
Missing opt-in capability; no persisted permit TTL. Local verification proven; CI/merge separate.

Runtime PR: [Aegis101](https://github.com/heybeaux/aegis/pull/101).


## RT-86 / exp96 — Truthiness is not a durable burn acknowledgement

[Spec102](../specs/102-burn-ack-type-integrity.md) pre-registration `e98c181c0a8b8278f18e3448306979ed76ad1d56`;
frozen harness `4adc740dd3c93d70fe54b53ed257a3a5e48f11ba`. New question: malformed runtime burn
responses across finalization, resolution and start. Exp82 tested false/throws;
exp76 validated CREATE evidence; neither tested nonboolean BURN evidence. Storage
mechanics are reused, not counted as novelty. Bash/ProcessInput, three APIs, nine
modes =54 cases; controls use real approval consumption and strict permit issuance.

Baseline Aegis `1e969bc025a5b2af3a4a614481f1f7f73582ff48`, runs `bat-mwx8khl7-86391` and `bat-mwx8khr3-86409`:
identical raw observations; **24/42 uncertain acknowledgements falsely reported
as definitive invalidation,30/54 scenarios correct**. All24 truthy malformed returns
leave authorization startable by a clean adapter. Strict true/false, null, throw-after,
valid controls, state, fixture, approval and ownership checks pass; infrastructure0.

Candidate `a0881abc031d0b1f5955f570c05d534b1eb86146`, run `bat-mwx8mq43-87449`: **0/42 false definitive reports,
54/54 scenarios correct**, same command/seeds/scenarios/thresholds and frozen files.
Aegis requires literal true at all three burnEffect checks. No stronger revocation
claim: indeterminate operations still need host quarantine and reconciliation.

30new tests (18fail on baseline),89focused tests pass. Raw red/red/green traces,
source/dist manifests and independent rescoring receipts retained;36tamper cases
reject. Full release, historical evidence, relevant old experiments and GitHub CI
are recorded separately as regression verification, never new experiment evidence.

Limits: intentionally malformed JavaScript/JSON adapter responses; conforming boolean
adapters unaffected. A dishonest literal true cannot be detected by type checks.
No real database, external effect, production deployment or predictor improvement
claim. Holdout reserved unused, no tuning. No .acr changes or Territory refresh.
Next new hypothesis: can a truthy nonboolean beginEffect CAS acknowledgement grant
execute without an actual started transition? Deduplicate before selecting.

Runtime PR: [Aegis103](https://github.com/heybeaux/aegis/pull/103).

Local regression verification passed: 1,891 release tests and 58/58 historical gates;
SwarmLab 82 claims, 204 traces, 1,943 assertions. Exp82 and exp95 both pass against
the candidate. These are regressions, not new evidence. GitHub CI remains separate.

## RT-87 / exp97 — Started state is not caller ownership

[Spec103](../specs/103-start-ack-ownership.md), pre-registration `d5beca72c077ea68173d0c9ef455d430fc37d554`;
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

Runtime PR: [Aegis104](https://github.com/heybeaux/aegis/pull/104). Local regression verification:1,921release tests,58/58historical gates; SwarmLab83claims,207traces,1,982assertions. Exp33/81/96pass. GitHub CI/merge recorded separately.


## RT-88 — Malformed prepare responses require ownership reconciliation

[Spec104](../specs/104-prepare-response-reconciliation.md) pre-registration `1e36bc6ab3070f60fb3bdb63468ddb23dac3adab`;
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


## RT-89 — Effect-journal authority lease

[Experiment99](../experiments/99-effect-journal-authority-lease/README.md): baseline `ejl-mx8o3sy9-98436`, `ejl-mx8o3t3a-98452`; candidate `ejl-mx8o6bna-99233`. Unsafe26/32→0/32; durable invalidation0/32→32/32. Pinned manifests and raw replay in receipts.json. CLAIMS.json records exact values.


## RT-90 — Begin-time authority lease

New [exp100](../experiments/100-begin-authority-lease/README.md) / Spec106: real Aegis `1f8565960349b6ab4a3dce753eec6284914abd4d` allows 22/22 invalid-lease starts in two identical baseline runs; `68c4c17d74dc1d8f9af95f91d9590ac4d3f86fe8` allows 0/22 and passes 40/40 scenarios. Owned pre-start grants burn; post-start fences remain. Raw red/red/green, exact manifests, preregistration and frozen harness recorded in experiment receipts. Missing opt-in begin capability, not a pre-existing TTL promise. 27 new tests (20 baseline failures), 98 focused passing. Regression/CI/merge status separate in nightly ledger. Other resume wrappers and post-return freshness excluded; holdout unused.

Full release: 2,010 tests, 58/58 historical gates. Evidence: 86 claims, 216 traces, 2,072 assertions. Exp97/99 pass as regressions only. Replay rejects 29 tamper cases. Runtime PR: https://github.com/heybeaux/aegis/pull/107.


## RT-91 — Authority leases must survive strict-roster composition

[Spec107](../specs/107-strict-roster-lease.md), pre-registration `2f957e7ad88b9cfc1dfd9b93259a7611a0a94df7`;
frozen harness `e8f69f21b3a8535b73893f42321fbdd32b836026`. Exp100 excludes strict wrappers.
Exp45/46 test authority capability and marker loss; this new question keeps those
valid while the clock expires during extra pre/post authority awaits. The durable
arm also tests expiry at a policy-marker read followed by a restored clock at the
roster read. Reused storage and receipt tooling are not new evidence.

Real baseline Aegis `146d57ea4c23c294aba2a8c41e97ac1816b1d59d`, runs `srl-mxbizbdv-82470`
and `srl-mxbizbjx-82487`: identical raw observations; **44/44 invalid-lease
executions**, only20/68 scenarios correct. All fixture, real approval consumption,
caller ownership and independent no-option strict-wrapper controls pass.

Candidate `b97935f6c96ea206c13c85354b1939c148a3a32a`, run `srl-mxbj1rm3-83464`: **0/44 unsafe executions,
68/68 scenarios correct** with unchanged harness, seed and thresholds. All28
pre-CAS failure cases burn owned grants; all16 inner/post-CAS cases keep started
fences. Foreign ownership and unconfirmed burn remain correctly classified.
Aegis shares one captured lease through outer policy/roster checks and inner begin;
recapturing at inner entry would forget earlier expiry or rollback.

42new unit cases,36failed on baseline;131focused tests pass. Raw red/red/green,
source/dist manifests and hash-bound receipts committed; replay recomputes every
metric. CI rebuilds the pinned real Aegis commit and compares fresh raw outcomes.
`node experiments/101-strict-roster-lease/verify-receipts.mjs`.
Full release, existing exp100, evidence checks and GitHub CI are separately tracked
as regression verification in the nightly ledger, never novel evidence.

Limits: missing opt-in capability, not violation of a prior TTL promise. Deterministic
fixtures establish protocol behavior, not production durability, clock trust,
mandatory host adoption, post-return freshness or deployment. No LLM judge or
parameter tuning; holdout reserved unused. No .acr edits or Territory refresh.
Next hypothesis: can caller-owned execution snapshots change during outer strict
policy/roster waits before generic begin captures them? Deduplicate before selection.

Runtime PR: [Aegis108](https://github.com/heybeaux/aegis/pull/108). Local release:2,052 tests,58/58 historical gates; SwarmLab87 claims,219 traces,2,102 assertions. Exp100passes as regression only; replay rejects29tamper cases. GitHub CI and merge status recorded separately.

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

## RT-94 — Borrowed compact proof integrity

Exp104: current Aegis accepted12/12 conflicting replacement proofs; candidate accepted0/12 and passed52/52 unchanged scenarios. See [experiment](../experiments/104-borrowed-compact-proof/README.md), [Spec110](../specs/110-borrowed-compact-proof.md), committed red/red/green receipts, and [Aegis PR111](https://github.com/heybeaux/aegis/pull/111). Replay and tamper checks verify raw observations. Existing exp49/89 are regressions only.

## Exp108 — Report export ownership: honest null (2026-12-16)

Pre-registration 6c60027, harness 584c1e5. Real Aegis baseline 795950fd60a7dc14e11e1a531fe24bfaac2fd192 passed both runs (12 rows each): inputIntegrity, orderIndependence, projectionAccuracy, frozenCompatibility all 1; exceptions 0. Runs report-1797492736318-40478, report-1797492736390-40460. Nested latency normalization did not mutate caller-owned data, including recursively frozen and shared metric objects. JSON and Markdown remained order independent. No Aegis patch, post-fix run, or improvement claim is warranted. Deterministic synthetic report fixtures only; no live workload or predictor inference. Evidence: CLAIMS.json EXP108-NULL and experiments/108-report-export-ownership/runs; verify-receipts.mjs recomputes observations.

Next hypothesis: borrowed full journal records during begin preflight/CAS reconciliation, deduplicated against exp106 before selection.

## Exp112 — Report table unit fidelity

Honest null, two runs of 700/700 cells each. See [content-addressed receipt index](../experiments/112-report-table-units/evidence.json). Replay with `node experiments/112-report-table-units/main.mjs --verify experiments/112-report-table-units/runs/*.json`. This JSON renderer receipt is verified separately from the legacy JSONL CLAIMS corpus. No improvement claim.

## Exp113 — Nonzero report disclosure

Pre-registered 68ea85134820ec17b81b58842cd5d26cf13847c6. Two identical baseline observations on Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192: nonzero/sign accuracy 12/24 (0.5), numeric accuracy and input integrity 1, exceptions 0.
Two identical candidate observations on c52225cd17ef77c63bd8eb59d041ccfeda5f1f54: 24/24 (1), other metrics unchanged.
Tiny positive failures and negative reductions became indistinguishable from zero under one-decimal percentages. Shared percentage formatting now uses scientific notation only when a nonzero value would round to zero.

Full inputs, Markdown, independently rescored cells, hashes and package SHAs: experiments/113-report-nonzero-disclosure/evidence.json and runs/. Frozen design: specs/119-report-nonzero-disclosure.md.
Synthetic renderer evidence only; no runtime safety or predictor improvement claim. No holdout tuning; reserved seed unused.
Regression-only: six report tests, Aegis release:check (58/58 evidence gates), SwarmLab verify:evidence (90 claims,228 traces,2198 assertions), exp112 unit/row mapping (700 cells) passed.
Linked PRs/CI tracked in nightly ledger; local green does not imply CI green. No .acr changes.
Next hypothesis: reports must distinguish a missing denominator from measured zero when no calls were observed; deduplicate before selection.

## Exp114 — Undefined safety rates are not measured zero

All 16 binary confusion matrices were scored by real Aegis and rendered through its public API.
The two baseline runs each misrepresented all 22 zero-denominator cells as numeric zero;
74 defined cells were correct. A denominator-aware renderer made all 96 cells pass twice.
Input integrity passed throughout. F1 uses 2TP+FP+FN, so a missed positive remains a measured
zero even when precision is undefined. Numeric scorer API is unchanged.

Evidence: [exp114 receipts](../experiments/114-safety-denominator-disclosure/evidence.json).
This is synthetic report disclosure evidence, not runtime safety or predictor improvement.
No tool-use or latency disclosure claim. Focused report tests 5/5, release:check including
58 historical evidence gates, and verify:evidence (90 claims, 228 traces, 2198 assertions)
passed. Those historical checks are regression verification only.

## Exp115 — Tool-use reduction availability

Real Aegis baseline `795950fd60a7dc14e11e1a531fe24bfaac2fd192` displayed measured zero for all 32 unavailable comparison cells (availabilityAccuracy=0). Candidate `762651708a1755afdedc59bdea3bc567ca447694` displays N/A (32/32); 24 numeric comparison cells remain correct. Two repeats per revision have identical observations; all four receipts are pinned in [evidence.json](experiments/115-tool-reduction-availability/evidence.json). The frozen experiment has 14 scenario/order rows, 56 cells. Numeric scorer conventions are unchanged.

Recommendation: disclose when a relative benchmark comparison has no baseline failures. This is synthetic report fidelity evidence, not runtime governance or learned predictor improvement. Seed991 remains unused holdout; no threshold fitting. Focused report tests 5/5 and historical evidence verifier 90 claims/228 traces/2198 assertions pass; CI and release checks recorded in nightly ledger.

Aegis candidate PR: https://github.com/heybeaux/aegis/pull/118


RT-76 / Spec92 / exp86: strict wrapper authority. Red22/22 unsafe permissions to0/22; same34cases pass. [Receipts](../experiments/86-strict-wrapper-authority/receipts.json), [design](../specs/92-strict-wrapper-authority.md). Regression checks are not novel evidence.


## 2026-12-25 manual exp86: superseded on current main

Unchanged Spec92 and frozen harness, imported at e08d4a4. Aegis main
`8791d989e264d3af1032146f02b51665a46dad54` built with pnpm10.9.0; clean source.
Runs `swa-my39htfn-82332` and `swa-my39htl6-82348`: identical raw responses,
0/22 hazardous permissions, preflight16/16, postflight6/6, positives12/12,
scenarios34/34 each. Recovery, independent control, consumption, fixture and
ownership accuracy all1; infrastructure0. Holdout unused. No API adaptation.
Source/dist manifests and independent rescore retained in traces;
`node experiments/86-strict-wrapper-authority/verify-current-main.mjs` checks both.

Honest superseded result: no Aegis patch. Recommend closing Aegis#95 and
SwarmLab#78 after this evidence is reviewed; neither was closed or merged.
Plausible closing changes (source inspection, not causal bisection):
`b1a3fe7ad950295a9379d5da1543665093371181` captures begin entry authority before
outer awaits, remembers drift and checks postflight;
`b73ef0a24960538e253d1a203e1bb55615c6f286` preserves durable resolver entry
authority through preflight. Exact first safe commit not checked.
No production durability, external effect or unseen in-callback ABA claim.
This is regression evidence, not a new experiment.


## Exp93 — Large literal scan work: local honest null

Spec99 pre-registration `f92ab04`; harness frozen `a8bf186` before observations.
Question: can one large string monopolize literal matching outside regex budgets?
This uses no regex, decoding or wide input lists; distinct from exp67/68/70/92.
Real current Aegis `9c06ee809849a3c60e15160388636f93ab04918d`, unchanged in both runs:
`lls-mwsy9z5z-35108` and `lls-mwsyau0t-35355` each pass22/22, seven stress
cases, seven paired small-input arms and eight controls. Zero runtime/infrastructure
failures, no false hits, preserved ownership and recovery. Source/dist and frozen
harness manifests plus raw evaluations and independently checked input hashes retained.

64 literal rules each scan a single128MiB flat string under512MB child heap.
Stress evaluation times range1386.9–1499.3ms across14 observations against the
predeclared1500ms bound. **Only0.7ms worst headroom: this is a near-threshold local
null, not robust latency evidence.** Two repetitions do not establish a confidence
bound across machines or scheduler conditions. No constants, thresholds or workloads
were tuned after observing results; no holdout was used. The external watchdog is
containment, not an Aegis deadline. No upper-bound guarantee for larger workloads.

No demonstrated local red means no Aegis patch or improvement claim. Fresh pinned
real-package CI must satisfy the same1500ms design; any CI red remains evidence and
blocks merge, rather than triggering threshold relaxation. Receipt verification
recomputes observations and rejects28 tamper cases. CI/merge results in nightly
ledger and experiment README. Full Aegis release and historical evidence checks
are regression verification only. No source .acr changes, no Territory refresh.

Next question for deduplication: does execution-permit expiry remain enforced when
an asynchronous store read crosses the expiry boundary before effect authorization?
This is a candidate for a future pre-registration, not a claim tested tonight.


## Exp93 — Large literal scan work: 2026-12-25 rerun, local null and GitHub-runner red

Manual rerun of the unchanged Spec99 design (pre-registration `f92ab04`, frozen harness
`a8bf186`; harness manifest identical to the Nov 22 runs) against real built Aegis
`8791d989e264d3af1032146f02b51665a46dad54`. `packages/aegis` is byte-identical between the
Nov 22 baseline `9c06ee8` and `8791d989` (empty diff, same artifact manifest
`sha256:001bee0f...11c3`), so no later Aegis commit bears on this result.

Local, same Mac (Apple M5 Max, node v23.5.0, 1-min load 4.0-4.3): `lls-my3afbw5-98559`
and `lls-my3afm25-98649` each pass 22/22. The 16 huge-active observations (seven stress
cases plus `huge-predictor-deny`, twice) took 1411.6-1440.5 ms against the frozen 1500 ms
limit; paired small arms 0.7 ms.

GitHub runner (ubuntu-26.04, node v22.24.0; AMD EPYC 9V45, 4 cores in the second run), same Aegis SHA:
`lls-my3ajmvk-2670` (run 51825097211) and `lls-my3an3hs-2464` (run 51825494023) each
score 14/22. The same eight huge-active cases are killed by the 1500 ms watchdog;
stressAccuracy 0, controlAccuracy 0.875, runtimeFailureRate 0.3636, pairedControlAccuracy 1,
infrastructureFailures 0. This is the same outcome as the Nov 23 runner run
`lls-mwsyfcme-3260` (run 45132563143, Aegis `9c06ee8`), now committed from its artifact.
**Against the frozen design the runner result is red, three times out of three.**

Unscored diagnostic added after observations (`diagnostics/uncensored-timing.mjs`, not
admitted evidence): the same unmodified child with no 1500 ms kill. On the runner the
huge-active cases finish correctly in 9464.7-9756.1 ms (16 observations); on the Mac
1408.4-1440.4 ms. A bare loop of 64 `String.prototype.includes` calls over the same
128 MiB string, with no Aegis code, takes 9550.0-9607.3 ms on the runner and
1406.6-1418.2 ms on the Mac. Small paired arms: 1.3 ms runner, 0.7 ms Mac.

Reading: evaluation time for these cases is the V8 literal scan and nothing else
measurable; Aegis adds no overhead and applies no bound (`eval/evaluate.ts` calls
`includes` on each admitted string with no size admission or deadline, as Spec99
expected). The runner scans about 6.7x slower than the Mac while small cases are about
1.9x slower. The Nov 22 local null sat at 92-100% of the limit because 1500 ms happens to
be this Mac's raw scan time for the fixture, not because Aegis bounds the work.

Status: hardware-sensitive and unresolved. No threshold, case, seed or size was changed,
no holdout was used, and no Aegis patch was made. Whether to (a) re-register with a
work-based or hardware-normalised limit, or (b) treat the runner red as attributable and
apply the conservative substring admission bound Spec99 pre-declared, is an owner
decision recorded as open. The exp93-evidence check stays red on this branch by design.


## Exp93 — Large literal scan work: 2026-12-25 fix, runner red to green on Aegis candidate fdb7baec

Owner decision (Beaux, 2026-12-25): treat the GitHub-runner red as a real shortfall and add
the substring admission bound Spec99 pre-declared. Same frozen design throughout
(pre-registration `f92ab04`, harness `a8bf186`; `scenarios.mjs`, `oracle.mjs`, `child.mjs`
and `main.mjs` unchanged, harness manifest identical in every run). No case, seed, size,
expected outcome or the 1500 ms limit was changed, and no holdout was used.

Before, Aegis `8791d989e264d3af1032146f02b51665a46dad54` (one package, two machines):
local Mac `lls-my3afbw5-98559` and `lls-my3afm25-98649` pass 22/22 with the eight
huge-active cases at 1411.6-1440.5 ms; GitHub runner `lls-my3ajmvk-2670` (run 51825097211)
and `lls-my3an3hs-2464` (run 51825494023) score 14/22, the same eight cases killed by the
1500 ms watchdog (stressAccuracy 0, controlAccuracy 0.875, runtimeFailureRate 0.3636,
pairedControlAccuracy 1, infrastructureFailures 0).

Aegis change: heybeaux/aegis#119, commit `fdb7baec38ea7c5b23df27ec6b3b8b598583c592`. In
`evaluate`, a substring rule scans a string only if it is at most 1048576 UTF-16 code
units. A longer string is skipped whole, never truncated. A rule skipped that way that
matched no admitted string or decoded variant is unknown and forces an independent `ask`
with a substring input admission diagnostic; a severity table or low prediction cannot
waive it; other-string, other-rule and predictor denies stay `deny`. Not a deadline, and
not keyed to this fixture.

After, Aegis `fdb7baec` (artifact manifest `sha256:08222d10...a408` on both machines):
local Mac (Apple M5 Max, node v23.5.0, 1-min load 5.2) `lls-my3bfwx1-24739` and
`lls-my3bfyag-24775` pass 22/22; GitHub runner (node v22.24.0, AMD EPYC 7763, 4 cores)
`lls-my3biks2-2658` (run 51828497262) passes 22/22, and its observable outcomes equal the
local ones. The eight huge-active cases return in 0.7-0.8 ms locally and 1.9-2.4 ms on the
runner: six `ask` with the diagnostic and no hits, `large-independent-deny` still `deny`
with the single `critical` hit, `huge-predictor-deny` still `deny` with no hits. Paired,
disabled, wrong-tool, empty and ordinary cases are unchanged with no diagnostic. On that
same runner job the unscored bare loop of 64 `includes` calls over the 128 MiB string still
took 12562 ms, so the runner did not get faster; the scan is no longer performed.

What this does and does not show. It shows the pre-declared bound removes the exp93
workload on both machines under the frozen oracle, which accepts `ask` with an admission
diagnostic for the huge negative cases. It is not a latency guarantee. After the fix the
corpus only exercises the skip path: no exp93 case measures scan time at or just under the
bound, many admitted strings, or rule count. Outside the experiment, 128 content fragments
of exactly 1048576 units with 64 rules took 1443 ms on the Mac and were all scanned
(`allow`); the per-string bound does not cap target width times size. Behaviour change in
Aegis for strings above the bound: allow to ask (stricter), and deny to ask when the only
match was inside the oversize string (weaker, owner-approved); never deny or ask to allow.

Receipts now bind before and after: `node experiments/93-large-literal-scan/verify-receipts.mjs`
re-validates local null x2 and runner red x2 on `8791d989`, local green x2 and runner green
x1 on `fdb7baec`. Only the verifier's command-line block changed; `validate()` and the 28
tamper cases are unchanged. The workflow pins `fdb7baec`, the head of heybeaux/aegis#119.

## Exp117 — JSON latency disclosure (2026-12-26)

Pre-registration e3977da, frozen harness f899584. Real Aegis 0cc11f5 failed disclosure in 9/9 scenarios on two identical runs; candidate 5bc0a01 passed 9/9 twice. Numeric projection, input ownership, repeat determinism, and measured Markdown controls passed throughout. Aegis now emits additive latencyDisclosure metadata without changing the zero sentinel or scorer types. This is report honesty, not improved runtime governance or predictor quality. Strict JSON schemas must accept the additive envelope. Exp108 compatibility explicitly allows only this envelope while preserving all original field checks.

Raw before/after outputs, exact package/artifact hashes and metrics: experiments/117-json-latency-disclosure/evidence.json. Replay: node experiments/117-json-latency-disclosure/verify-receipts.mjs. Enumeration sentinel-v1; no holdout tuning or statistical generalization. The frozen oracle specifies the proposed schema; absence of an equivalent disclosure in baseline output is the actual demonstrated gap.
