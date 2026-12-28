/* HTTP routes for the Calorie Counter (Food Database, Scan, Status, and Meal Suggestions).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCalorieAiConfig, analyzeFoodImage, analyzeFoodLabelImage, suggestMeal } from './engine.js';
import { evaluateFoodCompatibility } from './compatibility.js';
import { searchFoods, getFoodById, CATEGORIES } from './csv-loader.js';
import { createDocumentStore } from '../../store/document.js';
import { log } from '../../kernel/log.js';
import { fetchWithDeadline } from '../../kernel/http.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const foodsStore = createDocumentStore({
  dataDir: __dirname,
  dir: 'data',
  prefix: 'foods',
  singleton: true,
  tag: 'calorie-routes',
  log: 'error',
  shape: value => (Array.isArray(value) ? value : []),
});

const crowdsourceStore = createDocumentStore({
  dataDir: __dirname,
  dir: 'data',
  prefix: 'crowdsource_barcodes',
  singleton: true,
  tag: 'calorie-routes',
  log: 'error',
  shape: value => (value && typeof value === 'object' && !Array.isArray(value) ? value : {}),
});

let cachedFoods = null;
function loadFoods() {
  if (cachedFoods) return cachedFoods;
  const loaded = foodsStore.load(null);
  if (loaded.length) cachedFoods = loaded;
  return loaded;
}

let cachedCrowdsource = null;
function loadCrowdsourceBarcodes() {
  if (cachedCrowdsource) return cachedCrowdsource;
  cachedCrowdsource = crowdsourceStore.load(null);
  return cachedCrowdsource;
}

function saveCrowdsourceBarcode(barcode, product) {
  try {
    const data = loadCrowdsourceBarcodes();
    data[barcode] = {
      ...product,
      updatedAt: new Date().toISOString(),
    };
    cachedCrowdsource = data;
    crowdsourceStore.save(null, data);
    return true;
  } catch (err) {
    log.error('[calorie-routes] Error writing crowdsource_barcodes.json:', err);
    return false;
  }
}


export function calorieRoutes({ json, readBody, readSession }) {
  return {
    'GET /api/calorie/categories': async (req, res) => {
      return json(res, 200, { ok: true, categories: CATEGORIES });
    },

    'GET /api/calorie/foods': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://x');
        const q = (url.searchParams.get('q') || '').trim();
        const category = (url.searchParams.get('category') || 'all').trim();
        const onlyHighProtein = url.searchParams.get('onlyHighProtein') === 'true';
        const minProtein = parseFloat(url.searchParams.get('minProtein')) || 0;
        const maxFat = url.searchParams.has('maxFat') ? parseFloat(url.searchParams.get('maxFat')) : null;
        const maxCarbs = url.searchParams.has('maxCarbs') ? parseFloat(url.searchParams.get('maxCarbs')) : null;
        const minProteinRatio = parseFloat(url.searchParams.get('minProteinRatio')) || 0;
        const proteinSource = url.searchParams.get('proteinSource') || 'all';
        const sortBy = url.searchParams.get('sortBy') || '';
        const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '60', 10)));
        const offset = Math.min(300, Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10)));

        const result = searchFoods({
          q,
          category,
          onlyHighProtein,
          minProtein,
          maxFat,
          maxCarbs,
          minProteinRatio,
          proteinSource,
          sortBy,
          limit,
          offset
        });

        return json(res, 200, {
          ok: true,
          total: result.total,
          count: result.count,
          foods: result.foods
        }, { 'Cache-Control': 'private, no-store' });
      } catch (err) {
        log.error('[calorie-routes] GET /api/calorie/foods error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در بارگذاری پایگاه داده غذا' });
      }
    },

    'GET /api/calorie/foods/{id}': async (req, res) => {
      try {
        const foodId = req.foodId;
        const found = getFoodById(foodId);
        if (!found) {
          return json(res, 404, { ok: false, error: 'غذای مورد نظر یافت نشد' });
        }
        return json(res, 200, { ok: true, food: found }, { 'Cache-Control': 'private, no-store' });
      } catch (err) {
        return json(res, 500, { ok: false, error: err.message });
      }
    },

    'GET /api/calorie/status': async (req, res) => {
      try {
        const config = getCalorieAiConfig();
        return json(res, 200, { ok: true, config });
      } catch (err) {
        return json(res, 500, { ok: false, error: err.message });
      }
    },

    'POST /api/calorie/scan': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'لطفاً ابتدا وارد حساب کاربری خود شوید', code: 'auth_required' });
      try {
        const body = await readBody(req);
        const imageBase64 = body.image || body.imageBase64 || '';
        if (typeof imageBase64 !== 'string' || imageBase64.length > 4 * 1024 * 1024) return json(res, 413, { ok: false, error: 'حجم تصویر بیش از حد مجاز است', code: 'image_too_large' });
        const mealSlot = body.mealSlot || 'lunch';
        const hint = body.hint || '';

        const result = await analyzeFoodImage({ imageBase64, mealSlot, hint });
        if (body.healthProfile && typeof body.healthProfile === 'object') {
          result.compatibility = evaluateFoodCompatibility(result, body.healthProfile);
        }
        return json(res, 200, result);
      } catch (err) {
        log.error('[calorie-routes] scan error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در اسکن تصویر غذا' });
      }
    },

    'POST /api/calorie/scan-label': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'لطفاً ابتدا وارد حساب کاربری خود شوید', code: 'auth_required' });
      try {
        const body = await readBody(req);
        const imageBase64 = body.image || body.imageBase64 || '';
        if (typeof imageBase64 !== 'string' || imageBase64.length > 4 * 1024 * 1024) return json(res, 413, { ok: false, error: 'حجم تصویر بیش از حد مجاز است', code: 'image_too_large' });
        const hint = body.hint || '';

        const result = await analyzeFoodLabelImage({ imageBase64, hint });
        const compatibility = body.healthProfile && typeof body.healthProfile === 'object'
          ? evaluateFoodCompatibility(result, body.healthProfile)
          : null;
        return json(res, 200, {
          ...result,
          ...(compatibility ? { compatibility } : {}),
        });
      } catch (err) {
        log.error('[calorie-routes] scan-label error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در تحلیل برچسب محصول' });
      }
    },

    'POST /api/calorie/check-compatibility': async (req, res) => {
      try {
        const body = await readBody(req);
        if (!body?.product || typeof body.product !== 'object') {
          return json(res, 400, { ok: false, error: 'اطلاعات محصول الزامی است' });
        }
        const compatibility = evaluateFoodCompatibility(body.product, body.healthProfile || {});
        return json(res, 200, { ok: true, compatibility });
      } catch (err) {
        log.error('[calorie-routes] check-compatibility error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در بررسی سازگاری سلامت' });
      }
    },

    'POST /api/calorie/suggest': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'لطفاً ابتدا وارد حساب کاربری خود شوید', code: 'auth_required' });
      try {
        const body = await readBody(req);
        const targetKcal = Number(body.targetKcal) || 600;
        const remainingKcal = Number(body.remainingKcal) || 500;
        const mealSlot = body.mealSlot || 'lunch';
        const preferences = body.preferences || {};

        const result = await suggestMeal({ targetKcal, remainingKcal, mealSlot, preferences });
        return json(res, 200, result);
      } catch (err) {
        log.error('[calorie-routes] suggest error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت پیشنهاد غذا' });
      }
    },

    'GET /api/calorie/barcode/{code}': async (req, res) => {
      try {
        const rawBarcode = req.barcodeCode || '';
        const barcode = String(rawBarcode).trim().replace(/[^0-9]/g, '');
        if (!barcode) {
          return json(res, 400, { ok: false, error: 'بارکد نامعتبر است' });
        }

        // 1. Check crowdsourced cache file
        const crowdsourced = loadCrowdsourceBarcodes();
        if (crowdsourced[barcode]) {
          return json(res, 200, {
            ok: true,
            source: 'crowdsource',
            product: {
              barcode,
              ...crowdsourced[barcode],
            },
          });
        }

        // 2. Check local foods dataset
        const foods = loadFoods();
        const localMatch = foods.find(f => f.barcode === barcode || f.id === `barcode_${barcode}`);
        if (localMatch) {
          return json(res, 200, {
            ok: true,
            source: 'database',
            product: {
              barcode,
              nameFa: localMatch.nameFa,
              brand: localMatch.brand || '',
              icon: localMatch.icon || '📦',
              kcalPer100g: localMatch.kcalPer100g || 0,
              proteinPer100g: localMatch.proteinPer100g || 0,
              carbsPer100g: localMatch.carbsPer100g || 0,
              fatPer100g: localMatch.fatPer100g || 0,
              servingGrams: localMatch.defaultAmount || 100,
            },
          });
        }

        // 3. Fallback: Open Food Facts proxy with timeout
        try {
          const offUrl = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=product_name,product_name_fa,product_name_en,brands,nutriments,image_url,serving_quantity,ingredients_text,ingredients_text_fa,allergens_tags,traces_tags`;
          const resp = await fetchWithDeadline(offUrl, {
            headers: { 'Accept': 'application/json' },
          }, 4000);

          if (resp.ok) {
            const data = await resp.json();
            if (data && data.status === 1 && data.product) {
              const p = data.product;
              const nut = p.nutriments || {};
              const kcal = Math.round(Number(nut['energy-kcal_100g'] || nut['energy-kcal'] || 0));
              const protein = Number(Number(nut.proteins_100g || nut.proteins || 0).toFixed(1));
              const carbs = Number(Number(nut.carbohydrates_100g || nut.carbohydrates || 0).toFixed(1));
              const fat = Number(Number(nut.fat_100g || nut.fat || 0).toFixed(1));
              const sugars = nut.sugars_100g != null ? Number(Number(nut.sugars_100g).toFixed(1)) : null;
              const saturatedFat = nut['saturated-fat_100g'] != null ? Number(Number(nut['saturated-fat_100g']).toFixed(1)) : null;
              const transFat = nut['trans-fat_100g'] != null ? Number(Number(nut['trans-fat_100g']).toFixed(2)) : null;
              const sodiumMg = nut.sodium_100g != null
                ? Math.round(Number(nut.sodium_100g) * 1000)
                : (nut.salt_100g != null ? Math.round(Number(nut.salt_100g) * 400) : null);
              const nameFa = p.product_name_fa || p.product_name || p.product_name_en || `محصول بارکد ${barcode}`;
              const brand = p.brands || '';
              const servingGrams = Math.round(Number(p.serving_quantity)) || 100;

              const product = {
                barcode,
                nameFa: brand ? `${brand} - ${nameFa}` : nameFa,
                brand,
                icon: '📦',
                kcalPer100g: kcal,
                proteinPer100g: protein,
                carbsPer100g: carbs,
                fatPer100g: fat,
                ...(sugars !== null ? { sugarsPer100g: sugars } : {}),
                ...(saturatedFat !== null ? { saturatedFatPer100g: saturatedFat } : {}),
                ...(transFat !== null ? { transFatPer100g: transFat } : {}),
                ...(sodiumMg !== null ? { sodiumMgPer100g: sodiumMg } : {}),
                ...(p.ingredients_text_fa || p.ingredients_text ? { ingredientsText: p.ingredients_text_fa || p.ingredients_text } : {}),
                ...(Array.isArray(p.allergens_tags) && p.allergens_tags.length ? { allergensTags: p.allergens_tags } : {}),
                ...(Array.isArray(p.traces_tags) && p.traces_tags.length ? { tracesTags: p.traces_tags } : {}),
                image: p.image_url || null,
                servingGrams: servingGrams > 0 ? servingGrams : 100,
              };

              // Cache product on server
              saveCrowdsourceBarcode(barcode, product);

              return json(res, 200, {
                ok: true,
                source: 'openfoodfacts',
                product,
              });
            }
          }
        } catch {
          // OFF lookup failed or timed out
        }

        return json(res, 404, { ok: false, error: 'محصول با این بارکد یافت نشد' });
      } catch (err) {
        return json(res, 500, { ok: false, error: err.message });
      }
    },

    'POST /api/calorie/barcode': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'لطفاً ابتدا وارد حساب کاربری خود شوید', code: 'auth_required' });
      try {
        const body = await readBody(req);
        const barcode = String(body.barcode || '').trim().replace(/[^0-9]/g, '');
        if (!barcode || barcode.length < 6 || barcode.length > 20) return json(res, 400, { ok: false, error: 'بارکد نامعتبر است' });
        const nameFa = String(body.nameFa || '').trim().slice(0, 120);
        if (!nameFa) return json(res, 400, { ok: false, error: 'نام محصول الزامی است' });
        const existing = loadCrowdsourceBarcodes();
        if (existing[barcode] && !user.admin) return json(res, 409, { ok: false, error: 'این بارکد قبلاً ثبت شده است', code: 'barcode_exists' });
        if (!existing[barcode] && Object.keys(existing).length >= 20000) return json(res, 429, { ok: false, error: 'ظرفیت ثبت بارکد تکمیل شده است', code: 'barcode_capacity_reached' });
        const product = {
          nameFa,
          brand: String(body.brand || '').trim().slice(0, 80),
          kcalPer100g: Math.max(0, Number(body.kcalPer100g) || 0),
          proteinPer100g: Math.max(0, Number(body.proteinPer100g) || 0),
          carbsPer100g: Math.max(0, Number(body.carbsPer100g) || 0),
          fatPer100g: Math.max(0, Number(body.fatPer100g) || 0),
          servingGrams: Math.max(10, Number(body.servingGrams) || 100),
          icon: body.icon || '📦',
          ...(Array.isArray(body.allergensTags) && body.allergensTags.length ? { allergensTags: body.allergensTags.slice(0, 15) } : {}),
          ...(body.iranTrafficLight && typeof body.iranTrafficLight === 'object' ? { iranTrafficLight: body.iranTrafficLight } : {}),
          ...(typeof body.ingredientsText === 'string' && body.ingredientsText.trim() ? { ingredientsText: body.ingredientsText.trim().slice(0, 1000) } : {}),
        };

        const saved = saveCrowdsourceBarcode(barcode, product);
        if (!saved) {
          return json(res, 500, { ok: false, error: 'خطا در ذخیره‌سازی سرور' });
        }

        return json(res, 201, {
          ok: true,
          barcode,
          product,
        });
      } catch (err) {
        return json(res, 500, { ok: false, error: err.message });
      }
    }
  };
}
