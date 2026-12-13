// The guidance: what each meal is for, the day's targets, and easy swaps.

// ---------- meals of the day ----------

/** Each slot: what to aim for, protein in grams, and a few tips. */
export const SLOTS = {
  breakfast: {
    label: 'Breakfast',
    aim: '~30 g protein · start the soluble fiber early',
    protein: 30,
    tips: [
      'Eat within an hour or so of waking.',
      'Oats, oat bran, psyllium, chia and pears get soluble fiber in before lunch.',
      'One egg yolk is plenty: make the rest whites.',
    ],
  },
  pre: {
    label: 'Before training',
    aim: '~30 g carbs + 10–15 g protein, 30–60 min before',
    protein: 10,
    tips: [
      'Don’t train fasted, especially hard sessions.',
      'Keep fat and fiber low so your stomach is settled.',
      'Less than 30 minutes to go? A banana or a latte is enough.',
    ],
  },
  post: {
    label: 'After training',
    aim: '25–30 g protein + carbs, within 30–45 min',
    protein: 30,
    tips: [
      'Whey isolate is the fastest option.',
      'If a meal is due anyway, make that meal your refuel.',
      'Hard sessions matter most: don’t skip it after intervals or heavy lifting.',
    ],
  },
  lunch: {
    label: 'Lunch',
    aim: '~30 g protein · add a legume',
    protein: 30,
    tips: [
      'Beans and lentils are the easiest soluble fiber there is.',
      'Fish at lunch counts toward your fatty fish for the week.',
      'Dress with olive oil and lemon instead of creamy dressings or cheese.',
    ],
  },
  snack: {
    label: 'Snack',
    aim: '15–20 g protein · bridge a 3–4 hour gap',
    protein: 15,
    tips: [
      'Pair protein with fruit for fiber: pear, apple, orange, kiwi.',
      'Before bed, Greek yogurt or cottage cheese gives you slow protein overnight.',
      'Most protein bars are high in sat fat (palm oil): check the label.',
    ],
  },
  dinner: {
    label: 'Dinner',
    aim: '~30 g protein · your best slot for fatty fish',
    protein: 30,
    tips: [
      'Salmon, sardines, trout and mackerel are the omega-3 fish.',
      'Half the plate vegetables: Brussels sprouts, broccoli and carrots are high in soluble fiber.',
      'Roast with olive oil, not butter.',
    ],
  },
};

/**
 * The day's meals in order. On a training day, the meal next to the session
 * becomes "Before training" and the one after it becomes "After training"
 * (as: which meal it stands in for).
 */
export const SCHEDULES = {
  rest: [{ id: 'breakfast' }, { id: 'lunch' }, { id: 'snack' }, { id: 'dinner' }],
  morning: [{ id: 'pre' }, { id: 'post', as: 'breakfast' }, { id: 'lunch' }, { id: 'snack' }, { id: 'dinner' }],
  midday: [{ id: 'breakfast' }, { id: 'pre', as: 'snack' }, { id: 'post', as: 'lunch' }, { id: 'snack' }, { id: 'dinner' }],
  evening: [{ id: 'breakfast' }, { id: 'lunch' }, { id: 'pre', as: 'snack' }, { id: 'post', as: 'dinner' }],
};

export const TRAINING = [['rest', 'Rest'], ['morning', 'Morning'], ['midday', 'Midday'], ['evening', 'Evening']];

// ---------- the day ----------

/** Why each daily target matters, in plain words. */
export const WHY = {
  protein: 'Muscle, recovery and bone. Spread it out: about 30 g every 3–4 hours.',
  satFat: 'The biggest food lever on ApoB. Mostly from cheese, butter, cream, coconut, fatty dairy, baked goods and many protein bars.',
  solFiber: 'Binds cholesterol-rich bile in the gut, which lowers LDL and ApoB. Beans, oats, psyllium, Brussels sprouts, pears.',
  fish: 'Omega-3s (EPA and DHA) for your heart and inflammation (hs-CRP). A serving is about 3 oz (85 g).',
  training: 'Don’t train fasted. Eat something with carbs beforehand, and 25–30 g protein within 30–45 minutes after.',
};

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
