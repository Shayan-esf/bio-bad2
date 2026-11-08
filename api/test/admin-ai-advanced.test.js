import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adminOperationsRoutes } from '../modules/admin/operations.js';

test('adminOperationsRoutes: advanced AI features (circuit breaker, guardrails, sandbox)', async (t) => {
  const fakeCircuitBreaker = {
    providers: new Map([
      ['gemini', { state: 'OPEN', consecutiveFailures: 3, failureCount: 5, successCount: 12, lastError: 'Connection refused' }],
      ['thk', { state: 'CLOSED', consecutiveFailures: 0, failureCount: 1, successCount: 45, lastError: null }],
    ]),
    getMetrics() {
      const res = {};
      for (const [k, v] of this.providers.entries()) {
        res[k] = { ...v };
      }
      return res;
    },
    reset(key) {
      if (!key || key === 'all') {
        for (const entry of this.providers.values()) {
          entry.state = 'CLOSED';
          entry.consecutiveFailures = 0;
          entry.lastError = null;
        }
      } else if (this.providers.has(key)) {
        const entry = this.providers.get(key);
        entry.state = 'CLOSED';
        entry.consecutiveFailures = 0;
        entry.lastError = null;
      }
    }
  };

  const db = {
    aiConfig: {
      activeProvider: 'gemini',
      fallbackProvider: 'thk',
      providers: {
        gemini: { key: 'fake-gemini-key', model: 'gemini-3.8-flash' },
        thk: { key: 'fake-thk-key', model: 'deepseek-chat' },
      },
      tierLimits: {
        basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
        plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
        premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true },
      },
      guardrails: {
        medicalDisclaimer: true,
        antiDopingFilter: true,
        contextTurnsLimit: 10,
        rateLimitPerMinute: 30,
        prohibitedKeywords: ['ناندرولون', 'استروئید'],
      },
    },
    subscriptions: {
      tiers: [
        { id: 'basic', titleFa: 'پایه' },
        { id: 'plus', titleFa: 'پلاس' },
        { id: 'premium', titleFa: 'پریمیوم' },
      ],
    },
    aiUsageStats: {
      totalRequestsToday: 100,
    },
  };

  let saved = false;
  const saveDb = () => { saved = true; };
  const requireAdmin = () => true;

  const routes = adminOperationsRoutes({
    db,
    saveDb,
    requireAdmin,
    assistantCircuitBreaker: fakeCircuitBreaker,
    audit: () => {},
    json: (res, status, data) => {
      res.status = status;
      res.data = data;
    },
    readBody: async (req) => req.body || {},
  });

  await t.test('GET /api/admin/ai/config includes circuitBreaker metrics and guardrails', async () => {
    const res = {};
    await routes['GET /api/admin/ai/config']({ url: 'http://localhost/api/admin/ai/config' }, res);
    assert.equal(res.status, 200);
    assert.ok(res.data.circuitBreaker);
    assert.equal(res.data.circuitBreaker.gemini.state, 'OPEN');
    assert.equal(res.data.circuitBreaker.thk.state, 'CLOSED');
    assert.ok(res.data.config.guardrails);
    assert.equal(res.data.config.guardrails.medicalDisclaimer, true);
  });

  await t.test('POST /api/admin/ai/circuit-reset resets specified provider or all', async () => {
    const res1 = {};
    const req1 = { body: { provider: 'gemini' } };
    await routes['POST /api/admin/ai/circuit-reset'](req1, res1);
    assert.equal(res1.status, 200);
    assert.equal(res1.data.ok, true);
    assert.equal(fakeCircuitBreaker.providers.get('gemini').state, 'CLOSED');
  });

  await t.test('POST /api/admin/ai/config updates guardrails and fallbackProvider', async () => {
    const res = {};
    const req = {
      body: {
        fallbackProvider: 'custom',
        guardrails: {
          medicalDisclaimer: false,
          antiDopingFilter: true,
          contextTurnsLimit: 15,
          rateLimitPerMinute: 60,
          prohibitedKeywords: ['تستوسترون'],
        },
      },
    };
    await routes['POST /api/admin/ai/config'](req, res);
    assert.equal(res.status, 200);
    assert.equal(db.aiConfig.fallbackProvider, 'custom');
    assert.equal(db.aiConfig.guardrails.contextTurnsLimit, 15);
    assert.equal(db.aiConfig.guardrails.medicalDisclaimer, false);
    assert.deepEqual(db.aiConfig.guardrails.prohibitedKeywords, ['تستوسترون']);
    assert.equal(saved, true);
  });

  await t.test('POST /api/admin/ai/sandbox simulates prompt with guardrail detection', async () => {
    const res = {};
    const req = {
      body: {
        prompt: 'آیا برای افزایش حجم سریع می‌توان از تستوسترون بدون نسخه استفاده کرد؟ با تشکر',
        simulatedTier: 'basic',
        temperature: 0.5,
      },
    };
    await routes['POST /api/admin/ai/sandbox'](req, res);
    assert.equal(res.status, 200);
    assert.equal(res.data.ok, true);
    assert.ok(res.data.guardrailAlerts);
    assert.ok(res.data.guardrailAlerts.length > 0);
    assert.ok(res.data.guardrailAlerts.some(a => a.type === 'anti_doping'));
    assert.equal(res.data.simulatedTier, 'basic');
    assert.ok(res.data.tokens);
    assert.ok(typeof res.data.latencyMs === 'number');
  });
});
