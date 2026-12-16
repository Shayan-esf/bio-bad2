/* HTTP routes for the Recipes module (Catalog, Search, Scaling, Live Preview, and User Custom Recipes).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import { loadCompleteFoodDatabase } from '../calories/csv-parse.js';
import {
  RECIPE_CATEGORIES,
  DIET_TAGS,
  computeRecipeNutrition,
  scaleRecipe
} from './engine.js';
import {
  searchRecipes,
  getRecipeById,
  toRecipeDetail
} from './index.js';
import {
  validateRecipePayload,
  loadUserRecipes,
  loadUserFavoriteIds,
  toggleUserFavorite,
  createUserRecipe,
  updateUserRecipe,
  deleteUserRecipe
} from './store.js';
import { log } from '../../kernel/log.js';

function parseCsvList(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function parseOptionalPositive(raw) {
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function safeReadUserId(readSession, req) {
  try {
    const sess = typeof readSession === 'function' ? readSession(req) : null;
    return sess?.id || sess?.uid || null;
  } catch {
    return null;
  }
}

export function recipeRoutes({ json, readBody, readSession }) {
  return {
    'GET /api/recipes/categories': async (req, res) => {
      return json(res, 200, {
        ok: true,
        categories: RECIPE_CATEGORIES,
        dietTags: DIET_TAGS
      });
    },

    'GET /api/recipes': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://x');
        const uid = safeReadUserId(readSession, req);
        const scope = (url.searchParams.get('scope') || 'all').trim();
        const userRecipes = uid && scope !== 'catalog' ? loadUserRecipes(uid) : [];
        const favoritesOnly = url.searchParams.get('favoritesOnly') === 'true';
        const localIds = favoritesOnly ? parseCsvList(url.searchParams.get('localFavorites')) : [];
        const saved = uid ? loadUserFavoriteIds(uid) : null;
        const favoriteIds = localIds.length ? new Set([...(saved || []), ...localIds]) : saved;

        const result = searchRecipes(
          {
            q: (url.searchParams.get('q') || '').trim(),
            category: (url.searchParams.get('category') || 'all').trim(),
            subcatFa: (url.searchParams.get('subcatFa') || '').trim(),
            dietTag: (url.searchParams.get('dietTag') || '').trim(),
            hasSteps: url.searchParams.get('hasSteps') === 'true',
            favoritesOnly,
            maxMinutes: parseOptionalPositive(url.searchParams.get('maxMinutes')),
            maxKcal: parseOptionalPositive(url.searchParams.get('maxKcal')),
            minProtein: parseFloat(url.searchParams.get('minProtein')) || 0,
            excludeAllergens: parseCsvList(url.searchParams.get('excludeAllergens')),
            includeIngredients: parseCsvList(url.searchParams.get('includeIngredients')),
            scope,
            sortBy: (url.searchParams.get('sortBy') || '').trim(),
            limit: Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10))),
            offset: Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10))
          },
          userRecipes,
          favoriteIds
        );

        if (!uid && !favoritesOnly && result.etag && typeof res.setHeader === 'function') {
          res.setHeader('ETag', result.etag);
          res.setHeader('Cache-Control', 'public, max-age=300');
        } else if (typeof res.setHeader === 'function') {
          res.setHeader('Cache-Control', 'private, no-store');
        }

        return json(res, 200, {
          ok: true,
          total: result.total,
          count: result.count,
          recipes: url.searchParams.get('view') === 'cards'
            ? result.recipes.map(({ id, titleFa, category, subcatFa, image, owner, isFavorite, hasSteps, totalMinutes, perServing }) => ({
                id, titleFa, category, subcatFa, image, owner, isFavorite, hasSteps, totalMinutes,
                perServing: { kcal: perServing.kcal, protein: perServing.protein }
              }))
            : result.recipes
        });
      } catch (err) {
        log.error('[recipes-routes] GET /api/recipes error:', err);
        return json(res, 500, { ok: false, error: 'خطا در بارگذاری فهرست دستور پخت‌ها' });
      }
    },

    'GET /api/recipes/{id}': async (req, res) => {
      try {
        const uid = safeReadUserId(readSession, req);
        const userRecipes = uid ? loadUserRecipes(uid) : [];
        const favoriteIds = uid ? loadUserFavoriteIds(uid) : null;
        const found = getRecipeById(req.recipeId, userRecipes);
        if (!found) {
          return json(res, 404, { ok: false, error: 'دستور پخت مورد نظر یافت نشد.' });
        }

        const url = new URL(req.url || '/', 'http://x');
        const servings = parseOptionalPositive(url.searchParams.get('servings'));
        const targetGrams = parseOptionalPositive(url.searchParams.get('targetGrams'));
        const targetKcal = parseOptionalPositive(url.searchParams.get('targetKcal'));
        const targetProtein = parseOptionalPositive(url.searchParams.get('targetProtein'));

        const hasScaleQuery = servings != null || targetGrams != null || targetKcal != null || targetProtein != null;
        const scaled = hasScaleQuery
          ? scaleRecipe(found, { servings, targetGrams, targetKcal, targetProtein })
          : null;

        return json(res, 200, {
          ok: true,
          recipe: toRecipeDetail(found, favoriteIds),
          ...(scaled ? { scaled } : {})
        });
      } catch (err) {
        log.error('[recipes-routes] GET /api/recipes/{id} error:', err);
        return json(res, 500, { ok: false, error: 'خطا در خواندن دستور پخت' });
      }
    },

    'POST /api/recipes/{id}/scale': async (req, res) => {
      try {
        const uid = safeReadUserId(readSession, req);
        const userRecipes = uid ? loadUserRecipes(uid) : [];
        const found = getRecipeById(req.recipeId, userRecipes);
        if (!found) {
          return json(res, 404, { ok: false, error: 'دستور پخت مورد نظر یافت نشد.' });
        }

        const body = (await readBody(req)) || {};
        const scaled = scaleRecipe(found, {
          servings: parseOptionalPositive(body.servings),
          targetGrams: parseOptionalPositive(body.targetGrams),
          targetKcal: parseOptionalPositive(body.targetKcal),
          targetProtein: parseOptionalPositive(body.targetProtein)
        });

        return json(res, 200, { ok: true, scaled });
      } catch (err) {
        log.error('[recipes-routes] POST /api/recipes/{id}/scale error:', err);
        return json(res, 500, { ok: false, error: 'خطا در مقیاس‌بندی دستور پخت' });
      }
    },

    'POST /api/recipes/{id}/favorite': async (req, res) => {
      try {
        const uid = safeReadUserId(readSession, req);
        if (!uid) {
          return json(res, 401, { ok: false, error: 'برای نشان کردن دستور پخت ابتدا وارد حساب شوید.' });
        }

        const userRecipes = loadUserRecipes(uid);
        const found = getRecipeById(req.recipeId, userRecipes);
        if (!found) {
          return json(res, 404, { ok: false, error: 'دستور پخت مورد نظر یافت نشد.' });
        }

        const body = (await readBody(req)) || {};
        const explicitState = typeof body.favorite === 'boolean' ? body.favorite : null;
        const result = toggleUserFavorite(uid, found.id, explicitState);
        return json(res, 200, { ok: true, ...result });
      } catch (err) {
        log.error('[recipes-routes] POST /api/recipes/{id}/favorite error:', err);
        return json(res, err.status || 500, { ok: false, error: err.message || 'خطا در ذخیرهٔ علاقه‌مندی' });
      }
    },

    'POST /api/recipes/preview': async (req, res) => {
      try {
        const body = (await readBody(req)) || {};
        const draft = {
          titleFa: body.titleFa || 'پیش‌نمایش دستور پخت',
          servings: body.servings ?? 1,
          yieldFactor: body.yieldFactor ?? 1,
          ingredients: body.ingredients
        };
        const check = validateRecipePayload(draft);
        if (!check.ok) {
          return json(res, 400, { ok: false, error: check.error });
        }

        const { map: foodMap } = loadCompleteFoodDatabase();
        const computed = computeRecipeNutrition({ id: 'preview', ...check.value, owner: 'preview' }, foodMap);
        return json(res, 200, {
          ok: true,
          preview: {
            servings: computed.servings,
            yieldGrams: computed.yieldGrams,
            ingredients: computed.ingredients,
            nutrition: computed.nutrition,
            proteinEnergyRatio: computed.proteinEnergyRatio,
            isHighProtein: computed.isHighProtein,
            micronutrientCoverage: computed.micronutrientCoverage
          }
        });
      } catch (err) {
        log.error('[recipes-routes] POST /api/recipes/preview error:', err);
        return json(res, 500, { ok: false, error: 'خطا در محاسبهٔ ارزش غذایی پیش‌نمایش' });
      }
    },

    'POST /api/recipes': async (req, res) => {
      try {
        const uid = safeReadUserId(readSession, req);
        if (!uid) {
          return json(res, 401, { ok: false, error: 'برای ثبت دستور پخت شخصی ابتدا وارد حساب شوید.' });
        }

        const body = await readBody(req);
        const check = validateRecipePayload(body);
        if (!check.ok) {
          return json(res, 400, { ok: false, error: check.error });
        }

        const created = createUserRecipe(uid, check.value);
        return json(res, 201, { ok: true, recipe: toRecipeDetail(created) });
      } catch (err) {
        log.error('[recipes-routes] POST /api/recipes error:', err);
        return json(res, err.status || 500, { ok: false, error: err.message || 'خطا در ذخیرهٔ دستور پخت' });
      }
    },

    'PUT /api/recipes/{id}': async (req, res) => {
      try {
        const uid = safeReadUserId(readSession, req);
        if (!uid) {
          return json(res, 401, { ok: false, error: 'ابتدا وارد حساب شوید.' });
        }

        const body = await readBody(req);
        const check = validateRecipePayload(body);
        if (!check.ok) {
          return json(res, 400, { ok: false, error: check.error });
        }

        const updated = updateUserRecipe(uid, req.recipeId, check.value);
        if (!updated) {
          return json(res, 404, { ok: false, error: 'دستور پخت شخصی مورد نظر یافت نشد.' });
        }

        return json(res, 200, { ok: true, recipe: toRecipeDetail(updated) });
      } catch (err) {
        log.error('[recipes-routes] PUT /api/recipes/{id} error:', err);
        return json(res, 500, { ok: false, error: 'خطا در ویرایش دستور پخت' });
      }
    },

    'DELETE /api/recipes/{id}': async (req, res) => {
      try {
        const uid = safeReadUserId(readSession, req);
        if (!uid) {
          return json(res, 401, { ok: false, error: 'ابتدا وارد حساب شوید.' });
        }

        const deleted = deleteUserRecipe(uid, req.recipeId);
        if (!deleted) {
          return json(res, 404, { ok: false, error: 'دستور پخت شخصی مورد نظر یافت نشد.' });
        }

        return json(res, 200, { ok: true, deletedId: req.recipeId });
      } catch (err) {
        log.error('[recipes-routes] DELETE /api/recipes/{id} error:', err);
        return json(res, 500, { ok: false, error: 'خطا در حذف دستور پخت' });
      }
    }
  };
}
