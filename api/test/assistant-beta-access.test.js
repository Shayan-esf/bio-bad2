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
