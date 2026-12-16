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

test('sidecar micronutrients: verified food merges 12 micronutrients with per-nutrient provenance', async () => {
  const routes = makeHarness();

  // f_2040: توت فرنگی (raw strawberries, USDA 167762)
  const res = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2040' }, res);
  assert.equal(res.status, 200);
  const f = res.body.food;

  // Original foods.csv fields remain intact
  assert.equal(f.nameFa, 'توت فرنگی');
  assert.equal(f.kcalPer100g, 33);

  // Verified 12 micronutrients (per 100g)
  assert.equal(f.micronutrients.iron, 0.41);
  assert.equal(f.micronutrients.calcium, 16);
  assert.equal(f.micronutrients.potassium, 153);
  assert.equal(f.micronutrients.vitamin_c, 58.8);
  assert.equal(f.micronutrients.folate, 24);
  // Real zero (0) preserved distinctly from null
  assert.strictEqual(f.micronutrients.vitamin_d, 0);
  assert.strictEqual(f.micronutrients.vitamin_b12, 0);
  assert.strictEqual(f.cholesterolPer100g, 0);

  // Phase 2 GI: clinically tested carb-bearing food gets verified Sydney GI; GL remains null per 100g (computed per serving)
  assert.strictEqual(f.micronutrients.gi, 40);
  assert.strictEqual(f.micronutrients.gl, null);
  assert.strictEqual(f.micronutrients.gi_level, 'low');
  assert.equal(f.micronutrientMeta.gi.source, 'sydney_gi_2021');
  assert.equal(f.micronutrientMeta.gi.basis, 'glucose_100');

  // Per-nutrient provenance metadata
  assert.ok(f.micronutrientMeta);
  assert.equal(f.micronutrientMeta.foodState, 'raw');
  assert.equal(f.micronutrientMeta.nutrients.vitamin_c.unit, 'mg');
  assert.equal(f.micronutrientMeta.nutrients.vitamin_c.basis, 'per_100g');
  assert.equal(f.micronutrientMeta.nutrients.vitamin_c.sourceId, '167762');
  assert.equal(f.micronutrientMeta.nutrients.vitamin_a.unit, 'mcg');
  assert.equal(f.micronutrientMeta.nutrients.folate.unit, 'mcg');
});

test('sidecar micronutrients: distinguishes raw vs cooked states cleanly', async () => {
  const routes = makeHarness();

  // هویج خام (f_4020) vs هویج پخته (f_3660)
  const resRaw = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_4020' }, resRaw);
  const resCooked = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_3660' }, resCooked);

  assert.equal(resRaw.body.food.micronutrientMeta.foodState, 'raw');
  assert.equal(resCooked.body.food.micronutrientMeta.foodState, 'boiled');
  assert.notEqual(
    resRaw.body.food.micronutrientMeta.nutrients.vitamin_c.sourceId,
    resCooked.body.food.micronutrientMeta.nutrients.vitamin_c.sourceId
  );
  assert.ok(resRaw.body.food.micronutrients.vitamin_c > resCooked.body.food.micronutrients.vitamin_c);

  // برنج قهوه ای خام (f_2390) vs برنج قهوه ای پخته (f_2113)
  const resRiceRaw = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2390' }, resRiceRaw);
  const resRiceCooked = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2113' }, resRiceCooked);

  assert.equal(resRiceRaw.body.food.micronutrientMeta.foodState, 'raw');
  assert.equal(resRiceCooked.body.food.micronutrientMeta.foodState, 'cooked');
  assert.ok(resRiceRaw.body.food.micronutrients.iron > resRiceCooked.body.food.micronutrients.iron);
});

test('sidecar micronutrients: unverified/compound food keeps null (never coerced to 0)', async () => {
  const routes = makeHarness();

  // f_2037: خورشت چغرتمه (گیلانی) (regional compound dish — not in sidecar)
  const res = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2037' }, res);
  assert.equal(res.status, 200);
  const f = res.body.food;

  assert.strictEqual(f.micronutrientMeta, null);
  assert.strictEqual(f.cholesterolPer100g, null);
  assert.strictEqual(f.micronutrients.iron, null);
  assert.strictEqual(f.micronutrients.vitamin_d, null);
  assert.strictEqual(f.micronutrients.vitamin_b12, null);
  assert.strictEqual(f.micronutrients.folate, null);
  assert.strictEqual(f.micronutrients.gi, null);
});

test('sidecar micronutrients: estimated branded & recipe-bridged foods carry isEstimated=true', async () => {
  const routes = makeHarness();

  // f_2098: شیر کم چرب پاکبان (brand_flavor_estimated -> isEstimated: true)
  const resBrand = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2098' }, resBrand);
  assert.equal(resBrand.status, 200);
  assert.equal(resBrand.body.food.micronutrientMeta.isEstimated, true);
  assert.ok(resBrand.body.food.micronutrients.calcium > 0);

  // f_2400: خورشت کرفس (recipe_fuzzy_estimated -> isEstimated: true)
  const resStew = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2400' }, resStew);
  assert.equal(resStew.status, 200);
  assert.equal(resStew.body.food.micronutrientMeta.isEstimated, true);
  assert.ok(resStew.body.food.micronutrients.iron > 0);
});

test('sidecar micronutrients: low-carb animal foods keep GI=null (never auto-assumed 0) and enrich curated JSONs', async () => {
  const routes = makeHarness();

  // f_2901: تخم مرغ پخته (low-carb animal food -> GI must remain null, while vitamin_d/b12/folate are populated)
  const resEgg = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'f_2901' }, resEgg);
  assert.equal(resEgg.status, 200);
  assert.strictEqual(resEgg.body.food.micronutrients.gi, null);
  assert.strictEqual(resEgg.body.food.micronutrients.gl, null);
  assert.ok(resEgg.body.food.micronutrients.vitamin_b12 > 0);
  assert.ok(resEgg.body.food.micronutrients.vitamin_d > 0);

  // high_protein_foods.json enrichment (hp_salmon)
  const resSalmon = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'hp_salmon' }, resSalmon);
  assert.equal(resSalmon.status, 200);
  assert.ok(resSalmon.body.food.micronutrients.vitamin_d > 0);
  assert.ok(resSalmon.body.food.micronutrients.vitamin_b12 > 0);
  assert.ok(resSalmon.body.food.micronutrientMeta);

  // foods.json enrichment (egg_whole_boiled keeps curated fields and gains vitamin_d/b12/folate)
  const resCuratedEgg = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'egg_whole_boiled' }, resCuratedEgg);
  assert.equal(resCuratedEgg.status, 200);
  assert.ok(resCuratedEgg.body.food.micronutrients.vitamin_d > 0);
  assert.ok(resCuratedEgg.body.food.micronutrients.vitamin_b12 > 0);
  assert.ok(resCuratedEgg.body.food.micronutrients.folate > 0);
});

test('recipes catalog merges into food search without duplicating existing foods.csv titles', async () => {
  const routes = makeHarness();

  // Unique recipe from recipes-catalog.json is searchable and has full micronutrients + serving unit
  const resUnique = {};
  await routes['GET /api/calorie/foods/{id}']({ foodId: 'recipe_rec_chicken_quinoa_bowl' }, resUnique);
  assert.equal(resUnique.status, 200);
  assert.equal(resUnique.body.food.source, 'کتابخانه دستور پخت');
  assert.equal(resUnique.body.food.defaultUnit, 'serving');
  assert.ok(resUnique.body.food.micronutrients.iron > 0);
  assert.equal(resUnique.body.food.micronutrientMeta.isEstimated, true);

  // Existing dish in foods.csv ("کوکو سبزی") is NOT duplicated by recipe_pc_800
  const resDupCheck = {};
  await routes['GET /api/calorie/foods']({ url: '/api/calorie/foods?q=کوکو سبزی&limit=50' }, resDupCheck);
  assert.equal(resDupCheck.status, 200);
  const exactKuku = resDupCheck.body.foods.filter(f => f.nameFa.trim() === 'کوکو سبزی');
  assert.equal(exactKuku.length, 1, `Expected exactly 1 exact 'کوکو سبزی', got ${exactKuku.length}`);
});
