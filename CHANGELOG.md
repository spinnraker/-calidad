# Changelog

Your version is at the bottom of ⋯ → Settings.

| Version | Date | What changed |
|---|---|---|
| **1.0.0** | Dec 13, 2026 | First version: Today with ideas for each meal ranked by what's left of the day, 59 gluten-free pescatarian meals, the Guide, favorites, training days, backup. |

## Releasing a new version

1. Bump `VERSION` and `RELEASED` in `src/engine/version.js`.
2. Set the same version in `package.json` and in the `CACHE` name in `sw.js`.
3. Add a row above.
4. If you added a file under `src/`, add it to `FILES` in `sw.js` too.
5. `npm test` checks that the versions agree and every module is in the offline cache.
