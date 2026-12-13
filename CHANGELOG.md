# Changelog

Your version is at the bottom of ⋯ → Settings.

| Version | Date | What changed |
|---|---|---|
| **1.1.0** | Dec 13, 2026 | Simpler: one screen. Pick a meal to see its guide and ideas; tap an idea for what's in it and how to make it. No picking, totals, settings or training setup. Daily basics (targets, swaps, fiber) has its own button. |
| 1.0.0 | Dec 13, 2026 | First version: Today with ideas for each meal ranked by what's left of the day, 59 gluten-free pescatarian meals, the Guide, favorites, training days, backup. |

## Releasing a new version

1. Bump `VERSION` and `RELEASED` in `src/engine/version.js`.
2. Set the same version in `package.json` and in the `CACHE` name in `sw.js`.
3. Add a row above.
4. If you added a file under `src/`, add it to `FILES` in `sw.js` too.
5. `npm test` checks that the versions agree and every module is in the offline cache.
