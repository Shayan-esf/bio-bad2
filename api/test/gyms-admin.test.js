/* The gym catalogue's admin writes: a zero that has to survive, lists an admin can empty, and
   the one gym the demo pass is built from. Real server.js in a child, same as the other admin
   route tests. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boundPort } from './helpers.mjs';

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = crypto.randomBytes(32).toString('hex');
const ADMIN = 'u_adm_gym';
const cookie = 'gymsid=' + (() => {
  const payload = `${ADMIN}:${Date.now() + 86400000}:0`;
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
})();
const asAdmin = { Cookie: cookie, 'Content-Type': 'application/json' };

async function startServer(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-catalogue-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [{ id: ADMIN, name: 'Adminna', created: new Date().toISOString(), admin: true }],
    creds: [], subs: [], invites: []
  }));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost' }
  });
  const h = { api: '', log: '', dataDir };
  child.stdout.on('data', d => h.log += d);
  child.stderr.on('data', d => h.log += d);
  t.after(() => { child.kill('SIGKILL'); fs.rmSync(dataDir, { recursive: true, force: true }); });
  h.port = await boundPort(child, () => h.log);
  h.api = `http://127.0.0.1:${h.port}`;
  h.get = async p => { const r = await fetch(`${h.api}${p}`, { headers: asAdmin }); return { status: r.status, body: await r.json() }; };
  h.public = async p => { const r = await fetch(`${h.api}${p}`); return { status: r.status, body: await r.json() }; };
  h.post = async (p, body) => {
    const r = await fetch(`${h.api}${p}`, { method: 'POST', headers: asAdmin, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  h.gyms = async () => (await h.get('/api/admin/gyms')).body.gyms;
  return h;
}

test('the sample gym is a single public choice', async t => {
  const h = await startServer(t);
  assert.equal((await h.public('/api/gyms/sample')).body.sample, null);

  let r = await h.post('/api/admin/gyms/sample', { id: 'gym_2' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.sample.id, 'gym_2');
  assert.ok(r.body.sample.name);
  assert.equal((await h.public('/api/gyms/sample')).body.sample.id, 'gym_2');

  // Moving the choice clears the previous one.
  r = await h.post('/api/admin/gyms/sample', { id: 'gym_1' });
  assert.equal(r.status, 200);
  const gyms = await h.gyms();
  assert.deepEqual(gyms.filter(g => g.isSample).map(g => g.id), ['gym_1']);

  // A non-active gym cannot be the sample, and an unknown id is a 404.
  assert.equal((await h.post('/api/admin/gyms/sample', { id: 'gym_3' })).status, 409);
  assert.equal((await h.post('/api/admin/gyms/sample', { id: 'gym_nope' })).status, 404);

  // Suspending the sample drops it, so the demo falls back to its shipped copy.
  await h.post('/api/admin/gyms/status', { id: 'gym_1', status: 'suspended' });
  assert.equal((await h.gyms()).find(g => g.id === 'gym_1').isSample, false);
  assert.equal((await h.public('/api/gyms/sample')).body.sample, null);

  // Clearing the choice is explicit too.
  r = await h.post('/api/admin/gyms/sample', { id: null });
  assert.equal(r.status, 200);
  assert.equal(r.body.sample, null);
});

test('saving a gym keeps zeros and lets the admin empty lists', async t => {
  const h = await startServer(t);
  const r = await h.post('/api/admin/gyms/save', {
    id: 'gym_1',
    name: 'مجموعه ورزشی تست',
    membershipFeeMonthly: 0,
    vipPackagePrice: 0,
    currentAttendance: 0,
    coachCount: 0,
    activeClassesCount: 0,
    rating: 0,
    sessions: [],
    coaches: []
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));

  const gym = (await h.gyms()).find(g => g.id === 'gym_1');
  for (const key of ['membershipFeeMonthly', 'vipPackagePrice', 'currentAttendance', 'coachCount', 'activeClassesCount', 'rating']) {
    assert.equal(gym[key], 0, `${key} survives as zero`);
  }
  assert.deepEqual(gym.sessions, []);
  assert.deepEqual(gym.coaches, []);
  assert.equal(gym.name, 'مجموعه ورزشی تست');

  // A field left out of the body keeps its stored value rather than reverting to a default.
  await h.post('/api/admin/gyms/save', { id: 'gym_1', name: 'مجموعه ورزشی تست' });
  const again = (await h.gyms()).find(g => g.id === 'gym_1');
  assert.equal(again.membershipFeeMonthly, 0);
  assert.equal(again.hallCapacity, gym.hallCapacity);
});

test('hero copy stores promo slides without the design fields', async t => {
  const h = await startServer(t);
  const r = await h.post('/api/admin/gyms/hero/save', {
    enabled: true,
    title: 'تیتر تست',
    subtitle: 'زیرتیتر',
    footerNote: 'پانوشت',
    promos: [
      { id: 'program', tag: 'تگ ۱', title: 'تیتر ۱', desc: 'توضیح ۱', grad: 'from-red-600', icon: 'crown' },
      { id: 'partners', tag: '', title: 'تیتر ۳', desc: 'توضیح ۳' },
      { id: 'unknown', title: 'نادیده' }
    ]
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));

  const hero = (await h.public('/api/gyms/hero')).body.hero;
  assert.equal(hero.title, 'تیتر تست');
  assert.deepEqual(hero.promos.map(p => p.id), ['program', 'partners']);
  const program = hero.promos.find(p => p.id === 'program');
  assert.equal(program.title, 'تیتر ۱');
  assert.equal('grad' in program, false);
  assert.equal('icon' in program, false);

  // A later save without promos keeps what is stored.
  await h.post('/api/admin/gyms/hero/save', { title: 'تیتر دوم', subtitle: 'زیرتیتر' });
  const kept = (await h.public('/api/gyms/hero')).body.hero;
  assert.equal(kept.promos.length, 2);
  assert.equal(kept.title, 'تیتر دوم');
});
