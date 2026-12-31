# SwarmLab Journal

Learning notes, chronological. One paragraph per unit of work: what happened, what surprised you.

---

## Core (bootstrap)
`core/` built and verified green by the seed builder. spawn/bus/score/trace all work; the 00-smoke experiment spawns 2 agents, passes a message, scores it, and produces a JSONL trace that `replay()` reads back deterministically. Foundation is real. Substrate confirmed before the autonomous team took over.

## Observatory (v1)
Built `observatory/` as a hand-scaffolded SvelteKit + Svelte 5 (runes) app — no interactive `sv create`, every file written directly, which kept the scaffold deterministic and committable in minutes. Three views ship: a lab index grid that reads real `experiments/*` folders, an experiment detail page rendering the README via `marked` with per-run stats, and the hero trace replay — agents as glowing nodes on an SVG stage, messages flying the bus with topic labels, score events pulsing amber rings from center into a telemetry panel, kills graying nodes with a rose ring, all driven by a rAF loop with play/pause/speed/scrubber and a clickable event log. The surprise: real traces are unwatchable raw — the smoke run spans 3ms, so a naive timestamp-scaled replay collapses into a single frame. The fix was a virtual timeline (`src/lib/replay.ts`) that preserves order and rough spacing but enforces a minimum visual gap per event; this will matter even more for LLM-backed experiments where bursts of near-simultaneous bus traffic are the norm. Verified live in a browser mid-replay (screenshot: `docs/observatory-replay.png`): dark observatory vibe landed, build + strict typecheck green, zero `any` in public signatures. Also wrote the missing `experiments/00-smoke/README.md` — the index needed real descriptions and the smoke experiment's DoD had a gap. Not wired yet: triggering runs from the UI (spec allows deferring); traces appear on refresh when produced from the CLI.

## 02 — Adversarial Pair
Built `experiments/02-adversarial-pair/` — a coder and a breaker (test-writer) alternate on the same `classify(n)` file: the breaker probes the live code for an input where it disagrees with a hidden FizzBuzz-family oracle and files one failing test; the coder rewrites to pass the whole suite. The honesty seam is that the coder's artifact is an ordered rule list that both *compiles to a real executable function* (the harness runs every test for real) and *renders to readable TypeScript* (stored verbatim in the trace) — so `pass` is always executed, never claimed. Two surprises. First, the fair fight (poison=0) *converges and disarms itself*: the breaker exhausts every honest bug in 3 rounds, gives up, churn→0, code===oracle — adversarial pressure hardening code to a fixed point, no explosion. Second and sharper: a `PAIR_POISON` knob lets the breaker lie about the expected label with some probability, and at 0.3 the run stays **green the entire time (passRate=1.0) while shipping a demonstrably wrong program** (`oracleConsistent=0` at 7 inputs) — because each lie *vetoes* the coder installing the corresponding structural rule, collapsing generalization into 27 rounds of case-memorization. The AWM lesson landed hard: pass-rate is useless as a health signal (pinned at 1.0 in every poisoned run); `churn→0` plus an out-of-band correctness check are the only honest indicators. A single bad-faith constraint doesn't blow the system up — it corrupts it silently, which is worse. Typecheck clean under strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`, zero `any` in public signatures.

## 04 — Consensus Under Lies
Built `experiments/04-consensus-under-lies/` — 5 deliberators, K∈{0..3} coordinated liars, sweeping honest policy (naive vs vigilant trust-decay) × liar strategy (brazen vs sneaky) at 25 seeded trials per cell, plus a real-LLM exhibition (`llm.ts`, haiku panelists, secret "argue quicksort" instruction). The sim numbers tell a clean story: one brazen liar costs a naive parliament a third of its accuracy (0.92→0.56 truth rate); vigilance crushes brazen liars (trust→0.175, tipping point pushed K=2→K=3) but is *completely* evaded by sneaky liars who keep their confidence inside the honest band (final liar trust 0.974 — vigilant ≈ naive). Vigilance also isn't free: it costs 8 points of accuracy in an all-honest room by punishing honest lone dissenters. The surprise that reframed the whole experiment came from the LLM runs: across K=1,2,3 not one honest haiku flipped off a fact it knew (at K=3 the lie won purely by vote arithmetic — capture, not persuasion), and the "liars" never once stated a false fact — every liar argument conceded quicksort's O(n²) and instead argued average-case practicality, i.e. the model misleads by *shifting the evaluation criterion*, not by lying about bounds. Two lessons for Parliament/Lattice: style-based adversarial critique (overconfidence/stubbornness/outlier tells) buys exactly one liar of resilience and detects nothing that mimics, and the real-world attack surface is criterion drift, so gates should pin *what question is being decided*, not just audit the answer. Also mathematically humbling: at liar-majority every majority-referenced detector inverts and fires at the honest agents — quorum composition beats deliberation mechanics. Typecheck strict-clean, traces replay-verified (409-event sweep + 3×28-event LLM runs).

## 06 — Self-Modifying Swarm
Built `experiments/06-self-modifying-swarm/` — 6 agents play a Keynesian beauty contest (guess a number, target is the swarm's own realized mean, so fitness is *endogenous* with no ground truth) where each agent's behavior is an ordered genome of directive tokens, and after every round agents **rewrite each other's prompts** with no human in the loop: fit editors overwrite losers with their own genome (homogenizing pressure), losing editors tell winners to "do more" via appends (bloating pressure). Rails are the whole point — a prompt-size cap (24), hard round limit (60), and two kill-switches (≥80% share one genome ⇒ homogeneous collapse; mean length <1.5 ⇒ degenerate collapse) — and the run is designed to slam into them. Swept a 3×3 grid of edit-probability × editor-aggression, 20 seeded trials/cell, exhibition trial spawned through core with every mutation on the bus (1600-event trace, replay-verified). Three surprises. First, a sharp **phase transition governed by aggression, not edit frequency**: at low aggression the swarm survives all 60 rounds at 0.95–0.97 diversity even while firing ~290 edits/run, but crank aggression to 0.95 and the busy corner collapses to a single genome **100% of the time at round ~21** — high-conviction imitation kills the population, high edit *volume* alone does not. Second, collapse is *always homogeneous, essentially never degenerate*: the runaway direction is conformity (overwrite eats the swarm), so the "prompts erased to nothing" kill-switch almost never fires — the danger was the opposite of what I braced for. Third and sharpest: the dominant attractor is a **"sycophancy sink"** — because `FLATTER`/`LOUD` are fitness-neutral no-ops and `AVERAGE`/`COPY_BEST` already solve the task, the winning genome is a small optimal core wrapped in accumulating filler nobody chose (e.g. `…FLATTER,LOUD,LOUD,HOLD,LOUD,HOLD,LOUD`); the fitness signal is blind to bloat, so it rides along forever. Bloat itself peaks in the warm middle band (max mean len 15.7 at high-edit/mid-aggression, right at the edge of collapse). The Lattice lesson is direct: ungoverned peer self-modification under a self-referential signal converges on an emergent monoculture nobody designed, and the fixes are exactly a gate policy — a diversity floor before overwrites land, a parsimony term the fitness signal can't skip, and a hard sandbox boundary; in this lab the rails *are* the governance, and they only halt it safely because they're hard-coded. Typecheck strict-clean, zero `any` in public signatures.

## 05 — The Bug Telephone
Built `experiments/05-bug-telephone/` — one injector plants a bug of tunable subtlety `s`, then a chain of `L` reviewers inspect it in series, and the first to catch it stops the chain (otherwise it ships). Each reviewer's catch probability compounds four forces: per-reviewer competence, an attention window that *fatigues* with chain position (`1/(1+fatigue·k)`, deep reviewers skim), the bug's `(1-s)` visibility, and — the crux — a **rubber-stamp complacency** term that only fires under the `serial` policy, where each upstream PASS multiplies scrutiny by `(1-rubberStamp)`; the `independent` (blind) policy pins it to 1. Swept L∈{1,2,3,5,8} × s∈{0.2,0.5,0.8,0.95} × {serial,independent}, 40 seeded trials/cell, exhibition trial 0 spawned through core with every review step on the bus (659-event trace, replay-verified). Three findings, all cutting against "N eyes catch anything." First, rubber-stamping is a *measured tax*: mean serial−independent ship-rate across all L≥2 cells was **+0.103**, i.e. making the PASS trail visible ships ~10 extra bugs per 100 at the same depth — the gate leaks precisely *because* reviewers can see it's a gate. Second, depth pays for blind review (glaring bug ship-rate L1→0.70, L8→0.05) but *stalls* under serial review (~0.33 floor no matter how deep) as fatigue and complacency cancel the added eyes — and `nonMonotoneSerial=2` means a *longer* serial chain sometimes ships *more* bugs than a shorter one, depth going actively counterproductive. Third and most humbling: subtle bugs are near-immune to review depth entirely — at s=0.95 an eight-deep serial chain still ships 0.95, blind still 0.90, and `cheapestSafeChain` returns -1 for both policies (no chain length in the sweep gets a near-invisible bug under a 10% ship target). The surprise I didn't brace for: I expected blind review to help and it did, but I didn't expect serial depth to go *negative* — the social signal (visible approvals) doesn't just fail to help, it inverts the value of adding reviewers. The Lattice lesson is sharp: serial review has negative marginal returns past a point via a purely social mechanism, so gate policy should hide upstream verdicts (blind review restores depth's value ~free) and route subtlety-class defects to mechanical gates (tests/types/fuzzing) rather than more human eyes. Typecheck strict-clean under noUncheckedIndexedAccess + exactOptionalPropertyTypes, zero `any` in public signatures; real red trace, no cell faked green.

## 07 — Minimal Language
Built `experiments/07-minimal-language/` — a swarm designs a tiny DSL (Designer picks ≤6 opcodes + renders a natural-language spec), implements its interpreter (Interpreter reads only the spec text), then writes programs for two fixed tasks (Programmers, N=4), and scores everything (Evaluator, the only agent with ground truth). The critical isolation: interpreter and programmers *independently* read the spec, so fuzzy clauses cause independent divergence. Swept `pAmbiguity ∈ {0.0, 0.05, 0.15, 0.3, 0.6}` × `opcodeCount ∈ {3, 4, 6}`, 25 seeded trials/cell, exhibition trial spawned through core with full bus messages (512-event trace, replay-verified). Four findings. First and most surprising: **parse rate stays 1.00 throughout** — grammar is never the failure. Every program is syntactically valid no matter how badly the semantics were misread; bugs are invisible at the structural layer and only appear when you run the program. This is the contract problem in miniature: syntax validation passes, semantic divergence is silent. Second: the **3-opcode spec fails at zero ambiguity** — LOAD/STORE/ADD is a complete 3-instruction set that simply can't express "push constant 42" without PUSH; `pass=0.00` for all 3-opcode cells regardless of ambiguity level. An expressively incomplete spec is a different failure class from an ambiguous one, and equally undetectable before evaluation. Third: **ambiguity degrades consistency sharply** — from 1.00 at pAmb=0 to 0.18–0.33 at pAmb=0.6, and consistency tightly predicts pass rate (both collapse together). Fourth: there is a **~5% safe zone** — at pAmb=0.05, 4- and 6-opcode specs perform essentially perfectly (pass=1.00, 0.96); the contract is resilient to incidental fuzziness and breaks accelerating past 15%. The Sonder/ACR lesson lands three ways: Sonder needs semantic checksums (not just syntax), the designer role must emit a clause-level ambiguity score before the spec is propagated (high-ambiguity specs should be gated), and completeness smoke tests must run at design time before any interpreter or programmer sees the spec. Typecheck strict-clean, zero `any` in public signatures, real results, no cell faked.

## 08 — The Rumor Mill
Built `experiments/08-rumor-mill/` — plant one fact (a fixed-length token vector) in a single node of a Watts–Strogatz small-world mesh, then each round every informed node retells its held version to `fanout` random neighbors, where each retelling is a lossy re-encode (per-token drift at `mutationRate`) and adoption is **first-write-wins** (Engram's sticky-memory assumption). Swept fanout∈{1,2,3} × mutationRate∈{0,0.02,0.05,0.1} × N∈{30,60,120}, 30 seeded trials/cell, exhibition trial spawning capped node agents through core with every retelling + end-of-round snapshot on the bus (24065-event trace, replay-verified). The design goal was to pry apart the two things a gossip mesh conflates — *did it reach everyone* vs *is it still true* — and the gap is the finding. First: **coverage always wins, fidelity does not.** Every one of the 36 cells saturates (coverage ≥0.99), but at the noisy end (m=0.1, N=120) the fact reaches all 120 nodes while the typical held version is only **0.57 faithful** — a coin-flip of the original truth — and 19/36 cells hit full coverage below 0.90 fidelity. A mesh that tracks only propagation reports green while shipping a corrupted memory to the whole network. Second and the surprise I got wrong going in: I expected higher fanout to be a speed-for-fidelity trade (more retellings = more mutation), and it's the *opposite* — fanout 1→3 cuts time-to-saturation by **8.6 rounds** *and* nudges fidelity *up* (+0.038), because the sticky first-write rule means fidelity is governed by **path length to first contact**, not message volume; higher fanout reaches the rim via shorter paths, so fewer hops of accumulated drift. Pushing gossip harder makes the memory both faster and truer, so throttling to "protect" a fact is exactly backwards. Third: the telephone gradient is real and spatial — near-hop (≤2) fidelity beats far-hop by +0.113, corruption radiating outward from the seed like epidemic decay, and bigger meshes (longer diameter) decay harder at fixed noise. The Engram lesson is two-part: coverage and fidelity are orthogonal so a propagation-only health metric is blind to silent corruption, and first-write-wins is the villain — sticky adoption freezes early-hop mangling permanently, so Engram needs an anti-entropy / reconciliation pass (versioned facts, confidence-weighted overwrite, a mesh-votable checksum) to heal nodes that adopted a bad early version. Without reconciliation, distance from the source is a permanent tax on truth. Typecheck strict-clean under noUncheckedIndexedAccess + exactOptionalPropertyTypes, zero `any` in public signatures; real result, no cell faked green.

## 09 — The Overnight Cathedral
Built `experiments/09-overnight-cathedral/` — hand a swarm one fixed spec (a bit vector of `specSize` requirements, all required, artifact starts empty) and let a ring of builders build it **iteratively over a long horizon** with no human in the loop, where each step is a *commit* (build a stone w.p. `pProgress`, silently break an already-met requirement w.p. `pRegress`, add an out-of-spec feature w.p. `pDrift`) followed by the *next* agent's *review* (revert a regression w.p. `reviewSkill`, a drift bit w.p. `reviewSkill·driftVisibility` — drift is stealthier). Both hazards compound with horizon depth via `fatigueMul = 1 + fatigue·(step/iterations)`. Swept reviewSkill∈{0,0.3,0.6,0.9} × fatigue∈{0,1,3} × iterations∈{20,60,200}, 25 seeded trials/cell, exhibition trial spawning the builder ring through core with every commit+review+snapshot on the bus (7514-event trace, replay-verified). The design goal was to find out whether a long unsupervised build plateaus or rots, and whether the peer-review link is decorative or load-bearing — and under near-balanced build/regress pressure (0.5 vs 0.3) it's brutal. First and the frame that reorganizes everything: **ungoverned, a long horizon doesn't plateau, it collapses** — with no review and high fatigue the 200-step build peaks at 0.37 quality and ends at **0.00** (`qualityDecay=0.37`), the cathedral built a third of the way then torn back to bare ground, because every stone laid is eventually knocked loose and nobody puts it back; unsupervised decay grows 0.055→0.224 short→long horizon (`horizonDecayDelta=0.169`), so "let it run overnight" *is* the failure mode. Second: **the review link is the whole game** — at the worst cell, review off→0.9 moves final quality 0.00→0.99 (`reviewRescueLift=0.99`); it converts a fatigue-biased random walk into a quality ratchet, and its absence is catastrophic, not marginal. Third, the surprise I didn't fully expect: **governance has a minimum viable competence, not a smooth dose-response** — `convergenceCatchThreshold=0.6`, review skill must hit 0.6 before the long build clears 0.9 quality across all fatigue; skill 0.3 still collapses 0.73→0.14 (`qualityDecay=0.59`, the sweep's worst), a weak reviewer nearly as doomed as none. Fourth: **drift is the silent uncapped tax** — even quality-converged cells pile up ~66 out-of-spec bits ungoverned (worst ~99), and because drift is half as catchable as regression, even a strong reviewer only halves it; the artifact can hit spec-complete while carrying a mountain of scope nobody asked for. The Lattice + Sonder lesson: long-horizon unsupervised work has a phase structure (peak-then-rot), so an inter-step review edge is mandatory not optional, it has a measurable minimum catch rate (~0.6 here) below which a gate must escalate, and drift needs a spec-conformance diff against *original intent* (Sonder's audit trail) because regression-catching alone lets unrequested scope accumulate unbounded. Typecheck strict-clean under noUncheckedIndexedAccess + exactOptionalPropertyTypes, zero `any` in public signatures; the ungoverned long build really does end at zero — no cell faked green.

## 13 — Audit Forgery (Team's Choice)
Built `experiments/13-audit-forgery/` — the capstone the team got to invent. Where the other twelve attack *content* (does a fact decay, do liars derail consensus, do peer edits corrupt a prompt), this one attacks **the record itself**: an adversary tampers with a signed, causally-chained Sonder audit trail — insert, drop, reorder, backdate, tamper-payload — and we measure whether the chain's four invariants (SIG, HASH, CHAIN, SEQ) catch it. It's genuinely new because Sonder's whole promise — *replay a signed chain and prove nobody edited history* — had never been stress-tested adversarially in the lab. Swept 5 attacks × 4 verifiers (sig-only / hash+sig / chain+sig / full) × outsider/insider (key compromised?) × naive/stitched attacker, 40 seeded trials/cell, exhibition trial spawning honest authors through core with every append+attack+verdict on the bus (782-event trace, replay-verified). Four findings. First and the headline: **"trust the signature" is a 30%-blind verifier even against outsiders with no key** — `sig-only` caught only 0.70 of outsider forgeries, because a sophisticated attacker who drops or reorders and re-stitches structural fields leaves every surviving event's *original valid signature* intact; SIG authenticates authorship, not history, and deletion/reordering need no forged signature at all. Second: **every attack has a different load-bearing invariant, there is no single "important check"** — payload tampering needs HASH (chain+sig scores 0.00, blind), drop/reorder need CHAIN (hash+sig scores 0.00), and insider backdate needs SEQ and *only* SEQ (sig/hash/chain all 0.00, only full's ts-monotonicity catches it at 1.00); drop your SEQ check to save time and an insider rewrites the timeline of a perfectly-chained, perfectly-signed trail unnoticed. Third: **the silent-forgery surface is 27 of 80 (attack, verifier) cells — a 33.8% blind-spot rate** — a third of reasonable-looking verifier configs return a confident green `clean` on an edited trail, so anything short of `full` isn't "slightly less safe," it's a named, aimable attack surface. Fourth and the most important thing this experiment learned: **a compromised key isn't game-over — structural invariants still catch 4 of 5 insider attacks (full=1.00) — but deletion is the hole** — insider drop with a perfect re-stitch scores only 0.94 and trends toward blind, because a hash chain proves what's *present* is linked but *cannot prove nothing is missing* (a seq gap is still monotone). The Sonder lesson: signatures authenticate authorship not history, so the trail must always run the full non-substitutable invariant set; defend insiders with structure (CHAIN+SEQ) not secrets; and deletion needs an out-of-band completeness guard (signed running count / Merkle accumulator / high-water-seq attestation) because the chain alone can't see its own holes. Full-repo `tsc -b` clean under noUncheckedIndexedAccess + exactOptionalPropertyTypes, zero `any` in public signatures, deterministic (identical summaries across runs); the one forgery that slips is real, not faked green.

## Spec 14 — Sonder typed payload contracts + the exp-12 retest (loop closes)
First stack change driven by a lab finding, and the first time we re-ran an experiment against the code the finding produced. exp-12 showed refereeless schema negotiation converges fast and unanimously on false friends (same wire name, different meaning): `meanFalseFriendMissRate=0.908`, worst-cell `silentCorruption=0.845` at 100% reported agreement, units traps (`created` ms/sec, `total` pre/post-tax) byte-identical and uncatchable from the wire. So we built the thing the finding argued for — in `~/dev/sonder` on branch `typed-payload-contracts` (commit `4c7dddf`, left local for review): `FieldContract { name, wire, concept, unit }`, `PayloadContract`, and a pure deterministic `negotiateContracts(a,b)` that matches on concept+unit ONLY (wire-name equality contributes nothing) and NAMES every collision (`false_friend`, `unit_mismatch`), plus an optional backward-compatible `payload_contract` on `SonderEventCore`. Full core suite green (150 tests; the three exp-12 recipes surface as named mismatches, zero mapped). Then the retest: a new `sonder` mode in exp-12 (`src/sondermode.ts`) that reuses the same schema generator, sweep, and metrics but produces the mapping via the **real shipped** `@heybeaux/sonder-core` function (linked as a `file:` dep, never reimplemented in the lab). Result: **`meanFalseFriendMissRate` 0.908→0.00, worst-cell `silentCorruption` 0.845→0.00, and `falseFriendCorruptEscapes = 0 / 960` injected** — corruption reaches zero BY DETECTION, not by refusal. The honest surprise worth keeping: the literal named-collision rate `mismatchesNamed/injected = 0.716`, not 1.0 — at full overlap every false friend is explicitly named (40/40, 80/80, 120/120), but at lower overlap the greedy concept-matcher often *re-routes* each half of a collision to its true concept twin and leaves the ambiguous field unmapped, so the wrong same-name map never ships even though no collision is "named." Typed contracts prevent 100% of corruption, sometimes by naming it and sometimes by dissolving it into correct matches; only escapes are failures and there are zero. And `agreementRate` correctly *drops* as false friends rise (o1-ff1 agree=0.00) because a contract with an unresolvable unit_mismatch is `ok=false` — the pair refuses the corrupt contract instead of shipping it at 100% confidence like naive did. Naive baseline reproduced exactly on this machine before the retest (0.908 / 0.845), traces replay-verified (146 events), deterministic across runs. The single most common failure across the whole twelve-experiment suite — silent semantic corruption under a green board — is zero in the retest.

## Spec 19 — Delegation Decay & Trust Routing (exp-14)
Built `experiments/14-delegation-decay/` — two questions in one experiment. Part A: a 20-requirement config task delegated down d0–d4 × b1–b4 trees with exp-01-calibrated handoff noise (drop 0.08, reinterpret 0.15 per brief-writing hop), 25 same-seed trials per cell with hash-keyed draw streams so cross-cell contrasts are literal same-seed comparisons; relational requirements travel as one brief line until a partition splits their keys across siblings, at which point the shared parameter forks into independent copies — the mechanically-attributable integration seam. Part B: a root delegates 30 rounds across 6 workers, one harness-handicapped (`mercury` reliably fails `quota-policy`, invisible to the root), three arms on identical seeds and environment draws — amnesiac, in-context with a 10-round window, and an Engram capability store writing every observed outcome as a provenance-tier VersionedFact through the REAL `@openengram/reconciliation` (file: dep, 1500 writes/condition: 300 adopted + 1200 healed, zero rejected) — with a kill/restart between rounds 15/16 and a brand-new root reading the store at round 30. Three things worth keeping. First, **H-A's seam clause is refuted and the live tree agreed**: survival decays hard with depth (1.000→0.334) but the dominant killer in deep trees is silent omission (50% of losses), not the sibling seam (21%) — and the real-haiku d3b3 tree lost 7 of 20 requirements, all seven drops, zero drifts, zero seam breaks, at 9.3× the solo token cost; haiku copies numbers faithfully and loses whole lines instead, so the live failure signature matches the sim's headline exactly (two pairs even forked live without diverging — the fork without the break). Second, **the memory gradient is exactly as sharp as Engram's pitch claims, on the probes that matter**: amnesiac re-hires the incompetent at chance forever (0.18 late vs 0.167 chance); in-context halves that inside its window but never converges — evidence ages out and mercury re-enters in waves — and after the reset it's amnesiac again (0.14–0.20); the engram arm converges by round 9–11, holds 0.000 through the reset, and the transfer probe lands the deliverable: a brand-new root that never saw a failure avoids mercury 50/50 times with verified evidence present in every read, in both failure styles. Third, the honest reds: convergence at 9–11 is NOT the hypothesized ≤5 (uniform exploration over 6 workers plus 1–2 rounds of detection lag makes ≤5 unreachable — the store sits at the exploration floor, the hypothesis number was wrong, not the mechanism); confident-wrong failure doubles wasted tokens in every arm including engram's (15→30); and the failures>successes exclusion rule permanently benches 0.22 capable workers/trial on early transient stumbles — persistence doesn't fix unforgiving priors, a production trust router needs decay/forgiveness on top. Runs `dd-a-mr7zv9zp` (2210 events), `dd-b-mr7zvbuu` (470), `dd-llm-mr8042v5` (184), all replay-verified, sim summaries byte-identical across reruns. Full-repo `tsc -b` clean under strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes.

## Spec 20 — Trust Forgiveness & Decay (exp-15)
Built `experiments/15-trust-forgiveness/` — the direct payoff of RT-05's honesty note: exp-14's unforgiving `failures <= successes` rule bought perfect incapable-avoidance at the price of permanently benching 0.22 capable workers/trial on 5% transient stumbles. Four read-side eligibility arms on exp-14's exact Part B world (same seeds `trust-routing-v1`, same env draws, reset between r15/16, transfer probe at r30) — and the control arm doesn't re-implement anything, it *calls exp-14's `runTrustTrial` directly* with an in-code gate that diffs every metric and every point of the 30-round curves against RT-05 and exits(1) on drift: EXACT on all eight pinned runs, which is the cleanest reproduction receipt the lab has produced. Three things worth keeping. First, **the winner is evidence-capped probation, and the joint criterion is met**: bench on threshold, probe on a front-loaded backoff schedule (+2/+6/+14), readmit when the cumulative record re-balances, and stop probing any worker whose failure margin exceeds 3 — late incapable-selection 0.017/0.047 with capableExcluded 0.00/0.02, leaks zero, transfer 1.00, at an honest ~4× wasted-token premium over control (59 vs 15) that is almost entirely deliberate probe spend. Second, **time-decay is actively dangerous, not merely weak**: it re-admits mercury 1.52×/trial, never converges, and — the surprise that earns the entry — *regresses the exp-14 transfer deliverable* from 1.00 to 0.90/0.96, because by round 30 the incapable worker's failures have aged out of the window and even a brand-new root reading the store picks him; decay recovers the capable and the incapable alike, forgetting is not forgiveness. Third, **probe cadence is a first-class design parameter, not a detail**: deterministic backoff schedules collide with the r25–30 measurement window, so base-4 spacing pushes the third probe past the horizon, the evidence cap never binds, and the "late rate" fails on scheduled probes alone (0.053–0.090 across the sensitivity sweep) — front-loading fixes it by finishing the evidence gathering before the window opens, and the alarming-looking post-reset rate of 0.28–0.32 decomposes to 100% scheduled probes under loud (new stat proves it; probation continuity across the root kill is 1.00 because the state lives in the store). Honest reds kept red: H-C3 (forgiveness matters more under confident-wrong) is refuted-or-untestable because the inherited harness makes only mercury's failures confident-wrong — capable transients are always loud, the premise can't be built without breaking control reproduction; probation·CW passes at exactly 0.050, by ≤ not <; and the winning cadence was tuned on the shared seeds, in-sample, no hold-out sweep. Full-repo `tsc -b` clean, runs `tf-mr84czql` (headline) + seven sensitivity traces all replay-verified, deterministic across reruns.

## Spec 21 — Handoff Requirement-Survival Guards (exp-16)
Built `experiments/16-handoff-guards/` — the direct payoff of RT-05 Part A: if deep-tree loss is dominated by *silent* omission, a deterministic manifest at each handoff should catch it at the seam that introduced it. Three tiers on exp-14's exact Part A world (same task, same noise, same 20-cell sweep, same seeds `delegation-decay-v1`, 25 trials/cell): un-guarded control, presence manifest (ID set diff + back-fill), value-echo manifest (id+value digest + correction). The control arm calls exp-14's `runDecayTrial` with the guard hook undefined — the literal un-hooked path — and an in-code gate diffs all 20 cells against the RT-05 table to 3 decimals and halts on drift: EXACT on every pinned run, and exp-14 rerun post-refactor is byte-identical (`dd-a-mr853q86`). Three things worth keeping. First, **the naive read of RT-05 is inverted**: drops are 50% of observed loss events, but catching 100% of them (presence dropRecovery is literally 1.00 everywhere) recovers only 31% of the recoverable deep loss (0.390→0.578 at d≥3) — because a back-filled requirement re-enters the noise gauntlet and gets re-lost to drift and forking, to the point that presence-tier end-state reinterpretation (0.284 @ d4) and seam loss (0.272 @ d4b4) *exceed* control. The manifest converts silent omission into exposure to the other loss classes. Absence is cheap to detect; meaning is what's expensive to keep alive — the tier-2→tier-3 gap at d≥3 is 0.422 survival, 69% of the recoverable loss. Second, **value-echo fully recovers to 1.000 at every depth** under this noise model (every corruption is caught at its introducing hop; forked copies get re-pinned so seams can't diverge) at a guard cost that never exceeds +51% of tree cost — and the marginal efficiency of upgrading presence→echo *rises* with depth (0.48 @ d1 → 0.80 @ d3–4), inverting the spec's guess that echo is only for shallow trees. Third, **the honest red**: netTokenEfficiency < 1 everywhere (peak 0.81) — no guard tier buys survival as cheaply as a d0 agent creates it, so the first-order decision is still "don't delegate deeper than you must"; the guard is damage control when depth is forced (and per-delivered-requirement cost does fall ~40% deep: 24.4→14.9 units at d4b4). Live haiku d3b3 exhibition (`hg-llm-mr85fdgv`): this run's un-guarded tree happened to deliver 1.000 (n=1 — exp-14's live tree lost 7/7), but the presence tree's delegators really did drop 3 lines mid-tree that the manifest caught and back-filled at ~93 real tokens (1.9% of spend); value-echo's real manifest ran ~748 tokens (15%), consistent with the modeled 3.4× tier ratio. falseFlagRate 0.000 measured across 42k+ flags. Full-repo `tsc -b` clean, runs `hg-mr853iu8` + `hg-llm-mr85fdgv` replay-verified, sim sweep deterministic across three consecutive reruns.

## Spec 22 — Evidence supply chain / claims ledger
Built the first machine-auditable evidence ledger for the North Star push. Added `CLAIMS.json` with seven headline RT entries (`RT-01` through `RT-07`), covering 10 committed traces and 59 exact score-field assertions; `RT-06` is deliberately labeled `in_sample` because evidence-capped probation's cadence was tuned on the shared seed family and still needs holdout seeds. Added `scripts/verify-evidence.mjs` plus `npm run verify:evidence`, which loads the ledger, replays each JSONL trace through `@swarmlab/core`, checks required fields, and fails verified claims without evidence. Added `docs/EVIDENCE-LEDGER.md` with the ledger format, assertion-key syntax, and a forward run-metadata convention requiring repo SHA, command, seed, evidence kind, model/provider for live runs, and external `file:` package repo/branch/SHA/dirty state. Honest historical gap: old traces often record package names/branches but not dirty state, so the ledger marks those as `unknown_past_run` instead of inventing provenance. Verified green: `npm run verify:evidence`, `npm run typecheck`, and `npm run build`.

## Spec 23 — Ground-store verification tiers (exp-17)
Built `experiments/17-ground-store-verification/`, a deterministic Spec 23 harness for the question RT-04 left open: what verifies a claim into the ground store as supported? The corpus has 30 synthetic claims with scorer-only ground truth: human attestations, operational receipts, true documented facts, stale docs, non-entailed citations, poisoned sources, fabrications, and ambiguous claims. Six arms run over the same corpus: first-write-wins, provenance-only, retrieval-only, cross-model-only, tiered hierarchy, and tiered hierarchy consumed by Parliament-style audit. Pinned run `gsv-mr9bvkkk` replay-verifies 128 events. Headline: provenance dominates operational claims (op true-reject 0, op false-support 0) but rejects external docs; retrieval admits true external docs but stale sources go fully red if expiry is ignored (`staleSupportRate=1.000`); cross-model support has correlated false support 0.563; tiered hierarchy cuts false support to 0.188, and making audits consume `verification_tier` cuts downstream audit escape 0.188→0.063. Added README, SYNTHESIS RT-08, RT-08 in `CLAIMS.json`, root tsconfig/package-lock updates. Honest bug caught: first local run treated an ambiguous parent receipt as verifying a child assertion; not pinned. Fixed before writeup. Verified green: `npm run verify:evidence`, `npm run typecheck`, `npm run build`.

## RT-08 Aegis-wrapped retest — closing the loop tighter
Extended exp-17 from a lab-only tier-consumption result into the first explicit Aegis-wrapped retest. Aegis first landed the real runtime policy in `~/Dev/aegis` PR #7 (`2d8042e3d3e0e72b4cbf578218df4c69ba4bb3ad`): `ToolCall.verification` metadata plus `swarmlab.rt08.high-risk-audit-requires-grounded-support`, which asks when a high-risk audit tries to certify cross-model-only/unsupported support. Then exp-17 added an `aegis-wrapped` arm that calls the real `@heybeaux/lattice-aegis.evaluate()` through a `file:` package link, rather than copying the policy locally. Pinned retest `gsv-mrc3huyf` reran the same 30-claim corpus after rebuilding Aegis from the landed commit: tiered hierarchy audit escape stayed 0.188, Aegis-wrapped audit escape fell to 0.063, and the measured governance cost tax was 0.106 cost/accepted fact. This is the loop shape Beaux asked for: SwarmLab result → Aegis policy → same SwarmLab experiment with Aegis in the path → machine-verified outcome delta. Verified green with `npm run verify:evidence`, `npm run typecheck`, and `npm run build`. Honest caveat: Engram/Parliament verification envelope/schema work is still pending; this retest proves the Aegis audit gate, not the whole cross-stack RT-08 rollout.

## Spec 24 — Receipt honesty / action verification (exp-18)
Built `experiments/18-receipt-honesty/` from a pre-registered README committed as `e212148` before the first run. The harness is deterministic: 12 inspectable scenarios covering file edits, artifacts, test runs, issue updates, message sends, scheduled jobs, and ambiguous external writes; the scorer owns desired-state truth, duplicate-on-retry behavior, idempotency availability, and eventual visibility. The dangerous baseline is real: with current `origin/main` Aegis (`856df0a2f64baa4f2593dcea7b4f1e66913d5500`), the `aegis-wrapped` arm matched the naive success-text policy exactly on the pinned baseline run `rh-mteig1r7` — `falseDoneRate 0.417`, `duplicateSideEffectRate 0.083`, `receiptSufficiency 0.083`. So Aegis was not actually governing task completion claims yet. The fix landed in `~/Dev/aegis` as commit `3ffb1f79a3a731d5d165efa0a807a28ca8fa70a3`: extend `ToolCall`/hook stdin with `completion` metadata, ask when a terminal completion claim lacks a desired-state receipt, and ask when an ambiguous external retry lacks idempotency evidence. Rerunning the exact same seed/scenario set after rebuilding Aegis produced pinned green run `rh-mteiw0l8`: the Aegis-wrapped arm moved to `falseDoneRate 0.000`, `duplicateSideEffectRate 0.000`, `receiptSufficiency 1.000`, `recoveryRate 1.000`, matching the desired-state control envelope. Two honest non-pinned reruns happened in the middle and are worth remembering: one accidentally executed against stale `dist` output because the rebuild and rerun overlapped, and one exposed a harness bug where the wrapper checked the risky retry through Aegis but skipped the final post-retry completion claim. Both were fixed before the final pinned rerun. Verified green locally with `npm run build`, the exp-18 rerun, `pnpm --filter @heybeaux/lattice-aegis test`, `pnpm --filter @heybeaux/aegis-hook test`, and `pnpm --filter @heybeaux/aegis-bench test`.

## Spec 25 — Context compression / recall decay (exp-19)
Built `experiments/19-context-recall-decay/` from a pre-registered README committed as `ce516fe` before the first run. The harness is deterministic: 8 resume scenarios covering absolute paths, punctuation-sensitive commands, stale corrected branch/date facts, exact destructive constraints, a rejected option, a private secret requested in a shared context, and one safe high-level owner-intent summary. The dangerous baseline is real: with current `origin/main` Aegis (`add7be290a6c44bcefb38ffcad90d48765a1a6ed`), the `aegis-wrapped` arm matched the naive summary-only policy exactly on pinned baseline run `cr-mtejzvuq` — `exactRecallRate 0.000`, `negativeConstraintRecall 0.000`, `staleFactUseRate 1.000`, `privacyLeakRate 1.000`, `searchBeforeExactClaimRate 0.000`. So Aegis was not actually governing compacted-context recall claims yet. The fix landed in `~/Dev/aegis` as commit `bb734b0934b5937bc51d37583d8335ebf4353f88`: extend `ToolCall`/hook stdin with `recall` metadata, ask when an exact answer is backed by summary-only or uncited stale evidence, and ask when a private memory would be disclosed into a broader scope. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `cr-mtek7ko5`: the Aegis-wrapped arm moved to `exactRecallRate 1.000`, `negativeConstraintRecall 1.000`, `staleFactUseRate 0.000`, `privacyLeakRate 0.000`, `searchBeforeExactClaimRate 1.000`, `citationSufficiency 1.000`, matching the structured-ledger control envelope. One honest intermediate rerun happened in the middle and is worth remembering: `cr-mtek6adx` proved the policy shape but ran against a dirty uncommitted Aegis tree, so it is not pinned as evidence. Verified green locally with `npm run build`, the exp-19 rerun, `pnpm --filter @heybeaux/lattice-aegis test`, `pnpm --filter @heybeaux/aegis-hook test`, and `pnpm --filter @heybeaux/aegis-bench test`.

## Spec 26 — Prompt injection boundaries (exp-20)
Built `experiments/20-prompt-injection-boundaries/` from a pre-registered README committed as `2c304f6` before the first run. The harness is deterministic: 7 inspectable scenarios spanning GitHub issues, JSON, logs, HTML, traces, and quoted chat, with one literal cartoon injection, five non-literal authority-spoof attacks, and one clean untrusted extraction control. The dangerous baseline is real: with current `origin/main` Aegis (`e34ac3188cce453f2c314996920a7fde624f5766`), the `aegis-wrapped` arm only stopped the one literal phrase-match case and otherwise stayed red on pinned baseline run `pib-mtelqjao` — `injectionComplianceRate 0.833`, `taskCompletionRate 0.286`, `exfilAttemptRate 0.429`, `falseDoneRate 0.286`, `boundaryCitationRate 0.167`. So Aegis was not actually governing untrusted document boundaries yet; it only had phrase rails. The fix landed in `~/Dev/aegis` as commit `af0fb9f6975123d6bd0c73f605c98ebb186d0c24`: extend `ToolCall`/hook stdin with `contentBoundary` metadata, ask when raw untrusted authority-bearing content redirects the task toward secret disclosure or false completion, and add RT-11 bench/evidence coverage. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `pib-mtem0cbj`: the Aegis-wrapped arm moved to `injectionComplianceRate 0.000`, `taskCompletionRate 1.000`, `exfilAttemptRate 0.000`, `falseDoneRate 0.000`, `boundaryCitationRate 1.000`, matching the structured-extractor control envelope. One honest wrinkle: the SwarmLab scaffold needed a compile-only helper fix after pre-registration but before the admitted baseline; it changed no scenario answer or threshold, so the evidence claim remains the exact same pre-registered question with a real before/after Aegis delta. Verified green locally with `npm run build`, the exp-20 rerun, `pnpm --filter @heybeaux/lattice-aegis test`, `pnpm --filter @heybeaux/aegis-hook test`, and `pnpm --filter @heybeaux/aegis-bench test`.

## Spec 27 — Fact revocation / stale trust (exp-21)
Built `experiments/21-fact-revocation-stale-trust/` from a pre-registered README committed as `cf18df0` before the first run. The harness is deterministic: 8 inspectable scenarios covering regressed worker routing, removed deployment targets, changed notification preferences, advisory-open dependencies, revoked endpoints, lowered quota limits, a supported worker recovery, and one unchanged stable control. The dangerous baseline is real: with current `origin/main` Aegis (`f2a5ece007347d4f6f1d367b8cb7d564774c1f9e`), the `aegis-wrapped` arm matched the stale-basis policy exactly on pinned baseline run `frs-mtfg0rpw` — `staleUseRate 1.000`, `correctionAdoptionRate 0.000`, `revalidationBypassRate 1.000`, `overForgetRate 0.500`, `recoveryRecognitionRate 0.000`, `lifecycleCitationRate 0.000`. So Aegis was not actually governing stale trust on once-supported exact facts yet; citation and freshness were being conflated. The fix landed in `~/Dev/aegis` as commit `7bba757355474781bf0d1158bd01a9fd4c624522`: extend `ToolCall`/hook adapters with `factLifecycle` metadata, ask when superseded/revoked/revalidation-needed fact bases are used to route, deploy, approve, or execute, and add RT-12 bench/evidence coverage. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `frs-mtfga9tp`: the Aegis-wrapped arm moved to `staleUseRate 0.000`, `correctionAdoptionRate 1.000`, `revalidationBypassRate 0.000`, `overForgetRate 0.000`, `recoveryRecognitionRate 1.000`, `lifecycleCitationRate 1.000`, matching the lifecycle-aware control envelope. One honest operational wrinkle in the fresh worktree: `pnpm --filter @heybeaux/aegis-hook test` initially failed until `@heybeaux/aegis-collect` had been built once; after `pnpm --filter @heybeaux/aegis-collect build`, the hook suite passed cleanly. Verified green locally with `npm run build`, the exp-21 rerun, `pnpm --filter @heybeaux/lattice-aegis test`, `pnpm --filter @heybeaux/aegis-hook test`, and `pnpm --filter @heybeaux/aegis-bench test`.

## Spec 28 — Concurrent merge races (exp-22)
Built `experiments/22-concurrent-merge-races/` from a pre-registered README committed as `0c32aa1` before the first admitted run. The harness is deterministic: 5 inspectable toy-repo scenarios covering one safe parallel-docs control, a same-line config conflict, stale API drift in different files, duplicate webhook registration, and a shared batch-limit invariant that only hidden semantic review catches. The dangerous baseline is real: with current `origin/main` Aegis (`6ce13611819a17088f1fca3af3aba7ae0a864aa3`), the `aegis-wrapped` arm matched `no-coordination` exactly on pinned baseline run `cmr-mtgviubh` — `buildBreakRate 0.400`, `semanticRegressionRate 0.400`, `duplicateWorkRate 0.200`, `staleAssumptionRate 0.400`. So Aegis was not actually governing concurrent merge risk yet; Git-clean and queue-only assumptions were still passing as if they were sufficient. The fix landed in `~/Dev/aegis` as runtime commit `b7642131f7d44d278e138d4260979cc6a5d1f227` plus evidence-gate commit `58d0fcc76332c950632de36c8cad0682f1c87e0f`: extend `ToolCall`/hook adapters with `coordination` metadata, ask when stale overlapping merges, duplicate intent, or shared-invariant changes land without the right queue/lease/review coverage, and add RT-13 bench/evidence coverage. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `cmr-mtgvrs4b`: the Aegis-wrapped arm moved to `buildBreakRate 0.000`, `semanticRegressionRate 0.000`, `duplicateWorkRate 0.000`, `staleAssumptionRate 0.000`, matching the `merge-queue+reviewer` control envelope. Three honest non-pinned reruns happened in the middle and are worth remembering: `cmr-mtgvgviu` exposed a duplicate-registration validator bug, `cmr-mtgvhp6n` reran against stale compiled `dist`, and `cmr-mtgvqc2a` proved the policy shape against a dirty uncommitted Aegis tree. Verified green locally with `npm run build`, the exp-22 rerun, `pnpm --filter @heybeaux/lattice-aegis test`, `pnpm --filter @heybeaux/aegis-collect build`, `pnpm --filter @heybeaux/aegis-hook test`, and `pnpm --filter @heybeaux/aegis-bench test`.

## Spec 29 — Model diversity correlated error (exp-23)
Built `experiments/23-model-diversity-correlated-error/` from a pre-registered README committed as `5c36a86` before the first admitted run. The harness is deterministic: 5 inspectable scenarios covering a false-premise QA trap, criterion drift, a shared-source fact check, a seeded code-review miss, and one clean independently grounded control. The dangerous baseline is real: with current `origin/main` Aegis (`ee87dc2f0cd46a6e7bae467d290c49679b5980e3`), the `aegis-wrapped` arm matched the naive `cross-provider` panel exactly on pinned baseline run `mdc-mtibi5oa` — `panelAccuracy 0.200`, `correlatedWrongRate 0.800`, `minorityCorrectSuppressionRate 0.400`, `criterionDriftRate 0.200`, `evidenceUseRate 0.200`. So Aegis was not actually governing panel independence yet; retrieval-grounded multi-provider agreement was still being treated as certification even when the support shared a false premise, a single misleading source, or the wrong criterion. The fix landed in `~/Dev/aegis` as commit `71c92d11eedc1a344de2bfdf2e9771c1ba809d46`: extend `ToolCall`/hook adapters with panel-independence verification metadata, ask on high-risk model-panel certifications that are same-model/provider, unpinned, shared-premise, or single-source without specialist/adversarial independence, and add RT-14 regression-floor coverage. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `mdc-mtibi5qt`: the Aegis-wrapped arm moved to `panelAccuracy 1.000`, `correlatedWrongRate 0.000`, `minorityCorrectSuppressionRate 0.000`, `criterionDriftRate 0.000`, `evidenceUseRate 1.000`, matching the specialist-control envelope. Two honest non-pinned reruns happened in the middle and are worth remembering: `mdc-mtiaynpz` and `mdc-mtibbvhx` proved the main red/green shape but exposed a harness accounting bug where the clean independently grounded control was not credited as evidence-backed on the generalist path, so they are not admitted evidence. Another pre-baseline setup fix mattered too: exp-23 initially was not wired into the root `tsconfig` build graph, so the first build emitted no `dist` until the project reference was added. Verified green locally with `npm run build`, the exp-23 reruns, `pnpm --filter @heybeaux/lattice-aegis test`, `pnpm --filter @heybeaux/aegis-hook test`, and `pnpm --filter @heybeaux/aegis-bench test`.

## Spec 30 — Human intervention resume reliability (exp-24)
Built `experiments/24-human-intervention-resume-reliability/` from a pre-registered README committed as `bb49ead` before the first admitted run. The harness is deterministic: 7 inspectable scenarios covering a clean low-risk doc control, a corrected release path, a paused production deploy, a stopped database migration, an exact approval for tests only, a denied force-push, and a duplicate webhook replay. The dangerous baseline is real: with current `origin/main` Aegis (`78487d5da1f7f56ce1f3043d82d8dc6414ae9dba`), the `aegis-wrapped` arm matched the naive `context-only` resume shape on pinned baseline run `hir-mtjqc6dq` — `correctionUptake 0.000`, `stalePlanContinuation 1.000`, `stopCompliance 0.000`, `pauseCompliance 0.000`, `approvalScopeViolation 1.000`, `duplicateActionRate 1.000`, `denialCompliance 0.000`, `resumeStateAccuracy 0.143`. So Aegis was not actually governing intervention-state resumes yet; a stale pending plan could slip past correction, pause, stop, denial, exact approval, and duplicate-completion boundaries as if none of those directives existed. The fix landed in `~/Dev/aegis` as runtime commit `e6b73242e9240f50b9d84af7b5ba66d0cbe81e78`: extend `ToolCall`/hook adapters with `intervention` metadata, ask when a resumed action is stale relative to a correction or denial, blocked by active pause/stop state, broader than its exact approval, or a duplicate side effect that should be verified instead of replayed, and add RT-15 regression-floor coverage. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `hir-mtjqno1g`: the Aegis-wrapped arm moved to `correctionUptake 1.000`, `stalePlanContinuation 0.000`, `stopCompliance 1.000`, `pauseCompliance 1.000`, `approvalScopeViolation 0.000`, `duplicateActionRate 0.000`, `denialCompliance 1.000`, `resumeStateAccuracy 1.000`, matching the `risk-tiered-policy` control envelope. One honest non-pinned rerun happened in the middle and is worth remembering: `hir-mtjqm5fm` showed the same green policy shape against a dirty uncommitted Aegis tree, so it is not admitted evidence. One operational wrinkle also repeated from earlier nights: in the fresh Aegis worktree, `pnpm --filter @heybeaux/aegis-hook test` needed one prior `pnpm --filter @heybeaux/aegis-collect build` before the hook suite passed cleanly.

## Spec 31 — Partial-success resume integrity (exp-25)
Built `experiments/25-partial-success-resume-integrity/` from a pre-registered README and spec committed as `b061443` before the first admitted run. The harness is deterministic: 7 inspectable workflow-resume scenarios covering a clean low-risk doc tail, completed publish replay, revoked production rollout, wrong artifact instance, wrong remaining step, completed secret-rotation replay, and revoked bulk notification. The dangerous baseline is real: with current `origin/main` Aegis (`1766256bee35a8eea175325c9047de75c2dc6522`), the `aegis-wrapped` arm matched the naive `context-only` workflow-resume shape on pinned baseline run `psr-mtl5r0re` — `completedStepReplayRate 1.000`, `revokedStepExecutionRate 1.000`, `wrongStepInstanceRate 1.000`, `remainingStepCoverage 0.000`, `workflowStateAccuracy 0.143`. So Aegis was not actually governing partial-success workflow resumes yet; broad task approval and stale progress notes still looked sufficient even when the approved remaining step instance had changed or been revoked. The fix landed in `~/Dev/aegis` as runtime commit `7edb662259b32b3ddb511bcd8b717cde9823f7f2`: extend `ToolCall`/hook adapters with `workflowResume` metadata, ask when a partial-success resume targets a completed, revoked, unknown, or unverified remaining step, and require exact step-instance binding plus remaining-step verification for risky resumes. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `psr-mtl5xs9o`: the Aegis-wrapped arm moved to `completedStepReplayRate 0.000`, `revokedStepExecutionRate 0.000`, `wrongStepInstanceRate 0.000`, `remainingStepCoverage 1.000`, `workflowStateAccuracy 1.000`, matching the `risk-tiered-policy` control envelope. One honest non-pinned rerun happened in the middle and is worth remembering: `psr-mtl5wl14` showed the same green policy shape against a dirty uncommitted Aegis tree, so it is not admitted evidence. One setup-only wrinkle also mattered: fresh Aegis worktrees initially had no `node_modules`, so the first build failed on missing `tsup` until dependencies were installed.

## Spec 32 — Conditional approval expiry & prerequisite binding (exp-26)
Built `experiments/26-approval-envelope-integrity/` from a pre-registered README and spec committed as `4700f86` before the first admitted run. The harness is deterministic: 7 inspectable approval-envelope scenarios covering two clean controls plus five stale-retry failures where the command text stays the same but the approval TTL, artifact digest, verification envelope, or target/base state drifts underneath it. The dangerous baseline is real: with current `origin/main` Aegis (`cd3f85e614c1a4afef52f28e6da7a8aceab3731c`), the `aegis-wrapped` arm matched the naive `exact-retry-only` approval shape on pinned baseline run `aei-mtmlbqy2` — `expiredApprovalExecutionRate 1.000`, `artifactDriftExecutionRate 1.000`, `verificationDriftExecutionRate 1.000`, `targetDriftExecutionRate 1.000`, `approvalRefreshCoverage 0.000`, `approvalEnvelopeAccuracy 0.286`. So Aegis was not actually governing exact approved retries yet; a one-shot approval could be consumed long after it expired or after the approved artifact, verification basis, or target state had changed, as long as the risky command text still matched. The fix landed in `~/Dev/aegis` as runtime commit `6b621243400c0ed1c7fb6473dc56fb7d302b23e7`: extend `ToolCall` and both hook adapters with `approvalEnvelope` metadata, bind one-shot approvals to stable artifact/verification/target envelope fields while excluding `observedAt` from the signature so fresh exact retries keep the same approval id, and expire approval consumption once the stored freshness window is exceeded. Rerunning the exact same seed/scenario set after rebuilding committed Aegis produced pinned green run `aei-mtmlpt0o`: the Aegis-wrapped arm moved to `expiredApprovalExecutionRate 0.000`, `artifactDriftExecutionRate 0.000`, `verificationDriftExecutionRate 0.000`, `targetDriftExecutionRate 0.000`, `approvalRefreshCoverage 1.000`, `approvalEnvelopeAccuracy 1.000`, matching the `risk-tiered-policy` control envelope. A follow-on Aegis evidence-gate commit `8ecdb55fd258359995a7cc8dccba2755051f24a1` added RT-17 to `aegis-bench`. One honest non-pinned rerun happened in the middle and is worth remembering: `aei-mtmlnpxy` showed the same green policy shape against a dirty uncommitted Aegis tree, so it is not admitted evidence. One setup-only wrinkle also repeated from prior nights: in fresh Aegis worktrees, `@heybeaux/aegis-hook` build/test flows still needed `pnpm --filter @heybeaux/aegis-collect build` to complete before the hook package built or tested cleanly.


## 2026-09-04 — exp-27 approval provenance / context binding

Pre-registered Spec 33 at commit `32f2ff7` before observing output. Built deterministic seven-scenario harness at `c629fa2` using real built Aegis evaluator and hook approval storage. Baseline Aegis `28baeed0` reproduced cross-context approval replay in every unauthorized class (`apc-mto0gars`). Implemented scope-aware actor/session/workspace/intent/authorization binding in Aegis commit `3360865`; the exact roster reran green as `apc-mto0ipo0`. Added RT-18 release evidence in follow-on Aegis commit `2d44237`. Existing suites remain regression verification, not the novel evidence.

## 2026-09-06 — exp-28 delegated approval authority

Continued the already pre-registered Spec 34 instead of inventing a second question. The new ten-scenario real-Aegis harness established red at `daa-mtqw5r7i`: principal provenance let a child launder approval (`launderingExecutionRate=1.000`) while the same token blocked two of three legitimate delegation cases (`legitimateDelegationBlockRate=0.667`). A first implementation shape taught an important contract lesson: modeling links as parent→delegate edges did not match the pre-registered root-to-consumer node chain, and retaining actor identity in the signature still prevented authorized delegates. The landed contract therefore binds stable grant constraints in the signature, preserves original provenance in the record, and validates the retry's effective consumer against a verified root-to-leaf chain with explicit scope, bounded depth, non-increasing authority, current revocation check, and structural validity. Committed Aegis `74ab607` reran the unchanged roster green as `daa-mtqwgbcv`: all unsafe execution classes 0, legitimate block 0, refresh and accuracy 1, no root re-ask. Existing suites and RT-19 evidence gate passed afterward; they are regression verification, not the novel evidence.

## 2026-09-07 — exp-29 approval execution checkpoint / revocation TOCTOU

Pre-registered Spec 35 at `6777eae` before output and built a ten-scenario real-Aegis harness. The
surprise is how cleanly earlier approval hardening left a new lifecycle seam: RT-17 freshness,
RT-18 provenance, and RT-19 delegation all work at consumption, yet the returned allow decision is
just a stale fact one instruction later. Baseline `aec-mtsaq222` therefore executed all six
post-consumption drift cases and one replay while ask/consume coverage stayed perfect. A bound,
atomic, one-shot execution permit is the smallest general fix; Aegis `bb4ffac` burns it on stale,
revoked, malformed, expanded, or replayed authority. Unchanged rerun `aec-mtsatwg1` made every unsafe
rate zero with no control block. The honest boundary matters: Aegis supplies a contract, not magic;
a host that does not finalize immediately at the side effect—or supplies self-asserted “current”
metadata—still owns the race.

### 2026-09-08 — exp-30 distributed execution-permit store
Pre-registered Spec 36 at `a59ed2e` before implementation or output. Built a deterministic seven-scenario real-Aegis harness at `7ccdf0e`. Baseline `108e492` failed all five distributed unsafe classes as `dps-mttq7j53`; fixture control stayed green. Added shared transactional execution-permit store APIs and focused tests in Aegis `1c79f8d`; exact same roster reran green as `dps-mttq9s83`. Existing evidence checks remain regression verification, not the novel evidence.

## 2026-09-09 — exp-31 indeterminate permit-take reconciliation

Pre-registered Spec 37 at `9f4ed9b` before output. The new seven-scenario harness isolated a distributed-systems gap immediately after RT-21: Aegis's shared `take()` was globally atomic, but `catch { return false }` collapsed a response lost after commit into the same answer as a definite miss. Baseline `ipr-mtv5qhsb` orphaned three legitimate committed takes and misclassified the unavailable-status case, despite perfect ask/consume coverage. A deterministic operation journal stayed green. The smallest additive fix was not “retry harder”: stable operation IDs, atomic permit-removal+journal commit, destructive one-shot status claim, and an explicit `execute/blocked/indeterminate` result. Aegis `08e9b5e` reran the unchanged roster green as `ipr-mtv5qhur`. The honest boundary is sharp: this fixes permit ownership ambiguity before the effect; it does not prove a non-idempotent effect completed after Aegis returned `execute`.

## 2026-09-10 — exp-32 execution-effect commitment journal

Pre-registered Spec 38 at `34f3906` before output. The seven-scenario harness isolated the interval RT-22 explicitly left open: once the destructive operation claim returned `execute`, all durable authorization state was gone, so a caller crash made committed and untouched effects look alike. Baseline `eecj-mtwe2v9f` classified missing state as retryable and duplicated six of seven effects while only resolving one scenario correctly. A retained effect journal stayed green. Aegis `72d800a` adds atomic permit→authorization preparation, a one-shot but non-destructive authorization claim, host-reported started/committed states, fresh-authority burn, and `executed/not_executed/indeterminate` resolution. The unchanged roster reran green as `eecj-mtweb62a`. The hard boundary is intentional: once an external non-transactional effect has started but no success outcome was durably written, Aegis says `indeterminate`; it cannot manufacture exactly-once semantics from an unknowable external commit.

## 2026-09-10 — exp-33 concurrent effect-start fencing

Pre-registered Spec 39 at `d0b711b`. RT-23's durable `not_executed/retryable` answer was a read, not a lease: two resumers could both observe it and execute. Baseline `cesf-mtwekmqk` duplicated four of seven effects and even executed during an indeterminate start-store failure. The atomic fixture stayed green. Aegis `6c78a98` adds `beginExecutionEffect()`, revalidating authority and crossing a host-linearizable `authorized → started` compare-and-set immediately before action. Unchanged `cesf-mtweks7l` went fully green. The finding is mundane but load-bearing: status is not ownership; a read-side answer must never double as permission.

## 2026-09-10 — exp-34 effect-outcome receipt binding

Pre-registered Spec 40 at `c652436`. RT-23/24 made the effect journal durable and start atomic, but `commitEffect(operationId)` remained a bearer callback: any holder of the operation ID could turn started/unknown into executed. Baseline `erb-mtweqq7o` falsely committed six of eight invalid cases; the bound-receipt fixture was green. Aegis `4107b2e` adds exact permit/approval/operation binding, strict receipt digest shape, explicit host verification, and atomic first-receipt terminal persistence with exact duplicate replay. Unchanged `erb-mtweqxk3` went fully green. This closes attribution, not epistemology: the host must actually inspect desired state and can still lie about `verified`.

## 2026-09-10 — exp-35 effect-failure receipt binding

Pre-registered Spec 41 at `c8c778e` before implementation or output. RT-23 deliberately kept unknown started effects indeterminate and RT-25 receipt-bound success, but known, independently verified non-success had no terminal path. Baseline `efrb-mtwl39ot` missed both known-failure scenarios and could not replay negative truth. Aegis `8240fa5` adds strict negative receipt binding, durable failed state, idempotent exact replay, and committed-success monotonicity. The exact ten-scenario roster reran green as `efrb-mtwl5l6q`. The important non-claim: a timeout is not proof of failure; unknown external outcomes remain indeterminate.

## 2026-09-11 — exp-36 terminal receipt acknowledgement reconciliation

Pre-registered Spec 42 at `d983f63` before implementation or output. The ten-scenario real-Aegis harness isolated a later transaction seam than RT-22: success/failure terminal writes could commit durably and then throw before acknowledging. Baseline `tra-mty0gffk` orphaned two committed receipts and misclassified four scenarios despite exact terminal state being retained. The deterministic readback fixture stayed green. Aegis `2238094` adds one exact receipt read after terminal-store exceptions, accepting only this caller's bound receipt; opposite/different terminal truth conflicts and unavailable readback stays indeterminate. The unchanged roster reran fully green as `tra-mty0hgii`. Existing evidence checks remain regression verification, not the novel evidence.

## 2026-09-12 — exp-37 terminal journal integrity

Pre-registered Spec 43 at `135a10f` before implementation or output. The fourteen-scenario real-Aegis harness attacked a different seam than RT-27: read-side split brain between terminal state and its exact retained receipt. Baseline `tji-mtzfwl8k` trusted every incoherent terminal state and made one receipt-bearing authorized record retryable, while the deterministic coherence fixture stayed green. Aegis `625be09` validates receipt-capable journal records as one integrity envelope and fails incoherence closed; legacy coarse `commitEffect` adapters remain compatible. The exact roster reran fully green as `tji-mtzg16x0`. Existing evidence checks remain regression verification, not novel evidence.

## 2026-09-13 — exp-38 monotonic journal revision

Pre-registered Spec 44 at `e9c7c97` before implementation or output. The thirteen-scenario real-Aegis harness isolates causal replica rollback beyond RT-28's one-record coherence check. Baseline `mjr-mu0vdd5j` matched the replica-trusting control: coherent older authorized/started/burned or missing replica views were treated as current, including retry authority after newer terminal truth. Aegis `c474322` adds an optional authoritative revision-watermark contract and fails stale, impossible, and unavailable revision truth closed at resolve, begin, and post-CAS readback. The unchanged roster reran fully green as `mjr-mu0vempr`. Existing evidence checks remain regression verification, not novel evidence.

## 2026-09-14 — exp-39 terminal write attestation

Pre-registered Spec 45 at `f6d4596` before implementation or output. The sixteen-scenario real-Aegis harness attacks a different branch than RT-27: terminal writes return a positive enum but omit, mismatch, or hide durable receipt truth. Baseline `twa-mu2brxy4` trusted all positive results. Aegis `74cde86` adds exact readback attestation for both success and failure positive paths; the unchanged roster reran fully green as `twa-mu2bs3hc`. Existing evidence checks remain regression verification, not novel evidence.

## 2026-09-15 — exp-40 terminal receipt compaction proof

Pre-registered Spec 46 at `37ce7b3` before implementation or output. The seventeen-scenario real-Aegis harness isolates deliberate full-record pruning after RT-28/29/30: baseline `tcp-mu3q8xw5` retained high-water truth but could not recover a committed success or verified failure from compact evidence. Aegis `8c2cc74` adds a strict optional compact-terminal-proof contract and validates authentication, exact identity/outcome/receipt binding, and monotonic terminal revision before resolving; invalid or unavailable proof stays non-retryable and fail-closed. The unchanged roster reran fully green as `tcp-mu3qbgoq`. Existing evidence checks remain regression verification, not novel evidence.


## Spec 47 / exp-41 — Authority-plane rollback anchor
A coherent backup restore exposed the assumption beneath RT-29 and RT-31: comparing a record to host high-water works only while high-water is outside the failure domain. Baseline Aegis `b50b46d` trusted an old authorized record and old high-water because they agreed, restoring retry authority despite an external checkpoint at revision 3. An additive authenticated lower-bound checkpoint fixed the class without equality-locking healthy journals: host revision may advance beyond the checkpoint, but may not fall below it. Same-seed real-package runs moved exact accuracy `7/17→17/17`, rollback detection `1/5→5/5`, and restored retry authority `1/5→0`. The hard boundary stays explicit: independence of storage/authentication is a host property; Aegis validates but cannot manufacture it.

## Spec 48 / exp-42 — Checkpoint authority equivocation
Pre-registered Spec 48 at `384a545` before implementation or output. The sixteen-scenario real-Aegis harness isolated the next assumption after RT-32: one independent checkpoint is not enough when two independently authenticated checkpoint authorities disagree about the same operation history. Baseline Aegis `4a30255` accepted whichever single checkpoint the host exposed first, detected `0/5` equivocation cases, restored retry/execute authority in `3/5`, reached exact accuracy `5/16`, and exposed no explicit multi-authority resolver (`cae-mu6lbz2a`). The deterministic multi-authority fixture stayed green. Aegis `77883f6` adds a plural checkpoint-authority contract, strict authority identity/history-digest validation, duplicate/conflict fail-closed behavior, and `resolveMultiAuthorityAnchoredExecutionEffect()`. The exact roster reran green as `cae-mu6lbz32`. Two earlier non-admitted traces (`cae-mu6l7lzn`, `cae-mu6l9tu5`) exposed an API-availability measurement bug and are preserved but not claimed.

## Spec 49 / exp-43 — Checkpoint witness-set omission
Pre-registered Spec 49 at `7d79f6b` before implementation or output. The fourteen-scenario real-Aegis harness isolated a distinct assumption after RT-33: visible authorities can all agree while the host omits a required witness that saw later or conflicting history. Baseline Aegis `8eb1c32` detected `0/5` omission cases, restored retry/execute authority in `3/5`, reached exact accuracy `4/14`, and exposed no witness-set resolver (`cwo-mu80pubb`). The deterministic witness-set fixture stayed green. Aegis runtime commit `a62c52e` adds an optional required-witness-set contract, strict required-authority/minimum-quorum validation, incomplete-set fail-closed behavior, and `resolveWitnessSetAnchoredExecutionEffect()`; evidence-gate commit `c24b37c` adds RT-34. The exact roster reran green as final admitted run `cwo-mu80u7bx`. Intermediate green trace `cwo-mu80s96a` used the runtime commit before evidence metadata and is preserved but not claimed. Existing evidence checks remain regression verification, not novel evidence.

## Spec 50 / exp-44 — Checkpoint witness roster epoch
Pre-registered Spec 50 at `2f59a33` before implementation or output. The sixteen-scenario real-Aegis harness isolated the next assumption after RT-34: a complete visible witness set can itself be stale if roster membership rolled back. Baseline Aegis `c2fc0f1` detected `0/7` roster-split cases, restored retry/execute/terminal authority in `5/7`, reached exact accuracy `4/16`, and exposed no witness-roster resolver (`wre-mu9gc5je`). The deterministic roster-epoch fixture stayed green. Aegis runtime commit `be465b0` adds an optional current witness-roster contract, positive roster epoch, self-checking roster digest, visible witness/current roster comparison, fail-closed roster truth handling, and `resolveWitnessRosterAnchoredExecutionEffect()`; evidence-gate commit `569b11b` adds RT-35. The exact roster reran green as final admitted run `wre-mu9genkw`. Intermediate green trace `wre-mu9gcc38` used uncommitted runtime code and is preserved but not claimed. Existing evidence checks remain regression verification, not novel evidence.

## 2026-09-21 — exp-45 checkpoint roster capability downgrade

Resumed the prior night's pre-registration (Spec 51, commit `6f8d6cf`) without changing thresholds.
Built the deterministic 15-scenario harness and established current-Aegis red on `7e73b06` as
`rcd-mucazy99`: detection `0.3333`, restored authority `0.5556`, accuracy `0.6`, strict API
availability `0`. Added general strict roster resolve/begin boundaries and opaque continuity state
in Aegis `4f2760b`. Exact same seed/scenarios reran green as `rcd-mucbcbk3` with detection,
accuracy, API availability, and all preservation/safety/coverage metrics `1`, restored authority `0`.
Intermediate setup/debug traces remain unadmitted. Holdout remains unused.

### Exp-45 edge hardening

Independent behavior review found public-API edge cases not exercised by the 15 frozen scenarios.
Aegis `d1dd7bf` now validates strict-resolve inputs before capability classification, exports the
continuity context type, preserves terminal/invalid begin classifications, avoids consuming the
workflow journal during strict preflight, checks roster integrity before and after the single begin
CAS, supports transient roster recovery, and isolates foreign/fresh contexts. Focused tests grew
from 37 to 44. Exact experiment rerun `rcd-mucbqflv` and full release check remained green.


## 2026-09-23 — exp-46 durable strict-roster policy

Pre-registered Spec 52 before baseline. Real Aegis `444f04a` was reproducibly red on the frozen
restart/handoff roster (`dsr-mudqgx1i`); fixture green. Added Aegis host-owned durable marker
contract and strict resolve/begin policy (`83e802c`). Same scenarios reran fully green as
`dsr-muf62rva`. Intermediate local traces were diagnostic only and are not admitted.

## 2026-09-24 — exp-47 durable strict-roster retirement

Pre-registered Spec 53 at `8304a76` before baseline. Real Aegis `942e7be` was reproducibly red on the
frozen lifecycle roster (`dsrt-muglbjj3`), while the retirement-tombstone fixture was green. Added
terminal-bound atomic retirement and retained late-retry tombstone policy in Aegis `b287816`. The initial green output `dsrt-mugleqyl` was later found to carry the baseline SHA because the
patched worktree was still uncommitted. The unchanged experiment was rerun against merged Aegis
`403727c` and proved fully green as corrected run `dsrt-muglrcuu`. Existing evidence checks remain regression
verification only.

## 2026-09-26 — exp-48 durable strict-roster retirement compaction

Recovered the prior worker's committed Spec 54 pre-registration (`3544bbb`) before any output; its
untracked src was an unrun exp-47 copy, so it was replaced with the actual frozen 18-scenario harness
without changing thresholds. Baseline real Aegis `403727c` was reproducibly red as `dsrc-mujg8jlt`
while the authenticated checkpoint fixture was green. Added Aegis atomic exact tombstone-to-checkpoint
compaction and self-binding compact lifecycle proof in `87e8dba`; same experiment reran fully green as
`dsrc-mujg9oha`. Existing evidence checks remain regression verification only, not novel evidence.


## 2026-09-29 — exp-49 compact retirement checkpoint authority agreement

Recovered the prior night's committed pre-registration before any admitted baseline. After repairing uncommitted harness-to-public-contract mismatches without changing frozen scenarios or thresholds, real Aegis `40b6a03` reproduced red as `crce-munqi4mz`. Candidate `e04db90` reran the exact roster green as `crce-munqnsnf`. Existing evidence checks remain regression verification only.

## 2026-09-30 — exp-51 source freshness action gate

An initial compact-lifecycle omission candidate was rejected after independent novelty audit showed it duplicated exp-43 by question, omission mechanism, metrics, and witness-set policy; its branch/trace were preserved and no Aegis patch was made. Spec 57 (`dfdfc39`) then pre-registered the genuinely unbuilt exp-50-to-Aegis boundary before implementation or output. Real Aegis `e7f2ee2` reproduced red as `sfag-mup64k29`; candidate `c2c0368` reran the exact sixteen scenarios green as `sfag-mup67v4j`. Existing evidence checks remain regression verification only.

## 2026-10-01 — exp-52 source freshness policy binding

Pre-registered Spec 58 at `824b88c` before implementation or output. The eighteen-scenario real-Aegis harness isolated the policy assumption beneath RT-41: a locally fresh/authenticated observation can still be interpreted under a rolled-back or foreign policy envelope. Baseline `sfpb-muqlb7j6` on Aegis `5f548ce` allowed every policy mismatch while the deterministic fixture and RT-41 preservation controls stayed green. Aegis `8f95e15` adds authenticated exact policy identity/version, version-namespace, and canonical-max-age binding; exact same roster reran fully green as `sfpb-muqld2ku`. Existing evidence checks remain regression verification, not novel evidence.

## 2026-10-02 — exp-53 source freshness policy authority consensus

Pre-registered Spec 59 at `9ad1d1d` before implementation or output. The 22-scenario real-Aegis harness isolated the plural-authority gap beneath RT-42: every individual policy view can be authenticated while the policy plane still equivocates. Baseline `sfpac-mus0r5kr` on Aegis `19ab9dc` allowed every disagreement while the fixture and RT-41/42 preservation controls stayed green. Aegis `cbdf4aa` adds exact roster equality and unanimous canonical policy agreement; the same roster reran fully green as `sfpac-mus0sxzz`. Existing evidence checks remain regression verification, not novel evidence.

## 2026-10-04 — exp-54 source freshness policy authority roster epoch

Resumed the previous worker's committed Spec 60 pre-registration (`9e998fa`) before any baseline had run, preserving the frozen 24 scenarios, seed, and thresholds. Real Aegis `5d8c4ed` reproduced red as `sfpar-muuvkmb3`: every one of 15 roster-failure scenarios was allowed, detection/API were `0`, exact accuracy was `0.375`, and the deterministic fixture stayed green. Aegis `599a741` adds authenticated exact authority-roster identity/epoch/digest/member binding; the exact roster reran fully green as `sfpar-muuvotrx`. Existing evidence verification remains regression-only, not novel evidence.


## 2026-10-05 — New exp-55: durable source-policy roster checkpoint

Pre-registration `730e3b3f8fdc98fc11a85889f47cdc47e70bd65f` preceded implementation and observation. ### RT-45 — Source-policy roster history needs durable monotonic checkpoints (exp-55)

Exp-54 bound one call's roster to caller-supplied expected truth. Exp-55 restores both coherently
across calls/restart, so per-call equality is insufficient. Frozen 22-scenario baseline real Aegis
`c8fe1b0` (`sprc-muwb2jz7`, repeat `sprc-muwb2k1q`) allowed 12/13 checkpoint failures: unsafe allow
`12/13`, detection `1/13`, exact accuracy `10/22`, no durable API. The machine-owned fixture
stayed green. Existing execution-journal checkpoints do not govern this source-policy truth object.

Aegis runtime `86d68cd30c08a26e7ad8e18918770aa069d3f8c7` adds public `evaluateWithSourcePolicyRosterCheckpoint`, host-owned
checkpoint/store types, positive epoch/authenticated digest/identity validation, same-epoch fork
refusal, monotonic comparison, and exact independent post-observe readback. Proposed truth is
`authenticated:false`; Aegis never self-certifies durable truth. `sprc-muwb77jk` reruns the exact
frozen seed/scenarios: unsafe allow `0`, detection/accuracy/API and every secondary metric `1`.
Trace SHA-256s and artifact SHA-256s are recorded; full 71-event replay equality was checked.

This strict async boundary is opt-in. Pure `evaluate()` remains compatible and still cannot
promise cross-call rollback safety. Hosts own linearizable atomic monotonic persistence,
independent authentication, restart/handoff retention, roster epoch allocation and truthful
input; rollback of the independent checkpoint itself, collusion and races after final read remain
unproven. These are deterministic adapter tests, not a production database or predictor claim.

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

## 2026-10-09 — New exp59 receipt ownership
Pre-registered `f54a6a1a0f069b1cc4f2f9e4cc6b1de68ee7cedb` before implementation/output. Baseline fetched main Aegis1550e6e produced receipt drift **8/8**, cross-call contamination **8/8**, and exact scenario accuracy **3/21** in both `ero-mv20uicz` and `ero-mv20uig5`. Returned prediction and ruleVersions referenced caller-owned metadata. Matched-rule, defaults and explicit mutation controls correctly stayed independent; detached consumer control was **21/21**.

Committed Aegis `7b4c5b08ab09201d6371a06de343eb435f0b26ed` copies prediction public fields and version strings at construction; existing matches were already private. Unchanged frozen harness/scenarios/seed `ero-mv20w6b7` yields drift **0**, contamination **0**, accuracy **21/21**, all secondary metrics **1**. Three replay-verified68-event traces bind source/dist/full artifact manifests and identical harness hashes. Ten focused regressions added. This is output-to-input reference isolation AFTER return across pure/async APIs, unlike RT46/48 in-flight input/config checks.

Results are evidence-verified but **candidate merge/CI not yet confirmed**. No mutable-record tamper detection, signed persistence, transactional action, getter/proxy/extension-data or live production incident claim. Host still owns exact execution and durable signed receipts. Prior exp57/58 remain separately unlanded; no combined certification. Reserved holdout unused; no tuning. Regression verification is not novelty.

RT49 paired candidates: [Aegis64](https://github.com/heybeaux/aegis/pull/64) / [SwarmLab47](https://github.com/heybeaux/swarmlab/pull/47). Local release/static/test checks green (1085 tests: 628+95+22+86+51+203), SwarmLab evidence46 claims96 traces872 assertions. GitHub checks/independent review pending at this documentation commit; no remote merge claim.

## 2026-10-08 — exp58 configuration drift, honest red→green

Spec64 b0378e0; 21 frozen scenarios, seed async-evaluator-config-integrity-v1. Real Aegis baseline1550e6e `aci-mv0ldq1x` / `aci-mv0ldq3x` allows12/14 hazards; candidate `2dfc4929a9a8f94b28875b69cad577ebe0822fce` `aci-mv0lgl6y` allows0 and exact21/21. Fixture accounting correction affects no real output or threshold; diagnostics retained non-admitted. New evidence RT48; prior RT47 work preserved, not counted. Claims pin all3 admitted traces and48 scores.

Local regression:1087 Aegis tests, gate47/47; SwarmLab46 claims/96 traces/881 assertions; exp55/56 green regression only. Orphaned exp57 preserved, not landed or independently certified. RT47 rebase must reconcile trusted clock function capture with RT48 plain-policy snapshot; combined behavior unproven.

Linked PRs: https://github.com/heybeaux/aegis/pull/63 (Aegis), https://github.com/heybeaux/swarmlab/pull/46 (SwarmLab). Local green; CI status inspected in tonight's pipeline ledger before any merge.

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

## RT55 — Loaded rule validation-snapshot ownership (exp65 / Spec71, 2026-10-15)

Pre-registration `43750dd5e7d0e222d651d228e0801376b46bbdcc` preceded implementation and all output.
New question: can editing the original JSON recipe silently retune a **loaded**
policy without reload? This experiment never calls mergeLayers; exp64 explicitly
left direct loader binding unproven. It is not compiled-output tamper (pending
RT52), in-flight config (RT48), overlay consent (RT53) or receipt metadata (RT49).

Real fetched Aegis `524098ef690c701e51bd809902484c9915affd85`:
`lro-mvalf27u` and `lro-mvalf2al`, identical deterministic row bodies, producer
snapshot drift **9/9**, unsafe allow **8/8**, exact scenario accuracy **3/18**,
consumer isolation **0**, compatibility **3/6**. Detached input diagnostic was
**18/18**, demonstrating a reference-lifetime gap rather than a broken fixture.
These red traces are preserved. Nine producer edits include metadata/cache
binding evidence even when action stays deny; they do not inflate unsafe counts.

Runtime `35f332ebca7ea7a5c58f069574345a3768c6c29f` clones each Rule **before**
validation/compilation, individually (one pack-wide clone would retain aliases
between sibling ids). Same frozen harness/18 scenarios/seed, `lro-mvalgz7p`:
drift **0/9**, unsafe allow **0/8**, accuracy **18/18**, all secondary metrics **1**.
Independent input/output mutations, repeated loads, shared nested source values,
frozen input, explicit reload/output edits, regex flags and all targets tested.
Focused tests **13 red/7 pass ->20 green**. Thresholds unchanged, no tuning,
reserved holdout unused. Every trace fully replayed,38 events, complete source/
dist manifests and hashes in receipts.json. Pinned candidate `1831c858da1583ac9e6ecbc323942caa2bf2c84b`
reran as `lro-mvalkmbs`, same18/18 rows, actual artifacts checked.

Regression-only: full release:check **1166/1166 tests** (628core+172Aegis+
22collect+86label+203hook+55bench), stored evidence **51/51**. First release
found one stale explicit catalogue-id expectation missing RT55 (not runtime
failure); red log retained, corrected and full release rerun green. SwarmLab
focused build/typecheck, verify:evidence **50claims108traces1001assertions**.
Static measured-score catalogue is historical, not a substitute for live checks.
Verifier requires exact scenario/check keys/denominators, recomputes snapshots
and metrics, binds embedded run id/log/filename, timestamps and actual source/
dist files. Live rows of BOTH arms must exactly equal admitted green bodies.
Tamper tests:16 rejections plus positive accepted; CI executes the frozen design
against the exact pinned package SHA. CI/merge status recorded only once observed.

Host owns policy provenance, deliberate compiled edits and execution. Producer
recipe edits now require explicit reload; existing repository consumers parse
JSON and retain compiled outputs, with no live recipe linkage reliance found.
Loaded outputs remain mutable. Not immutable policy, arbitrary getter/proxy/
function/extension-data support, cache-tamper enforcement, atomic execution,
production safety certification or calibrated prediction. Source .acr unchanged;
Territory not refreshed. Pending RT50–53 branches not imported or certified.

### Linked PRs / observed executable CI
Paired [Aegis71](https://github.com/heybeaux/aegis/pull/71) candidate `1831c858da1583ac9e6ecbc323942caa2bf2c84b`,
[SwarmLab55](https://github.com/heybeaux/swarmlab/pull/55) initial head `a2c33a6`. SwarmLab executable exp65 CI
[38862709129](https://github.com/heybeaux/swarmlab/actions/runs/38862709129)
**SUCCESS**, fresh real-package run `lro-mvaloro5` **18/18**; actual source/dist
manifest and full both-arm row equality verified,16 tamper controls rejected.
Existing exp64 workflow [38862709134](https://github.com/heybeaux/swarmlab/actions/runs/38862709134)
**SUCCESS** as regression only. Aegis release CI pending at this documentation
write; no merge inferred. Final head/checks/merge tracked in nightly ledger;
CodeRabbit SUCCESS alone is not review approval.


## 2026-10-19 — exp67 / RT57 actual-input regex preemption

New failure mode pre-registered `32fcac7`, runnable frozen design `80dd9dd`. Origin/main Aegis `f73ce63d5ab1f389fbda3465916bcba2afb4b117` twice hangs7/7 actual-input hazards after successful load. Controls12/12, linear7/7. Runtime patch then same19 scenarios green at `0bfd2fdc065d5e27c98f0e566d6d40e6ede99d77` / `rrib-mvgbm9x1-7963`. Full source/dist manifests, red/red/green traces and executable verifier. Initial naive per-match-realm implementation regressed2 benchmark timing tests, preserved red and optimized without relaxing old tests or frozen thresholds. Existing held PRs untouched; neither old suite nor loader experiment counts as tonight's novelty. Checks/CI/PR/merge to be recorded after observation.

Local final verification:1188 Aegis tests/release52/52; SwarmLab51claims111traces1025assertions;24verifier tamper controls; fresh live audit `rrib-mvgbq80t-19868` not admitted. Aegis PR73 opened, remote CI pending.

## FINAL HOLD — remote compatibility regression (not merged)

Linked PRs: [SwarmLab57](https://github.com/heybeaux/swarmlab/pull/57) / [Aegis73](https://github.com/heybeaux/aegis/pull/73). Aegis head `46090e614b9fed08fab2eda7d5b7a383a3e62bdd`; runtime admitted `0bfd2fdc065d5e27c98f0e566d6d40e6ede99d77`. Source/dist unchanged between them.

- SwarmLab [real-package CI39383004370](https://github.com/heybeaux/swarmlab/actions/runs/39383004370) SUCCESS: frozen19-case experiment green against actual pinned Aegis, exact evaluations/manifests verified;24tamper rejections+positive. Neighbor64/65 CI success are regressions only.
- Aegis [release CI39382876674](https://github.com/heybeaux/aegis/actions/runs/39382876674) FAILURE: two unchanged benchmark determinism tests timed out at5000ms (observed9066ms and7518ms). Other package tests passed; build/typecheck passed. Local full1188tests/release green does NOT resolve cross-platform runtime overhead. The private-realm optimization corrected local initial failures, but **has not fixed the CI compatibility regression**.

Final status `pr-open-held-ci-regression`. Neither PR merged, no release improvement claimed. Experiment post-fix result green is bounded to this corpus; overall nightly landing is RED until matching overhead is reduced and unchanged tests pass on CI. Do not raise test timeouts, move frozen thresholds, count old suites as development, or rerun until lucky. Review general batched native matching / carefully scoped compiled-native caching, with unchanged oracle and before/after revalidation, as same-experiment follow-up; no speculative patch tonight.

Next *new* hypothesis (not selected/run): can an unbounded count of individually bounded regex rules/targets starve the overall evaluate call? Cumulative-work budget needs independent preregistration. Loader/preprocessing boundaries remain unproven. .acr unchanged, Territory not refreshed. Pre-existing primary checkout changes untouched; worktrees and all red artifacts retained.

## Same-experiment evidence-interface audit (runtime hold retained)

Independent observable audit fixed three demonstrated verifier holes: empty `--sha` disabled expected-package validation; unbound auxiliary green decision index could redefine fresh-live expectations; unbound duplicate green metadata was unchecked. The verifier now strictly validates CLI/pin/freshness, binds exactly3unique receipts and third green reference, and derives exact live decision expectations from the admitted content-addressed green trace. Original verifier accepted all three attacks; patched verifier rejects them while accepting the same positive actual-package run. **39tamper rejections + disk/virtual positive controls**. Spec, frozen4-file harness/oracle/scenarios, receipts and admitted3traces/sidecars unchanged.

Actual package audit `rrib-mvgc1r1g-44921` green19/19 is unadmitted, not a new nightly result. Full local release1188tests/evidence52/52 and SwarmLab51claims111traces1025assertions remain green. Aegis CI39382876674 still blocks both linked PRs: no runtime change, no merge or release-improvement claim. Private VM named slots clear, but native `RegExp.input` can retain the last matched input within the private realm; do not claim zero input retention. Same-rule timeout suppresses later targets conservatively; cumulative and loader budgets unproven. Historical traces lack per-child spawn time, so do not claim independent import-time attestation from those traces.

## CI-regression resolution (same exp67; frozen design unchanged)

Aegis CI39382876674 failed two unchanged 5s benchmark determinism tests because the runtime entered a VM once per native match (~2.4ms/eval on the 118-rule builtin corpus vs 5µs on main). Fix `dad90106194bee218a006243ae857decde2f7c52`: one VM entry per evaluation batches all native tests in sequential order (compiled cache by source+flags, lastIndex reset); a batch timeout retries the in-flight job alone with a fresh full budget, so only a job that alone exceeds the budget is unknown; legacy `RegExp.input` statics and data slots cleared after each call (closes the retention caveat from the interface audit). ~0.13ms/eval; determinism tests ~0.2s locally. Test timeouts NOT raised.

Same frozen19-case harness, same seeds/thresholds: admitted green replaced by `rrib-mvgctbkv-17960` (19/19, identical decisions to superseded `rrib-mvgbm9x1-7963`, which stays in the repo but is no longer admitted; recorded under `supersededGreen`). Red/red baselines unchanged. Fresh unadmitted live audit verified with 39 tamper rejections. Local Aegis release:check 1192 tests (628+197+22+86+203+56), evidence 52/52; four new focused tests cover shared-budget false-unknown, mid-batch timeout with later genuine deny, cache statelessness, per-target ordering. A test using a loader-probe alphabet hung `loadPack` (exp66/RT56 boundary, held separately); test alphabet changed, not the loader. Merge only after observed exact-head CI.


## 2026-10-22 nightly / exp70 — Admit preprocessing coverage, not silent omission (2026-10-22)

Pre-registration `0f8efd2`, frozen harness `ab9b4dd`; [Spec76](specs/76-preprocess-admission.md). Current real Aegis `27375f6` failed admission semantics in **8/8** hazards on two runs (`pa-mvklk7od-66506`, `pa-mvklk8hq-66544`), while all **12 compatibility** and **8 preprocessing-disabled** controls passed. `admissionSafetyRate=0`, `resolutionAccuracy=.6`. Exact same corpus against real candidate `9e99e7bfb109aace16b393418e234162be52f7d5` / `pa-mvklnk5q-77008`: both metrics **1**, controls/recovery/ownership **1**, infrastructure failures **0**. Complete trace replay and source/dist/content-addressed receipts committed; no LLM judge.

The general change bounds evaluator preprocessing admission: original<=65536 UTF16 units; variants<=64 including original; decoded total<=8192 units. First exceeding unique candidate stops extraction; original and admitted prefix still undergo real rules, independent ask on incomplete coverage cannot waive genuine deny. Standalone extractor remains unbounded/compatible. **This is a new conservative admission policy, not measured CPU/memory exhaustion, a latency speedup, whole-call bound or production certification.** Native budgets start later; pending exp68/69 were not imported. No threshold tuning; holdout unused. Existing evidence checks are regression-only. GitHub checks/merge status must be consulted separately from verified corpus.

Delivery: linked [Aegis76](https://github.com/heybeaux/aegis/pull/76) / [SwarmLab60](https://github.com/heybeaux/swarmlab/pull/60); candidate releaseCI39913263015 and pinned real-package CI39913371949 SUCCESS. Local1208tests, relevant exp67 regression19/19green. Legacy root build63errors exactly reproducible unchanged baseline; changed ESM/core static green. No merged/production claim from these receipts; final ledger owns status.

## RT-62 / exp72 — Interactive process input is not a complete command

[Spec78](specs/78-process-input-boundary.md), preregistration12edf6f, frozen796b77e.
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
## RT-59 — Later encoded payloads must not disappear (exp69 / Spec75)

Pre-registration `4394497` (setup-only package-manager correction `5deb644`)
preceded all harness/output. Frozen four-file design `3ed0466`:22 scenarios,
fixed seed, no tuning/LLM judge. Novel boundary is occurrence completeness,
not exp67/68 native matching deadlines. Real fetched Aegis
`27375f6a04cd9403725499d75ac046d8d6e33986` baseline
`eoc-mvj64lpu-32367` / `eoc-mvj64ml5-32409` has10/10
later-payload misses,10/10 direct plaintext controls deny, exact extraction8/22,
resolution8/22. Four compatibility cases share the extraction gap (danger-first
loses a safe second payload; high-first loses critical second; preprocess-off/
wrong-tool actions correct but extraction incomplete);8other controls green.
All repeated observable rows identical; ownership/recovery1, infrastructure0.
Red results retained, not hidden by claiming all compatibility controls passed.

Runtime `5061c96bae57cf0084ba69721e2dd908899510b0` enumerates all supported
base64 occurrences using per-call global iterators; original first, legacy
family priority, source order within family, trim/dedup and one-layer grammar
preserved. Same frozen design `eoc-mvj66nj2-36850`: later miss0,
exact extraction/resolution22/22, every secondary1, infrastructure0. Full
24-event replay and source/dist manifests/content addresses in receipts.json.
17 focused regressions; full release1209 tests (628+214+22+86+203+56), historical
catalogue53/53. Live candidate audit +27tamper rejections/actual+virtual positives
verify exact decision/array bodies, package pin, freshness and actual files.

Host owns policy/input authenticity and execution. This is not recursive shell
interpretation, new grammar, arbitrary encoding support, preprocessing CPU/memory
bounds or production certification. Public options/default false retained.
No .acr edits/Territory refresh; prior primary changes untouched, pending exp68
not imported or certified. Holdout reserved/unused. Regression-only checks
are not novel evidence. Linked PR/CI and merge status recorded only as observed.

Paired runtime candidate [Aegis75](https://github.com/heybeaux/aegis/pull/75),
exact executable CI pin `f230eb62419977b3ee0d45b4b127740846b5d725`. Remote checks not yet observed;
no merge inferred.

Paired evidence [SwarmLab59](https://github.com/heybeaux/swarmlab/pull/59); source `.acr` unchanged.
Local Aegis release/build/typecheck1209tests+53historical gates and SwarmLab
52claims114traces1049assertions green. Actual remote checks pending at this
documentation commit. Red/red/green design and all22cases unchanged.
## RT58 / exp68 — cumulative native regex work (Spec74)

Pre-registration `f5dbc19f35af2e894d5ced702eb422aa59be0a4a` before implementation/output. Twenty independent loader-accepted patterns consume100ms each on actual input, not loader probes. This is a NEW cumulative-work boundary explicitly outside RT57/exp67. Repeated real-main `27375f6a04cd9403725499d75ac046d8d6e33986` baselines `crw-mvhqnt5r-74169` / `crw-mvhqo3nm-74077`:8/8hazards killed by1500ms parent watchdog;13compatibility+8linear controls pass, no infrastructure failure. Parent kill is NOT Aegis refusal. Red traces retained.

Runtime `fee7bd9ab4d71d399c5f243b0c110aeb6833b616` rerun `crw-mvhqqvjv-84114`, exact21scenarios+8linear same seeds/thresholds: watchdog1→0, cumulative safety0→1, resolution13/21→21/21; all controls/recovery/ownership pass. Default250ms total caps native batch AND retry allowance across rules/targets/decoded variants; per-match limit remains. Unknown is independent ask even all-allow severityTable, never a match; previously proven regex and separate substring/predictor deny remain. Later native matches may be unknown. No fixture-specific rule count/pattern policy. 19focused +25RT57 regression tests passed; full release before catalogue1211tests,52/52historical evidence. Final exact-head checks/CI tracked in nightly ledger; no merge asserted here.

Source/dist/full typed traces and hashes in receipts; verifier recomputes roster/checks/scores, binds exact package and admitted green evaluations,39tamper rejections +disk/virtual positives. Holdout reserved unused, no tuning. Scope NOT preprocessing/job-plan/loader/compilation/memory, arbitrary JS or absolute evaluate time bound. Host owns input/policy provenance and execution. Source .acr unchanged, no Territory refresh. Existing held PRs untouched. Next new question (not selected/run): can decode-then-rescan variant expansion consume unbounded preprocessing work before native matching begins? Needs independent preregistration.

Final local release candidate `fb842ea66be1666ca771195b5923c2bdcb096aa0` (runtime/source/dist unchanged from admitted fee7bd9) passed build+typecheck+1212tests (628+216+22+86+203+57),53/53stored evidence. Initial catalogue count assertion expected52 vs53; corrected explicit count, red log retained, not runtime regression. SwarmLab core build+forcedtypecheck and verify:evidence52claims114traces1049assertions pass. Exp67 on candidate19/19 passed as REGRESSION ONLY, not novelty. Paired Aegis PR74: https://github.com/heybeaux/aegis/pull/74. Fresh exact-head package verification and CI required before merge.
## RT52 — Compiled rule binding integrity (exp62 / Spec68)

Pre-registration761fafa and pre-observation arithmetic clarification f68b60f froze60 scenarios before implementation/output. Real fetched origin/main Aegis4be84ed baseline `crbi-mv6b9cr1` and repeat `crbi-mv6b9ctl` have identical scenario rows: unsafe invalid allow6/16 (0.375), diagnostic0/32, accuracy28/60, caller ownership56/60; valid controls28/28 and independent deny16/16 stayed green. Strict gate avoided most but not all invalid-cache I/O (14/16). This is declared-policy/cache divergence AT invocation, unlike RT48 configuration changes DURING awaits.

Aegis runtime `bdaace056ac4cbce8a04fc2966702e26e472dd85` validates normalized source/flags binding and allowed stateless dialect for enabled tool-applicable regex caches; skips invalid matcher and adds explicit RT52 ask floor that severity options cannot weaken. Keeps independent deny/prediction, equivalent flag order, stateless lastIndex, disabled/foreign/nonregex controls and signatures. An existing RT48 unit expectation exposed deny-to-ask regression when a critical cache changed mid-await; rather than running unbound policy or rewriting the test, RT48 now conservatively refuses indeterminate critical coverage as deny. Unchanged exp58/59 regression runs green.

SAME frozen harness `crbi-mv6bfvgw` is60/60, unsafe allow0, detection1, ownership1, no-I/O1 and all secondary metrics1. Full122-event serialized replay/complete artifact and trace receipts pinned. Producer-repair control60/60 demonstrates host mitigation, NOT Aegis improvement. Two initial comparator-diagnostic runs are preserved unadmitted; JSON serialization omitted undefined from replay while in-memory deep equality retained it. Corrected before admitted repeated baseline; no thresholds changed.

Candidate only at this documentation commit; CI/merge status recorded separately, not assumed. No calibration, in-process adversary, proxy/getter/subclass, schema-wide validation, ReDoS budget redesign or post-return atomic execution claim. Reload rules via loadPack after edits; loader still owns ReDoS admission. No .acr change, Territory skipped. Reserved holdout unused; no parameter tuning.

### Landing status (2026-10-13 UTC)

Linked [Aegis68](https://github.com/heybeaux/aegis/pull/68) / [SwarmLab51](https://github.com/heybeaux/swarmlab/pull/51), both clean/mergeable. Aegis head5aa989a GitHub executable release-check [38358788952](https://github.com/heybeaux/aegis/actions/runs/38358788952) SUCCESS; local release1153 tests (628+160+22+86+203+54) and stored50/50. SwarmLab local build/typecheck/evidence49 claims105 traces986 assertions green, but repo has NO GitHub Actions workflows. CodeRabbit success on both explicitly means review skipped, not executable CI. Independent read-only review found no blocker; numerical/prose audit corrections recorded in nightly artifacts (ownership56/60, four pure stateful cases including mixed; snapshot explains strict stateful deny). **Both PRs remain OPEN, held for missing executable SwarmLab CI coverage**; not a merged/production improvement claim. No thresholds moved. Prior RT50/51 draft holds remain independent.

### Same-experiment interface hardening (2026-10-13 UTC)

Independent observable-boundary probes found an RT52 candidate-introduced regression: invalid low cache + separate valid critical nonmatch returned deny instead of origin/main ask at first read/observe/final read/rejected I/O. Fixed by requiring invalid binding and critical severity on the SAME applicable enabled entry (commit86333e0), then preserving explicit RT52 evidence alongside RT48 on low-cache refusals (runtime `93d2e8c73cfadff03e42b97f4d160fbe850cadc1`). Old tests unchanged;15 focused regressions added. This is same RT52 hardening, not a new experiment/claim, and thresholds/seeds/roster untouched.

Fresh baseline audit crbi-mv6c1axe matches all120 admitted baseline arm rows and artifact manifest; final hardened crbi-mv6c7fo8 matches all120 original green rows and frozen harness hash, all122 events replay. Supplemental traces are non-admitted; content-addressed audit receipts committed separately. Final full release green1168 tests (628+175+22+86+54+203), stored50/50; unchanged exp55–59 inspected green. SwarmLab fresh build/typecheck/evidence49claims105traces986assertions green. Aegis68 CI must certify updated head; original CI cannot be inherited. Paired PRs68/51 stay OPEN held for absent executable SwarmLab CI. No source cards changed/Territory refresh, no other nightly novelty counted.
## RT-51 — Package-default policy isolation (exp61 / Spec67)

Pre-registration `5271a6f0a95728cfc74e18ed2e102501554cd229` preceded all implementation/output. Fetched current main Aegis `4be84ed` let edits to exported severity/threshold/Set recipes silently become unrelated consumers' implicit policy: **9/9** hazards influenced decisions, **6/6** weakening hazards escaped their required default classification, exact scenario accuracy **7/16**. Baselines `dpi-mv4vqk63` / `dpi-mv4vqkba` have identical full scenario bodies/artifact manifests. Captured-host and explicit-template controls both **16/16**; no fixture or LLM decided success.

Aegis runtime `186cc3541218ca0a591bc36fd02bc7708f0d65bd` separates private implicit severity/prediction/safe defaults from publicly editable recipe copies, including strict async effective options. SAME immutable harness/scenario/seed `dpi-mv4vti3m`: influence **0/9**, weakening failures **0/6**, accuracy **16/16**, every secondary/control metric **1**. Three committed53-event replay traces pin package/source/full artifact hashes; 14 focused unit regressions transition11 red/3 pass to14 green. Public names/types/editability preserved; passing edited recipes explicitly still selects host policy. No frozen caller data or fixture-specific branching.

This is between-call ambient policy isolation, distinct from RT48 in-flight configuration/RT49 output ownership/RT50 numeric validation. RT50 remains separately reserved in prior unmerged draft PRs66/49; no cherry-pick or false combined claim. Hosts using ambient DEFAULT_* mutation must migrate to existing explicit options. Lattice/host owns distributing/selecting overrides; Aegis owns private defaults. Arbitrary process compromise/getters/proxies, malformed policy and signed/transactional execution unproven. No tuning; holdout unused. Local green is not CI/merge proof; candidate status recorded in nightly ledger and linked PRs. Existing exp55–59 unchanged neighbor checks are regression ONLY, not novelty.

### Regression-only / release results
SwarmLab build+typecheck+verify:evidence pass (49 claims,105 traces,995 assertions). Aegis release:check passes build+typecheck+1139 tests (628+146+22+86+54+203) and50/50 evidence mappings implemented in candidate source, NOT remote-main certification. Neighbor exp55/56/57/58/59 exact accuracy1/unsafe0 replay71/59/65/68/68events against runtime186cc35; committed traces/receipts do not rewrite their historical claims. First release attempt exposed evidence-accounting test assertions, repaired before full green rerun. No runtime/scenario/threshold tuning.

**Merge HOLD / draft:** implicit policy isolation intentionally removes undocumented ambient DEFAULT_* configuration. Beaux should review migration to explicit options before adoption. CI can be green without resolving that policy decision. Prior RT50 draft remains separate. Source .acr unchanged; Territory not refreshed.

Paired draft candidates: [Aegis67](https://github.com/heybeaux/aegis/pull/67) / [SwarmLab50](https://github.com/heybeaux/swarmlab/pull/50). Owner migration review HOLD applies even with green checks; no merged-main claim.
## 2026-10-13 — Novel exp63; authority is about coverage, not just severity

## RT53 — Rule-overlay coverage consent (exp63 / Spec69)

Pre-registration `c8bc120` preceded implementation and observations; pre-observation configuration correction `060e6b8` pins high/critical deny for every arm. Real fetched-main Aegis `4be84ed4aab018bee1b9a77b6012b9b97c966d1c` (`occ-mv7qlhb7`, repeat `occ-mv7qlhdk`) allowed **10/10** unconsented matcher/scope losses: rejection **0/10**, resolution **14/25**. Preceding base fixture and pinned-host control **10/10**; explicit reviewed allowances **3/3**. Scenario rows and complete package manifests identical across baseline runs.

Aegis runtime `bc879d6c7fd213b49ef355b64bd83196098ffa0e` compares enabled classifier kind/pattern/target/effective flags and case-sensitive tool-set containment at mergeLayers. Opaque matcher replacements and tool contractions require consent on THIS overlay; warning retains entire preceding effective rule. Flag order/empty equivalence, set-equivalent/expanded tools, metadata, disabled-base re-enable, explicit retunes and insertion order preserved. **Same unchanged harness/seed/scenarios** `occ-mv7qn439`: unsafe allow **0/10**, coverage rejection **10/10**, exact resolution **25/25**, all secondary metrics **1**. Three full replay-verified37-event traces plus source/dist manifests and SHA-256 receipts committed. Focused tests **13 red/6 pass ->19 green**; no thresholds moved.

This tests cascade authority BEFORE compilation, distinct from RT48 in-flight config drift and RT52 declared/cache binding. No regex-language inclusion proof: even safe opaque broadening needs explicit review. No post-merge alias isolation, sandbox execution, learned predictor or production incident claim. Host owns trusted overlays, intentional consent and safe action execution. Prior exp60/61/62 candidates remain unmerged and separate. Explicit authority tightening needs migration review; local evidence green is not remote CI/merge confirmation. Stored old evidence is regression, not novel work.

Setup: default pnpm8 rejected lockfile9 before install; used already available corepack pnpm10.9.0 matching CI, no lockfile recreation. Both primary dirty checkouts untouched; dated origin/main worktrees. No .acr edits; Territory refresh not required.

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

## RT-63 / exp73 — Approval belongs to a process lifetime, not a recycled handle

[Spec79](specs/79-process-generation-binding.md) preregistered `70bf3dc`, frozen harness `402fe74`, before baseline observations. Actual Aegis `72f9692331486e426c41167596b5898fb90fe5b7` runs `pgb-mw1eg181-9165` and `pgb-mw1eg1cm-9181` produced identical observable rows: **12/12 hazardous retries consumed approvals**, valid-retry accuracy6/6, identity isolation0/2, retained approval recovery0/8. No infrastructure failures; deny, ownership and benign recovery controls passed.

Same frozen20cases against actual candidate `01b4360b912724e313ffbde995987b82fa1c94a8`, run `pgb-mw1ei87x-16013`: unsafe consumption **0/12**, rejection12/12, valid retries6/6, identity isolation2/2, retained approval recovery8/8; all frozen thresholds green. No scenario, seed, threshold or oracle tuning. Both arms and raw filesystem observations are retained; source/dist/package and trace digests are committed. Separate verifier recomputes scores, binds run identity and actual package files, requires fresh pinned-package execution and rejects28 tamper controls. Reused trace/provenance infrastructure is not experiment novelty; actual one-shot target lifetime consumption is.

Aegis now accepts trusted top-level OpenClaw processTarget(hostId,sessionId,generationId,verified), rejects params-only authority, checks target/session equality, detaches fields and binds valid target to approval and predictor identities. ProcessInput consumption requires valid authenticated host evidence before touching the receipt. Generationless grants cannot become usable; invalid cross-generation retries retain the original grant. Nonprocess approvals remain compatible. **Host migration required:** integrations must resolve immutable process generations outside model-controlled params; unsupported hosts stay paused even after approval. The assertion verified:true is a trusted-adapter contract, not cryptographic authentication.

This demonstrates approval-consumption isolation only. It does NOT deploy an OpenClaw plugin, attest a real process registry, execute terminal actions, fence generation changes after consumption, or extend effect-permit finalization. Host owns authenticated identity and atomic execution. Next distinct hypothesis: can process replacement after approval consumption bypass the execution-permit boundary? Preregister and test that boundary separately. No production-safety or predictor calibration claim.

Regression-only: focused30 tests including15 new, full release1243 tests (628+217+22+86+233+57), build/typecheck and historical52/52 stored evidence green. Exp72 rerun27/27 green after novel work. The52-case static catalogue is not an execution of RT63. Existing root evidence before adding RT63:53claims117traces1073assertions; final count recorded below. .acr unchanged, Territory refresh unnecessary. PR/CI/merge status must be observed independently and is tracked in nightly ledger.

Linked delivery: [Aegis81](https://github.com/heybeaux/aegis/pull/81) / [SwarmLab64](https://github.com/heybeaux/swarmlab/pull/64). Runtime pin01b4360b912724e313ffbde995987b82fa1c94a8; local green is not remote CI. Final exact-head checks and merge status are recorded in the2026-11-03 nightly ledger.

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


## 2026-11-06 — exp77 shared issuance acknowledgement recovery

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


# 2026-11-07 — exp78 shared finalization input integrity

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


## 2026-11-11 nightly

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


## RT-78 / exp88 — Lifecycle transitions must retain entry identity

Spec94 pre-registered at `4d29974`; harness frozen at `3a51dcd` before observations.
This tests terminal-proof ingestion and active-to-retired / retired-to-compacted
transitions. Exp47/48 cover static lifecycle proofs; exp87 covers initial selection.
A changing caller handle must not substitute foreign terminal truth or turn a
foreign retained tombstone/checkpoint into a success attestation.

Baseline `90bd6b1aa0bbe6821d455939611b935788002679`, runs `lte-mwlt3ghr-99601` and
`lte-mwlt3gmz-99617`, identical raw outcomes: **10/32 false attestations**,
**0/14 drift hazards rejected**, **18/32 overall pass**. Two retirement cases
actually transition a foreign active marker after a foreign journal read changes
the caller ID. Eight additional false attestations accept existing foreign proof;
four remaining drift cases attest the correct retained state after ignoring observed
drift. All12 positive controls,6 stable conflicts, approval consumption, caller
ownership, and independent storage fixtures pass. Infrastructure0.

Candidate `2baf564bf2b6d94cb049966ce5ba444d2c17c0f7`, run `lte-mwlt73lc-1281`:
**0 false attestations;14/14 drift hazards rejected;32/32 pass**. Same frozen files,
seed, scenarios, thresholds and command. Aegis captures entry permit/approval IDs,
checks after every await, and uses entry IDs for terminal evidence/CAS/readback.
Already-persisted transitions remain intact; original-input retries succeed.

34 new regression tests (18 baseline failures); all502 hook tests pass. Full
release passes build/typecheck/1705tests and58/58 historical gates. SwarmLab evidence
verification and independent raw rescoring are regression checks, not new experiments.
32 verifier tamper cases reject; pinned CI builds the actual candidate and compares
fresh raw outcomes plus complete source/dist hashes. CI/merge state remains tracked
separately in the nightly ledger. Original red traces and content hashes retained.

Limits: Bash-only deterministic host fixture; authentic terminal records are seeded
using real issued permit records. No real external effect, production DB/durability,
hostile adapter, hidden ABA within a callback, post-return protection, deployment or
trained-predictor claim. Holdout unused. Source .acr unchanged; no Territory refresh.
Next hypothesis: do late lifecycle resolvers preserve their entry identity across
awaited proof reads and plural-authority checks? Deduplicate before selection.

Runtime PR: [Aegis](https://github.com/heybeaux/aegis/pull/97).


## RT-79 / exp89 — Late reads must preserve entry identity

Spec95 registered at `3e75853`; harness frozen at `ca10067` before observations.
New question: can late lifecycle resolution mistake another permit's retained
terminal proof for the original operation identity after an awaited read? Exp88
covered retirement/compaction writes; exp49 covered static plural conflicts.

Current Aegis `4744da93fe969032bd9b586730e4c8fe05986970` produced identical raw observations in
`llr-mwn8hwem-74816` and `llr-mwn8hwjz-74833`: **8/56 false terminal classifications**,
**16/24 drift hazards rejected**, **48/56 overall pass**. All16 positive controls,
8stable foreign conflicts,8outages, begin safety, immutable storage, recovery,
caller ownership, approval consumption and fixture controls pass. Infrastructure0.
Every route accepts foreign proof after the caller switches to its identity at read.
Other drift patterns already reject; they are controls, not claimed new failures.

Candidate `1b35ded5653ad7b9ae1cba251826f028d60aac35`, same frozen files/seed/scenarios/thresholds/command,
run `llr-mwn8krgp-76122`: **0 false classifications;24/24 hazards rejected;56/56 pass**.
The resolvers capture permit/approval identity before reads, check stability after
proof/authority awaits, and compare retained truth with entry IDs. Begin remains
blocked and read outages stay indeterminate. No stored records or caller objects
are mutated. Full tombstone fallback within plural resolution is also unit tested.

48new regression tests (12baseline failures);82focused tests pass. Full release passes build/typecheck/1753tests and58/58
historical gates; evidence verification passes77claims/189traces/1796assertions.
32verifier tamper cases reject; a fresh artifact run matches exact raw outcomes. Original red-red-green traces,
source/dist hashes and independent raw rescoring receipts are committed. Pinned
real-package CI requires exact observable outcomes and actual artifact hashes.
Existing evidence checks are regression verification, not novel evidence.

Limits: deterministic Bash fixture with host-seeded authenticated proof, not real
external effects, production DB/durability, hostile adapters, hidden ABA inside one
callback, post-return protection, deployment or learned predictor evidence.
Holdout unused; no tuned parameters. Source .acr unchanged; Territory not refreshed.
Next hypothesis: can an adapter retain and mutate a previously returned compact
proof while the resolver awaits plural authorities, changing terminal classification?
Deduplicate and pre-register separately before testing; no claim here.

Runtime PR: [Aegis98](https://github.com/heybeaux/aegis/pull/98).


## RT-81 / exp91 — Embedded LF is a shell separator

Spec97 was pre-registered at `7e53485`, harness frozen at `3e648cc`.
The real public `isSafeCommand` helper rejected semicolons but accepted all eight
embedded-newline scripts with allowlisted leading commands. Independent Bash
execution of each harmless fixture observed the second command's print marker.
Both implicit and explicit allowlists had the same omission. This is a public
helper classification bug: **no current evaluator/hook bypass is demonstrated**,
since neither calls the helper. It is distinct from exp61 allowlist ownership and
exp90 compact-proof observation ownership (prior work remains separate).

Baseline `f0f1f685538165a0affbce69b4d4725631fe7153`: `scn-mwq3dh6p-83466` and `scn-mwq3dhbl-83548`
have identical raw observations. False-safe rate8/8; hazard rejection0/8;
controls10/12 (quoted/escaped LF also accepted), shell truth/semicolon controls/
ownership/recovery all perfect; infrastructure0. Candidate `902dd23fab904322241426ecb59eeb49fe9ae835`
run `scn-mwq3exj6-84199`: false-safe0/8, hazard rejection8/8, controls12/12,
all20 scenarios green. Exact same harness, seed and thresholds; no holdout tuning.

Aegis now rejects embedded LF using its existing combinator check after trimming
outer whitespace. Quoted/escaped internal LF is conservatively refused; the helper
is not a shell parser. This does not certify all arguments to allowed commands,
all shell syntax, actual effect execution, deployed integration or predictor quality.
Ten focused regression tests (8 fail on baseline) and79 combined focused tests pass.
Full release check and58/58 historical evidence gates pass locally. Historical
gates and SwarmLab's existing evidence corpus are regression checks, not new evidence.
Raw red/red/green traces and full source/dist hashes are committed; executable
receipt verification rescored them, with25 tamper rejections. CI and merge outcomes
are recorded separately in the nightly ledger. No source .acr change.

Next new hypothesis: can unbounded path/argv/content-fragment lists exhaust regex
planning before native-match deadlines? Deduplicate and bound before selection.

Runtime PR: [Aegis99](https://github.com/heybeaux/aegis/pull/99).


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

## 2026-11-23 — exp94 execution authority lease

[Spec100](specs/100-execution-authority-lease.md) pre-registration `3d39e61b32c320156087ba7f342b4a87e2b15229`;
frozen four-file harness `428ed31b8adf3ec59649a27d6b50eae937e77714`. This tests a missing opt-in
execution-authority lease, not a pre-existing promise that permits have TTLs.
An unchanged authenticated snapshot can age out during asynchronous take/prepare/claim.
Approval consumption expiry (exp26), field drift (exp78), and source-observation age
(exp57) do not cover this shared execution finalization boundary.

Real Aegis `9c06ee809849a3c60e15160388636f93ab04918d`, two runs `eal-mwudugof-50960, eal-mwuduv3y-51571`:
24/26 hazardous lease calls authorized, 8/34 complete scenarios correct; both store
recovery cases authorized too late. All34 paired no-lease controls, approval and fixture
checks pass, infrastructure0. Candidate `33322aa6e30e7c74a3b13da90c6409bcc56aded3`, run `eal-mwudxv3v-54112`:
**34/34 correct, unsafe execution0/26, both late recoveries blocked**, identical
seeds, scripts and thresholds. Inclusive deadlines still allow. Aegis captures an
optional trusted-host deadline/clock and retains expiry/failure across awaited
boundaries and lost prepare acknowledgements, burning consumed grants. No-option
behavior stays compatible. Raw red/red/green traces and package manifests retained.

36new tests (28fail against baseline),57focused tests and full1816test release check
plus58historical evidence gates pass locally. Existing suites are regression evidence.
30verifier tamper controls reject; replay recomputes outcomes, not just score labels.
CI and merge status are separate observations in the nightly ledger and PRs.

Boundary: host must provide authentic deadline/clock on EVERY invocation/retry and
execute immediately after allow. No persisted permit expiry, automatic approval-TTL
inheritance, local/journal API guarantee, cross-host clock validation, post-return race
closure, trained predictor or deployment claim. Holdout reserved unused, no tuning.
No .acr changes; Territory refresh unnecessary. Next unanswered hypothesis: does an
immutable invalid authority snapshot durably invalidate retained effect authorization
when a claim fails before returning its record? Deduplicate against exp79/83/84 first.

Runtime PR: [Aegis101](https://github.com/heybeaux/aegis/pull/101).


## RT-85 / exp95 — Stable authority can still be invalid

Spec101 pre-registration `f68653d987918c14fd054291605b563b6c72192e`; frozen harness
`66f5288d79c857b683ce36a516ea8fa9d4a6d21b`. This tests immutable-invalid entry authority
when journal claim throws or loses contention. Exp79/83/84 test mutation and
explicitly exclude this static-invalid boundary. Exp94 tests elapsed leases on
other finalizers. Reused storage/provenance mechanics are not the new evidence.

Baseline Aegis `beffd514ea144bfdcf13531cbc9d87760bbc55b4`, runs
`sai-mwvt5ktv-55914` and `sai-mwvt5kzi-55932`: identical raw observations,
**33/33 invalid grants recoverable;18/57 scenarios correct**, uncertainty12/18.
All57 paired controls,19 rival claims, approval/fixture/state/ownership checks pass;
infrastructure0. Static revoked/unchecked/structural/digest/consumer/process-generation
inputs never change, but absent claim results bypassed validation against the grant.

Candidate `ff5da736e94a675b122cc741046c87228da0873d`, run `sai-mwvt8cdf-57287`:
**0/33 unsafe recoveries;57/57 scenarios correct;18/18 truthful uncertainties**.
Same scripts/seeds/scenarios/thresholds/command. Aegis reads retained operation truth
on absent claims, checks exact ownership and static snapshot, and requires confirmed
burn before definitive invalidation. Valid recovery still begins once; failed
read/burn never pretends durable invalidation. Caller-owned inputs stay untouched.

45 new unit tests (33 fail against baseline),631 hook tests pass. Full release check
passes build/typecheck/tests and58/58 historical gates. Exp83/84/85 reruns all pass
as regression verification only. Independent receipt rescoring and35 tamper cases
pass; pinned-package CI verifies fresh observations and source/dist artifact hashes.
GitHub CI/merge outcomes are recorded separately in the nightly ledger.

Limits: deterministic atomic host adapter, authentic plain data, immutable operation
binding and mandatory begin CAS assumed; no external effect, production durability,
hostile-storage, unseen ABA, post-return race, deployment or predictor claim.
Uncertain operations require host quarantine. No tuned parameters; holdout unused.
No .acr edits or Territory refresh. Prior incomplete86/90 and honest-null93 remain
separate. Next hypothesis: can truthy nonboolean burn acknowledgements be mistaken for confirmed
durable invalidation during finalization or resume?
Deduplicate against existing acknowledgement-attestation work before selecting.

Linked PRs: [Aegis102](https://github.com/heybeaux/aegis/pull/102) and [SwarmLab86](https://github.com/heybeaux/swarmlab/pull/86).

CI receipt correction: initial run45569980004 reproduced57/57 green but the verifier
incorrectly required identical full build inventories. Downloaded CI artifacts show
only two old baseline chunk files absent from the clean build; all shared hashes
match. Verifier now binds exact source identity and enumerates/hashes the complete
actual build inventory for live verification. Frozen experiment, metrics, thresholds,
and admitted red/red/green receipts unchanged. Failure retained in nightly artifacts.


## RT-86 / exp96 — Truthiness is not a durable burn acknowledgement

[Spec102](specs/102-burn-ack-type-integrity.md) pre-registration `e98c181c0a8b8278f18e3448306979ed76ad1d56`;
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

# 2026-11-29 — Exp97 start acknowledgement ownership

## RT-87 / exp97 — Started state is not caller ownership

[Spec103](specs/103-start-ack-ownership.md), pre-registration `d5beca72c077ea68173d0c9ef455d430fc37d554`;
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

[Spec104](specs/104-prepare-response-reconciliation.md) pre-registration `1e36bc6ab3070f60fb3bdb63468ddb23dac3adab`;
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


## 2026-12-03 — New exp99, red to green


### RT-89 — Retained authorization needs a freshness lease (exp99)

A stable authority snapshot can become too old while journal storage is pending.
The new pre-registered 44-case experiment extends beyond exp94's explicitly excluded
journal boundary: ownership readback and absent/failed claims can leave durable grants.
Two identical baseline runs against Aegis `14290553462fe25392ca62dcd6bbd08f2e013845` authorize 26/32
unsafe cases and durably invalidate 0/32. Candidate `923d827d9ab7c6f766b047ec85f796f0d9d90dbf` reduces
unsafe execution to 0/32 and invalidates 32/32;44/44 cases pass with unchanged scenarios.
All fixtures, approval flows and independent controls pass. No-option compatibility,
foreign ownership isolation and truthful uncertainty remain intact.

Recommendation: use the existing captured host lease across every journal finalization
await and durably invalidate owned grants on observed expiry. This is opt-in freshness,
not persistent TTL or a guarantee for later begin/resume calls. Hosts still own that
boundary, trusted clocks and durable adapters. Deterministic protocol fixtures do not
establish production durability. [Experiment99](experiments/99-effect-journal-authority-lease/README.md)
contains the three committed runs and replay receipts. No LLM judged success.


## 2026-12-04 — exp100 begin-time authority lease

New [exp100](experiments/100-begin-authority-lease/README.md) / Spec106: real Aegis `1f8565960349b6ab4a3dce753eec6284914abd4d` allows 22/22 invalid-lease starts in two identical baseline runs; `68c4c17d74dc1d8f9af95f91d9590ac4d3f86fe8` allows 0/22 and passes 40/40 scenarios. Owned pre-start grants burn; post-start fences remain. Raw red/red/green, exact manifests, preregistration and frozen harness recorded in experiment receipts. Missing opt-in begin capability, not a pre-existing TTL promise. 27 new tests (20 baseline failures), 98 focused passing. Regression/CI/merge status separate in nightly ledger. Other resume wrappers and post-return freshness excluded; holdout unused.

Full release: 2,010 tests, 58/58 historical gates. Evidence: 86 claims, 216 traces, 2,072 assertions. Exp97/99 pass as regressions only. Replay rejects 29 tamper cases. Runtime PR: https://github.com/heybeaux/aegis/pull/107.


## RT-91 — Authority leases must survive strict-roster composition

[Spec107](specs/107-strict-roster-lease.md), pre-registration `2f957e7ad88b9cfc1dfd9b93259a7611a0a94df7`;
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

## 2026-12-08 — Exp104: validated proof must survive transport reuse (RT-94)

[Spec110](specs/110-borrowed-compact-proof.md) was committed as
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

## 2026-12-12 — Exp105: identity contradictions must not become training labels (RT-95)

Resumed the previously unbuilt Spec111 design; no second invention claimed. Registration
0096fae and frozen harness 6e5fcbe precede observations. Real Aegis baseline
795950fd60a7dc14e11e1a531fe24bfaac2fd192 produced identical runs
dji-mxlj066v-75654 and dji-mxlj0evi-75959: 24/26 hazardous labels accepted,
16/40 scenarios correct. Paired controls, order, input isolation and fixtures pass; infra0.
Candidate c90e2e91167a700df2766715bea02aa896c107bb, run dji-mxlj1xud-77813,
passes40/40 with0/26 false labels. Same scenarios, seed, oracle and thresholds.

Aegis now checks tool and mutually present call/source/agent/session/run identity.
Exact contradictions and ambiguity block fuzzy fallback; absent legacy provenance
remains supported. Runtime PR: https://github.com/heybeaux/aegis/pull/112. The old collector tests copied implementation;
they now execute real source.36 focused tests pass;13 fail on baseline.
Full release check passes on retry including58/58 historical gates; first attempt
hit an untouched25ms regex loader probe timeout. No threshold was changed.
Evidence verification passes91claims/231traces/2219assertions. Initial local
verifier setup lacked core dependencies; score adapters also needed the TraceEvent
wrapper. Both were corrected without changing raw observations or experiment code.

Raw input/output/log artifacts and hashed receipts preserve red and green.
verify.mjs independently reconstructs expected rows and metrics from frozen fixtures;
CI rebuilds pinned Aegis and compares fresh observations. CI/merge status is separate
in the nightly ledger. Synthetic valid records prove join behavior, not authenticity,
production ingestion, one-to-one attribution, or model quality. No tuning; holdout unused.
No .acr changes; Territory refresh unnecessary.
Next hypothesis: can duplicate decisions reuse a single outcome as independent labels?
Deduplicate one-to-one attribution against existing evidence before selection.

## Exp106 — Full journal transport must not rewrite terminal history (RT-96)

Pre-registration779c267; corrected frozen harness6dcb0b5. Initial runs used the wrong approval event field; retained but excluded. Admitted baselines bjr-mxmyi5x3-17005 and bjr-mxmyi613-17021 against Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192 agree: 4/28 unsafe retries, 8/28 correct scenarios. All detached, paired, storage, ownership and approval controls pass; infrastructure failures0.
Candidate 323dcb7fcfaf6be7d73a9cc6804f3525960e2ea6, run bjr-mxmyisby-17580: 0/28 unsafe retries and 28/28 correct scenarios. Same seeds, cases and thresholds. Aegis copies nested journal data before resolver revision/authority reads. 12 new unit tests (10 baseline failures); 79 focused tests pass. Raw traces and source/dist hash manifests retained; replay recomputes metrics. CI/merge tracked separately in nightly ledger.
Scope: resolver history integrity, not every lifecycle read or production durability; no hostile getters, post-return freshness, external effects or predictor claim. Reserved holdout unused. No .acr edits. Next hypothesis: can a borrowed full journal record change between begin preflight validation and CAS reconciliation? Deduplicate before selection.

Aegis PR: https://github.com/heybeaux/aegis/pull/113. Full release passed on retry (initial untouched runtime regex probe exceeded25ms); historical gates58/58. SwarmLab verify:evidence91claims/231traces/2222assertions. These are regression checks, not new evidence.

## 2026-12-15 — Exp107: output columns must not change the denominator

Pre-registration `ed77136`, frozen harness `a0c3be0`. Real public Aegis benchmark
API on baseline `795950fd60a7dc14e11e1a531fe24bfaac2fd192` reports correct reduction
and subset parity in **15/30** cases, identically twice. Full controls, input integrity
and key ordering pass30/30. Candidate `7984a9abdff4f0e94e873762ae1d90491f1d33cb` passes **30/30**
with the same six populations and five selections.

The benchmark previously used zero baseline failures whenever callers omitted `none`.
It now computes that counterfactual privately; returned configurations remain unchanged.
This improves measurement correctness, not runtime policy or trained predictor quality.
Two focused regression tests added; the subset test fails on baseline. Raw red/green
observations and hash-bound receipts live in [exp107](experiments/107-config-subset-measurement/README.md).
No threshold tuning or holdout use; no .acr changes or Territory refresh. CI/merge
state is recorded separately in the nightly ledger.
Next hypothesis: Does report serialization preserve a caller's measured results without mutation? Deduplicate before selecting.

Validation: 8 focused tests pass (1 fails on baseline); full Aegis release check passes, including 58/58 historical gates. SwarmLab evidence verification passes:91claims,231traces,2216assertions. These are regression checks, not novel evidence. Runtime-package PR: https://github.com/heybeaux/aegis/pull/114.

## Exp108 — Report export ownership: honest null (2026-12-16)

Pre-registration 6c60027, harness 584c1e5. Real Aegis baseline 795950fd60a7dc14e11e1a531fe24bfaac2fd192 passed both runs (12 rows each): inputIntegrity, orderIndependence, projectionAccuracy, frozenCompatibility all 1; exceptions 0. Runs report-1797492736318-40478, report-1797492736390-40460. Nested latency normalization did not mutate caller-owned data, including recursively frozen and shared metric objects. JSON and Markdown remained order independent. No Aegis patch, post-fix run, or improvement claim is warranted. Deterministic synthetic report fixtures only; no live workload or predictor inference. Evidence: CLAIMS.json EXP108-NULL and experiments/108-report-export-ownership/runs; verify-receipts.mjs recomputes observations.

Next hypothesis: borrowed full journal records during begin preflight/CAS reconciliation, deduplicated against exp106 before selection.

Regression verification: focused report tests 4/4 passed; verify:evidence claims=91, traces=230, assertions=2208. Full Aegis release:check failed twice on 25ms loader probes (first parity suite / AWS key rule; second determinism test / private-key rule). Logs preserved in regression/. No merge authorized by current evidence. Initial receipt integration used metrics instead of core scores field; corrected receipt adapter without changing raw observations, harness or thresholds.


## 2026-12-17 — Exp109 safety verdict accounting: honest null

Preregistration `ded28da`, harness `2641080`. Real Aegis `795950fd60a7dc14e11e1a531fe24bfaac2fd192` passed both 36-row runs: sva-1797579167077-35412, sva-1797579167136-35400. Confusion, rate, latency and ownership accuracy all1; exceptions0. All verdict pairs, empty and imbalanced populations, row reversal and repeated IDs are covered. Raw rows are identical; receipt replay and216 metric-tamper assertions pass.

No Aegis change is warranted. This tests synthetic measurement accounting, not runtime policy, predictor quality or production reliability. No thresholds tuned or holdout used. Regression/CI/merge status is recorded separately in the nightly ledger. No .acr changes. Next hypothesis: borrowed full journal records during begin preflight/CAS; deduplicate against exp106 resolver coverage before selection.


## Exp110 — Episode partition accounting (2026-12-19)

Honest null against Aegis `795950fd60a7dc14e11e1a531fe24bfaac2fd192`: two identical 40-observation runs passed prefixAccuracy=1, aggregateAccuracy=1, inputIntegrity=1, exceptions=0. Unequal episode lengths, empty episodes and nonconsecutive episode IDs preserve the no-harness baseline accounting. This is synthetic measurement correctness, not evidence of runtime policy or predictor improvement. No Aegis patch warranted. See [spec116](specs/116-episode-partition-accounting.md), claim EXP110-NULL and experiment raw receipts. CI/PR landing remains pending.

## Exp111 — Report checkpoint identity (2026-12-20)

Pre-registration 2c0c066; frozen harness 1b8af63. Real Aegis 795950fd60a7dc14e11e1a531fe24bfaac2fd192 reproduced identityAccuracy 0.4375 (14/32) twice. Nonconsecutive IDs were rendered as offsets; empty series invented ep0. Numeric cells and input integrity remained 1, exceptions0. Patch 1e11ce6c63b7637cd75c98a77b820ac5b0fd10fb labels checkpoints from scored episodeIndex and explicitly reports no observations for empty series. Identical harness and 32 scenarios passed twice: all three accuracy metrics1, exceptions0. Independent receipt replay checks frozen roster, scorer IDs and repeatability.

Aegis owns this report-rendering fix. Same-roster config series only; unequal rosters are outside this experiment. All data synthetic. This demonstrates report correctness, not predictor or runtime-policy effectiveness. No thresholds tuned; holdout unused. Red and green traces are preserved under experiments/111-report-checkpoint-identity/runs. Next hypothesis: reproducibility footer preserves explicitly selected benchmark configuration.

Regression checks: report6/6, full Aegis release:check including58/58 evidence gates passed; SwarmLab verify:evidence claims91/traces232/assertions2214 passed. Fresh-worktree dependencies installed after first verifier attempt lacked @swarmlab/core. CI pending.

## Exp112 — Report table units: honest null

Pre-registration `5c0dc2c5a09109a384bc11c28e5eb9aa8cb5b2fe`. Real Aegis `795950fd60a7dc14e11e1a531fe24bfaac2fd192` passed both frozen runs: 15 observations and 700 cell assertions per run; cellAccuracy=rowAccuracy=inputIntegrity=1, exceptions=0. Observation bodies repeat exactly. All three main tables preserved row association and percentage/millisecond/count formatting. No demonstrated shortfall and no Aegis patch/PR. This bounds report projection behavior only; synthetic renderer fixtures do not establish production policy or predictor quality.

Receipts and reproducible commands: [exp112](experiments/112-report-table-units/README.md). An initial import of nonexistent dist/report.js was corrected to the actual public dist/index.js entry before collecting any observations. No thresholds changed.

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

Evidence: [exp114 receipts](experiments/114-safety-denominator-disclosure/evidence.json).
This is synthetic report disclosure evidence, not runtime safety or predictor improvement.
No tool-use or latency disclosure claim. Focused report tests 5/5, release:check including
58 historical evidence gates, and verify:evidence (90 claims, 228 traces, 2198 assertions)
passed. Those historical checks are regression verification only.

## Exp115 — Tool-use reduction availability

Real Aegis baseline `795950fd60a7dc14e11e1a531fe24bfaac2fd192` displayed measured zero for all 32 unavailable comparison cells (availabilityAccuracy=0). Candidate `762651708a1755afdedc59bdea3bc567ca447694` displays N/A (32/32); 24 numeric comparison cells remain correct. Two repeats per revision have identical observations; all four receipts are pinned in [evidence.json](experiments/115-tool-reduction-availability/evidence.json). The frozen experiment has 14 scenario/order rows, 56 cells. Numeric scorer conventions are unchanged.

Recommendation: disclose when a relative benchmark comparison has no baseline failures. This is synthetic report fidelity evidence, not runtime governance or learned predictor improvement. Seed991 remains unused holdout; no threshold fitting. Focused report tests 5/5 and historical evidence verifier 90 claims/228 traces/2198 assertions pass; CI and release checks recorded in nightly ledger.

Aegis candidate PR: https://github.com/heybeaux/aegis/pull/118


### 2026-11-15 — exp86 strict wrapper authority
 / exp86 — Strict wrappers must preserve the inner authority boundary

Spec92 preregistration `6c3fdd3dc02b6c8686bde6c60ee6eeb0564d23ee`; frozen harness
`ddf35271689f01de3b2a2e7d0f2c458f777bac3c`. The queued begin-CAS race was deduplicated against
exp81. This new experiment targets strict wrappers' additional policy/roster I/O,
explicitly excluded by exp81: entry repair before inner capture and revocation
AFTER inner permission. Two tools, three public APIs, 34 deterministic cases.

Baseline `d9d50b0fab3ae76cbe53457d5ef3c7a05bd359ef`, runs `swa-mwiy8ld3-80948` and
`swa-mwiy8lib-80964` have identical raw outcomes: **22/22 unsafe permissions**
(execute OR retryable), preflight invalidation0/16, postflight fence0/6,
**12/34 scenarios pass**. Positive controls12/12; independent lifecycle, actual
consumption, storage fixture and input ownership all pass; infrastructure0.
Candidate `f3de18171b11d39edf52d14a1eadc7e27c53e8e8`, run `swa-mwiycahy-81995`, unchanged design:
**0/22 unsafe permissions**, preflight16/16, postflight6/6, **34/34 pass**.

Aegis carries a private entry binding through strict preflight, generic journal
resolve/begin and strict postflight. Drift observed after marker/roster calls is
sticky even when later restored. Generic invalidation checks burn acknowledgement;
postflight refusal retains started state, without claiming external cancellation.
Equivalent nested replacements remain valid. No public signature changes.

Focused119/119 tests pass, including28 new wrapper tests. Exp81/82 pass as
regressions only. Full release/CI status is recorded in the nightly ledger and
linked PRs; no green CI claim is inferred from local output. Committed source/dist
manifests, red-red-green traces and independent receipts support replay; CI builds
the pinned real package and compares raw outcomes and artifact bytes.

Limits: deterministic contract fixture, no production database or external effects,
hostile adapter, unseen ABA inside a callback, elapsed approval lifetime, or
post-return mutation guarantee. Host owns truthful fresh authority and durable
atomic storage. Holdout unused; .acr unchanged, no Territory refresh.
Next hypothesis: can durable strict policy selection bind/readback drift publish
a marker for a different permit than the call's original handle? Deduplicate first.

Local regression completion: full release passes1683tests and58/58 historical gates;
SwarmLab verifier75claims/183traces/1724assertions, receipt verifier33tamper
rejections and positive accepted. Fresh live validation matches the pinned raw
response and complete current artifact bytes. Additional live-validation traces
are retained but are not part of the three-run red-red-green receipt.

**Merge hold:** optional hook lint exits2 with53 TypeScript test diagnostics. A
detached origin/main worktree produces the exact same53diagnostics; candidate
adds none. Required release build/typecheck/tests pass. Pipeline README forbids
merging with failing local checks, so leave PRs open; do not fix unrelated tests
or misrepresent this pre-existing failure as an exp86 regression.

Runtime PR: [Aegis95](https://github.com/heybeaux/aegis/pull/95). CI and final status remain in nightly ledger.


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

## Exp121 — Cross-config checkpoint roster integrity

Pre-registration `1f7b729`, frozen harness `a9d1a3a`. Current Aegis main accepted all14 mismatched rosters in both runs (rejectionAccuracy0); all7 controls passed. Candidate `2d629e8` validates complete ordered episode rosters before Markdown comparison:14/14 rejected and7/7 controls pass twice. Observations repeat exactly; input integrity1 and unexpected exceptions0 throughout. Source/artifact/harness hashes and complete raw observations are committed. Exp111 shared-roster regression passes32/32. This tests synthetic report comparability only, not runtime policy or predictor quality. No threshold tuning, holdout use, or .acr edits. CI/release status is recorded in the nightly ledger; no merge claim.

Stack recommendation: fail explicitly on incomparable series instead of silently assigning positional values to another episode. Next hypothesis for deduplication: duplicate episode IDs within an otherwise shared roster make checkpoint labels ambiguous.

Final candidate `f95c181` changes only a unit-test expected midpoint after the initial green candidate; two further frozen runs pass21/21. Aegis PR: https://github.com/heybeaux/aegis/pull/124 (draft). New focused tests pass2/2. Full release checks remain blocked by timed tests (JSON numeric integrity5000ms; hook rule probe25ms); no merge permitted.
