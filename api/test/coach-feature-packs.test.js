/* Admin coach module packs: GET lists the shared library, POST save upserts by id, POST delete
   removes one. Pack bodies are `{ moduleId: boolean }` maps; the store checks the shape, not the
   module list. Applying a pack to coaches is the separate /features route. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { adminCoachFeaturePacksRoutes } = await import('../modules/admin/coach-feature-packs.js');

function setup({ session = null, packs } = {}) {
  const db = packs ? { coachFeaturePacks: packs } : {};
  let saved = 0;
  const audited = [];
  const routes = adminCoachFeaturePacksRoutes({
    audit: (req, action, meta) => audited.push({ action, meta }),
    crypto: { randomBytes: () => ({ toString: () => 'abcd' }) },
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readBody: req => Promise.resolve(req.body || {}),
    requireAdmin: (req, res) => {
      if (!session) { res.status = 401; res.body = { error: 'admin' }; return null; }
      return session;
    },
    saveDb: () => { saved += 1; },
    text: x => x,
  });
  return { routes, db, saved: () => saved, audited };
}

const get = async routes => { const res = {}; await routes['GET /api/admin/coaches/feature-packs']({}, res); return res; };
const save = async (routes, body) => { const res = {}; await routes['POST /api/admin/coaches/feature-packs/save']({ body }, res); return res; };
const del = async (routes, body) => { const res = {}; await routes['POST /api/admin/coaches/feature-packs/delete']({ body }, res); return res; };

test('GET refuses a non-admin caller', async () => {
  const { routes } = setup({});
  assert.equal((await get(routes)).status, 401);
});

test('GET answers an empty library with []', async () => {
  const { routes } = setup({ session: { id: 'a1' } });
  const res = await get(routes);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.packs, []);
});

test('save creates a pack, dropping non-boolean and ill-shaped feature keys', async () => {
  const { routes, db, saved, audited } = setup({ session: { id: 'a1' } });
  const res = await save(routes, { name: 'پک من', features: { shop: true, solar: false, junk: 'x', 'bad key': true } });
  assert.equal(res.status, 200);
  assert.equal(res.body.pack.id, 'fp_abcd');
  assert.deepEqual(res.body.pack.features, { shop: true, solar: false });
  assert.equal(db.coachFeaturePacks.length, 1);
  assert.ok(saved() >= 1);
  assert.equal(audited[0].action, 'admin.coach.featurePack.save');
});

test('save updates an existing pack by id in place', async () => {
  const { routes, db } = setup({ session: { id: 'a1' }, packs: [{ id: 'fp_1', name: 'قدیمی', features: { shop: true } }] });
  const res = await save(routes, { id: 'fp_1', name: 'جدید', features: { gym: true } });
  assert.equal(res.body.pack.id, 'fp_1');
  assert.equal(db.coachFeaturePacks.length, 1);
  assert.equal(db.coachFeaturePacks[0].name, 'جدید');
  assert.deepEqual(db.coachFeaturePacks[0].features, { gym: true });
});

test('save refuses a missing name or an empty feature map', async () => {
  const { routes } = setup({ session: { id: 'a1' } });
  assert.equal((await save(routes, { features: { shop: true } })).status, 400);
  assert.equal((await save(routes, { name: 'بیماژول', features: { junk: 'x' } })).status, 400);
});

test('delete removes one pack and 404s on an unknown id', async () => {
  const { routes, db } = setup({ session: { id: 'a1' }, packs: [{ id: 'fp_1' }, { id: 'fp_2' }] });
  assert.equal((await del(routes, { id: 'fp_1' })).status, 200);
  assert.deepEqual(db.coachFeaturePacks.map(p => p.id), ['fp_2']);
  assert.equal((await del(routes, { id: 'nope' })).status, 404);
});
