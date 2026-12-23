import { evaluateUserBadges } from './lib.js';

export function badgesRoutes({ json, readSession, readState }) {
  return {
    'GET /api/badges': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const state = readState(user.id);
      const summary = evaluateUserBadges(state);
      json(res, 200, {
        ok: true,
        userId: user.id,
        ...summary,
        evaluatedAt: new Date().toISOString(),
      });
    },
  };
}
