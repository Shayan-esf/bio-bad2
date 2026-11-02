/* Two costs the reminder sweep used to pay per user, proven against the real engine with the send
   stubbed out (so nothing leaves this machine and no certificate is needed):

   1. PUSH_SEND_SLOTS is the instance-wide ceiling on outbound push connections. PUSH_CONCURRENCY=6
   only ever limited one user's send, and the tick starts one send per user, so a sweep at 500
   profiles was 3,000 connections out at once. Eight subscriptions under a two-slot ceiling have to
   arrive in batches of two — the stub counts how many were open at the same moment.
   2. One saveDb per sweep, not one per marked user. saveDb is a synchronous rewrite of the whole db
   (18 ms at 500 profiles measured), so the old shape blocked the event loop for seconds on a minute
   when many reminders came due. Three users firing in one sweep must produce one write carrying all
   three marks. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import webpush from 'web-push';
import { createPushEngine } from '../modules/push/engine.js';

const REAL_SEND = webpush.sendNotification;
const wait = ms => new Promise(r => setTimeout(r, ms));

// hh:mm the way the engine's userNow() derives it, so a reminder seeded this way is due now.
const hhmmOf = d => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', hour12: false, hour: '2-digit', minute: '2-digit' }).formatToParts(d);
  const g = type => parts.find(p => p.type === type)?.value;
  return `${g('hour')}:${g('minute')}`;
};
// Three minutes ago, not "now": inside the 15-minute catch-up window a minute rolling over while
// the sweep runs cannot make one of the three users stop being due, so the single write under test
// is the only write that happens.
const threeMinutesAgo = new Date(Date.now() - 3 * 60000);
const sameUtcDay = threeMinutesAgo.getUTCDate() === new Date().getUTCDate();
const dueState = () => ({
  _rev: 1, lang: 'en',
  reminder: { on: true, time: hhmmOf(threeMinutesAgo), tz: 'UTC' },
  routines: [{ id: 'r1', name: 'Full body', emoji: '💪', ex: [] }],
  week: { 0: 'r1', 1: 'r1', 2: 'r1', 3: 'r1', 4: 'r1', 5: 'r1', 6: 'r1' },
  workouts: []
});

/* `env` is assigned before the factory runs, because kernel/config.js accessors are read at
   construction — the same way a real boot reads them. */
async function harness(t, { users, subsPerUser = 1, env = {}, stateOf = () => ({ _rev: 1, lang: 'en' }) }) {
  const previous = {};
  for (const [k, v] of Object.entries(env)) { previous[k] = process.env[k]; process.env[k] = v; }
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-engine-'));
  fs.writeFileSync(path.join(dataDir, 'vapid.json'), JSON.stringify(webpush.generateVAPIDKeys()));
  const db = {
    users: Array.from({ length: users }, (_, i) => ({ id: `u${i}`, name: `U${i}`, created: '2026-01-01T00:00:00.000Z' })),
    creds: [], subs: [], invites: []
  };
  for (const u of db.users) {
    for (let i = 0; i < subsPerUser; i++) db.subs.push({ userId: u.id, endpoint: `https://push.example.com/${u.id}/${i}`, keys: { p256dh: 'p', auth: 'a' }, created: '2026-01-01T00:00:00.000Z' });
    fs.writeFileSync(path.join(dataDir, `state-${u.id}.json`), JSON.stringify(stateOf()));
  }
  const sent = [];
  const open = { now: 0, max: 0 };
  webpush.sendNotification = async sub => {
    open.now++;
    open.max = Math.max(open.max, open.now);
    sent.push(sub.endpoint);
    await wait(40);
    open.now--;
    return { statusCode: 201 };
  };
  t.after(() => {
    webpush.sendNotification = REAL_SEND;
    for (const [k, v] of Object.entries(previous)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
    fs.rmSync(dataDir, { recursive: true, force: true });
  });

  let saves = 0;
  const engine = createPushEngine({
    DATA: dataDir, ORIGIN: 'https://example.com', SECURE: true, db, fs, path,
    livePresence: () => false,
    readStateCached: uid => JSON.parse(fs.readFileSync(path.join(dataDir, `state-${uid}.json`), 'utf8')),
    saveDb: () => { saves++; }
  });
  return { engine, db, sent, open, saves: () => saves };
}

test('a send is capped by the instance-wide slots, not only by its own concurrency', async t => {
  const h = await harness(t, { users: 1, subsPerUser: 8, env: { PUSH_SEND_SLOTS: '2' } });
  await h.engine.sendPush('u0', { title: 'x' });
  assert.equal(h.sent.length, 8, 'every subscription was reached');
  assert.ok(h.open.max > 1, `the stub never overlapped (${h.open.max}) — a ceiling this would not notice`);
  assert.ok(h.open.max <= 2, `${h.open.max} sends were in flight at once, over the 2-slot ceiling`);
});

test('one sweep marks every user due and writes db.json once for all of them', { skip: !sameUtcDay || undefined }, async t => {
  const h = await harness(t, { users: 3, env: { REMINDER_TICK_MS: '80' }, stateOf: dueState });
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline && h.db.users.every(u => !u.lastReminder)) await wait(30);
  assert.ok(h.db.users.every(u => u.lastReminder), `not every reminder fired: ${JSON.stringify(h.db.users)}`);
  assert.equal(h.sent.length, 3, 'all three users were sent to');
  assert.equal(h.saves(), 1, `the sweep wrote db.json ${h.saves()} times for three marks`);
});
