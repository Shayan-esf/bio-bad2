/* Publishing the solar profile is an admin act: the service flag alone is not enough for the
   directory, and unpublishing the service always unpublishes the card. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { adminCoachesRoutes } from '../modules/admin/coaches.js';

function setup(body) {
  const db = { coaches: [{ id: 'c1', name: 'مرکز آفتاب', solarEnabled: true, solarPublic: false }] };
  const routes = adminCoachesRoutes({
    audit: () => {},
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
    db,
    json: (res, status, payload) => { res.status = status; res.body = payload; return res; },
    normalizeCoachCertificates: value => value,
    normalizeCoachGallery: value => value,
    readBody: async () => body,
    requireAdmin: () => ({ id: 'admin' }),
    saveDb: () => {},
    sessions: {},
    text: value => String(value || ''),
  });
  return { db, routes };
}

const toggle = (db, routes, body) => {
  const res = {};
  return routes['POST /api/admin/coaches/toggle-solar']({ body }, res).then(() => res);
};

test('an admin publishes a solar profile without touching the service flag', async () => {
  const { db, routes } = setup({ id: 'c1', solarPublic: true });
  const res = await toggle(db, routes);
  assert.equal(res.status, 200);
  assert.equal(db.coaches[0].solarEnabled, true);
  assert.equal(db.coaches[0].solarPublic, true);
});

test('disabling the solar service unpublishes the directory card', async () => {
  const { db, routes } = setup({ id: 'c1', solarEnabled: false });
  db.coaches[0].solarPublic = true;
  await toggle(db, routes);
  assert.equal(db.coaches[0].solarEnabled, false);
  assert.equal(db.coaches[0].solarPublic, false);
});

test('a public flag cannot survive on a disabled service', async () => {
  const { db, routes } = setup({ id: 'c1', solarPublic: true });
  db.coaches[0].solarEnabled = false;
  await toggle(db, routes);
  assert.equal(db.coaches[0].solarPublic, false);
});
