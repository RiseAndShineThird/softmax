// Run with: npm test. Uses fake network responses shaped like the real USDA and Open Food Facts APIs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUsdaFood, lookupBarcode } from './foods.ts';

const usdaFood = {
  gtinUpc: '049000028911', description: 'COCA-COLA', brandOwner: 'The Coca-Cola Company',
  servingSize: 355, servingSizeUnit: 'ml', householdServingFullText: '1 can',
  foodNutrients: [
    { nutrientId: 1008, nutrientNumber: '208', nutrientName: 'Energy', unitName: 'KCAL', value: 39 },
    { nutrientId: 1003, nutrientNumber: '203', nutrientName: 'Protein', unitName: 'G', value: 0 },
    { nutrientId: 1004, nutrientNumber: '204', nutrientName: 'Total lipid (fat)', unitName: 'G', value: 0 },
    { nutrientId: 1005, nutrientNumber: '205', nutrientName: 'Carbohydrate, by difference', unitName: 'G', value: 10.99 },
  ],
};

test('USDA per-100 values become per-serving', () => {
  const f = parseUsdaFood(usdaFood, '0049000028911')!;
  assert.equal(f.name, 'The Coca-Cola Company Coca-Cola');
  assert.equal(f.serving, '1 can (355 ml)');
  assert.equal(f.cal, 138);
  assert.equal(f.carbs, 39);
});

const reply = (body: unknown, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response);

test('USDA match wins, leading zeros ignored', async () => {
  globalThis.fetch = (url: any) => String(url).includes('nal.usda.gov') ? reply({ foods: [usdaFood] }) : reply({ status: 0 });
  const r = await lookupBarcode('0049000028911');
  assert.equal(r?.source, 'USDA');
  assert.equal(r?.food.cal, 138);
});

test('falls back to Open Food Facts when USDA misses or is rate-limited', async () => {
  globalThis.fetch = (url: any) => String(url).includes('nal.usda.gov')
    ? reply({}, false)
    : reply({ status: 1, product: { product_name: 'Oat bar', brands: 'Acme', serving_size: '40 g', nutriments: { 'energy-kcal_serving': 180, proteins_serving: 10, carbohydrates_serving: 22, fat_serving: 6 } } });
  const r = await lookupBarcode('123');
  assert.equal(r?.source, 'Open Food Facts');
  assert.equal(r?.food.name, 'Acme Oat bar');
});

test('nothing found returns null; no network throws', async () => {
  globalThis.fetch = () => reply({ foods: [], status: 0 });
  assert.equal(await lookupBarcode('999'), null);
  globalThis.fetch = () => Promise.reject(new Error('offline'));
  await assert.rejects(lookupBarcode('999'));
});
