/* Per-user custom recipes store ("دستور پخت من") backed by atomic document storage
 * with a bounded in-memory LRU cache (max 256 users) for O(1) warm reads.
 */

import crypto from 'node:crypto';
import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { loadCompleteFoodDatabase } from '../calories/csv-parse.js';
import { computeRecipeNutrition } from './engine.js';
import { attachSearchMeta } from './index.js';

const MAX_RECIPES_PER_USER = 200;
const MAX_FAVORITES_PER_USER = 500;
const MAX_INGREDIENTS_PER_RECIPE = 50;
const MAX_STEPS_PER_RECIPE = 30;
const LRU_MAX_USERS = 256;

const store = createDocumentStore({
  dataDir: dataDir(),
  prefix: 'recipes',
  tag: 'recipes-store',
  shape: (value, uid, updatedAt) => ({
    version: 1,
    uid: String(uid || ''),
    recipes: Array.isArray(value?.recipes) ? value.recipes : [],
    favoriteIds: Array.isArray(value?.favoriteIds) ? value.favoriteIds.map(String) : [],
    updatedAt: updatedAt || value?.updatedAt || null
  })
});

// Bounded LRU cache: uid -> { recipes: [...], favoriteIds: Set<string> }
const userCache = new Map();

function cacheGet(uid) {
  const key = String(uid);
  if (!userCache.has(key)) return null;
  const val = userCache.get(key);
  userCache.delete(key);
  userCache.set(key, val);
  return val;
}

function cacheSet(uid, val) {
  const key = String(uid);
  if (userCache.has(key)) userCache.delete(key);
  userCache.set(key, val);
  if (userCache.size > LRU_MAX_USERS) {
    const oldest = userCache.keys().next().value;
    userCache.delete(oldest);
  }
}

export function invalidateUserRecipesCache(uid) {
  if (uid == null) {
    userCache.clear();
  } else {
    userCache.delete(String(uid));
  }
}

export function validateRecipePayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'بدنهٔ درخواست نامعتبر است.' };
  }
  const titleFa = String(body.titleFa || '').trim();
  if (titleFa.length < 2 || titleFa.length > 120) {
    return { ok: false, error: 'عنوان دستور پخت باید بین ۲ تا ۱۲۰ کاراکتر باشد.' };
  }

  const servings = Number(body.servings ?? 1);
  if (!Number.isFinite(servings) || servings < 0.25 || servings > 50) {
    return { ok: false, error: 'تعداد پرس باید بین ۰.۲۵ تا ۵۰ باشد.' };
  }

  const yieldFactor = body.yieldFactor != null ? Number(body.yieldFactor) : 1;
  if (!Number.isFinite(yieldFactor) || yieldFactor < 0.2 || yieldFactor > 3) {
    return { ok: false, error: 'ضریب بازده پخت باید بین ۰.۲ تا ۳ باشد.' };
  }

  const rawIngs = Array.isArray(body.ingredients) ? body.ingredients : [];
  if (rawIngs.length === 0 || rawIngs.length > MAX_INGREDIENTS_PER_RECIPE) {
    return { ok: false, error: `تعداد مواد اولیه باید بین ۱ تا ${MAX_INGREDIENTS_PER_RECIPE} مورد باشد.` };
  }

  const ingredients = [];
  for (const ing of rawIngs) {
    const foodId = String(ing?.foodId || '').trim();
    const grams = Number(ing?.grams);
    if (!foodId || !Number.isFinite(grams) || grams <= 0 || grams > 20000) {
      return { ok: false, error: 'هر مادهٔ اولیه باید دارای شناسهٔ غذا و وزن معتبر (گرم) باشد.' };
    }
    ingredients.push({
      foodId,
      grams: Number(grams.toFixed(1)),
      ...(ing.labelFa ? { labelFa: String(ing.labelFa).trim().slice(0, 120) } : {}),
      ...(ing.noteFa ? { noteFa: String(ing.noteFa).trim().slice(0, 120) } : {})
    });
  }

  const stepsFa = Array.isArray(body.stepsFa)
    ? body.stepsFa.map(s => String(s || '').trim()).filter(Boolean).slice(0, MAX_STEPS_PER_RECIPE)
    : [];

  const dietTags = Array.isArray(body.dietTags)
    ? body.dietTags.map(t => String(t || '').trim().toLowerCase()).filter(Boolean).slice(0, 12)
    : [];

  const allergens = Array.isArray(body.allergens)
    ? body.allergens.map(a => String(a || '').trim().toLowerCase()).filter(Boolean).slice(0, 12)
    : [];

  return {
    ok: true,
    value: {
      titleFa,
      titleEn: body.titleEn ? String(body.titleEn).trim().slice(0, 120) : null,
      descriptionFa: body.descriptionFa ? String(body.descriptionFa).trim().slice(0, 400) : '',
      category: String(body.category || 'fitness').trim().slice(0, 40),
      icon: body.icon ? String(body.icon).slice(0, 8) : '🍽️',
      image: body.image ? String(body.image).trim().slice(0, 500) : null,
      servings,
      yieldFactor,
      prepMinutes: Math.max(0, Math.min(600, Math.round(Number(body.prepMinutes) || 0))),
      cookMinutes: Math.max(0, Math.min(1440, Math.round(Number(body.cookMinutes) || 0))),
      difficulty: ['easy', 'medium', 'hard'].includes(body.difficulty) ? body.difficulty : 'easy',
      dietTags,
      allergens,
      ingredients,
      stepsFa
    }
  };
}

function loadUserEntry(uid) {
  if (!uid) return { recipes: [], favoriteIds: new Set() };
  const hit = cacheGet(uid);
  if (hit) return hit;

  const doc = store.load(uid) ?? store.empty(uid);
  const { map: foodMap } = loadCompleteFoodDatabase();
  const computed = doc.recipes.map(raw =>
    attachSearchMeta(computeRecipeNutrition({ ...raw, owner: 'user' }, foodMap))
  );
  const entry = {
    recipes: computed,
    favoriteIds: new Set(doc.favoriteIds || [])
  };
  cacheSet(uid, entry);
  return entry;
}

export function loadUserRecipes(uid) {
  return loadUserEntry(uid).recipes;
}

export function loadUserFavoriteIds(uid) {
  return loadUserEntry(uid).favoriteIds;
}

export function toggleUserFavorite(uid, recipeId, explicitState = null) {
  if (!uid || !recipeId) throw new Error('uid and recipeId required');
  const key = String(recipeId);
  const doc = store.load(uid) ?? store.empty(uid);
  const set = new Set(doc.favoriteIds || []);

  const shouldFavorite = typeof explicitState === 'boolean' ? explicitState : !set.has(key);
  if (shouldFavorite) {
    if (!set.has(key) && set.size >= MAX_FAVORITES_PER_USER) {
      const err = new Error(`حداکثر ${MAX_FAVORITES_PER_USER} دستور پخت محبوب مجاز است.`);
      err.status = 400;
      throw err;
    }
    set.add(key);
  } else {
    set.delete(key);
  }

  doc.favoriteIds = Array.from(set);
  store.save(uid, doc);
  invalidateUserRecipesCache(uid);

  return {
    recipeId: key,
    isFavorite: set.has(key),
    favoriteIds: doc.favoriteIds
  };
}

export function createUserRecipe(uid, payload) {
  if (!uid) throw new Error('uid required');
  const doc = store.load(uid) ?? store.empty(uid);
  if (doc.recipes.length >= MAX_RECIPES_PER_USER) {
    const err = new Error(`حداکثر ${MAX_RECIPES_PER_USER} دستور پخت شخصی مجاز است.`);
    err.status = 400;
    throw err;
  }

  const now = new Date().toISOString();
  const id = `urec_${crypto.randomBytes(6).toString('hex')}`;
  const rawRecord = {
    id,
    ...payload,
    owner: 'user',
    createdAt: now,
    updatedAt: now
  };

  doc.recipes.unshift(rawRecord);
  store.save(uid, doc);
  invalidateUserRecipesCache(uid);

  const { map: foodMap } = loadCompleteFoodDatabase();
  return attachSearchMeta(computeRecipeNutrition(rawRecord, foodMap));
}

export function updateUserRecipe(uid, recipeId, payload) {
  if (!uid || !recipeId) return null;
  const doc = store.load(uid) ?? store.empty(uid);
  const idx = doc.recipes.findIndex(r => r.id === recipeId);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  const updatedRaw = {
    ...doc.recipes[idx],
    ...payload,
    id: recipeId,
    owner: 'user',
    updatedAt: now
  };
  doc.recipes[idx] = updatedRaw;
  store.save(uid, doc);
  invalidateUserRecipesCache(uid);

  const { map: foodMap } = loadCompleteFoodDatabase();
  return attachSearchMeta(computeRecipeNutrition(updatedRaw, foodMap));
}

export function deleteUserRecipe(uid, recipeId) {
  if (!uid || !recipeId) return false;
  const doc = store.load(uid) ?? store.empty(uid);
  const before = doc.recipes.length;
  doc.recipes = doc.recipes.filter(r => r.id !== recipeId);
  if (doc.recipes.length === before) return false;
  store.save(uid, doc);
  invalidateUserRecipesCache(uid);
  return true;
}
