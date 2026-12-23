/* Authoritative Solar Summary routes. */
import { evaluateSolarSummary, solarRecommendedMinutes } from './lib.js';

function safeIsoDate(raw) {
  return typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? raw
    : new Date().toISOString().slice(0, 10);
}

export function solarRoutes({ json, readSession, readState }) {
  return {
    'GET /api/solar/summary': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const url = new URL(req.url, 'http://x');
      const date = safeIsoDate(url.searchParams.get('date'));
      const state = readState(user.id);
      const summary = evaluateSolarSummary(state, date);
      const uvParam = url.searchParams.get('uv');
      const spfParam = url.searchParams.get('spf');
      const recommendedMinutes = uvParam != null || spfParam != null
        ? solarRecommendedMinutes(Number(uvParam) || 0, Number(spfParam) || 0)
        : null;
      return json(res, 200, {
        ok: true,
        userId: user.id,
        ...summary,
        ...(recommendedMinutes != null ? { recommendedMinutes } : {}),
        evaluatedAt: new Date().toISOString(),
      });
    },
  };
}
