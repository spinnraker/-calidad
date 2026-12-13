# Calidad

Meal ideas and guidance for every meal of the day: high protein, low saturated fat, more soluble fiber, fatty fish twice a week, and fed training. Gluten-free and pescatarian (no tofu or tempeh). Same look and setup as Habito and Work it: black and white, no account, works offline.

## Use it

```sh
npm start          # http://localhost:8080
npm test           # engine tests
```

No dependencies and no build step. To put it on your iPhone, host the folder on any static host (GitHub Pages works: Settings → Pages → deploy from this branch), open it in Safari, then Share → Add to Home Screen. It runs full-screen, works offline, and updates itself whenever you push a change.

## What it does

One screen. Tap a meal at the top: **Breakfast, Lunch, Dinner, Snack, Before training, After training**. You get a short guide for that meal (what to aim for, a few tips), then a list of ideas. Each idea shows its protein and a few plain words: *fatty fish*, *high fiber*, *low sat fat*, *higher sat fat*. Tap an idea for what's in it, the amounts, how to make it, and its numbers. Meals you actually eat (marked *your usual*, like your morning shake) come first.

**Daily basics** covers the day as a whole: the targets and why they matter, swaps for less saturated fat, and the easiest soluble-fiber add-ons.

The app opens on the meal for the time of day (breakfast before 11, lunch until 3, a snack until 5, then dinner) and remembers what you tapped until midnight.

**Settings** (⋯ at the top):

| Section | What |
|---|---|
| Your targets | Body weight (lb or kg), protein per kg, sat fat ceiling, soluble fiber floor, fatty fish per week. Daily basics shows your numbers, e.g. "108 g a day (1.8 g/kg)". |
| Backup | Export your targets to a file, or restore them. |
| App | The version and release date, and **Check for updates**. Updates also install on their own. |

Everything stays on the device.

### The targets behind it

| Target | Aim | Why |
|---|---|---|
| Protein | 1.4–2.2 g per kg a day, about 30 g a meal | Muscle, recovery, bone. |
| Saturated fat | 13 g or less a day | The biggest food lever on ApoB. |
| Soluble fiber | 10 g or more a day | Lowers LDL and ApoB. |
| Fatty fish | 2 servings a week (about 3 oz / 85 g each) | Omega-3s for heart and inflammation. Salmon, sardines, trout and mackerel count; cod, shrimp and tuna are great protein but don't. |
| Training | Fed before, refuel after | Carbs and a little protein 30–60 min before; 25–30 g protein within 30–45 min after. |

## The meal database

`src/engine/foods.js` holds 72 foods, one typical portion each, with protein, saturated fat and soluble fiber. `src/engine/meals.js` builds every meal from those foods (meals marked `mine: true` are yours, kept exactly as you make them and listed first), so its numbers add up on their own. To add a meal, add a line there using food ids; if you need a new food, add it to `foods.js` first. `npm test` checks every meal uses known foods, that main meals bring at least 25 g protein, that before-training meals stay light, and that nothing has gluten, meat, tofu or tempeh in it, and that foods some brands make with gluten are flagged.

Numbers are estimates: protein and saturated fat from USDA FoodData Central, soluble fiber from published soluble-fiber tables (most food databases don't list it). Brands and cooking change them. **Gluten-free**: foods marked `label: true` (oats, oat bran, GF bread, 100% corn tortillas, plain rice cakes, whey, soy milk, peanut butter and greens powders, roasted chickpeas, lentil pasta, marinara, salsa) are only gluten-free when the package says so; each meal lists the ones it uses under "Buy labelled gluten-free". Broth and baking powder are always written as gluten-free.

Ideas and estimates, not medical advice. Your doctor sets your targets.

## How it works

No build step: the browser loads `src/app/main.js` as an ES module and follows its imports. `npm test` runs the engine tests in Node from the same files.

```
src/
  engine/        pure logic and data, no DOM; tested in test/engine.test.js
    foods.js       the food table           meals.js     the meal library
    nutrition.js   adding up a meal, tags   guide.js     each meal's guide, swaps
    settings.js    your targets, daily basics
    version.js, index.js
  app/           the user interface
    main.js        start-up                 store.js     shared state, saving
    views.js       the screen               sheets.js    a meal, Settings
    events.js      taps, typing, keys       updates.js   automatic updates, Check for updates
    files.js       backup                   toast.js, helpers.js, base.js
```

- **State** lives in `S` in `store.js`. Your targets and the meal you last tapped (for the day) are saved in `localStorage` (`calidad:v1`) and checked on load.
- **Updates and offline**: the app updates itself. `sw.js` fetches every file from the network first (falling back to the saved copy offline or after 3 seconds), so anything pushed to the site shows on the next open. The app checks for a new version on every open, every return to it, and every 30 minutes; when one arrives it reloads by itself, waiting until you close a meal you're reading. Each release bumps the version (`src/engine/version.js`, `package.json`, the `CACHE` name in `sw.js`, `CHANGELOG.md`); `npm test` checks they agree and that every module is in the cache list.
