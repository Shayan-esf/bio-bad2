/* Admin feature access: POST /api/admin/coaches/features grants or revokes coach-panel
   features per coach or per group, and keeps `solar` in sync with `solarEnabled`. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { adminCoachesRoutes } = await import('../modules/admin/coaches.js');

function setup({ session = null, coaches } = {}) {
  const db = { coaches };
  let saved = 0;
  const audited = [];
  const routes = adminCoachesRoutes({
    audit: (req, action, meta) => audited.push({ action, meta }),
    crypto: { randomUUID: () => 'uuid' },
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    normalizeCoachCertificates: x => x,
    normalizeCoachGallery: x => x,
    readBody: req => Promise.resolve(req.body || {}),
    requireAdmin: (req, res) => {
      if (!session) { res.status = 401; res.body = { error: 'admin' }; return null; }
      return session;
    },
    saveDb: () => { saved += 1; },
    sessions: null,
    text: x => x
  });
  return { routes, db, saved: () => saved, audited };
}

const call = async (routes, body) => {
  const res = {};
  await routes['POST /api/admin/coaches/features']({ body }, res);
  return res;
};

test('refuses a non-admin caller', async () => {
  const { routes } = setup({});
  const res = await call(routes, { ids: ['c1'], features: { shop: false } });
  assert.equal(res.status, 401);
});

test('requires both ids and features', async () => {
  const { routes } = setup({ session: { id: 'a1' }, coaches: [{ id: 'c1' }] });
  assert.equal((await call(routes, { features: { shop: false } })).status, 400);
  assert.equal((await call(routes, { ids: ['c1'] })).status, 400);
});

test('applies a personal change and keeps unrelated features', async () => {
  const { routes, db, saved } = setup({
    session: { id: 'a1' },
    coaches: [{ id: 'c1', features: { solar: true } }]
  });
  const res = await call(routes, { ids: ['c1'], features: { shop: false } });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.coaches[0].features, { solar: true, shop: false });
  assert.equal(db.coaches[0].features.solar, true, 'untouched features survive');
  assert.ok(saved() >= 1);
});

test('bulk-applies to a group and syncs solar with solarEnabled', async () => {
  const { routes, db } = setup({
    session: { id: 'a1' },
    coaches: [{ id: 'c1' }, { id: 'c2' }, { id: 'c3', features: { gym: true } }]
  });
  const res = await call(routes, { ids: ['c1', 'c2', 'nope'], features: { solar: true, gym: true, junk: 'x' } });
  assert.equal(res.status, 200);
  assert.equal(res.body.coaches.length, 2, 'unknown ids are skipped');
  assert.equal(db.coaches[0].features.solar, true);
  assert.equal(db.coaches[0].solarEnabled, true, 'solarEnabled follows solar');
  assert.equal(db.coaches[1].features.gym, true);
  assert.equal(db.coaches[2].features.gym, true, 'third coach untouched');
  assert.ok(!('junk' in db.coaches[0].features), 'non-boolean values are ignored');
});

test('revoking solar clears solarEnabled', async () => {
  const { routes, db } = setup({
    session: { id: 'a1' },
    coaches: [{ id: 'c1', solarEnabled: true, features: { solar: true } }]
  });
  await call(routes, { ids: ['c1'], features: { solar: false } });
  assert.equal(db.coaches[0].solarEnabled, false);
  assert.equal(db.coaches[0].features.solar, false);
});
