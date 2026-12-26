# Keep `sim/` Read-Only During JS Architecture Refactors

The `sim/` directory holds the Python balance simulator and JSON design sources (`sim/card/*.json`, `sim/design/*.json`) synced into JS via `scripts/sync_sim_data.mjs`. We keep `sim/` strictly read-only during JS/UI/tooling architecture deepening so Python balance baselines stay untouched; any JS-only shared contracts or metadata live under `js/data/`.

## Considered Options

- **Move JS-only sink-wonder and custom-bloc copy into `sim/design/*.json`**: keeps one JSON home for every table, but couples JS refactoring and test churn to the Python simulator directory and requires re-validating Python loaders.
