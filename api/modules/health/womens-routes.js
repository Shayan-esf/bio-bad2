/* Women's physiological cycle & symptom tracking routes (split from health/routes.js). */
import {
  loadWomensStore,
  patchWomensState,
  addOrUpdateLog,
  deleteLog,
  startPeriodToday,
  updateCompanions,
  recordNudge,
  resetWomensStore,
} from './womens-store.js';
import { log } from '../../kernel/log.js';

export function healthWomensRoutes({ json, readBody, readSession }) {
  return {
    'GET /api/health-metrics/womens': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const data = loadWomensStore(user.id);
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens get error:', err);
        return json(res, 500, { ok: false, error: 'Error loading women\'s health' });
      }
    },

    'POST /api/health-metrics/womens': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const body = await readBody(req);
        const data = patchWomensState(user.id, body || {});
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens post error:', err);
        return json(res, 500, { ok: false, error: 'Error updating women\'s health' });
      }
    },

    'POST /api/health-metrics/womens/log': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'log payload required' });
        }
        const data = addOrUpdateLog(user.id, body);
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens log error:', err);
        return json(res, 500, { ok: false, error: 'Error saving log' });
      }
    },

    'DELETE /api/health-metrics/womens/log': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const logId = params.get('id') || params.get('logId');
        if (!logId) {
          return json(res, 400, { ok: false, error: 'log id required' });
        }
        const data = deleteLog(user.id, logId);
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens delete log error:', err);
        return json(res, 500, { ok: false, error: 'Error deleting log' });
      }
    },

    'POST /api/health-metrics/womens/start-period': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const data = startPeriodToday(user.id);
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens start period error:', err);
        return json(res, 500, { ok: false, error: 'Error starting period' });
      }
    },

    'POST /api/health-metrics/womens/companions': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const body = await readBody(req);
        const data = updateCompanions(user.id, body || {});
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens companions error:', err);
        return json(res, 500, { ok: false, error: 'Error updating companions' });
      }
    },

    'POST /api/health-metrics/womens/nudge': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const body = await readBody(req);
        const data = recordNudge(user.id, body || {});
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens nudge error:', err);
        return json(res, 500, { ok: false, error: 'Error recording nudge' });
      }
    },

    'POST /api/health-metrics/womens/reset': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const data = resetWomensStore(user.id);
        return json(res, 200, { ok: true, data });
      } catch (err) {
        log.error('[health-routes] womens reset error:', err);
        return json(res, 500, { ok: false, error: 'Error resetting store' });
      }
    },
  };
}
