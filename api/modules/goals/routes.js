/* Authoritative Goals & Hydration Target routes. */
import { computeHydrationTarget, evaluateGoalsSummary } from './lib.js';

function safeIsoDate(raw) {
  return typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? raw
    : new Date().toISOString().slice(0, 10);
}

export function goalsRoutes({ json, readSession, readState }) {
  return {
    'GET /api/goals/summary': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://x');
      const date = safeIsoDate(url.searchParams.get('date'));
      const state = readState(user.id);
      const summary = evaluateGoalsSummary(state, date);
      json(res, 200, {
        ok: true,
        userId: user.id,
        ...summary,
        evaluatedAt: new Date().toISOString(),
      });
    },

    'GET /api/goals/hydration-target': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://x');
      const date = safeIsoDate(url.searchParams.get('date'));
      const state = readState(user.id);
      const target = computeHydrationTarget(state, date);
      json(res, 200, {
        ok: true,
        userId: user.id,
        ...target,
        evaluatedAt: new Date().toISOString(),
      });
    },
  };
}
