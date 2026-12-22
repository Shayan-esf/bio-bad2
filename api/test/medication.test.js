import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createMedicationTick } from '../modules/medication/reminders.js';
import { medicationRoutes } from '../modules/medication/routes.js';
import { createSessions } from '../kernel/sessions.js';

function installTestDataset(dataDir, interactions = ['DDInter1164,Metformin,DDInter900,Ibuprofen,Moderate']) {
  const folder = join(dataDir, 'ddinter');
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'ddinter_downloads_code_A.csv'), [
    'DDInterID_A,Drug_A,DDInterID_B,Drug_B,Level', ...interactions,
  ].join('\n'));
}

test('medication routines recognize the existing localhost dev admin policy', async t => {
  const DATA = mkdtempSync(join(tmpdir(), 'medication-local-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA);
  const db = { users: [{ id: 'usr_admin', admin: true }] };
  const isAdmin = user => user.admin === true;
  const deps = { DATA, db, isAdmin, json: (_, status, value) => ({ status, value }),
    saveDb() {}, readBody: async req => req.body };
  const routesFor = enabled => medicationRoutes({ ...deps, ...createSessions({
    config: { ADMIN_LOCAL_AUTH: enabled, SESSION_DAYS: 1 }, secret: 'test-secret',
    getDb: () => db, isAdmin,
  }) });
  const url = '/api/medications/reminders';
  const req = { url, headers: {}, socket: { remoteAddress: '127.0.0.1' },
    body: { name: 'متفورمین', time: null, tz: 'Asia/Tehran', active: true, push: false, fa: true } };
  const local = routesFor(true);
  assert.equal((await local['PUT ' + url](req)).status, 200);
  assert.equal((await local['GET ' + url](req)).value.items.length, 1);
  assert.equal((await routesFor(false)['GET ' + url](req)).status, 401);
  assert.equal((await local['GET ' + url]({ ...req, socket: { remoteAddress: '192.0.2.1' } })).status, 401);
});

test('DDInter fixture blocks both Persian interaction examples before any write', async t => {
  const DATA = mkdtempSync(join(tmpdir(), 'ddinter-test-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA, [
    'DDInter743,Fluconazole,DDInter1951,Warfarin,Major',
    'DDInter1951,Warfarin,DDInter1008,Ketoconazole,Moderate',
  ]);
  const user = { id: 'interaction-test' };
  let writes = 0;
  const routes = medicationRoutes({
    DATA, db: { users: [user] }, sessionOf: () => ({ user }),
    json: (_res, status, value) => ({ status, value }),
    readBody: async req => req.body, saveDb: () => { writes++; },
  });
  const save = name => routes['PUT /api/medications/reminders']({
    body: { name, time: null, tz: 'Asia/Tehran', active: true, push: false, fa: true },
  });
  for (const [label, severity] of [['وارفارین + فلوکونازول', 'major'], ['وارفارین + کتوکونازول', 'moderate']]) {
    const result = await save(label);
    assert.equal(result.status, 409);
    assert.equal(result.value.interactions[0].severity, severity);
  }
  assert.equal(writes, 0);
  const anchor = await save('وارفارین');
  assert.equal(anchor.status, 200);
  assert.equal(anchor.value.interactionCoverage, 'partial');
  for (const [label, severity] of [['فلوکونازول', 'major'], ['کتوکونازول', 'moderate']]) {
    const result = await save(label);
    assert.equal(result.status, 409);
    assert.equal(result.value.error, 'medication_interaction_detected');
    assert.equal(result.value.interactions[0].severity, severity);
  }
  assert.equal(writes, 1);
  assert.equal(user.medicationReminders.length, 1);
  user.medicationReminders.push({ id: 'legacy', name: 'فلوکونازول' });
  const listed = await routes['GET /api/medications/reminders']({ url: '/api/medications/reminders' });
  assert.equal(listed.value.interactionAlerts[0].severity, 'major');
  assert.equal(listed.value.items.length, 2);
});

test('new medications fail closed until the dataset becomes available', async t => {
  const DATA = mkdtempSync(join(tmpdir(), 'ddinter-missing-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  const user = { id: 'missing-data' };
  const routes = medicationRoutes({
    DATA, db: { users: [user] }, sessionOf: () => ({ user }),
    json: (_res, status, value) => ({ status, value }),
    readBody: async req => req.body, saveDb() {},
  });
  const save = name => routes['PUT /api/medications/reminders']({
    body: { name, time: null, tz: 'Asia/Tehran', active: true, push: false, fa: true },
  });
  assert.equal((await save('متفورمین')).status, 503);
  assert.equal(user.medicationReminders, undefined);
  installTestDataset(DATA);
  assert.equal((await save('متفورمین')).status, 200);
  assert.equal((await save('ژلوفن')).status, 409);
  assert.equal(user.medicationReminders.length, 1);
});

test('medication routines and daily intake are isolated by account and date', async t => {
  const users = [{ id: 'med_user_1', name: 'One', admin: true }, { id: 'med_user_2', name: 'Two' }];
  const DATA = mkdtempSync(join(tmpdir(), 'medication-intake-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA);
  let persisted;
  const routes = medicationRoutes({
    db: { users },
    DATA,
    json: (_res, status, value) => ({ status, json: () => value }),
    sessionOf: req => req.session,
    readBody: async req => req.body,
    saveDb: () => { persisted = structuredClone(users); },
  });
  async function request(path, user, method = 'GET', body, isGhost = false) {
    const url = '/api/medications' + path;
    return routes[`${method} ${url.split('?')[0]}`]({ url, session: user && { user, isGhost }, body });
  }
  const [owner, other] = users;
  const guestSearch = await request('/search?q=ibuprofen');
  const ghostSearch = await request('/search?q=ibuprofen', owner, 'GET', null, true);
  assert.equal(guestSearch.status, 200);
  assert.equal(ghostSearch.status, 200);
  assert.deepEqual(ghostSearch.json(), guestSearch.json());
  assert.deepEqual(guestSearch.json().items[0], { en: 'Ibuprofen', fa: 'ایبوپروفن' });
  assert.equal((await request('/reminders')).status, 401);
  const search = async term => (await (await request('/search?q=' + encodeURIComponent(term), owner)).json()).items;
  assert.equal((await search('ibuprofen'))[0].en, 'Ibuprofen');
  assert.equal((await search('ايبوپروفن'))[0].en, 'Ibuprofen');
  for (const brand of ['ژلوفن', 'ژلو‌فن', 'Gelofen']) {
    const [match] = await search(brand);
    assert.equal(match.en, 'Ibuprofen');
    assert.deepEqual(match.brand, { fa: 'ژلوفن', en: 'Gelofen' });
  }
  assert.equal((await search('am')).length, 12);
  assert.deepEqual(await search('a'), []);

  const schedule = { name: 'Ibuprofen', time: '22:30', tz: 'Asia/Tehran', active: true, push: true, fa: false };
  assert.equal((await request('/reminders', owner, 'PUT', { ...schedule, time: '25:30' })).status, 400);
  const added = await request('/reminders', owner, 'PUT', schedule);
  assert.equal(added.status, 200);
  const [reminder] = (await added.json()).items;
  assert.equal(persisted[0].medicationReminders[0].id, reminder.id);
  assert.equal(reminder.time, schedule.time);
  assert.equal((await request('/reminders', owner, 'PUT', schedule)).status, 409);
  assert.deepEqual(await (await request('/reminders', other)).json(), { items: [] });
  assert.equal((await request('/reminders', owner, 'GET', null, true)).status, 403);
  assert.equal((await request('/reminders', other, 'PUT', { ...schedule, id: reminder.id })).status, 404);
  const target = '/reminders?id=' + reminder.id;
  await request(target, other, 'DELETE');
  const pause = await request('/reminders', owner, 'PUT', { ...schedule, id: reminder.id, active: false });
  assert.equal((await pause.json()).items[0].active, false);
  const date = '2026-12-04';
  const intake = { id: reminder.id, date, taken: true };
  assert.equal((await request('/intake', other, 'PUT', intake)).status, 404);
  assert.equal((await request('/intake', owner, 'PUT', { ...intake, date: '2026-02-31' })).status, 400);
  const snapshot = { id: reminder.id, name: schedule.name, time: schedule.time };
  assert.deepEqual((await request('/intake', owner, 'PUT', intake)).json().taken, [snapshot]);
  assert.deepEqual((await request('/intake', owner, 'PUT', intake)).json().taken, [snapshot]);
  assert.deepEqual(await (await request(target, owner, 'DELETE')).json(), { items: [] });
  assert.deepEqual((await request('/reminders?date=' + date, owner)).json(), { items: [], taken: [snapshot] });
  assert.deepEqual((await request('/reminders?date=' + date, other)).json(), { items: [], taken: [] });
  assert.deepEqual((await request('/reminders?date=2026-12-03', owner)).json(), { items: [], taken: [] });
  assert.deepEqual((await request('/intake', owner, 'PUT', { ...intake, taken: false })).json().taken, []);
  const unscheduled = await request('/reminders', owner, 'PUT', { ...schedule, time: null, push: false });
  assert.equal(unscheduled.status, 200);
  assert.equal(unscheduled.json().items[0].time, null);
  const supplement = (await request('/reminders', owner, 'PUT', {
    ...schedule, name: 'Vitamin D', time: null, push: false, kind: 'supplement',
  })).json().items.find(row => row.name === 'Vitamin D');
  assert.equal(supplement.kind, 'supplement');
  assert.equal((await request('/intake', owner, 'PUT', { id: supplement.id, date, taken: true })).json().taken[0].kind, 'supplement');
  const corrected = await request('/reminders', owner, 'PUT', {
    ...schedule, id: supplement.id, name: supplement.name, time: null, push: false, kind: 'medication',
  });
  assert.equal(corrected.status, 200);
  assert.equal(corrected.json().items.find(row => row.id === supplement.id).kind, undefined);
});

test('medication reminder weekdays are validated, sorted and persisted', async t => {
  const user = { id: 'days_user', name: 'Days' };
  const DATA = mkdtempSync(join(tmpdir(), 'medication-days-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA);
  let persisted;
  const routes = medicationRoutes({
    db: { users: [user] }, DATA,
    json: (_res, status, value) => ({ status, json: () => value }),
    sessionOf: req => req.session,
    readBody: async req => req.body,
    saveDb: () => { persisted = structuredClone(user); },
  });
  const save = body => routes['PUT /api/medications/reminders']({ body, session: { user } });
  const base = { name: 'Ibuprofen', time: '08:00', tz: 'Asia/Tehran', active: true, push: false, fa: true };
  for (const days of [[], [7], [-1], [1, 1], [1.5], 'all']) {
    assert.equal((await save({ ...base, days })).status, 400, JSON.stringify(days));
  }
  const added = await save({ ...base, days: [5, 1, 3] });
  assert.equal(added.status, 200);
  assert.deepEqual(added.json().items[0].days, [1, 3, 5]);
  assert.deepEqual(persisted.medicationReminders[0].days, [1, 3, 5]);
  // The same medication at the same time on different days is a different schedule.
  const other = await save({ ...base, days: [2] });
  assert.equal(other.status, 200);
  assert.equal(other.json().items.length, 2);
  assert.equal((await save({ ...base, days: [1, 3, 5] })).status, 409);
  // A request from an older client carries no `days` and keeps the saved schedule.
  const edited = await save({ ...base, id: added.json().items[0].id, active: false });
  assert.equal(edited.status, 200);
  assert.deepEqual(edited.json().items.find(row => row.id === added.json().items[0].id).days, [1, 3, 5]);
  // A new reminder with no `days` still repeats every day.
  const legacy = await save({ ...base, name: 'Paracetamol' });
  assert.equal(legacy.status, 200);
  assert.deepEqual(legacy.json().items.find(row => row.name === 'Paracetamol').days, [0, 1, 2, 3, 4, 5, 6]);
});

test('scheduled push uses local time, omits medication names and is deduplicated after reload', async () => {
  const reminder = { id: 'reminder-1', name: 'private label', active: true, push: true, fa: true, time: '23:58', tz: 'Asia/Tehran' };
  const user = { id: 'user-1', medicationReminders: [
    reminder,
    { ...reminder, id: 'muted', push: false },
    { ...reminder, id: 'paused', active: false },
  ] };
  const subs = [{ userId: user.id }];
  let persisted;
  const messages = [];
  const dependencies = {
    db: { users: [user], subs },
    saveDb: () => { persisted = structuredClone(user); },
    sendPush: async (uid, payload) => { messages.push({ uid, payload }); return { accepted: 1 }; },
  };
  const run = createMedicationTick(dependencies);
  await run(Date.parse('2026-12-04T20:27:59Z'));
  assert.equal(messages.length, 0);
  const now = Date.parse('2026-12-04T20:31:00Z');
  await Promise.all([run(now), run(now)]);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].payload.url, '#/nutrition?section=medications');
  assert.ok(!JSON.stringify(messages[0]).includes(reminder.name));
  assert.equal(persisted.medicationReminders[0].lastSent, '2026-12-04');
  const restarted = createMedicationTick({ ...dependencies, db: { users: [persisted], subs } });
  await restarted(now + 10000);
  assert.equal(messages.length, 1);
});

test('weekly reminders only push on their selected weekdays', async () => {
  // 2026-12-04 is a Friday (getDay() 5) in the reminder's time zone.
  const base = { name: 'private label', active: true, push: true, fa: true, time: '23:58', tz: 'Asia/Tehran' };
  const user = { id: 'user-1', medicationReminders: [
    { ...base, id: 'friday', days: [5] },
    { ...base, id: 'monday', days: [1] },
  ] };
  const messages = [];
  const run = createMedicationTick({
    db: { users: [user], subs: [{ userId: user.id }] },
    saveDb: () => {},
    sendPush: async (uid, payload) => { messages.push({ uid, payload }); return { accepted: 1 }; },
  });
  await run(Date.parse('2026-12-04T20:31:00Z'));
  assert.equal(messages.length, 1);
  assert.equal(messages[0].payload.tag, 'medication-friday-2026-12-04');
});

test('medication reminder dosage is validated and persisted for countable and topical forms', async t => {
  const DATA = mkdtempSync(join(tmpdir(), 'medication-dose-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA);
  const user = { id: 'dose-user' };
  const routes = medicationRoutes({
    DATA, db: { users: [user] }, sessionOf: () => ({ user }),
    json: (_res, status, value) => ({ status, value }),
    readBody: async req => req.body, saveDb() {},
  });
  const save = (name, dose) => routes['PUT /api/medications/reminders']({
    body: { name, time: null, tz: 'Asia/Tehran', active: true, push: false, fa: true, dose },
  });

  assert.equal((await save('ویتامین دی', { unit: 'invalid', amount: 1 })).status, 400);
  assert.equal((await save('ویتامین دی', { unit: 'tablet', amount: 0 })).status, 400);

  const sachet = await save('پودر منیزیم', { unit: 'sachet', amount: 2 });
  assert.equal(sachet.status, 200);
  assert.deepEqual(sachet.value.items[0].dose, { unit: 'sachet', amount: 2 });

  const topical = await save('پماد دیکلوفناک', { unit: 'topical' });
  assert.equal(topical.status, 200);
  assert.deepEqual(topical.value.items.find(row => row.name === 'پماد دیکلوفناک').dose, { unit: 'topical' });
});

test('supplement inventory and nutrients persist and auto-deduct/restore on daily intake toggle', async t => {
  const DATA = mkdtempSync(join(tmpdir(), 'medication-inventory-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA);
  const user = { id: 'inv-user' };
  const routes = medicationRoutes({
    DATA, db: { users: [user] }, sessionOf: () => ({ user }),
    json: (_res, status, value) => ({ status, value }),
    readBody: async req => req.body, saveDb() {},
  });

  const saved = await routes['PUT /api/medications/reminders']({
    body: {
      name: 'پروتئین وی', kind: 'supplement', time: null, tz: 'Asia/Tehran',
      active: true, push: false, fa: true,
      dose: { unit: 'scoop', amount: 2 },
      inventory: { total: 60, remaining: 60 },
      nutrients: { proteinPerUnit: 24 },
    },
  });
  assert.equal(saved.status, 200);
  const item = saved.value.items[0];
  assert.deepEqual(item.inventory, { total: 60, remaining: 60 });
  assert.deepEqual(item.nutrients, { proteinPerUnit: 24 });

  const takenRes = await routes['PUT /api/medications/intake']({
    body: { id: item.id, date: '2026-12-05', taken: true },
  });
  assert.equal(takenRes.status, 200);
  assert.equal(takenRes.value.items[0].inventory.remaining, 58);

  const untakenRes = await routes['PUT /api/medications/intake']({
    body: { id: item.id, date: '2026-12-05', taken: false },
  });
  assert.equal(untakenRes.status, 200);
  assert.equal(untakenRes.value.items[0].inventory.remaining, 60);
});

test('GET /api/medications/reminders returns lightweight nutrientTimingTips without extra DDInter RAM', async t => {
  const DATA = mkdtempSync(join(tmpdir(), 'nutrient-timing-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA);
  const user = {
    id: 'timing-user',
    medicationReminders: [
      { id: 'r1', name: 'آهن', active: true, time: '09:00', tz: 'Asia/Tehran' },
      { id: 'r2', name: 'کلسیم', active: true, time: '09:00', tz: 'Asia/Tehran' },
      { id: 'r3', name: 'ویتامین D', active: true, time: '13:00', tz: 'Asia/Tehran' },
    ],
  };
  const routes = medicationRoutes({
    DATA, db: { users: [user] }, sessionOf: () => ({ user }),
    json: (_res, status, value) => ({ status, value }),
    readBody: async req => req.body, saveDb() {},
  });

  const listed = await routes['GET /api/medications/reminders']({ url: '/api/medications/reminders' });
  assert.equal(listed.status, 200);
  assert.ok(Array.isArray(listed.value.nutrientTimingTips));
  assert.equal(listed.value.nutrientTimingTips.length, 3);
  const ironTip = listed.value.nutrientTimingTips.find(x => x.ruleId === 'iron_absorption');
  assert.ok(ironTip);
  assert.equal(ironTip.pairWith, 'کلسیم');
  assert.ok(ironTip.textFa.includes('ویتامین C'));
});

test('Iranian brand aliases and catalog normalization resolve DDInter interactions', async t => {
  const { interactionNameCandidates } = await import('../modules/medication/ddinter.js');
  const { searchMedications } = await import('../modules/medication/routes.js');

  assert.ok(interactionNameCandidates('Aspirin').includes('acetylsalicylicacid'));
  assert.ok(interactionNameCandidates('Adrenaline auto-injector').includes('epinephrine'));
  assert.ok(interactionNameCandidates('Acetazolamide tablets (glaucoma)').includes('acetazolamide'));
  assert.ok(interactionNameCandidates('Diclofenac Sodium').includes('diclofenac'));
  assert.ok(interactionNameCandidates('HCTZ').includes('hydrochlorothiazide'));
  assert.ok(interactionNameCandidates('L-Thyroxine').includes('levothyroxine'));

  const plavixHits = await searchMedications('پلویکس');
  assert.ok(plavixHits.some(row => row.en === 'Clopidogrel'));
  const ozempicHits = await searchMedications('اوزمپیک');
  assert.ok(ozempicHits.some(row => row.en === 'Semaglutide'));
  const concorHits = await searchMedications('کونکور');
  assert.ok(concorHits.some(row => row.en === 'Bisoprolol'));

  const DATA = mkdtempSync(join(tmpdir(), 'ddinter-iran-'));
  t.after(() => rmSync(DATA, { recursive: true, force: true }));
  installTestDataset(DATA, [
    'DDInter101,Acetylsalicylic acid,DDInter202,Warfarin,Major',
    'DDInter301,Clopidogrel,DDInter401,Omeprazole,Major',
    'DDInter501,Diclofenac,DDInter202,Warfarin,Major',
  ]);
  const user = { id: 'iran-brand-user' };
  const routes = medicationRoutes({
    DATA, db: { users: [user] }, sessionOf: () => ({ user }),
    json: (_res, status, value) => ({ status, value }),
    readBody: async req => req.body, saveDb() {},
  });
  const save = name => routes['PUT /api/medications/reminders']({
    body: { name, time: null, tz: 'Asia/Tehran', active: true, push: false, fa: true },
  });

  // Brand "کومادین" -> Warfarin, then "آسپرین" -> Aspirin -> Acetylsalicylic acid
  assert.equal((await save('کومادین')).status, 200);
  const aspirinBlocked = await save('آسپرین');
  assert.equal(aspirinBlocked.status, 409);
  assert.equal(aspirinBlocked.value.interactions[0].severity, 'major');

  // Salt form "Diclofenac Sodium" -> Diclofenac vs Warfarin
  const diclofenacBlocked = await save('Diclofenac Sodium');
  assert.equal(diclofenacBlocked.status, 409);

  // Brand "پلویکس" (Clopidogrel) vs brand "لوسک" (Omeprazole)
  assert.equal((await save('لوسک')).status, 200);
  const plavixBlocked = await save('پلویکس');
  assert.equal(plavixBlocked.status, 409);
  assert.equal(plavixBlocked.value.interactions[0].severity, 'major');
});
