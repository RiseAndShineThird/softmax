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

/**
 * Look a barcode up in Open Food Facts (free, crowd-sourced; values can be missing or wrong).
 * Returns per-serving values when the product lists a serving, otherwise per 100 g.
 */
export async function lookupBarcode(code: string): Promise<Food | null> {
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
