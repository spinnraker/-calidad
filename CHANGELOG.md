# Changelog

Your version is at the bottom of ⋯ → Settings.

| Version | Date | What changed |
|---|---|---|
| **1.4.1** | Dec 13, 2026 | Gluten check: tempeh is out (three meals removed; many brands contain grains or share lines with wheat). Every meal now names the foods to buy labelled gluten-free (oats, GF bread, corn tortillas, rice cakes, whey, soy milk, powders, lentil pasta, sauces), broth and baking powder say gluten-free, and spice blends (chili powder) are swapped for single spices. 57 meals. |
| 1.4.0 | Dec 13, 2026 | Settings are back (⋯ at the top): your weight and targets (protein, sat fat, soluble fiber, fatty fish), which Daily basics now uses; backup; and the app version, release date and Check for updates. |
| 1.3.0 | Dec 13, 2026 | Your morning shake (Vega chocolate, peanut butter powder, marine collagen, duckweed & greens, ½ banana) is first under Breakfast and Before training, marked "your usual". |
| 1.2.0 | Dec 13, 2026 | Updates itself: the newest version loads whenever you're online and the app reloads into it on its own (after you close a meal you're reading). No banner, nothing to tap. Offline it still works from the saved copy. |
| 1.1.0 | Dec 13, 2026 | Simpler: one screen. Pick a meal to see its guide and ideas; tap an idea for what's in it and how to make it. No picking, totals, settings or training setup. Daily basics (targets, swaps, fiber) has its own button. |
| 1.0.0 | Dec 13, 2026 | First version: Today with ideas for each meal ranked by what's left of the day, 59 gluten-free pescatarian meals, the Guide, favorites, training days, backup. |

## Releasing a new version

The app picks up any change pushed to the site on its own. Bumping the version still matters: it's what replaces the offline copy, and it makes an app that's already open reload into the new one.

1. Bump `VERSION` and `RELEASED` in `src/engine/version.js`.
2. Set the same version in `package.json` and in the `CACHE` name in `sw.js`.
3. Add a row above.
4. If you added a file under `src/`, add it to `FILES` in `sw.js` too.
5. `npm test` checks that the versions agree and every module is in the offline cache.
