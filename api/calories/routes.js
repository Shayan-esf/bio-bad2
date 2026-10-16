/* HTTP routes for the Calorie Counter (Scan, Status, and Meal Suggestions).
 * Factory taking server.js's helpers (json, readBody, readSession).
 */

import { getCalorieAiConfig, analyzeFoodImage, suggestMeal } from './engine.js';

export function calorieRoutes({ json, readBody, readSession }) {
  return {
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
