/* HTTP routes for the Calorie Counter (Food Database, Scan, Status, and Meal Suggestions).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCalorieAiConfig, analyzeFoodImage, suggestMeal } from './engine.js';
import { searchFoods, getFoodById, CATEGORIES } from './csv-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FOODS_FILE = path.join(__dirname, 'data', 'foods.json');

let cachedFoods = null;
function loadFoods() {
  if (cachedFoods) return cachedFoods;
  try {
    if (fs.existsSync(FOODS_FILE)) {
      const data = fs.readFileSync(FOODS_FILE, 'utf8');
      cachedFoods = JSON.parse(data);
      return cachedFoods;
    }
  } catch (err) {
    console.error('[calorie-routes] Error reading foods.json:', err);
  }
  return [];
}

const CATEGORIES = [
  { id: 'all', labelFa: 'همه غذاها', icon: 'utensils' },
  { id: 'stews_rice', labelFa: 'خورش و پلو', icon: 'bowl-rice' },
  { id: 'traditional', labelFa: 'سنتی و آش', icon: 'pot-food' },
  { id: 'bread_grains', labelFa: 'نان و غلات', icon: 'wheat-awn' },
  { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه', icon: 'cheese' },
  { id: 'fruits_salads', labelFa: 'میوه و سالاد', icon: 'leaf' },
  { id: 'fitness_protein', labelFa: 'پروتئین فیتنس', icon: 'dumbbell' },
  { id: 'fast_food', labelFa: 'فست‌فود', icon: 'burger' }
];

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
        const limit = Math.min(250, Math.max(1, parseInt(url.searchParams.get('limit') || '100', 10)));
        const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10));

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
        });
      } catch (err) {
        console.error('[calorie-routes] GET /api/calorie/foods error:', err);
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
        return json(res, 200, { ok: true, food: found });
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
      try {
        const body = await readBody(req);
        const imageBase64 = body.image || body.imageBase64 || '';
        const mealSlot = body.mealSlot || 'lunch';
        const hint = body.hint || '';

        const result = await analyzeFoodImage({ imageBase64, mealSlot, hint });
        return json(res, 200, result);
      } catch (err) {
        console.error('[calorie-routes] scan error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در اسکن تصویر غذا' });
      }
    },

    'POST /api/calorie/suggest': async (req, res) => {
      try {
        const body = await readBody(req);
        const targetKcal = Number(body.targetKcal) || 600;
        const remainingKcal = Number(body.remainingKcal) || 500;
        const mealSlot = body.mealSlot || 'lunch';
        const preferences = body.preferences || {};

        const result = await suggestMeal({ targetKcal, remainingKcal, mealSlot, preferences });
        return json(res, 200, result);
      } catch (err) {
        console.error('[calorie-routes] suggest error:', err);
        return json(res, 500, { ok: false, error: err.message || 'خطا در دریافت پیشنهاد غذا' });
      }
    }
  };
}
