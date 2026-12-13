// Your targets: defaults, limits, checking saved data, and the daily basics
// worked out from them.

// ---------- defaults ----------

export const LB_PER_KG = 2.20462;

export const DEFAULT_SETTINGS = {
  weightKg: null,     // body weight: turns protein per kg into grams a day
  unit: 'lb',         // how weight is shown and typed
  proteinPerKg: 1.8,  // 1.4–2.2
  satFatMax: 13,      // g a day, a ceiling
  solFiberMin: 10,    // g a day, a floor
  fishPerWeek: 2,     // fatty fish servings
};

/** [min, max, step] for each target. */
export const LIMITS = {
  proteinPerKg: [1.4, 2.2, 0.1],
  satFatMax: [8, 20, 1],
  solFiberMin: [5, 20, 1],
  fishPerWeek: [1, 5, 1],
};

// ---------- loading ----------

function clamp(v, [lo, hi, step], fallback) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Number((Math.round(Math.min(hi, Math.max(lo, v)) / step) * step).toFixed(1));
}

/** Clean saved or imported settings: anything unreadable falls back to its default. */
export function normalizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const out = { ...DEFAULT_SETTINGS };
  if (typeof s.weightKg === 'number' && s.weightKg >= 30 && s.weightKg <= 250) out.weightKg = Math.round(s.weightKg * 10) / 10;
  if (s.unit === 'kg' || s.unit === 'lb') out.unit = s.unit;
  for (const k of Object.keys(LIMITS)) out[k] = clamp(s[k], LIMITS[k], DEFAULT_SETTINGS[k]);
  return out;
}

/** Weight as typed → kg, or null if it isn't a believable body weight. */
export function parseWeight(text, unit) {
  const n = parseFloat(String(text).replace(',', '.'));
  const kg = unit === 'kg' ? n : n / LB_PER_KG;
  return Number.isFinite(kg) && kg >= 30 && kg <= 250 ? Math.round(kg * 10) / 10 : null;
}

/** Weight to show in the field, in your unit. */
export function shownWeight(s) {
  if (!s.weightKg) return '';
  return s.unit === 'kg' ? String(s.weightKg) : String(Math.round(s.weightKg * LB_PER_KG));
}

// ---------- the daily basics ----------

/** Protein a day in grams, or null until a weight is set. */
export function proteinTarget(s) {
  return s.weightKg ? Math.round(s.weightKg * s.proteinPerKg) : null;
}

/** "126 g a day (1.8 g/kg)", or "1.8 g per kg a day" without a weight. */
export function proteinLine(s) {
  const g = proteinTarget(s);
  return g ? `${g} g a day (${s.proteinPerKg.toFixed(1)} g/kg)` : `${s.proteinPerKg.toFixed(1)} g per kg a day`;
}

/** Each daily target with your numbers, and why it matters. */
export function basics(s) {
  const g = proteinTarget(s);
  const perMeal = g ? `about ${Math.round(g / 4 / 5) * 5} g` : 'about 30 g';
  return [
    ['Protein', proteinLine(s), `Muscle, recovery and bone. Spread it out: ${perMeal} every 3–4 hours.`],
    ['Saturated fat', `${s.satFatMax} g or less a day`, 'The biggest food lever on ApoB. Mostly from cheese, butter, cream, coconut, fatty dairy, baked goods and many protein bars.'],
    ['Soluble fiber', `${s.solFiberMin} g or more a day`, 'Binds cholesterol-rich bile in the gut, which lowers LDL and ApoB. Beans, oats, psyllium, Brussels sprouts, pears.'],
    ['Fatty fish', `${s.fishPerWeek} serving${s.fishPerWeek === 1 ? '' : 's'} a week`, 'Omega-3s (EPA and DHA) for your heart and inflammation (hs-CRP). A serving is about 3 oz (85 g): salmon, sardines, trout, mackerel.'],
    ['Training', 'Fed, then refuel', 'Don’t train fasted. Eat something with carbs beforehand, and 25–30 g protein within 30–45 minutes after.'],
  ];
}
