import test from 'node:test';
import assert from 'node:assert/strict';
import { tempData } from './helpers.mjs';

tempData();
const { dietRoutes } = await import('../modules/diet/routes.js');
const { supplementRoutes } = await import('../modules/supplements/routes.js');

const ADMIN = { id: 'usr_admin', name: 'مدیر تست', admin: true };

/* The public bank contract: a draft is invisible to coaches, a published record is visible,
 * and every write goes through requireAdmin with the program_bank section. */
function harness({ session = null, local = null, admin = ADMIN } = {}) {
  const audits = [];
  const adminCalls = [];
  const deps = {
    json: (res, status, body) => { res.status = status; res.body = body; },
    readBody: async req => req.body || {},
    readSession: () => session,
    localAdmin: () => local,
    requireAdmin: (req, res, section = null, action = 'view') => {
      adminCalls.push({ section, action });
      if (!admin) { deps.json(res, 403, { ok: false, error: 'forbidden' }); return null; }
      return admin;
    },
    audit: (req, event, detail) => audits.push({ event, detail }),
  };
  const routes = { ...dietRoutes(deps), ...supplementRoutes(deps) };
  const call = async (key, body) => {
    const res = {};
    const routeFn = routes[key];
    if (!routeFn) throw new Error(`No route for ${key}`);
    await routeFn({ body, url: 'http://localhost' + key.split(' ')[1] }, res);
    return res;
  };
  return { call, audits, adminCalls };
}

const dietDraft = {
  title: 'رژیم عمومی تست',
  goal: 'hypertrophy',
  goalLabel: 'حجم خشک',
  targetCalories: 2500,
  proteinGrams: 180,
  carbsGrams: 260,
  fatsGrams: 70,
  meals: [{ id: 'slot_breakfast', key: 'breakfast', label: 'صبحانه', items: [{ id: 'f1', name: 'تخم مرغ', amount: '۳ عدد', kcal: 210 }] }],
};

const stackDraft = {
  name: 'استک عمومی تست',
  desc: 'کراتین + گلوتامین',
  target: 'حجم',
  supplements: [{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آب' }, { name: '  ' }],
};

test('public diet templates require a session or the local admin fallback', async () => {
  const { call } = harness();
  const r = await call('GET /api/diet/templates');
  assert.equal(r.status, 401);

  const local = harness({ local: ADMIN });
  const r2 = await local.call('GET /api/diet/templates');
  assert.equal(r2.status, 200);
  assert.ok(r2.body.templates.length >= 3); // shipped seeds stay public
});

test('a saved diet draft stays out of the public bank until published', async () => {
  const { call, audits, adminCalls } = harness({ session: { id: 'coach_1' } });

  const saved = await call('POST /api/admin/diet-templates', { template: { ...dietDraft, published: false } });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.ok, true);
  assert.equal(saved.body.template.published, false);
  assert.equal(saved.body.template.authorRole, 'admin');
  const id = saved.body.template.id;
  assert.deepEqual(adminCalls[0], { section: 'program_bank', action: 'edit' });
  assert.equal(audits[0].event, 'admin.diet_template.save');

  const publicList = await call('GET /api/diet/templates');
  assert.ok(!publicList.body.templates.some(t => t.id === id));

  const adminList = await call('GET /api/admin/diet-templates');
  assert.ok(adminList.body.templates.some(t => t.id === id));

  const published = await call('POST /api/admin/diet-templates', { template: { ...saved.body.template, published: true } });
  assert.equal(published.body.template.published, true);
  const publicAfter = await call('GET /api/diet/templates');
  assert.ok(publicAfter.body.templates.some(t => t.id === id));

  const unpublished = await call('POST /api/admin/diet-templates', { template: { ...published.body.template, published: false } });
  assert.equal(unpublished.body.template.published, false);
  const publicFinal = await call('GET /api/diet/templates');
  assert.ok(!publicFinal.body.templates.some(t => t.id === id));
});

test('diet template delete is gated on program_bank delete and audited', async () => {
  const { call, audits, adminCalls } = harness({ session: { id: 'coach_1' } });
  const saved = await call('POST /api/admin/diet-templates', { template: dietDraft });
  const id = saved.body.template.id;

  const denied = harness({ admin: null });
  const r = await denied.call('POST /api/admin/diet-templates/delete', { id });
  assert.equal(r.status, 403);

  const deleted = await call('POST /api/admin/diet-templates/delete', { id });
  assert.equal(deleted.status, 200);
  assert.deepEqual(adminCalls[adminCalls.length - 1], { section: 'program_bank', action: 'delete' });
  assert.equal(audits[audits.length - 1].event, 'admin.diet_template.delete');
  const adminList = await call('GET /api/admin/diet-templates');
  assert.ok(!adminList.body.templates.some(t => t.id === id));
});

test('public supplement stacks require a session or the local admin fallback', async () => {
  const { call } = harness();
  const r = await call('GET /api/supplement/stacks');
  assert.equal(r.status, 401);

  const local = harness({ local: ADMIN });
  const r2 = await local.call('GET /api/supplement/stacks');
  assert.equal(r2.status, 200);
  assert.equal(r2.body.stacks.length, 5); // shipped seeds
  assert.ok(r2.body.stacks.every(s => s.published !== false));
});

test('a saved stack draft stays out of the public bank until published', async () => {
  const { call, audits, adminCalls } = harness({ session: { id: 'coach_1' } });

  const saved = await call('POST /api/admin/supplement-stacks', { stack: { ...stackDraft, published: false } });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.stack.published, false);
  assert.equal(saved.body.stack.authorRole, 'admin');
  assert.equal(saved.body.stack.supplements.length, 1); // unnamed row dropped
  const id = saved.body.stack.id;
  assert.deepEqual(adminCalls[0], { section: 'program_bank', action: 'edit' });
  assert.equal(audits[0].event, 'admin.supplement_stack.save');

  const publicList = await call('GET /api/supplement/stacks');
  assert.ok(!publicList.body.stacks.some(s => s.id === id));

  const adminList = await call('GET /api/admin/supplement-stacks');
  assert.ok(adminList.body.stacks.some(s => s.id === id));

  await call('POST /api/admin/supplement-stacks', { stack: { ...saved.body.stack, published: true } });
  const publicAfter = await call('GET /api/supplement/stacks');
  assert.ok(publicAfter.body.stacks.some(s => s.id === id));

  const deleted = await call('POST /api/admin/supplement-stacks/delete', { id });
  assert.equal(deleted.status, 200);
  assert.deepEqual(adminCalls[adminCalls.length - 1], { section: 'program_bank', action: 'delete' });
  const publicFinal = await call('GET /api/supplement/stacks');
  assert.ok(!publicFinal.body.stacks.some(s => s.id === id));
});

test('admin bank writes are refused without an admin', async () => {
  const { call } = harness({ session: { id: 'coach_1' }, admin: null });
  for (const key of ['POST /api/admin/diet-templates', 'POST /api/admin/supplement-stacks', 'GET /api/admin/diet-templates', 'GET /api/admin/supplement-stacks']) {
    const r = await call(key, {});
    assert.equal(r.status, 403, key);
  }
});