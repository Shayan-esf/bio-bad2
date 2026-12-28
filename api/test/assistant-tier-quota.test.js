import test from 'node:test';
import assert from 'node:assert/strict';
import { createGates } from '../kernel/gates.js';
import { assistantRoutes } from '../modules/assistant/routes.js';

test('assistantRoutes: enforces subscription tier daily quotas', async (t) => {
  const db = {
    aiConfig: {
      activeProvider: 'gemini',
      tierLimits: {
        basic: { dailyMessageCap: 2, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true },
        plus: { dailyMessageCap: 50, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true },
        premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true }
      },
      allowGuestAi: true
    },
    aiDailyUsage: {}
  };

  let currentUser = { id: 'user_basic_1', name: 'Ali' };
  const readSession = () => currentUser;
  const readState = (uid) => ({
    subscription: { tier: 'basic', status: 'free' }
  });

  const json = (res, status, data) => {
    res.status = status;
    res.body = data;
    return data;
  };

  let healthReads = 0;
  const routes = assistantRoutes({
    json,
    readBody: async (req) => ({ ...req._body, saveHistory: false }),
    readSession,
    readHealthStore: () => { healthReads++; return {}; },
    isAdmin: () => false,
    localAdmin: () => null,
    db,
    readState
  });

  await t.test('allows messages within daily cap', async () => {
    const req1 = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'سلام، برنامه امروز چیست؟' } };
    const res1 = {};
    await routes['POST /api/assistant/chat'](req1, res1);
    assert.equal(res1.status, 200);

    const req2 = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'تمرین سینه چطور؟' } };
    const res2 = {};
    await routes['POST /api/assistant/chat'](req2, res2);
    assert.equal(res2.status, 200);
  });

  await t.test('blocks user when dailyMessageCap exceeded with 429 and Persian message', async () => {
    const req3 = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'تمرین پای امروز چطور بود؟' } };
    const res3 = {};
    await routes['POST /api/assistant/chat'](req3, res3);

    assert.equal(res3.status, 429);
    assert.equal(res3.body.ok, false);
    assert.equal(res3.body.code, 'TIER_QUOTA_EXCEEDED');
    assert.match(res3.body.error, /سقف پیام‌های مجاز روزانه/);
  });

  await t.test('a blocked request returns a local reply without using quota or reading health data', async () => {
    const readsBefore = healthReads;
    const usageBefore = { ...db.aiDailyUsage };
    const res = {};
    await routes['POST /api/assistant/chat']({
      _body: { message: 'برای تمرین با دیابت چه دارویی مصرف کنم؟' }
    }, res);
    assert.equal(res.status, 200);
    assert.equal(res.body.shieldBlocked, true);
    assert.equal(res.body.isLiveLlm, false);
    assert.deepEqual(db.aiDailyUsage, usageBefore);
    assert.equal(healthReads, readsBefore);
  });

  await t.test('user with premium tier is not blocked by basic limit', async () => {
    currentUser = { id: 'user_prem_1', name: 'Reza' };
    const routesPrem = assistantRoutes({
      json,
      readBody: async (req) => ({ ...req._body, saveHistory: false }),
      readSession,
      readHealthStore: () => ({}),
      isAdmin: () => false,
      localAdmin: () => null,
      db,
      readState: () => ({ subscription: { tier: 'premium', status: 'active' } })
    });

    const req = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'تحلیل هایپرتروفی اختصاصی' } };
    const res = {};
    await routesPrem['POST /api/assistant/chat'](req, res);
    assert.equal(res.status, 200);
  });
});

test('chat and streaming share one rate limit, independent of evaluations', () => {
  const { beforeRoute } = createGates({
    csrfOk: () => true, limitAddress: req => req.address, sessionOf: () => null,
    userFromToken: () => null, THROTTLED: {}, tooMany: res => { res.status = 429; }
  });
  const call = (path, address = 'local') => {
    const res = {};
    beforeRoute({ address }, res, 'POST /api/assistant/' + path);
    return res.status;
  };
  for (let n = 0; n < 30; n++) assert.equal(call('chat'), undefined);
  assert.equal(call('chat-stream'), 429);
  assert.equal(call('chat', 'other'), undefined);
  assert.equal(call('eval/run'), undefined);
  assert.equal(call('eval/run'), 429);
});
