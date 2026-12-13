// The guidance: what each meal is for, the daily basics, and easy swaps.

// ---------- meals of the day ----------

/** Each meal: what to aim for and a few tips. */
export const SLOTS = {
  breakfast: {
    label: 'Breakfast',
    aim: '~30 g protein · start the soluble fiber early',
    tips: [
      'Eat within an hour or so of waking.',
      'Oats, oat bran, psyllium, chia and pears get soluble fiber in before lunch.',
      'One egg yolk is plenty: make the rest whites.',
    ],
  },
  pre: {
    label: 'Before training',
    aim: '~30 g carbs + 10–15 g protein, 30–60 min before',
    tips: [
      'Don’t train fasted, especially hard sessions.',
      'Keep fat and fiber low so your stomach is settled.',
      'Less than 30 minutes to go? A banana or a latte is enough.',
    ],
  },
  post: {
    label: 'After training',
    aim: '25–30 g protein + carbs, within 30–45 min',
    tips: [
      'Whey isolate is the fastest option.',
      'If a meal is due anyway, make that meal your refuel.',
      'Hard sessions matter most: don’t skip it after intervals or heavy lifting.',
    ],
  },
  lunch: {
    label: 'Lunch',
    aim: '~30 g protein · add a legume',
    tips: [
      'Beans and lentils are the easiest soluble fiber there is.',
      'Fish at lunch counts toward your fatty fish for the week.',
      'Dress with olive oil and lemon instead of creamy dressings or cheese.',
    ],
  },
  snack: {
    label: 'Snack',
    aim: '15–20 g protein · bridge a 3–4 hour gap',
    tips: [
      'Pair protein with fruit for fiber: pear, apple, orange, kiwi.',
      'Before bed, Greek yogurt or cottage cheese gives you slow protein overnight.',
      'Most protein bars are high in sat fat (palm oil): check the label.',
    ],
  },
  dinner: {
    label: 'Dinner',
    aim: '~30 g protein · your best slot for fatty fish',
    tips: [
      'Salmon, sardines, trout and mackerel are the omega-3 fish.',
      'Half the plate vegetables: Brussels sprouts, broccoli and carrots are high in soluble fiber.',
      'Roast with olive oil, not butter.',
    ],
  },
};

// ---------- order and the basics ----------

/** The meals, in the order they're shown, and the default for each time of day. */
export const SLOT_ORDER = ['breakfast', 'lunch', 'dinner', 'snack', 'pre', 'post'];

export function slotForHour(h) {
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 17) return 'snack';
  return 'dinner';
}

/** The daily basics: each target and why it matters, in plain words. */
export const BASICS = [
  ['Protein', '1.4–2.2 g per kg a day', 'Muscle, recovery and bone. Spread it out: about 30 g every 3–4 hours.'],
  ['Saturated fat', '13 g or less a day', 'The biggest food lever on ApoB. Mostly from cheese, butter, cream, coconut, fatty dairy, baked goods and many protein bars.'],
  ['Soluble fiber', '10 g or more a day', 'Binds cholesterol-rich bile in the gut, which lowers LDL and ApoB. Beans, oats, psyllium, Brussels sprouts, pears.'],
  ['Fatty fish', '2 servings a week', 'Omega-3s (EPA and DHA) for your heart and inflammation (hs-CRP). A serving is about 3 oz (85 g): salmon, sardines, trout, mackerel.'],
  ['Training', 'Fed, then refuel', 'Don’t train fasted. Eat something with carbs beforehand, and 25–30 g protein within 30–45 minutes after.'],
];

// ---------- swaps ----------

/** Higher sat fat → lower sat fat, with roughly how much it saves. */
export const SWAPS = [
  ['Butter (1 tbsp)', 'Olive oil (1 tbsp)', 'about 5 g less'],
  ['Cheese on a salad (1 oz)', 'Avocado or hummus', 'about 4 g less'],
  ['Full-fat yogurt (1 cup)', 'Nonfat Greek yogurt', 'about 5 g less'],
  ['Cream or cheese sauce', 'Marinara, or yogurt with lemon and herbs', '5–10 g less'],
  ['Coconut-milk curry', 'Tomato-based curry, yogurt stirred in off the heat', '10+ g less'],
  ['Palm-oil protein bar', 'Whey shake + a piece of fruit', '3–5 g less'],
  ['3 whole eggs', '1 egg + egg whites', 'about 3 g less'],
  ['Sour cream', 'Nonfat Greek yogurt', 'about 3 g less per ¼ cup'],
  ['Pastry or muffin', 'Overnight oat bran or oats with whey', '5–10 g less'],
  ['Fried fish', 'Baked or pan-seared fish', 'varies; often 3+ g less'],
];

export const DISCLAIMER = 'Ideas and estimates, not medical advice. Numbers come from USDA data and published soluble-fiber tables; brands and cooking change them. Your doctor sets your targets.';
