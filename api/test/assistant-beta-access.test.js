import test from 'node:test';
import assert from 'node:assert/strict';
import { assistantRoutes } from '../modules/assistant/routes.js';

test('assistantRoutes: Beta mode access control', async (t) => {
  const db = {
    aiConfig: {
      activeProvider: 'gemini',
      tierLimits: {
        basic: { dailyMessageCap: 10, maxTokens: 1024, allowAiCoach: true },
        plus: { dailyMessageCap: 50, maxTokens: 2048, allowAiCoach: true }
      },
      userAccessRules: {
        betaMode: true,
        tierProviders: { basic: 'gemini', plus: 'thk' },
        specialUsers: [
          { userId: 'beta_tester_1', provider: 'gonka', note: 'Tester 1' }
        ]
      },
      allowGuestAi: true
    },
    aiDailyUsage: {}
  };

  let currentUser = { id: 'regular_user_1', name: 'Ali' };
  let currentIsAdmin = false;
  let canManageCoach = true;

  const json = (res, status, data) => {
    res.status = status;
    res.body = data;
    return data;
  };

  const routes = assistantRoutes({
    json,
    readBody: async (req) => req._body,
    readSession: () => currentUser,
    readHealthStore: () => ({}),
    isAdmin: () => currentIsAdmin,
    hasAdminPermission: (_, section) => section === 'coach' && canManageCoach,
    localAdmin: () => (currentIsAdmin ? { admin: true } : null),
    db,
    readState: () => ({ subscription: { tier: 'basic' } })
  });

  await t.test('GET /api/assistant/status returns betaMode and hasBetaAccess false for regular user', async () => {
    currentUser = { id: 'regular_user_1', name: 'Ali' };
    currentIsAdmin = false;
    const res = {};
    await routes['GET /api/assistant/status']({}, res);
    assert.equal(res.status, 200);
    assert.equal(res.body.betaMode, true);
    assert.equal(res.body.hasBetaAccess, false);
  });

  await t.test('matching a display name or username grants no special access', async () => {
    currentUser = { id: 'other', name: 'beta_tester_1', username: 'beta_tester_1' };
    const status = {};
    await routes['GET /api/assistant/status']({}, status);
    assert.equal(status.body.hasBetaAccess, false);
    for (const endpoint of ['chat', 'chat-stream']) {
      const res = {};
      await routes[`POST /api/assistant/${endpoint}`]({ _body: { message: 'سلام' } }, res);
      assert.equal(res.status, 403);
    }
  });

  await t.test('management endpoints require an admin session before processing input', async () => {
    for (const key of ['GET telemetry', 'GET cache/stats', 'DELETE cache', 'GET circuit-breaker',
      'POST circuit-breaker/reset', 'GET eval/cases', 'POST eval/run', 'GET tools', 'POST tools/execute']) {
      const res = {};
      await routes[key.replace(' ', ' /api/assistant/')]({ _body: { isAdmin: true } }, res);
      assert.equal(res.status, 403, key);
    }
    currentIsAdmin = true;
    canManageCoach = false;
    const restricted = {};
    await routes['GET /api/assistant/cache/stats']({ method: 'GET' }, restricted);
    assert.equal(restricted.status, 403);
    canManageCoach = true;
    const res = {};
    await routes['GET /api/assistant/cache/stats']({}, res);
    assert.equal(res.status, 200);
    currentIsAdmin = false;
  });

  await t.test('POST /api/assistant/chat blocks regular user when betaMode is true with 403', async () => {
    currentUser = { id: 'regular_user_1', name: 'Ali' };
    currentIsAdmin = false;
    const req = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'سلام' } };
    const res = {};
    await routes['POST /api/assistant/chat'](req, res);

    assert.equal(res.status, 403);
    assert.equal(res.body.ok, false);
    assert.equal(res.body.betaRestricted, true);
    assert.equal(res.body.code, 'BETA_ACCESS_RESTRICTED');
    assert.match(res.body.error, /فاز آزمایشی/);
  });

  await t.test('POST /api/assistant/chat allows admin even when betaMode is true', async () => {
    currentUser = { id: 'admin_user', name: 'Admin', role: 'admin' };
    currentIsAdmin = true;
    const req = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'سلام' } };
    const res = {};
    await routes['POST /api/assistant/chat'](req, res);

    assert.notEqual(res.status, 403);
    assert.equal(res.body.betaRestricted, undefined);
  });

  await t.test('POST /api/assistant/chat allows specialUser in whitelist when betaMode is true', async () => {
    currentUser = { id: 'beta_tester_1', name: 'Tester' };
    currentIsAdmin = false;
    const req = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'سلام' } };
    const res = {};
    await routes['POST /api/assistant/chat'](req, res);

    assert.notEqual(res.status, 403);
    assert.equal(res.body.betaRestricted, undefined);
  });

  await t.test('POST /api/assistant/chat allows regular user when betaMode is false', async () => {
    db.aiConfig.userAccessRules.betaMode = false;
    currentUser = { id: 'regular_user_1', name: 'Ali' };
    currentIsAdmin = false;
    const req = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'سلام' } };
    const res = {};
    await routes['POST /api/assistant/chat'](req, res);

    assert.notEqual(res.status, 403);
    assert.equal(res.body.betaRestricted, undefined);
  });
});

test('assistant history deletion and feedback use the configured document stores', async () => {
  const routes = assistantRoutes({
    readSession: () => ({ id: 'test_history' }),
    readBody: async req => req.body,
    isAdmin: () => true,
    json: (res, status, data) => { res.status = status; res.data = data; }
  });
  const call = async (method, path, body) => {
    const res = {};
    await routes[`${method} /api/assistant/${path}`]({ body }, res);
    assert.equal(res.status, 200);
    return res.data;
  };
  await call('POST', 'history', { history: [{ reply: 'saved' }] });
  assert.equal((await call('GET', 'history')).history.length, 1);
  await call('DELETE', 'history');
  assert.deepEqual((await call('GET', 'history')).history, []);
  await call('POST', 'feedback', { rating: 'up' });
  assert.equal((await call('GET', 'feedback')).items[0].rating, 'up');
});
