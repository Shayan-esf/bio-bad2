/* The system routines a member starts from + high-performance METs calorie burn endpoints.
 * Backed by the 2024 Adult Compendium of Physical Activities (Herrmann et al., 2024).
 */

import {
  loadMetsCompendium,
  getActivityById,
  searchMetsActivities,
  calculateActivityBurn,
  estimateWorkoutBurn
} from './mets-engine.js';
import { log } from '../../kernel/log.js';
import { evaluateWorkoutRecovery } from './recovery-lib.js';
import { evaluateWorkoutProgression } from './progression-lib.js';

export function workoutRoutes({ db, json, readBody, readSession, readState }) {
  return {
    'GET /api/workouts/recovery': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const state = readState(user.id);
      const recovery = evaluateWorkoutRecovery(state);
      return json(res, 200, {
        ok: true,
        userId: user.id,
        ...recovery,
        evaluatedAt: new Date().toISOString(),
      });
    },

    'GET /api/workouts/progression': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://x');
      const limit = Number(url.searchParams.get('limit')) || 50;
      const state = readState(user.id);
      const progression = evaluateWorkoutProgression(state, { limit });
      return json(res, 200, {
        ok: true,
        userId: user.id,
        ...progression,
        evaluatedAt: new Date().toISOString(),
      });
    },
    'GET /api/system-routines': async (req, res) => {
      db.systemRoutines = db.systemRoutines || [];
      // Draft packs belong to the admin desk only; the app's starter chooser lists published ones.
      json(res, 200, { systemRoutines: db.systemRoutines.filter(r => r.published !== false) });
    },

    'GET /api/workouts/mets/categories': async (req, res) => {
      const { categories, meta, etag } = loadMetsCompendium();
      if (typeof res.setHeader === 'function') {
        res.setHeader('ETag', etag);
        res.setHeader('Cache-Control', 'public, max-age=3600');
      }
      return json(res, 200, { ok: true, source: meta.source || null, categories });
    },

    'GET /api/workouts/mets': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://x');
        const q = (url.searchParams.get('q') || '').trim();
        const category = (url.searchParams.get('category') || 'all').trim();
        const intensity = (url.searchParams.get('intensity') || 'all').trim();
        const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10)));
        const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10));

        const result = searchMetsActivities({ q, category, intensity, limit, offset });
        if (result.etag && typeof res.setHeader === 'function') {
          res.setHeader('ETag', result.etag);
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
        return json(res, 200, {
          ok: true,
          total: result.total,
          count: result.count,
          activities: result.activities
        });
      } catch (err) {
        log.error('[workouts-mets] GET /api/workouts/mets error:', err);
        return json(res, 500, { ok: false, error: 'خطا در بارگذاری جدول فعالیت‌های MET' });
      }
    },

    'GET /api/workouts/mets/{id}': async (req, res) => {
      const activity = getActivityById(req.activityId);
      if (!activity) {
        return json(res, 404, { ok: false, error: 'فعالیت مورد نظر یافت نشد.' });
      }
      return json(res, 200, { ok: true, activity });
    },

    'POST /api/workouts/burn/activity': async (req, res) => {
      try {
        const body = (await readBody(req)) || {};
        const durationMin = Number(body.durationMin);
        if (!Number.isFinite(durationMin) || durationMin <= 0 || durationMin > 600) {
          return json(res, 400, { ok: false, error: 'مدت فعالیت باید بین ۱ تا ۶۰۰ دقیقه باشد.' });
        }

        let activity = null;
        let met = Number(body.met);
        if (body.activityId) {
          activity = getActivityById(body.activityId);
          if (!activity) {
            return json(res, 404, { ok: false, error: 'فعالیت مورد نظر در جدول MET یافت نشد.' });
          }
          met = activity.met;
        }
        if (!Number.isFinite(met) || met < 1 || met > 20) {
          return json(res, 400, { ok: false, error: 'ضریب MET معتبر یا شناسه فعالیت الزامی است.' });
        }

        const profile = body.profile || {
          weightKg: body.weightKg,
          heightCm: body.heightCm,
          age: body.age,
          sex: body.sex
        };
        const burn = calculateActivityBurn({ met, durationMin, profile });
        return json(res, 200, {
          ok: true,
          ...(activity ? { activity } : {}),
          burn
        });
      } catch (err) {
        log.error('[workouts-mets] POST /api/workouts/burn/activity error:', err);
        return json(res, 500, { ok: false, error: 'خطا در محاسبهٔ کالری‌سوزی فعالیت' });
      }
    },

    'POST /api/workouts/burn/estimate': async (req, res) => {
      try {
        const body = (await readBody(req)) || {};
        const workout = body.workout && typeof body.workout === 'object' ? body.workout : body;
        if (!workout || typeof workout !== 'object') {
          return json(res, 400, { ok: false, error: 'اطلاعات جلسه تمرین نامعتبر است.' });
        }
        const profile = body.profile && typeof body.profile === 'object' ? body.profile : {};
        const burn = estimateWorkoutBurn(workout, profile);
        return json(res, 200, { ok: true, burn });
      } catch (err) {
        log.error('[workouts-mets] POST /api/workouts/burn/estimate error:', err);
        return json(res, 500, { ok: false, error: 'خطا در محاسبهٔ کالری‌سوزی تمرین' });
      }
    },

    'POST /api/workouts/burn/estimate-batch': async (req, res) => {
      try {
        const body = (await readBody(req)) || {};
        const list = Array.isArray(body.workouts) ? body.workouts.slice(0, 60) : null;
        if (!list) {
          return json(res, 400, { ok: false, error: 'لیست جلسات تمرینی نامعتبر است.' });
        }
        const profile = body.profile && typeof body.profile === 'object' ? body.profile : {};
        const results = list.map(w => ({
          id: w?.id ?? null,
          d: w?.d ?? null,
          burn: w && typeof w === 'object' ? estimateWorkoutBurn(w, profile) : null
        }));
        const totals = results.reduce(
          (acc, item) => {
            if (!item.burn) return acc;
            acc.grossKcal += item.burn.grossKcal;
            acc.netActiveKcal += item.burn.netActiveKcal;
            acc.durationMin += item.burn.durationMin;
            acc.activeWorkMin += item.burn.activeWorkMin;
            return acc;
          },
          { grossKcal: 0, netActiveKcal: 0, durationMin: 0, activeWorkMin: 0 }
        );
        return json(res, 200, { ok: true, count: results.length, totals, results });
      } catch (err) {
        log.error('[workouts-mets] POST /api/workouts/burn/estimate-batch error:', err);
        return json(res, 500, { ok: false, error: 'خطا در محاسبهٔ گروهی کالری‌سوزی تمرین‌ها' });
      }
    }
  };
}
