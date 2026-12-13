# Calidad

Meal ideas and guidance for every meal of the day: high protein, low saturated fat, more soluble fiber, fatty fish twice a week, and fed training. Gluten-free and pescatarian (no tofu). Same look and setup as Habito and Work it: black and white, no account, works offline.

## Use it

```sh
npm start          # http://localhost:8080
npm test           # engine tests
```

No dependencies and no build step. To put it on your iPhone, host the folder on any static host (GitHub Pages works: Settings → Pages → deploy from this branch), open it in Safari, then Share → Add to Home Screen. It runs full-screen and offline. Data stays on the device; use ⋯ → Export backup to keep a copy.

## What it does

| Tab | What |
|---|---|
| **Today** | Your meals for the day, each with what to aim for and three ideas that fit what's left of the day. Tap one to see what's in it and how to make it, then **Have this** to pick it. The numbers at the top add up what you picked; the ideas for the rest of the day adjust. **More ideas** shows the next three. |
| **Ideas** | The whole library (59 meals), grouped by meal. Search by name or ingredient ("salmon", "lentils"), filter by meal, fatty fish, high fiber or favorites. Star the ones you like. |
| **Guide** | The daily targets and why they matter, tips for each meal, swaps for less saturated fat, and the best soluble-fiber add-ons. |

### The day's targets

| Target | Default | Why |
|---|---|---|
| Protein | 1.8 g per kg of body weight (training days +0.2, up to 2.2) | Muscle, recovery, bone. About 30 g a meal, every 3–4 hours. |
| Saturated fat | 13 g or less | The biggest food lever on ApoB. |
| Soluble fiber | 10 g or more | Lowers LDL and ApoB. |
| Fatty fish | 2 servings a week (a serving is about 3 oz / 85 g) | Omega-3s for heart and inflammation. Salmon, sardines, trout and mackerel count; cod, shrimp and tuna are great protein but don't. |

Change any of them in ⋯ → Settings. Add your weight there for a protein target.

### Training days

Set your usual training days and time in Settings, or change any single day on Today (Rest, Morning, Midday, Evening). On a training day, the meal next to your session becomes **Before training** (light: carbs and a little protein, low fat and fiber) and the one after becomes **After training** (25–30 g protein within 30–45 minutes; a full meal counts if it's due anyway).

| Training | Meals |
|---|---|
| Rest | Breakfast · Lunch · Snack · Dinner |
| Morning | Before training · After training (breakfast) · Lunch · Snack · Dinner |
| Midday | Breakfast · Before training · After training (lunch) · Snack · Dinner |
| Evening | Breakfast · Lunch · Before training · After training (dinner) |

### How ideas are ranked

For each meal, the ideas that fit best come first:

- **Protein**: close to this meal's share of what's left of today's target.
- **Soluble fiber**: closing today's gap counts (not before training, to keep your stomach settled).
- **Saturated fat**: fine within this meal's share of what's left; costly past it, and more so past the day's ceiling.
- **Fatty fish**: moves up while the week is short, more from Thursday on.
- **Variety**: a meal you already picked today drops down, and so does one from the last two days. Favorites get a small nudge.
- A small daily shuffle, so the order changes from one day to the next but stays put within a day.

## The meal database

`src/engine/foods.js` holds 69 foods, one typical portion each, with protein, saturated fat and soluble fiber. `src/engine/meals.js` builds every meal from those foods, so its numbers add up on their own. To add a meal, add a line there using food ids; if you need a new food, add it to `foods.js` first. `npm test` checks every meal uses known foods, that main meals bring at least 25 g protein, that before-training meals stay light, and that nothing has gluten, meat or tofu in it.

Numbers are estimates: protein and saturated fat from USDA FoodData Central, soluble fiber from published soluble-fiber tables (most food databases don't list it). Brands and cooking change them. **Gluten-free**: oats, whey, corn tortillas, sauces and tamari only count when the package says gluten-free.

Ideas and estimates, not medical advice. Your doctor sets your targets.

## How it works

No build step: the browser loads `src/app/main.js` as an ES module and follows its imports. `npm test` runs the engine tests in Node from the same files.

```
src/
  engine/        pure logic and data, no DOM; tested in test/engine.test.js
    foods.js       the food table           meals.js     the meal library
    nutrition.js   adding up a meal         guide.js     meals of the day, targets, swaps
    plan.js        targets, the day, ranking ideas
    state.js       defaults, checking saved data
    dates.js, version.js, index.js
  app/           the user interface
    main.js        start-up                 store.js     shared state (S) and saving
    views.js       Today, Ideas, Guide      sheets.js    a meal, Settings
    actions.js     what each button does    events.js    page-wide listeners
    files.js, toast.js, updates.js, helpers.js, base.js
```

- **State** lives in one object, `S` in `store.js`, saved to `localStorage` (`calidad:v1`): settings, each day's training and picks, favorites. Saved and imported data is checked on load; anything that can't be read is set aside under a `calidad:v1:unreadable:*` key instead of being overwritten.
- **Offline**: `sw.js` caches every file. Each release bumps the version (`src/engine/version.js`, `package.json`, the `CACHE` name in `sw.js`, `CHANGELOG.md`); `npm test` checks they agree and that every module is in the cache list.
