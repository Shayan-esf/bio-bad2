import test from 'node:test';
import assert from 'node:assert/strict';
import { calorieRoutes } from '../modules/calories/routes.js';

function makeHarness() {
  const routes = calorieRoutes({
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
    },
    readBody: async req => req.body || {},
    readSession: () => ({ id: 'u_1' })
  });
  return routes;
}

test('GET /api/calorie/categories returns categories list', async () => {
  const routes = makeHarness();
  const res = {};
  await routes['GET /api/calorie/categories']({}, res);

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(Array.isArray(res.body.categories));
  assert.ok(res.body.categories.length >= 8);
  assert.ok(res.body.categories.some(c => c.id === 'fruits_salads'));
});

test('GET /api/calorie/foods returns complete foods list', async () => {
  const routes = makeHarness();
  const res = {};
  const req = { url: '/api/calorie/foods?limit=100' };
  await routes['GET /api/calorie/foods'](req, res);

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(Array.isArray(res.body.foods));
  assert.ok(res.body.total > 0);

  const salad = res.body.foods.find(f => f.id === 'salad_fasl');
  assert.ok(salad, 'salad_fasl must exist in dataset');
  assert.equal(salad.nameFa, 'سالاد فصل');
  assert.equal(salad.kcalPer100g, 25);
  assert.equal(salad.proteinPer100g, 1.0);
  assert.equal(salad.carbsPer100g, 5.0);
  assert.equal(salad.fatPer100g, 0.2);
  assert.equal(salad.fiberPer100g, 1.5);
  assert.equal(salad.sugarPer100g, 2.5);
  assert.equal(salad.sodiumPer100g, 120);
  assert.equal(salad.cholesterolPer100g, 0.0);

  // Micronutrients check
  assert.ok(salad.micronutrients);
  assert.equal(salad.micronutrients.gi, 15);
  assert.equal(salad.micronutrients.gl, 1);
  assert.equal(salad.micronutrients.gi_level, 'very_low');
  assert.equal(salad.micronutrients.calcium, 30);
  assert.equal(salad.micronutrients.potassium, 180);
});

test('GET /api/calorie/foods filters by query and category', async () => {
  const routes = makeHarness();

  // Search by query
  const resQ = {};
  await routes['GET /api/calorie/foods']({ url: '/api/calorie/foods?q=سالاد' }, resQ);
  assert.equal(resQ.status, 200);
  assert.ok(resQ.body.foods.length > 0);
  for (const f of resQ.body.foods) {
    assert.ok(f.nameFa.includes('سالاد') || (f.nameEn && f.nameEn.toLowerCase().includes('salad')));
  }

  // Filter by category
  const resCat = {};
  await routes['GET /api/calorie/foods']({ url: '/api/calorie/foods?category=stews_rice' }, resCat);
  assert.equal(resCat.status, 200);
  assert.ok(resCat.body.foods.length > 0);
  for (const f of resCat.body.foods) {
    assert.equal(f.category, 'stews_rice');
  }
});

test('GET /api/calorie/foods/{id} returns single food or 404', async () => {
  const routes = makeHarness();

  // Existing food
  const resFound = {};
  const reqFound = { foodId: 'salad_fasl' };
  await routes['GET /api/calorie/foods/{id}'](reqFound, resFound);
  assert.equal(resFound.status, 200);
  assert.equal(resFound.body.ok, true);
  assert.equal(resFound.body.food.nameFa, 'سالاد فصل');

  // Unknown food
  const resNotFound = {};
  const reqNotFound = { foodId: 'non_existent_dish_123' };
  await routes['GET /api/calorie/foods/{id}'](reqNotFound, resNotFound);
  assert.equal(resNotFound.status, 404);
  assert.equal(resNotFound.body.ok, false);
});

test('GET /api/calorie/foods loads Iranian CSV dataset with units', async () => {
  const routes = makeHarness();

  // Test total is > 15,000 items
  const res = {};
  await routes['GET /api/calorie/foods']({ url: '/api/calorie/foods?limit=10' }, res);
  assert.equal(res.status, 200);
  assert.ok(res.body.total > 15000, `Expected total > 15000, got ${res.body.total}`);

  // Test search for a specific item from CSV (e.g. دلمه کلم برگ id 2035)
  const resDolmeh = {};
  await routes['GET /api/calorie/foods']({ url: '/api/calorie/foods?q=دلمه کلم برگ' }, resDolmeh);
  assert.equal(resDolmeh.status, 200);
  assert.ok(resDolmeh.body.foods.length > 0);
  const dolmeh = resDolmeh.body.foods[0];
  assert.equal(dolmeh.nameFa, 'دلمه کلم برگ');
  assert.equal(dolmeh.kcalPer100g, 150);
  assert.ok(dolmeh.units && dolmeh.units.length > 0);
  assert.ok(dolmeh.units.some(u => u.labelFa === 'عدد' && u.gramEquivalent === 110));

  // Test GET by ID
  const resById = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2035' }, resById);
  assert.equal(resById.status, 200);
  assert.equal(resById.body.food.nameFa, 'دلمه کلم برگ');
});
