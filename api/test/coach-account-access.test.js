import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountRoutes } from '../modules/account/routes.js';
import { adminSubscriptionsRoutes } from '../modules/admin/subscriptions.js';
import { coachingRoutes } from '../modules/coaching/routes.js';
import { syncRoutes } from '../modules/sync/routes.js';
import { ensureCoachAccountProfile } from '../modules/coach/account-profile.js';
import { createIdentity } from '../kernel/identity.js';

const json = (res, status, body) => Object.assign(res, { status, body });
const call = async (handler, req = {}) => {
  const res = {};
  await handler(req, res);
  return res;
};
const { publicUser } = createIdentity({ ADMIN_UIDS: [] });

test('admin coach assignment creates one private panel and updates an existing session', async () => {
  const member = { id: 'member', name: 'Member' };
  const other = { id: 'other', name: 'Other' };
  const db = { users: [member, other], coaches: [] };
  const assign = adminSubscriptionsRoutes({
    db, json, ensureCoachAccountProfile, requireAdmin: () => ({ name: 'Admin' }),
    readBody: async () => ({ id: member.id, tier: 'basic', role: 'coach' }),
    audit() {}, atomicWrite() {}, readState: () => null, saveDb() {}, stateFile() {},
  })['POST /api/admin/user/subscription'];
  assert.equal((await call(assign)).status, 200);
  assert.equal((await call(assign)).status, 200);
  assert.equal(db.coaches.length, 1);
  assert.equal(db.coaches[0].userId, member.id);

  const revision = syncRoutes({ json, publicUser, readSession: () => member, readStateCached: () => null })['GET /api/data/rev'];
  assert.deepEqual((await call(revision)).body.coachAccount, {
    role: 'coach', isCoach: true, coachId: db.coaches[0].id,
  });

  const directory = coachingRoutes({
    db, json, publicCoach: c => ({ id: c.id }), sessionOf: req => ({ user: req.user }),
  })['GET /api/coaches'];
  assert.deepEqual((await call(directory, { url: '/api/coaches' })).body.coaches, []);
  assert.deepEqual((await call(directory, { url: '/api/coaches?mine=1', user: other })).body.coaches, []);
  assert.deepEqual((await call(directory, { url: '/api/coaches?mine=1', user: member })).body.coaches, [
    { id: member.coachId, userId: member.id },
  ]);
});

test('an already assigned coach recovers the linked profile when opening the app', async () => {
  const member = { id: 'legacy', name: 'Legacy', role: 'coach' };
  const db = { coaches: [{ id: 'existing', userId: member.id, status: 'verified' }] };
  let saves = 0;
  const me = accountRoutes({
    db, json, ensureCoachAccountProfile, publicUser, saveDb: () => { saves++; }, sessionOf: () => ({ user: member }),
  })['GET /api/me'];
  assert.equal((await call(me)).body.user.coachId, 'existing');
  assert.equal((await call(me)).body.user.coachId, 'existing');
  assert.equal(db.coaches.length, 1);
  assert.equal(saves, 1);
});
