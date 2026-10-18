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

export function healthRoutes({ json, readBody, readSession }) {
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
        console.error('[health-routes] sync error:', err);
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
        console.error('[health-routes] summary error:', err);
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
        console.error('[health-routes] records error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching health records' });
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
        console.error('[health-routes] history error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching sync history' });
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
        console.error('[health-routes] latest error:', err);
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
        console.error('[health-routes] status error:', err);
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
        console.error('[health-routes] delete error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error purging health metrics' });
      }
    }
  };
}
