# Keep Internal `geoState` Backing Behind World Seam and Preserve Legacy Ending i18n Keys

We keep `geopolitics.js`'s compact numeric-indexed `geoState` arrays as an internal implementation detail hidden behind the **World** seam rather than merging them with `world.nations`, and we delete dead pre-v3.9 `match()` predicates and Wave-4 stubs while retaining all 29 **Epithet** IDs (including `annexed`) and existing 13-locale i18n keys. This delivers full external locality and zero leakage with minimal regression risk across 3,187 lines of geopolitics math and 13 translated locale bundles.

## Considered Options

- **Merge `world.nations` and `geoState.nations` into one structure**: removes internal sync completely, but requires rewriting `geopolitics.js` reachability, bloc, and AI loops at high regression risk; this remains an internal refactor **World** can absorb later without changing its interface.
- **Delete `annexed` and `secretProject` i18n keys across all 13 locales**: tidies dead copy, but creates high-churn diffs across 13 locale bundles and breaks historical chronicle review key lookups.
