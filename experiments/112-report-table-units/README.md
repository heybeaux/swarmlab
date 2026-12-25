# Experiment 112 — Report table unit fidelity

See [frozen pre-registration](../../specs/118-report-table-units.md).

Outcome: **honest null**. Two runs of real Aegis passed 700 cells across 15 observations each. Row association, units, input integrity and exception thresholds all passed. No Aegis change warranted. This tests only report rendering of supplied synthetic metrics, not scoring or policy effectiveness.

Build the pinned Aegis SHA in evidence.json with `npx --yes pnpm@10.9.0 install --frozen-lockfile` and `npx --yes pnpm@10.9.0 --filter @heybeaux/aegis-bench... build`.

Run from SwarmLab:
```sh
AEGIS_REPO=/path/to/aegis node experiments/112-report-table-units/main.mjs
node experiments/112-report-table-units/main.mjs --verify experiments/112-report-table-units/runs/*.json
```

Full inputs, Markdown, per-cell verdicts and package/source/harness hashes are preserved in runs/. evidence.json pins the admitted receipts and preregistration. The two admitted observation bodies are identical. CI repeats against the pinned package. Rates are deliberately distinct renderer fixtures, not internally consistent benchmark scores. Holdout table-unit-v2 remains unused.

Infrastructure note: initial import used nonexistent dist/report.js; corrected to public dist/index.js before observed results. Initial evidence check needed the repository's portable core toolchain. Neither is an Aegis baseline failure.
