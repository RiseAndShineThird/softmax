import type { Food } from './logic';

/** Typical values per serving. Estimates, not label data. */
const raw: [string, string, number, number, number, number][] = [
  ['Chicken breast, cooked', '4 oz', 187, 35, 0, 4],
  ['White rice, cooked', '1 cup', 205, 4, 45, 0.4],
  ['Large egg', '1 egg', 72, 6, 0.4, 5],
  ['Greek yogurt, nonfat', '170 g', 100, 17, 6, 0.7],
  ['Whey protein', '1 scoop', 120, 24, 3, 1.5],
  ['Rolled oats, dry', '1/2 cup', 150, 5, 27, 3],
  ['Banana', '1 medium', 105, 1.3, 27, 0.4],
  ['Peanut butter', '2 tbsp', 190, 7, 7, 16],
  ['Ground beef 90/10, raw', '4 oz', 200, 23, 0, 11],
  ['Salmon, cooked', '4 oz', 230, 23, 0, 14],
  ['Whole milk', '1 cup', 150, 8, 12, 8],
  ['Plain bagel', '1 bagel', 270, 10, 53, 1.5],
  ['Avocado', '1/2 fruit', 120, 1.5, 6, 11],
  ['Apple', '1 medium', 95, 0.5, 25, 0.3],
  ['Broccoli', '1 cup', 31, 2.5, 6, 0.3],
  ['Baked potato', '1 medium', 160, 4, 37, 0.2],
  ['Chicken burrito bowl', '1 bowl', 650, 50, 65, 20],
  ['Pasta, cooked', '1 cup', 220, 8, 43, 1.3],
];
export const FOOD_LIBRARY: Food[] = raw.map(([name, serving, cal, protein, carbs, fat]) => ({ name, serving, cal, protein, carbs, fat }));

const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : null);
const r1 = (n: number) => Math.round(n * 10) / 10;
/** "0012345678905" and "12345678905" are the same product: compare without leading zeros. */
const sameCode = (a: string, b: string) => a.replace(/^0+/, '') === b.replace(/^0+/, '');
const titleCase = (s: string) => s.toLowerCase().replace(/\b([a-z])/g, c => c.toUpperCase());

// ---------- USDA FoodData Central (manufacturer label data, US products) ----------
/**
 * USDA's free public DEMO_KEY allows about 30 lookups an hour, enough for testing.
 * For more, put your own free key in a file named `.env` in the project folder:
 *   EXPO_PUBLIC_USDA_KEY=your-key-here
 * (.env is never uploaded to GitHub.)
 */
const USDA_KEY = process.env.EXPO_PUBLIC_USDA_KEY || 'DEMO_KEY';

type UsdaNutrient = { nutrientId?: number; nutrientNumber?: string; nutrientName?: string; unitName?: string; value?: number };
type UsdaFood = {
  description?: string; brandName?: string; brandOwner?: string; gtinUpc?: string;
  servingSize?: number; servingSizeUnit?: string; householdServingFullText?: string;
  foodNutrients?: UsdaNutrient[];
};

/** Turn one USDA search result into a Food. USDA lists branded nutrients per 100 g/ml; convert to one serving. */
export function parseUsdaFood(f: UsdaFood, code: string): Food | null {
  const ns = f.foodNutrients ?? [];
  const find = (id: number, numStr: string) => {
    const n = ns.find(x => x.nutrientId === id || x.nutrientNumber === numStr);
    return n ? num(n.value) : null;
  };
  const kcal100 = find(1008, '208') ?? (() => {
    const e = ns.find(x => /energy/i.test(x.nutrientName ?? '') && /kcal/i.test(x.unitName ?? ''));
    return e ? num(e.value) : null;
  })();
  if (kcal100 == null) return null;
  const p100 = find(1003, '203') ?? 0, f100 = find(1004, '204') ?? 0, c100 = find(1005, '205') ?? 0;

  const unit = (f.servingSizeUnit ?? '').toLowerCase();
  const size = num(f.servingSize);
  const perServing = size != null && size > 0 && ['g', 'grm', 'ml', 'mlt'].includes(unit);
  const k = perServing ? size! / 100 : 1;
  const unitLabel = unit.startsWith('m') ? 'ml' : 'g';
  const serving = perServing
    ? (f.householdServingFullText ? `${f.householdServingFullText} (${size} ${unitLabel})` : `${size} ${unitLabel}`)
    : '100 g';
  const brand = f.brandName || f.brandOwner;
  const name = [brand && titleCase(brand), f.description && titleCase(f.description)].filter(Boolean).join(' ') || `Barcode ${code}`;
  return { name, barcode: code, serving, cal: Math.round(kcal100 * k), protein: r1(p100 * k), carbs: r1(c100 * k), fat: r1(f100 * k) };
}

async function lookupUsda(code: string): Promise<Food | null> {
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(USDA_KEY)}&dataType=Branded&pageSize=10&query=${encodeURIComponent(code)}`;
  const res = await fetch(url);
  if (!res.ok) return null; // includes 429 when the hourly limit is used up
  const data = await res.json();
  const foods: UsdaFood[] = data.foods ?? [];
  const match = foods.find(f => f.gtinUpc && sameCode(f.gtinUpc, code));
  return match ? parseUsdaFood(match, code) : null;
}

// ---------- Open Food Facts (crowd-sourced, worldwide) ----------
async function lookupOpenFoodFacts(code: string): Promise<Food | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,serving_size,nutriments`;
  const res = await fetch(url, { headers: { 'User-Agent': 'softmax/0.1 (iOS app prototype)' } });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.status !== 1 || !data.product) return null;
  const p = data.product;
  const n = p.nutriments ?? {};
  const name = [p.brands?.split(',')[0]?.trim(), p.product_name?.trim()].filter(Boolean).join(' ') || `Barcode ${code}`;
  const perServing = num(n['energy-kcal_serving']);
  if (perServing != null) {
    return {
      name, barcode: code, serving: p.serving_size || '1 serving',
      cal: Math.round(perServing),
      protein: num(n.proteins_serving) ?? 0,
      carbs: num(n.carbohydrates_serving) ?? 0,
      fat: num(n.fat_serving) ?? 0,
    };
  }
  const per100 = num(n['energy-kcal_100g']);
  if (per100 == null) return null;
  return {
    name, barcode: code, serving: '100 g',
    cal: Math.round(per100),
    protein: num(n.proteins_100g) ?? 0,
    carbs: num(n.carbohydrates_100g) ?? 0,
    fat: num(n.fat_100g) ?? 0,
  };
}

export type LookupResult = { food: Food; source: 'USDA' | 'Open Food Facts' } | null;

/**
 * Look a barcode up: USDA first (label data from manufacturers), then Open Food Facts.
 * A source that errors or is rate-limited is skipped, not fatal.
 */
export async function lookupBarcode(code: string): Promise<LookupResult> {
  let anyWorked = false;
  for (const [source, fn] of [['USDA', lookupUsda], ['Open Food Facts', lookupOpenFoodFacts]] as const) {
    try {
      const food = await fn(code);
      anyWorked = true;
      if (food) return { food, source };
    } catch {
      // network problem with this source; try the next one
    }
  }
  if (!anyWorked) throw new Error('offline');
  return null;
}
