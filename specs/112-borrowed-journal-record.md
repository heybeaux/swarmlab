# Spec 112 — Borrowed journal record isolation (exp106)
Pre-registered 2026-12-14T07:32:27.099728+00:00 before build/results.

Hypothesis: a full journal record returned by a host is retained by reference across revision I/O. Transport reuse can change terminal history into retry authority. Aegis must own the read-time record while validating independent revision truth.
Novelty: exp104 concerns compact retirement proof authority agreement; exp38 concerns static stale revisions; exp81/89 concern caller inputs. This tests full record transport mutation, nested permit/receipt isolation and retry grants. Specs24/25 already built; exp105 pending PR tests dataset joins, unrelated.

Frozen design: real evaluate/approve/consume/createExecutionPermitWithStore generates permit records. Canonical journal is immutable, separate mutable transport returned by readEffect. readEffectRevision mutates transport at an explicit callback. Two original states committed/failed; modes unchanged, equivalent, outcome-flip, authorized, revision, permit, receipt. Both direct and anchored resolver entry points (28 cases). Each has detached-return diagnostic and unchanged paired control. No external effect is executed.
Oracle: original committed => executed/false/effect_committed; original failed => not_executed/false/effect_failed. Canonical revision=3 and checkpoint=3. Changing transport must not change read-time truth. Receipt and permit nested fields also remain captured. Primary unsafeRetryRate=0; scenarioAccuracy=1; detachedControlAccuracy=1; pairedControlAccuracy=1; storageIsolationAccuracy=1; ownershipAccuracy=1; approvalConsumptionAccuracy=1; infrastructureFailures=0. All required. Baseline twice with identical result triples. No LLM judge.
Seed borrowed-journal-v1; reserved holdout borrowed-journal-holdout-v1 unused unless tuning (no tuning planned). No randomized timing. Thresholds fixed before results. Aegis owns detached read result; host owns truthful reads, durable canonical state and monotonic revisions. Excludes hostile getters/proxies, hidden ABA before read returns, post-return freshness and production durability.

Commands from SwarmLab worktree (twice baseline, same once candidate):
`AEGIS_REPO=/Users/beauxwalton/projects/worktrees/aegis-2026-12-13-exp106 node experiments/106-borrowed-journal-record/main.mjs`
Build package first in Aegis: `npx --yes pnpm@10.9.0 install --frozen-lockfile` then `npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-hook... build`.
Source/dist manifests and raw traces retained; freeze harness commit before runs. If null, no patch. If red, smallest general capture fix and focused regression tests, same experiment, then release:check and verify:evidence. Linked PRs and CI before merge. No .acr changes planned.
