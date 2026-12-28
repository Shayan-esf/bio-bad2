import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adminOperationsRoutes } from '../modules/admin/operations.js';
import { assistantRoutes } from '../modules/assistant/routes.js';

test('admin AI user routing: Gonka provider, tier mapping and special user quotas', async (t) => {
  const db = {
    aiConfig: {
      activeProvider: 'gemini',
      providers: {
        gemini: { key: 'fake-gemini-key', model: 'gemini-3.8-flash' },
        gonka: {
          key: 'sk_test_gonka_key',
          baseUrl: 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka',
          model: 'shayan'
        }
      },
      tierLimits: {
        basic: { dailyMessageCap: 2, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true },
        plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true },
        premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true }
      },
      userAccessRules: {
        tierProviders: {
          basic: 'gemini',
          plus: 'thk',
          premium: 'gonka'
        },
        specialUsers: [
          {
            userId: 'shayan',
            provider: 'gonka',
            dailyMessageCap: 500,
            maxTokens: 4096,
            model: 'shayan',
            note: 'اکانت اختصاصی شایان با دسترسی ویژه'
          }
        ]
      }
    },
    aiDailyUsage: {}
  };

  const json = (res, status, data) => {
    res.status = status;
    res.body = data;
    return data;
  };

  const adminRoutes = adminOperationsRoutes({
    json,
    readBody: async (req) => req._body,
    requireAdmin: () => ({ name: 'Admin', role: 'admin' }),
    audit: () => {},
    saveDb: () => {},
    db
  });

  await t.test('GET /api/admin/ai/config returns userAccessRules and gonka provider', async () => {
    const req = { url: '/api/admin/ai/config', method: 'GET' };
    const res = {};
    await adminRoutes['GET /api/admin/ai/config'](req, res);

    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.ok(res.body.config.userAccessRules);
    assert.equal(res.body.config.userAccessRules.tierProviders.premium, 'gonka');
    assert.equal(res.body.config.userAccessRules.specialUsers[0].userId, 'shayan');
    assert.equal(res.body.config.providers.gonka.hasKey, true);
    assert.equal(res.body.config.providers.gonka.key, undefined);
    assert.equal(res.body.config.providers.gemini.key, undefined);
  });

  await t.test('POST /api/admin/ai/config persists updated userAccessRules', async () => {
    const req = {
      url: '/api/admin/ai/config',
      method: 'POST',
      _body: {
        userAccessRules: {
          tierProviders: {
            basic: 'gemini',
            plus: 'gonka',
            premium: 'gonka'
          },
          specialUsers: [
            {
              userId: 'shayan',
              provider: 'gonka',
              dailyMessageCap: 1000,
              maxTokens: 8192,
              model: 'shayan'
            },
            {
              userId: 'vip_athlete_99',
              provider: 'gonka',
              dailyMessageCap: 150,
              maxTokens: 4096,
              model: 'gonka-coach'
            }
          ]
        }
      }
    };
    const res = {};
    await adminRoutes['POST /api/admin/ai/config'](req, res);

    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.equal(db.aiConfig.userAccessRules.tierProviders.plus, 'gonka');
    assert.equal(res.body.config.providers.gonka.key, undefined);
    assert.equal(db.aiConfig.providers.gonka.key, 'sk_test_gonka_key');
    assert.equal(db.aiConfig.userAccessRules.specialUsers.length, 2);
    assert.equal(db.aiConfig.userAccessRules.specialUsers[0].dailyMessageCap, 1000);
  });

  await t.test('assistantRoutes routes special user "shayan" with custom limit exceeding basic tier', async () => {
    const specialUser = { id: 'shayan', name: 'Shayan' };
    let capturedTurn = null;

    const routes = assistantRoutes({
      json,
      readBody: async (req) => req._body,
      readSession: () => specialUser,
      readHealthStore: () => ({}),
      isAdmin: () => false,
      localAdmin: () => null,
      db,
      readState: () => ({ subscription: { tier: 'basic', status: 'free' } }) // Even though basic tier has cap 2
    });

    // Simulate 3 calls from 'shayan'
    for (let i = 0; i < 3; i++) {
      const req = { url: '/api/assistant/chat', method: 'POST', _body: { message: `پیام تست اختصاصی ${i + 1}` } };
      const res = {};
      await routes['POST /api/assistant/chat'](req, res);
      assert.equal(res.status, 200);
      assert.equal(res.body.ok, true);
      // Special user should receive routed provider 'gonka'
      if (res.body.metrics?.provider) {
        assert.equal(res.body.metrics.provider, 'gonka');
      }
    }

    // Now test a regular basic user who should still be blocked after 2 messages
    const regularUser = { id: 'regular_user_7', name: 'Mamoud' };
    const routesRegular = assistantRoutes({
      json,
      readBody: async (req) => req._body,
      readSession: () => regularUser,
      readHealthStore: () => ({}),
      isAdmin: () => false,
      localAdmin: () => null,
      db,
      readState: () => ({ subscription: { tier: 'basic', status: 'free' } })
    });

    const req1 = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'برنامه تمرین سینه بده' } };
    const res1 = {};
    await routesRegular['POST /api/assistant/chat'](req1, res1);
    assert.equal(res1.status, 200);

    const req2 = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'برنامه تمرین پا بده' } };
    const res2 = {};
    await routesRegular['POST /api/assistant/chat'](req2, res2);
    assert.equal(res2.status, 200);

    const req3 = { url: '/api/assistant/chat', method: 'POST', _body: { message: 'برنامه تمرین پشت بده' } };
    const res3 = {};
    await routesRegular['POST /api/assistant/chat'](req3, res3);
    assert.equal(res3.status, 429); // Exceeded basic limit 2
    assert.equal(res3.body.code, 'TIER_QUOTA_EXCEEDED');
  });
});
