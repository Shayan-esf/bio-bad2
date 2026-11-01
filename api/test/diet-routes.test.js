import test from 'node:test';
import assert from 'node:assert/strict';
import { tempData } from './helpers.mjs';

tempData();
const { dietRoutes } = await import('../modules/diet/routes.js');

function harness(user = { id: 'u1' }) {
  const routes = dietRoutes({
    json: (res, status, body) => { res.status = status; res.body = body; },
    readBody: async req => req.body || {},
    readSession: () => user
  });
  const call = async (key, body, url = 'http://localhost' + key.split(' ')[1]) => {
    const res = {};
    const routeFn = routes[key.split('?')[0]];
    if (!routeFn) throw new Error(`No route for ${key}`);
    await routeFn({ body, url }, res);
    return res;
  };
  return { call, routes };
}

test('diet routes require session authentication', async () => {
  const { call } = harness(null);
  const r = await call('GET /api/diet/plan');
  assert.equal(r.status, 401);
  assert.equal(r.body.ok, false);
});

test('GET /api/diet/plan returns empty plan for fresh user', async () => {
  const { call } = harness({ id: 'u_fresh' });
  const r = await call('GET /api/diet/plan');
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  assert.equal(r.body.plan, null);
  assert.deepEqual(r.body.plans, []);
});

test('POST /api/diet/plan saves a plan and GET retrieves it', async () => {
  const { call } = harness({ id: 'u_test_1' });
  const planData = {
    id: 'p_custom_1',
    title: 'رژیم تست پروتئین بالا',
    weeklyDays: {
      0: { dayName: 'شنبه', targetKcal: 2500 }
    }
  };

  const postRes = await call('POST /api/diet/plan', { plan: planData });
  assert.equal(postRes.status, 200);
  assert.equal(postRes.body.ok, true);
  assert.equal(postRes.body.plan.id, 'p_custom_1');

  const getRes = await call('GET /api/diet/plan');
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.plan.title, 'رژیم تست پروتئین بالا');
  assert.equal(getRes.body.plans.length, 1);
});

test('DELETE /api/diet/plan removes the plan', async () => {
  const { call } = harness({ id: 'u_test_1' });
  const delRes = await call('DELETE /api/diet/plan', null, 'http://localhost/api/diet/plan?id=p_custom_1');
  assert.equal(delRes.status, 200);
  assert.equal(delRes.body.plans.length, 0);

  const getRes = await call('GET /api/diet/plan');
  assert.equal(getRes.body.plan, null);
});

test('GET /api/diet/template returns default template', async () => {
  const { call } = harness(null);
  const r = await call('GET /api/diet/template');
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  assert.ok(r.body.template.title);
});
