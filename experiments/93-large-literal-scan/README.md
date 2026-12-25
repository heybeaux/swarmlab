# Exp93 — Large literal scan work

Pre-registered [Spec99](../../specs/99-large-literal-scan.md). New single-string
substring CPU boundary; no regex, decoder or wide target list. Results pending.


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

Unscored diagnostic: `AEGIS_REPO=/path/to/built/aegis node experiments/93-large-literal-scan/diagnostics/uncensored-timing.mjs`.

Run frozen receipts: `node experiments/93-large-literal-scan/verify-receipts.mjs`.
Run real package: `AEGIS_REPO=/path/to/built/aegis node experiments/93-large-literal-scan/main.mjs`.
