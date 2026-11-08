import test from 'node:test';
import assert from 'node:assert/strict';
import { adminOperationsRoutes } from '../modules/admin/operations.js';

test('adminOperationsRoutes: AI tier limits and advanced management', async (t) => {
  const db = {
    aiConfig: {
      activeProvider: 'gemini',
      providers: {
        gemini: { key: 'test-key', baseUrl: 'http://localhost:3000', model: 'gemini-3.8-flash' },
      },
      tierLimits: {
        basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
        plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
        premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true }
      },
      maxTokens: 2048,
      temperature: 0.7,
      dailyCapPerUser: 50,
      allowGuestAi: true,
      systemPrompts: {
        activePreset: 'default',
        customPrompt: 'راهنمای ورزشی و تغذیه اختصاصی'
      }
    },
    subscriptions: {
      tiers: [
        { id: 'basic', titleFa: 'پایه (رایگان)', monthlyPrice: 0 },
        { id: 'plus', titleFa: 'پلاس (پولی)', monthlyPrice: 99000 },
        { id: 'premium', titleFa: 'پریمیوم (VIP)', monthlyPrice: 249000 }
      ]
    }
  };

  let saved = false;
  const saveDb = () => { saved = true; };
  const audit = () => {};
  const requireAdmin = (req, res) => ({ id: 'admin1', name: 'Super Admin', role: 'admin' });
  const json = (res, status, data) => {
    res.status = status;
    res.body = data;
    return data;
  };
  const readBody = async (req) => req._body;

  const routes = adminOperationsRoutes({
    DATA: '/tmp',
    INVITE_ONLY: false,
    MEDIA: '/tmp/media',
    audit,
    auditKeep: x => x,
    auditLines: () => [],
    auditLog: { info: () => ({}) },
    db,
    dbStore: {},
    fs: {},
    json,
    path: {},
    readBody,
    readState: () => ({}),
    requireAdmin,
    saveDb
  });

  await t.test('GET /api/admin/ai/config returns tierLimits, planTiers, and stats', async () => {
    const req = { url: '/api/admin/ai/config', method: 'GET' };
    const res = {};
    await routes['GET /api/admin/ai/config'](req, res);

    assert.equal(res.status, 200);
    assert.ok(res.body.config);
    assert.ok(res.body.config.tierLimits);
    assert.equal(res.body.config.tierLimits.basic.dailyMessageCap, 10);
    assert.equal(res.body.config.tierLimits.plus.maxTokens, 2048);
    assert.ok(Array.isArray(res.body.planTiers));
    assert.equal(res.body.planTiers.length, 3);
    assert.ok(res.body.stats);
    assert.equal(typeof res.body.stats.totalRequestsToday, 'number');
  });

  await t.test('POST /api/admin/ai/config updates tierLimits and systemPrompts', async () => {
    const updatedTierLimits = {
      basic: { dailyMessageCap: 15, maxTokens: 1024, monthlyCredit: 12000, allowAiCoach: true, allowVoice: false, allowVision: false },
      plus: { dailyMessageCap: 80, maxTokens: 2500, monthlyCredit: 150000, allowAiCoach: true, allowVoice: true, allowVision: true },
      premium: { dailyMessageCap: 300, maxTokens: 4096, monthlyCredit: 750000, allowAiCoach: true, allowVoice: true, allowVision: true }
    };

    const req = {
      url: '/api/admin/ai/config',
      method: 'POST',
      _body: {
        config: {
          activeProvider: 'gemini',
          tierLimits: updatedTierLimits,
          systemPrompts: {
            activePreset: 'strict_coach',
            customPrompt: 'شما یک مربی سخت‌گیر هستید'
          },
          temperature: 0.8
        }
      }
    };
    const res = {};
    await routes['POST /api/admin/ai/config'](req, res);

    assert.equal(res.status, 200);
    assert.equal(saved, true);
    assert.equal(db.aiConfig.tierLimits.basic.dailyMessageCap, 15);
    assert.equal(db.aiConfig.tierLimits.plus.dailyMessageCap, 80);
    assert.equal(db.aiConfig.systemPrompts.activePreset, 'strict_coach');
    assert.equal(db.aiConfig.temperature, 0.8);
  });
});
