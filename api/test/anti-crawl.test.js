import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createAntiCrawl } from '../kernel/anti-crawl.js';
import { hasLeadingZeroBits } from '../kernel/anti-crawl-token.js';
import { policyForRoute, isHoneypotPath, isCanaryId } from '../kernel/anti-crawl-policy.js';

function makeReq(url, headers = {}, extra = {}) {
  return {
    method: extra.method || 'GET',
    url,
    headers: {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      'accept-language': 'fa-IR,fa;q=0.9,en;q=0.8',
      'sec-fetch-site': 'same-origin',
      'sec-fetch-mode': 'cors',
      ...headers,
    },
    socket: { remoteAddress: '203.0.113.10' },
    ...extra,
  };
}

function makeRes() {
  const headers = {};
  let status = 200;
  let body = null;
  return {
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    get headers() { return headers; },
    get status() { return status; },
    get body() { return body; },
    _write(s, b, h = {}) {
      status = s;
      body = b;
      for (const [k, v] of Object.entries(h)) headers[k.toLowerCase()] = v;
    },
  };
}

const json = (res, status, body, headers) => res._write(status, body, headers);

function solvePow(nonce, diff) {
  for (let i = 0; i < 500_000; i++) {
    const sol = i.toString(36);
    const digest = crypto.createHash('sha256').update(`${nonce}:${sol}`).digest();
    if (hasLeadingZeroBits(digest, diff)) return sol;
  }
  throw new Error('failed to solve pow');
}

function signRequest(proofKey, method, url, ts, seq) {
  return crypto.createHash('sha256').update(`${proofKey}:${method.toUpperCase()}:${url}:${ts}:${seq}`).digest('hex');
}

function makeGuard({ strict = true, now = () => 1_700_000_000_000, powDifficulty = 8 } = {}) {
  const audited = [];
  const guard = createAntiCrawl({
    config: { ANTI_CRAWL: { enabled: true, strict, powDifficulty } },
    secret: Buffer.from('test-secret-key-for-anticrawl-32b'),
    limitAddress: req => req.socket?.remoteAddress || '127.0.0.1',
    sessionOf: req => req._session || null,
    isAdmin: u => Boolean(u?.admin),
    audit: (_req, ev, f) => audited.push({ ev, f }),
    json,
    now,
  });
  return { guard, audited };
}

const HEALTHY_ENV = {
  webdriver: false, automationGlobals: [], screenW: 1920, screenH: 1080,
  languages: 2, cores: 8, platform: 'Win32', interactions: 12, uptimeMs: 15_000,
};

test('covers exercises, exercise media, foods, recipes, cooking scale/preview, medications, and catalogs', () => {
  for (const key of [
    'GET /api/calorie/foods', 'GET /api/calorie/foods/{id}', 'GET /api/calorie/barcode/{code}', 'POST /api/calorie/suggest',
    'GET /api/recipes', 'GET /api/recipes/{id}', 'POST /api/recipes/{id}/scale', 'POST /api/recipes/preview',
    'GET /api/medications/search',
    'GET /api/exercises', 'POST /api/exercises/parse-text', 'GET /api/exercise-media/{file}', 'GET /api/system-routines',
    'GET /api/diet/templates', 'GET /api/supplement/stacks', 'GET /api/articles',
    'GET /api/shop/products', 'GET /api/video-courses', 'GET /api/coaches', 'GET /api/gyms', 'GET /api/vision/rules',
  ]) {
    assert.ok(policyForRoute(key), `missing anti-crawl policy for ${key}`);
  }
  assert.equal(isHoneypotPath('/api/exercises/export'), true);
  assert.equal(isHoneypotPath('/api/medications/catalog'), true);
  assert.equal(isCanaryId('food_canary_001'), true);
  assert.equal(isCanaryId('recipe_canary_001'), true);
});

test('blocks known script/crawler User-Agents in strict mode with 403', () => {
  const { guard, audited } = makeGuard({ strict: true });
  try {
    for (const ua of ['curl/8.4.0', 'python-requests/2.31.0', 'Scrapy/2.11', 'GPTBot/1.0', 'Playwright/1.44', '']) {
      const req = makeReq('/api/calorie/foods?q=برنج', { 'user-agent': ua }, { socket: { remoteAddress: `198.51.100.${ua.length + 1}` } });
      const res = makeRes();
      assert.equal(guard.check(req, res, 'GET /api/calorie/foods'), true);
      assert.equal(res.status, 403);
      assert.equal(res.body.code, 'crawl_bot_blocked');
      assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow, noarchive');
      assert.ok(res.headers['x-dataset-trace']);
    }
    assert.ok(audited.some(a => a.ev === 'security.anticrawl.blocked'));
  } finally { guard.stop(); }
});

test('blocks headless browsers (webdriver / Playwright globals) during attestation', async () => {
  const { guard } = makeGuard({ strict: true, powDifficulty: 8 });
  try {
    const chRes = makeRes();
    guard.handleChallenge(makeReq('/api/client/challenge'), chRes);
    const ch = chRes.body.challenge;
    const solution = solvePow(ch.nonce, ch.diff);

    const attRes = makeRes();
    await guard.handleAttest(makeReq('/api/client/attest'), attRes, async () => ({
      ...ch, solution, env: { ...HEALTHY_ENV, webdriver: true, automationGlobals: ['__playwright'] },
    }));
    assert.equal(attRes.status, 403);
    assert.equal(attRes.body.code, 'crawl_headless_blocked');
    assert.equal(guard.stats().blockedHeadless, 1);
  } finally { guard.stop(); }
});

test('per-request HMAC signing blocks replay attacks and URL tampering, revoking the token', async () => {
  const t = 1_700_000_000_000;
  const { guard } = makeGuard({ strict: true, powDifficulty: 8, now: () => t });
  try {
    const req1 = makeReq('/api/calorie/foods?q=مرغ');
    const res1 = makeRes();
    assert.equal(guard.check(req1, res1, 'GET /api/calorie/foods'), true);
    assert.equal(res1.status, 428);
    const ch = res1.body.challenge;

    const solution = solvePow(ch.nonce, ch.diff);
    const attRes = makeRes();
    await guard.handleAttest(makeReq('/api/client/attest'), attRes, async () => ({ ...ch, solution, env: HEALTHY_ENV }));
    assert.equal(attRes.status, 200);
    const { token, proofKey } = attRes.body;
    assert.ok(token && proofKey);

    // Valid signed request seq=2 arrives before seq=1 (concurrent SPA fetch) -> both succeed!
    const url1 = '/api/calorie/foods?q=مرغ';
    const url1b = '/api/recipes?limit=60&view=cards&offset=0';
    const sig2Early = signRequest(proofKey, 'GET', url1b, t, 2);
    const sig1Late = signRequest(proofKey, 'GET', url1, t, 1);
    assert.equal(guard.check(makeReq(url1b, {
      'x-client-token': token, 'x-client-ts': String(t), 'x-client-seq': '2', 'x-client-sig': sig2Early,
    }), makeRes(), 'GET /api/recipes'), false);
    assert.equal(guard.check(makeReq(url1, {
      'x-client-token': token, 'x-client-ts': String(t), 'x-client-seq': '1', 'x-client-sig': sig1Late,
    }), makeRes(), 'GET /api/calorie/foods'), false);

    // Replaying seq=1 a second time is caught as cheat -> 403 and revokes token
    const replayRes = makeRes();
    assert.equal(guard.check(makeReq(url1, {
      'x-client-token': token, 'x-client-ts': String(t), 'x-client-seq': '1', 'x-client-sig': sig1Late,
    }), replayRes, 'GET /api/calorie/foods'), true);
    assert.equal(replayRes.status, 403);
    assert.equal(replayRes.body.code, 'request_replay_detected');

    // Even seq=3 on the now-revoked token is rejected
    const url2 = '/api/recipes?q=قرمه';
    const sig3 = signRequest(proofKey, 'GET', url2, t, 3);
    const revokedRes = makeRes();
    assert.equal(guard.check(makeReq(url2, {
      'x-client-token': token, 'x-client-ts': String(t), 'x-client-seq': '3', 'x-client-sig': sig3,
    }), revokedRes, 'GET /api/recipes'), true);
    assert.equal(revokedRes.status, 403);
    assert.equal(revokedRes.body.code, 'token_revoked');
  } finally { guard.stop(); }
});

test('detects robotic fixed-sleep scrapers (time.sleep(1.5)) via timing jitter analysis', () => {
  let t = 1_700_000_000_000;
  const { guard } = makeGuard({ strict: false, now: () => t });
  try {
    let triggered = false;
    for (let i = 0; i < 10; i++) {
      t += 1500; // perfectly fixed 1.5s sleep!
      const req = makeReq(`/api/recipes?q=غذا${i}`, { 'sec-fetch-site': '', 'sec-fetch-mode': '' });
      const res = makeRes();
      const blocked = guard.check(req, res, 'GET /api/recipes');
      if (blocked && (res.body.code === 'crawl_sweep_detected' || res.body.code === 'crawl_challenge_required')) {
        triggered = true;
        break;
      }
    }
    assert.equal(triggered, true, 'fixed-sleep robotic jitter should trigger anti-crawl');
  } finally { guard.stop(); }
});

test('detects /24 subnet proxy rotation and escalates PoW difficulty', () => {
  const { guard } = makeGuard({ strict: true, powDifficulty: 10 });
  try {
    let escalatedDiff = 10;
    for (let i = 1; i <= 6; i++) {
      const req = makeReq('/api/exercises', {}, { socket: { remoteAddress: `198.51.100.${i}` } });
      const res = makeRes();
      assert.equal(guard.check(req, res, 'GET /api/exercises'), true);
      assert.equal(res.status, 428);
      escalatedDiff = res.body.challenge.diff;
    }
    assert.ok(escalatedDiff >= 14, `expected escalated difficulty >= 14 on /24 rotation, got ${escalatedDiff}`);
    assert.ok(guard.stats().subnetAlerts >= 1);
  } finally { guard.stop(); }
});

test('canary ID trap bans enumerator IP immediately', () => {
  const { guard } = makeGuard({ strict: false });
  try {
    const ip = '203.0.113.88';
    const trapReq = makeReq('/api/calorie/foods/food_canary_001', {}, { socket: { remoteAddress: ip }, foodId: 'food_canary_001' });
    const trapRes = makeRes();
    assert.equal(guard.check(trapReq, trapRes, 'GET /api/calorie/foods/{id}'), true);
    assert.equal(trapRes.status, 403);
    assert.equal(trapRes.body.code, 'crawl_honeypot_blocked');

    const nextRes = makeRes();
    assert.equal(guard.check(makeReq('/api/exercises', {}, { socket: { remoteAddress: ip } }), nextRes, 'GET /api/exercises'), true);
    assert.equal(nextRes.status, 429);
    assert.equal(nextRes.body.code, 'crawl_locked');
  } finally { guard.stop(); }
});

test('normal React SPA parallel page boot never triggers false-positive 429', () => {
  let t = 1_700_000_000_000;
  const { guard } = makeGuard({ strict: false, now: () => t });
  try {
    const bootCalls = [
      ['GET /api/announcements', '/api/announcements'],
      ['GET /api/changelog', '/api/changelog'],
      ['GET /api/plan-banners', '/api/plan-banners'],
      ['GET /api/remarketing/rules', '/api/remarketing/rules'],
      ['GET /api/calorie/categories', '/api/calorie/categories'],
      ['GET /api/recipes/categories', '/api/recipes/categories'],
      ['GET /api/exercises', '/api/exercises'],
      ['GET /api/articles', '/api/articles'],
      ['GET /api/recipes', '/api/recipes?limit=60&view=cards&offset=0'],
      ['GET /api/recipes', '/api/recipes?limit=60&view=cards&offset=0'], // StrictMode double-effect
    ];
    for (const [key, url] of bootCalls) {
      t += 10;
      const res = makeRes();
      assert.equal(guard.check(makeReq(url), res, key), false, `unexpected block on SPA boot route ${key} (${res.status} ${JSON.stringify(res.body)})`);
    }
  } finally { guard.stop(); }
});

test('enforces hard pagination offset cap and admin exemption', () => {
  const { guard } = makeGuard({ strict: true });
  try {
    const res = makeRes();
    assert.equal(guard.check(makeReq('/api/calorie/foods?offset=500'), res, 'GET /api/calorie/foods'), true);
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'crawl_offset_limit');

    const adminRes = makeRes();
    assert.equal(guard.check(makeReq('/api/calorie/foods?offset=999', { 'user-agent': 'curl/8.0' }, {
      _session: { user: { id: 'admin-1', admin: true } },
    }), adminRes, 'GET /api/calorie/foods'), false);
  } finally { guard.stop(); }
});
