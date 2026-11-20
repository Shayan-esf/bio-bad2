/* The admin banner editor manages one slider per page. Plan keeps db.planBanners, every other
   page lives under db.pageBanners[placement]; one save must never overwrite another page. */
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
const ADMIN = 'u_adm_banners';
const cookie = 'gymsid=' + (() => {
  const payload = `${ADMIN}:${Date.now() + 86400000}:0`;
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
})();
const asAdmin = { Cookie: cookie, 'Content-Type': 'application/json' };

async function startServer(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'banners-'));
  fs.writeFileSync(path.join(dataDir, 'secret'), SECRET, { mode: 0o600 });
  fs.writeFileSync(path.join(dataDir, 'db.json'), JSON.stringify({
    users: [{ id: ADMIN, name: 'Adminna', created: new Date().toISOString(), admin: true }],
    creds: [], subs: [], invites: []
  }));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: API, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: '0', DATA_DIR: dataDir, ORIGIN: 'http://localhost:8080', RP_ID: 'localhost' }
  });
  const h = { api: '', log: '' };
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
  return h;
}

test('every page keeps its own banner placement', async t => {
  const h = await startServer(t);

  // Nothing saved yet: each placement answers null and the client falls back to its bundle defaults.
  assert.equal((await h.public('/api/plan-banners')).body.banners, null);
  assert.equal((await h.public('/api/plan-banners?placement=coaches')).body.banners, null);
  assert.equal((await h.public('/api/plan-banners?placement=catalog')).body.banners, null);
  assert.equal((await h.public('/api/plan-banners?placement=diet')).body.banners, null);

  let r = await h.post('/api/admin/plan-banners/save', {
    placement: 'coaches',
    enabled: true,
    autoPlay: false,
    interval: 7000,
    slides: [{
      id: 'certified',
      title: 'مربی رسمی بیوپاد',
      titleEn: 'BioPad certified coach',
      subtitle: 'برنامه با داده واقعی پایش می‌شود.',
      subtitleEn: 'The plan is followed through real data.',
      tag: 'مربیان بیوپاد',
      tagEn: 'BioPad coaches',
      icon: 'shieldCheck',
      grad: 'amber'
    }]
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.placement, 'coaches');

  const coaches = (await h.public('/api/plan-banners?placement=coaches')).body.banners;
  assert.equal(coaches.slides[0].title, 'مربی رسمی بیوپاد');
  assert.equal(coaches.slides[0].titleEn, 'BioPad certified coach');
  assert.equal(coaches.slides[0].subtitleEn, 'The plan is followed through real data.');
  assert.equal(coaches.autoPlay, false);
  assert.equal(coaches.interval, 7000);

  // Saving the coach page leaves the plan page's document alone.
  assert.equal((await h.public('/api/plan-banners')).body.banners, null);

  r = await h.post('/api/admin/plan-banners/save', {
    placement: 'plan',
    slides: [{ id: 'plan_1', title: 'بنر صفحه برنامه', ctaAction: 'route', ctaTarget: '/coaches' }]
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.placement, 'plan');
  assert.equal((await h.public('/api/plan-banners')).body.banners.slides[0].title, 'بنر صفحه برنامه');

  // ...and the plan save leaves the coach placement as it was.
  assert.equal(
    (await h.public('/api/plan-banners?placement=coaches')).body.banners.slides[0].title,
    'مربی رسمی بیوپاد'
  );

  // Admin reads are placement-scoped too.
  assert.equal((await h.get('/api/admin/plan-banners?placement=catalog')).body.banners, null);
  assert.equal(
    (await h.get('/api/admin/plan-banners?placement=coaches')).body.banners.slides.length,
    1
  );

  // The diet page keeps its own placement, and the audience ticks that decide who sees it.
  r = await h.post('/api/admin/plan-banners/save', {
    placement: 'diet',
    audience: { noPlan: true, hasPlan: false, coachPrescribed: true },
    slides: [{ id: 'diet_1', title: 'رژیم اختصاصی با مربی', ctaAction: 'route', ctaTarget: '/coaches' }]
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.placement, 'diet');

  const diet = (await h.public('/api/plan-banners?placement=diet')).body.banners;
  assert.equal(diet.slides[0].title, 'رژیم اختصاصی با مربی');
  assert.deepEqual(diet.audience, { noPlan: true, hasPlan: false, coachPrescribed: true });

  // ...without touching the two pages already saved.
  assert.equal((await h.public('/api/plan-banners?placement=coaches')).body.banners.slides[0].title, 'مربی رسمی بیوپاد');
  assert.equal((await h.public('/api/plan-banners')).body.banners.slides[0].title, 'بنر صفحه برنامه');
});
