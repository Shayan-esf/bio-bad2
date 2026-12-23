import { getHealthRecords } from './store.js';
import { loadWomensStore } from './womens-store.js';
import { computeSleepAnalytics } from './sleep-analytics.js';
import { computeCycleAnalytics } from './womens-analytics.js';
import { log } from '../../kernel/log.js';

export function healthAnalyticsRoutes({ json, readSession }) {
  return {
    'GET /api/health-metrics/sleep/analytics': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const days = Number(params.get('days')) || 30;
        const targetHours = Number(params.get('targetHours')) || 8;
        const raw = getHealthRecords(user.id, { type: 'sleep', limit: Math.min(180, Math.max(1, days)) });
        const records = Array.isArray(raw) ? raw : (raw?.records || raw?.sessions || []);
        const analytics = computeSleepAnalytics(records, { days, targetHours });
        return json(res, 200, { ok: true, userId: user.id, ...analytics, evaluatedAt: new Date().toISOString() });
      } catch (err) {
        log.error('[health-analytics] sleep analytics error:', err);
        return json(res, 500, { ok: false, error: 'Error computing sleep analytics' });
      }
    },

    'GET /api/health-metrics/womens/analytics': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const state = loadWomensStore(user.id);
        const analytics = computeCycleAnalytics(state);
        return json(res, 200, { ok: true, userId: user.id, ...analytics, evaluatedAt: new Date().toISOString() });
      } catch (err) {
        log.error('[health-analytics] womens analytics error:', err);
        return json(res, 500, { ok: false, error: 'Error computing cycle analytics' });
      }
    },
  };
}
