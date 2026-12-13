// The food table every meal is built from: one typical portion per food.
//
// Numbers are estimates per portion as written. Protein and saturated fat come
// from USDA FoodData Central; soluble fiber comes from published soluble-fiber
// tables (most food databases don't list it), and is rounded down where
// sources disagree. Brands and cooking change all of these: treat them as a
// guide, not a label.
//
// fish: grams of fatty fish (salmon, sardines, trout, mackerel) in the portion.
// These are the omega-3-rich fish that count toward the weekly goal. Cod,
// shrimp, tuna, scallops and mussels are great protein, but don't count.
// Everything here is gluten-free (a test checks there's no gluten in the
// table). No tempeh: many brands add grains or are made alongside wheat.
// label: only gluten-free when the package says so, because some brands add
// wheat, barley or oats, or share lines with them. Each meal names these.

const f = (name, portion, protein, satFat, solFiber, extra = {}) =>
  ({ name, portion, protein, satFat, solFiber, fish: 0, ...extra });

// ---------- foods ----------

export const FOODS = {
  // Protein: fish and seafood
  salmon: f('Salmon fillet', '4 oz cooked (115 g)', 25, 2, 0, { fish: 115 }),
  salmonCan: f('Canned salmon', '1 small can, drained (100 g)', 23, 1.4, 0, { fish: 100 }),
  smokedSalmon: f('Smoked salmon', '2 oz (55 g)', 10, 0.5, 0, { fish: 55 }),
  sardines: f('Sardines in olive oil, drained', '1 tin (85 g)', 21, 1.3, 0, { fish: 85 }),
  trout: f('Rainbow trout', '4 oz cooked (115 g)', 27, 2.1, 0, { fish: 115 }),
  mackerel: f('Atlantic mackerel', '3 oz cooked (85 g)', 20, 3.6, 0, { fish: 85 }),
  tuna: f('Light tuna in water', '1 can, drained (115 g)', 22, 0.3, 0),
  cod: f('Cod', '5 oz cooked (140 g)', 32, 0.2, 0),
  whiteFish: f('Halibut or tilapia', '5 oz cooked (140 g)', 32, 0.8, 0),
  shrimp: f('Shrimp', '4 oz cooked (115 g)', 27, 0.3, 0),
  scallops: f('Scallops', '4 oz cooked (115 g)', 23, 0.1, 0),
  mussels: f('Mussels', '4 oz cooked meat (115 g)', 27, 0.9, 0),

  // Protein: eggs, dairy, powders, soy (no tofu or tempeh)
  egg: f('Egg', '1 large', 6, 1.6, 0),
  whites: f('Egg whites', '3 large (100 g)', 11, 0, 0),
  greek: f('Nonfat Greek yogurt', '¾ cup (170 g)', 17, 0.2, 0),
  cottage: f('Low-fat cottage cheese (1%)', '½ cup (113 g)', 14, 0.7, 0),
  skim: f('Skim milk', '1 cup', 8, 0.1, 0),
  soyMilk: f('Unsweetened soy milk', '1 cup', 7, 0.5, 0.3, { label: true }),
  whey: f('Whey protein isolate', '1 scoop (30 g)', 25, 0.3, 0, { label: true }),
  edamame: f('Edamame, shelled', '1 cup (155 g)', 18, 0.9, 1.5),

  // Your morning shake. Vega from its label (44 g scoop: 30 g protein, 1 g sat
  // fat, 2 g fiber, labelled gluten-free); the rest from typical labels.
  // Greens blends often contain barley or wheat grass.
  vega: f('Vega Performance Protein + Recovery, chocolate', '1 scoop (44 g)', 30, 1, 0.5),
  pbPowder: f('Peanut butter powder', '2 tbsp (12 g)', 6, 0.3, 0.2, { label: true }),
  collagen: f('Marine collagen peptides', '1 small scoop (about 4 g)', 3.5, 0, 0),
  greensPowder: f('Duckweed & greens superfood powder', '1 serving', 1.5, 0, 0.2, { label: true }),

  // Legumes (cooked)
  blackBeans: f('Black beans', '½ cup cooked', 7.6, 0.1, 2.4),
  whiteBeans: f('White beans (cannellini, navy)', '½ cup cooked', 8, 0.1, 2.2),
  kidneyBeans: f('Kidney beans', '½ cup cooked', 7.7, 0.1, 2),
  chickpeas: f('Chickpeas', '½ cup cooked', 7.3, 0.2, 1.3),
  lentils: f('Lentils (red, green or brown)', '½ cup cooked', 9, 0.1, 0.6),
  hummus: f('Hummus', '¼ cup', 4.7, 0.9, 0.6),
  roastedChickpeas: f('Roasted chickpeas', '⅓ cup (30 g)', 6, 0.4, 1, { label: true }),
  lentilPasta: f('Red lentil pasta (100% lentil)', '2 oz dry (56 g)', 13, 0.2, 1, { label: true }),

  // Grains and starches
  oats: f('Rolled oats (certified GF)', '½ cup dry (40 g)', 5, 0.5, 1.8, { label: true }),
  oatBran: f('Oat bran (certified GF)', '⅓ cup dry (33 g)', 5.7, 0.4, 2.2, { label: true }),
  quinoa: f('Quinoa', '¾ cup cooked', 6.2, 0.3, 0.4),
  brownRice: f('Brown rice', '¾ cup cooked', 4, 0.3, 0.2),
  sweetPotato: f('Sweet potato', '1 medium, baked', 2.6, 0.1, 1.8),
  potato: f('Potato, skin on', '1 medium', 4.3, 0.1, 1),
  gfBread: f('Seeded gluten-free bread', '1 slice', 3, 0.3, 0.5, { label: true }),
  cornTortillas: f('Corn tortillas (100% corn)', '2 small', 3, 0.2, 0.3, { label: true }),
  riceCakes: f('Plain rice cakes', '2', 1.5, 0.1, 0, { label: true }),

  // Fruit
  banana: f('Banana', '1 medium', 1.3, 0.1, 0.7),
  dates: f('Medjool dates', '2', 0.9, 0, 0.4),
  apple: f('Apple, skin on', '1 medium', 0.5, 0, 1),
  pear: f('Pear, skin on', '1 medium', 0.7, 0, 2),
  orange: f('Orange', '1 medium', 1.2, 0, 1.8),
  berries: f('Berries', '1 cup', 1, 0, 0.8),
  kiwi: f('Kiwi', '2', 2.2, 0, 1.4),
  prunes: f('Prunes', '¼ cup', 0.9, 0, 1.5),

  // Vegetables (cooked unless noted)
  brussels: f('Brussels sprouts', '1 cup cooked', 4, 0.1, 3),
  broccoli: f('Broccoli', '1 cup cooked', 3.7, 0.1, 2),
  carrots: f('Carrots', '1 cup cooked', 1.2, 0, 2),
  spinach: f('Spinach', '½ cup cooked or 2 cups raw', 2.7, 0, 0.5),
  kale: f('Kale', '1 cup cooked', 2.5, 0.1, 0.6),
  greens: f('Mixed salad greens', '2 cups raw', 1.5, 0, 0.4),
  asparagus: f('Asparagus', '6 spears', 2.2, 0, 0.7),
  greenBeans: f('Green beans', '1 cup cooked', 2, 0, 1),
  peppers: f('Bell pepper', '1 cup sliced', 1.5, 0, 0.5),
  tomato: f('Tomato', '1 medium', 1.1, 0, 0.2),
  cabbage: f('Cabbage slaw', '1 cup shredded', 1, 0, 0.5),
  peas: f('Green peas', '½ cup cooked', 4.3, 0.1, 1),
  avocado: f('Avocado', '¼ (50 g)', 1, 1.1, 1),

  // Seeds, nuts, fats, sauces
  psyllium: f('Psyllium husk', '1 tbsp (5 g)', 0, 0, 3.5),
  flax: f('Ground flaxseed', '1 tbsp', 1.3, 0.3, 0.6),
  chia: f('Chia seeds', '1 tbsp', 1.7, 0.4, 0.5),
  walnuts: f('Walnuts', '2 tbsp chopped (15 g)', 2.3, 0.9, 0.2),
  almonds: f('Almonds', '12 (15 g)', 3.2, 0.6, 0.2),
  almondButter: f('Almond butter', '1 tbsp', 3.4, 0.7, 0.3),
  tahini: f('Tahini', '1 tbsp', 2.6, 1.1, 0.3),
  oliveOil: f('Olive oil', '1 tsp', 0, 0.6, 0),
  marinara: f('Marinara sauce', '½ cup', 1.8, 0.3, 0.5, { label: true }),
  salsa: f('Salsa', '¼ cup', 0.6, 0, 0.2, { label: true }),
};
