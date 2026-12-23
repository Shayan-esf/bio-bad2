/* Health Metrics & Biometric Telemetry Routes
 * Standard factory pattern accepting { json, readBody, readSession } helpers from server.js.
 */

import {
  saveHealthBatch,
  getHealthSummary,
  getHealthRecords,
  loadHealthStore,
  purgeHealthStore,
  getHealthSyncHistory,
  getHealthLatest
} from './store.js';
import { computeFatBurnAnalysis } from './fat-burn.js';
import { buildHealthTimeline } from './timeline.js';
import { buildHealthStatusBrief } from './brief.js';
import { buildStaminaReport } from './stamina.js';
import { localDateKey } from './metrics.js';
import { log } from '../../kernel/log.js';
import { healthAnalyticsRoutes } from './analytics-routes.js';
import { healthWomensRoutes } from './womens-routes.js';


export function healthRoutes({ json, readBody, readSession, readState }) {
  return {
    // POST /api/health-metrics/sync: Batch upload biometric data from mobile/wearables
    'POST /api/health-metrics/sync': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'body required' });
        }

        const result = saveHealthBatch(user.id, body);
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] sync error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error syncing health metrics' });
      }
    },

    // GET /api/health-metrics/summary: Aggregated health stats (sleep, steps, vitals)
    'GET /api/health-metrics/summary': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const fromDate = params.get('fromDate') || params.get('from') || '';
        const toDate = params.get('toDate') || params.get('to') || '';
        const limit = Number(params.get('limit')) || 30;

        const result = getHealthSummary(user.id, { fromDate, toDate, limit });
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] summary error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching health summary' });
      }
    },

    // GET /api/health-metrics/records: Specific timeseries records (sleep sessions, heart rate)
    'GET /api/health-metrics/records': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const type = params.get('type') || 'daily';
        const fromTime = params.get('fromTime');
        const toTime = params.get('toTime');
        const limit = Number(params.get('limit')) || 100;

        const result = getHealthRecords(user.id, { type, fromTime, toTime, limit });
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] records error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching health records' });
      }
    },

    // GET /api/health-metrics/fat-burn: Calculates metabolic zone partition and fat oxidation quality
    'GET /api/health-metrics/fat-burn': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const date = params.get('date') || new Date().toISOString().slice(0, 10);
        const fromTime = params.get('fromTime');
        const toTime = params.get('toTime');

        const store = loadHealthStore(user.id);
        const daily = store?.dailySummaries?.[date] || {};

        let hrSamples = store?.samples?.heartRate || [];
        if (fromTime || toTime) {
          const from = fromTime ? Number(fromTime) : 0;
          const to = toTime ? Number(toTime) : Infinity;
          hrSamples = hrSamples.filter(s => {
            const t = Number(s.time || s.start || 0);
            return t >= from && t <= to;
          });
        } else if (date) {
          const dayStart = new Date(`${date}T00:00:00`).getTime();
          const dayEnd = new Date(`${date}T23:59:59.999`).getTime();
          hrSamples = hrSamples.filter(s => {
            const t = Number(s.time || s.start || 0);
            return t >= dayStart && t <= dayEnd;
          });
        }

        const analysis = computeFatBurnAnalysis({
          samples: hrSamples,
          dailySummary: { ...daily, date },
          user
        });

        return json(res, 200, {
          ok: true,
          date,
          analysis
        });
      } catch (err) {
        log.error('[health-routes] fat-burn error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error calculating fat burn analysis' });
      }
    },

    // GET /api/health-metrics/history: Audit log of recent sync events
    'GET /api/health-metrics/history': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const limit = Number(params.get('limit')) || 20;

        const result = getHealthSyncHistory(user.id, { limit });
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] history error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching sync history' });
      }
    },

    // GET /api/health-metrics/brief: Deterministic rule-based health status brief (no AI)
    'GET /api/health-metrics/brief': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const date = (params.get('date') || localDateKey(Date.now())).trim();
        const period = params.get('period') === 'weekly' ? 'weekly' : 'daily';
        const store = loadHealthStore(user.id);
        const state = typeof readState === 'function' ? readState(user.id) : null;
        const result = buildHealthStatusBrief({ store, state, date, period });
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] brief error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error computing health brief' });
      }
    },
    // GET /api/health-metrics/stamina: Stamina score, movement load (ACWR), calorie burn & bands
    'GET /api/health-metrics/stamina': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const date = (params.get('date') || localDateKey(Date.now())).trim();
        const store = loadHealthStore(user.id);
        const state = typeof readState === 'function' ? readState(user.id) : null;
        return json(res, 200, buildStaminaReport({ store, state, user, date }));
      } catch (err) {
        log.error('[health-routes] stamina error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error computing stamina report' });
      }
    },
    // GET /api/health-metrics/timeline: Chronological health & activity events for a given date
    'GET /api/health-metrics/timeline': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const date = (params.get('date') || localDateKey(Date.now())).trim();
        const limit = Number(params.get('limit')) || 30;
        const store = loadHealthStore(user.id);
        const state = typeof readState === 'function' ? readState(user.id) : null;
        const result = buildHealthTimeline({ store, state, date, limit });
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] timeline error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching health timeline' });
      }
    },
    // GET /api/health-metrics/latest: Consolidated latest health telemetry snapshot
    'GET /api/health-metrics/latest': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const result = getHealthLatest(user.id);
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] latest error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching latest health data' });
      }
    },

    // GET /api/health-metrics/status: Health sync telemetry status & metrics count
    'GET /api/health-metrics/status': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const store = loadHealthStore(user.id);
        const dailyCount = Object.keys(store?.dailySummaries || {}).length;
        const sleepCount = (store?.sessions?.sleep || []).length;
        const hrCount = (store?.samples?.heartRate || []).length;

        return json(res, 200, {
          ok: true,
          enabled: true,
          lastSyncAt: store?.lastSyncAt || 0,
          recordCounts: {
            dailySummaries: dailyCount,
            sleepSessions: sleepCount,
            heartRateSamples: hrCount
          }
        });
      } catch (err) {
        log.error('[health-routes] status error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error checking status' });
      }
    },

    // DELETE /api/health-metrics: GDPR/Privacy deletion of biometric telemetry (optional ?category=...)
    'DELETE /api/health-metrics': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const category = params.get('category') || null;
        const result = purgeHealthStore(user.id, category);
        return json(res, 200, result);
      } catch (err) {
        log.error('[health-routes] delete error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error purging health metrics' });
      }
    },

    ...healthWomensRoutes({ json, readBody, readSession }),
    ...healthAnalyticsRoutes({ json, readSession }),
  };
}
