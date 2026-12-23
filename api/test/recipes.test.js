import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { recipeRoutes } from '../modules/recipes/routes.js';
import { loadRecipeCatalog, searchRecipes } from '../modules/recipes/index.js';
import { scaleRecipe } from '../modules/recipes/engine.js';
import { invalidateUserRecipesCache } from '../modules/recipes/store.js';
import { resolveRoute } from '../kernel/router.js';
import { nutritionIntents } from '../modules/assistant/local/nutrition-intents.js';
import { dataDir } from '../kernel/config.js';

function makeHarness(uid = 'test_recipes_user_1') {
  const routes = recipeRoutes({
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
    },
    readBody: async req => req.body || {},
    readSession: () => (uid ? { id: uid } : null)
  });
  return routes;
}

function makeRes() {
  const headers = {};
  return {
    headers,
    setHeader(k, v) { headers[k] = v; }
  };
}

test('router resolves literal and parameterized /api/recipes routes without collision', () => {
  assert.deepEqual(resolveRoute('GET', '/api/recipes/categories'), {
    key: 'GET /api/recipes/categories',
    params: null
  });
  assert.deepEqual(resolveRoute('POST', '/api/recipes/preview'), {
    key: 'POST /api/recipes/preview',
    params: null
  });
  assert.deepEqual(resolveRoute('GET', '/api/recipes/rec_ghormeh_sabzi'), {
    key: 'GET /api/recipes/{id}',
    params: { recipeId: 'rec_ghormeh_sabzi' }
  });
  assert.deepEqual(resolveRoute('POST', '/api/recipes/rec_ghormeh_sabzi/scale'), {
    key: 'POST /api/recipes/{id}/scale',
    params: { recipeId: 'rec_ghormeh_sabzi' }
  });
  assert.deepEqual(resolveRoute('POST', '/api/recipes/rec_ghormeh_sabzi/favorite'), {
    key: 'POST /api/recipes/{id}/favorite',
    params: { recipeId: 'rec_ghormeh_sabzi' }
  });
});

test('curated + imported recipe catalog resolves 100% of ingredients with strong micronutrient coverage', () => {
  const catalog = loadRecipeCatalog();
  assert.ok(catalog.list.length >= 1000, `Expected >= 1000 recipes, got ${catalog.list.length}`);

  let curatedCount = 0;
  let totalIng = 0;
  let totalCovered = 0;

  for (const r of catalog.list) {
    assert.equal(r.micronutrientCoverage.unresolvedIngredients, 0, `${r.id} has unresolved ingredients`);
    assert.ok(r.nutrition.perServing.kcal > 0, `${r.id} must have kcal > 0`);
    totalIng += r.micronutrientCoverage.totalIngredients;
    totalCovered += r.micronutrientCoverage.coveredIngredients;

    if (r.source !== 'persian_cooking_mit') {
      curatedCount += 1;
      assert.equal(
        r.micronutrientCoverage.ratio,
        1,
        `${r.id} expected 100% micronutrient coverage, got ${r.micronutrientCoverage.coveredIngredients}/${r.micronutrientCoverage.totalIngredients}`
      );
      assert.ok(r.nutrition.perServing.micronutrients.iron != null, `${r.id} must have iron`);
      assert.ok(r.nutrition.perServing.micronutrients.folate != null, `${r.id} must have folate`);
    }
  }

  assert.equal(curatedCount, 50);
  assert.ok(totalCovered / totalIng >= 0.75, `Expected >= 75% overall ingredient micronutrient coverage, got ${(totalCovered / totalIng).toFixed(3)}`);
});

test('GET /api/recipes supports search, category, dietTag, allergen exclusion, fridge ingredients, sort & ETag', async () => {
  const routes = makeHarness(null);

  // Full catalog + ETag
  const resAll = makeRes();
  await routes['GET /api/recipes']({ url: '/api/recipes?scope=catalog' }, resAll);
  assert.equal(resAll.status, 200);
  assert.equal(resAll.body.ok, true);
  assert.ok(resAll.body.total >= 18);
  assert.equal(resAll.headers['Cache-Control'], 'private, no-store');

  // Search by Persian query
  const resQ = makeRes();
  await routes['GET /api/recipes']({ url: '/api/recipes?q=سالمون' }, resQ);
  assert.equal(resQ.status, 200);
  assert.ok(resQ.body.recipes.some(r => r.id === 'rec_salmon_broccoli_rice'));

  // Filter by dietTag=vegan
  const resVegan = makeRes();
  await routes['GET /api/recipes']({ url: '/api/recipes?dietTag=vegan' }, resVegan);
  assert.equal(resVegan.status, 200);
  assert.ok(resVegan.body.recipes.length >= 3);
  for (const r of resVegan.body.recipes) {
    assert.ok(r.dietTags.includes('vegan'));
  }

  // Exclude allergens (dairy, fish)
  const resNoAllergens = makeRes();
  await routes['GET /api/recipes']({ url: '/api/recipes?excludeAllergens=dairy,fish' }, resNoAllergens);
  assert.equal(resNoAllergens.status, 200);
  for (const r of resNoAllergens.body.recipes) {
    assert.ok(!r.allergens.includes('dairy'));
    assert.ok(!r.allergens.includes('fish'));
  }

  // "What's in my fridge" ingredient filter
  const resFridge = makeRes();
  await routes['GET /api/recipes']({ url: '/api/recipes?includeIngredients=توت فرنگی,چیا' }, resFridge);
  assert.equal(resFridge.status, 200);
  assert.ok(resFridge.body.recipes.length >= 2);

  // Sort by protein_desc
  const resSort = makeRes();
  await routes['GET /api/recipes']({ url: '/api/recipes?sortBy=protein_desc' }, resSort);
  assert.equal(resSort.status, 200);
  for (let i = 1; i < resSort.body.recipes.length; i++) {
    assert.ok(resSort.body.recipes[i - 1].perServing.protein >= resSort.body.recipes[i].perServing.protein);
  }
});

test('POST /api/recipes/{id}/scale supports servings, targetGrams, targetKcal, and targetProtein modes', async () => {
  const routes = makeHarness(null);

  // 1. Scale by servings (4 -> 2 halves batch)
  const resServ = makeRes();
  await routes['POST /api/recipes/{id}/scale']({ recipeId: 'rec_ghormeh_sabzi', body: { servings: 2 } }, resServ);
  assert.equal(resServ.status, 200);
  assert.equal(resServ.body.scaled.mode, 'servings');
  assert.equal(resServ.body.scaled.scaleFactor, 0.5);
  assert.equal(resServ.body.scaled.targetServings, 2);
  assert.equal(resServ.body.scaled.ingredients[0].grams, 160); // 320g * 0.5
  assert.ok(resServ.body.scaled.logEntry.micronutrients.iron > 0);

  // 2. Scale by targetKcal
  const resKcal = makeRes();
  await routes['POST /api/recipes/{id}/scale']({ recipeId: 'rec_chicken_quinoa_bowl', body: { targetKcal: 600 } }, resKcal);
  assert.equal(resKcal.status, 200);
  assert.equal(resKcal.body.scaled.mode, 'targetKcal');
  assert.ok(Math.abs(resKcal.body.scaled.nutrition.kcal - 600) <= 5);

  // 3. Scale by targetProtein
  const resProt = makeRes();
  await routes['POST /api/recipes/{id}/scale']({ recipeId: 'rec_chicken_quinoa_bowl', body: { targetProtein: 45 } }, resProt);
  assert.equal(resProt.status, 200);
  assert.equal(resProt.body.scaled.mode, 'targetProtein');
  assert.ok(Math.abs(resProt.body.scaled.nutrition.protein - 45) <= 0.5);

  // 4. Scale by targetGrams via GET query param
  const resGrams = makeRes();
  await routes['GET /api/recipes/{id}']({ recipeId: 'rec_adasi_traditional', url: '/api/recipes/rec_adasi_traditional?targetGrams=300' }, resGrams);
  assert.equal(resGrams.status, 200);
  assert.equal(resGrams.body.scaled.mode, 'targetGrams');
  assert.ok(Math.abs(resGrams.body.scaled.yieldGrams - 300) <= 2);
});

test('POST /api/recipes/preview preserves null vs 0 for unverified ingredients', async () => {
  const routes = makeHarness(null);
  const res = makeRes();
  await routes['POST /api/recipes/preview']({
    body: {
      servings: 1,
      ingredients: [{ foodId: 'f_2037', grams: 200 }] // خورشت چغرتمه (گیلانی) (no micronutrient sidecar)
    }
  }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.preview.micronutrientCoverage.coveredIngredients, 0);
  assert.strictEqual(res.body.preview.nutrition.perServing.cholesterol, null);
  assert.strictEqual(res.body.preview.nutrition.perServing.micronutrients.iron, null);
  assert.strictEqual(res.body.preview.nutrition.perServing.micronutrients.vitamin_d, null);
});

test('User custom recipes CRUD (POST, GET scope=mine, PUT, DELETE) & 401 auth guard', async () => {
  const testUid = `test_rec_${Date.now()}`;
  const recipeFile = path.join(dataDir(), `recipes-${testUid}.json`);

  try {
    // 401 when unauthenticated
    const anonRoutes = makeHarness(null);
    const resUnauth = makeRes();
    await anonRoutes['POST /api/recipes']({
      body: { titleFa: 'شیک تست', servings: 1, ingredients: [{ foodId: '2606', grams: 100 }] }
    }, resUnauth);
    assert.equal(resUnauth.status, 401);

    // Authenticated CRUD
    const userRoutes = makeHarness(testUid);

    // Create
    const resCreate = makeRes();
    await userRoutes['POST /api/recipes']({
      body: {
        titleFa: 'شیک پروتئینی شخصی',
        servings: 1,
        category: 'shake',
        dietTags: ['high_protein', 'quick'],
        ingredients: [
          { foodId: '2612', grams: 250 },
          { foodId: '2606', grams: 100 },
          { foodId: '2040', grams: 80 }
        ]
      }
    }, resCreate);
    assert.equal(resCreate.status, 201);
    const createdId = resCreate.body.recipe.id;
    assert.ok(createdId.startsWith('urec_'));
    assert.equal(resCreate.body.recipe.micronutrientCoverage.ratio, 1);
    assert.ok(resCreate.body.recipe.nutrition.perServing.micronutrients.vitamin_c > 40);

    // List scope=mine
    const resMine = makeRes();
    await userRoutes['GET /api/recipes']({ url: '/api/recipes?scope=mine' }, resMine);
    assert.equal(resMine.status, 200);
    assert.equal(resMine.body.total, 1);
    assert.equal(resMine.body.recipes[0].id, createdId);

    // Update
    const resUpd = makeRes();
    await userRoutes['PUT /api/recipes/{id}']({
      recipeId: createdId,
      body: {
        titleFa: 'شیک پروتئینی شخصی ویرایش‌شده',
        servings: 2,
        category: 'shake',
        ingredients: [
          { foodId: '2612', grams: 500 },
          { foodId: '2606', grams: 200 }
        ]
      }
    }, resUpd);
    assert.equal(resUpd.status, 200);
    assert.equal(resUpd.body.recipe.titleFa, 'شیک پروتئینی شخصی ویرایش‌شده');
    assert.equal(resUpd.body.recipe.servings, 2);

    // Delete
    const resDel = makeRes();
    await userRoutes['DELETE /api/recipes/{id}']({ recipeId: createdId }, resDel);
    assert.equal(resDel.status, 200);
    assert.equal(resDel.body.deletedId, createdId);

    // Confirm deleted
    const resAfter = makeRes();
    await userRoutes['GET /api/recipes/{id}']({ recipeId: createdId, url: `/api/recipes/${createdId}` }, resAfter);
    assert.equal(resAfter.status, 404);
  } finally {
    invalidateUserRecipesCache(testUid);
    if (fs.existsSync(recipeFile)) fs.unlinkSync(recipeFile);
  }
});

test('performance: 100 warm search + scale operations across 1,248 recipes complete under 200ms', () => {
  const catalog = loadRecipeCatalog();
  const sample = catalog.list[0];

  const t0 = performance.now();
  for (let i = 0; i < 100; i++) {
    searchRecipes({ q: 'مرغ', dietTag: 'high_protein', sortBy: 'protein_desc' });
    scaleRecipe(sample, { targetKcal: 500 });
  }
  const elapsedMs = performance.now() - t0;
  assert.ok(elapsedMs < 200, `Expected 100 warm search+scale ops < 200ms, got ${elapsedMs.toFixed(2)}ms`);
});

test('POST /api/recipes/{id}/favorite, favoritesOnly, hasSteps, and subcatFa filters', async () => {
  const testUid = `test_fav_${Date.now()}`;
  const recipeFile = path.join(dataDir(), `recipes-${testUid}.json`);
  try {
    const routes = makeHarness(testUid);

    // Toggle favorite ON
    const resFavOn = makeRes();
    await routes['POST /api/recipes/{id}/favorite']({ recipeId: 'rec_ghormeh_sabzi', body: {} }, resFavOn);
    assert.equal(resFavOn.status, 200);
    assert.equal(resFavOn.body.isFavorite, true);
    assert.ok(resFavOn.body.favoriteIds.includes('rec_ghormeh_sabzi'));

    // Filter favoritesOnly=true
    const resFavList = makeRes();
    await routes['GET /api/recipes']({ url: '/api/recipes?favoritesOnly=true' }, resFavList);
    assert.equal(resFavList.status, 200);
    assert.equal(resFavList.body.total, 1);
    assert.equal(resFavList.body.recipes[0].id, 'rec_ghormeh_sabzi');
    assert.equal(resFavList.body.recipes[0].isFavorite, true);

    // Filter hasSteps=true returns all 50 curated + 880 enriched step-by-step recipes
    const resSteps = makeRes();
    await routes['GET /api/recipes']({ url: '/api/recipes?hasSteps=true' }, resSteps);
    assert.equal(resSteps.status, 200);
    assert.equal(resSteps.body.total, 930);
    for (const r of resSteps.body.recipes) {
      assert.equal(r.hasSteps, true);
    }

    // Filter by subcatFa from Persian_Cooking
    const resSubcat = makeRes();
    await routes['GET /api/recipes']({ url: '/api/recipes?subcatFa=خورش' }, resSubcat);
    assert.equal(resSubcat.status, 200);
    assert.ok(resSubcat.body.total > 10);

    // Toggle favorite OFF
    const resFavOff = makeRes();
    await routes['POST /api/recipes/{id}/favorite']({ recipeId: 'rec_ghormeh_sabzi', body: { favorite: false } }, resFavOff);
    assert.equal(resFavOff.status, 200);
    assert.equal(resFavOff.body.isFavorite, false);
  } finally {
    invalidateUserRecipesCache(testUid);
    if (fs.existsSync(recipeFile)) fs.unlinkSync(recipeFile);
  }
});

test('assistant nutritionIntents returns live recipe suggestions from catalog', () => {
  const ans = nutritionIntents('پیشنهاد شام پرپروتئین', {}, {});
  assert.ok(ans, 'Expected assistant reply for recipe suggestion');
  assert.equal(ans.action.route, '/recipes');
  assert.ok(ans.metrics.length >= 1);
  assert.ok(ans.reply.includes('کالری'));
});
