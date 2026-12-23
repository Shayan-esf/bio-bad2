import test from 'node:test';
import assert from 'node:assert/strict';
import { createMediaSigner } from '../kernel/media-sign.js';
import { policyForRoute } from '../kernel/anti-crawl-policy.js';

test('media signer signs and verifies valid exercise media URLs', () => {
  let clock = 1_700_000_000_000;
  const signer = createMediaSigner({
    secret: Buffer.from('unit-test-media-secret-key-32bytes'),
    origin: 'https://app.opengym.ir',
    strict: true,
    ttlSec: 300,
    now: () => clock,
  });

  const signed = signer.signUrl('/api/exercise-media/squat_abc123.gif');
  assert.ok(signed.includes('exp='));
  assert.ok(signed.includes('sig='));

  assert.equal(signer.verifyUrl('squat_abc123.gif', signed).ok, true);
  assert.equal(signer.verifyUrl('other_abc123.gif', signed).ok, false);
  assert.equal(signer.verifyUrl('squat_abc123.gif', '/api/exercise-media/squat_abc123.gif').ok, false);
  assert.equal(signer.verifyUrl('squat_abc123.gif', signed.replace(/sig=[^&]+/, 'sig=tampered_signature_000')).ok, false);

  // Advance clock past TTL
  clock += 301_000;
  const expired = signer.verifyUrl('squat_abc123.gif', signed);
  assert.equal(expired.ok, false);
  assert.equal(expired.reason, 'sig_expired');
});

test('signExercises signs media fields without mutating stored exercises', () => {
  const signer = createMediaSigner({
    secret: Buffer.from('unit-test-media-secret-key-32bytes'),
    origin: 'https://app.opengym.ir',
    strict: true,
    now: () => 1_700_000_000_000,
  });

  const stored = [
    {
      id: 'ex1',
      gifUrl: '/api/exercise-media/bench_111.gif',
      videoUrl: 'https://cdn.example.com/external.mp4',
      images: ['/api/exercise-media/frame_1.webp', 'https://cdn.example.com/ext.webp'],
    },
  ];
  const out = signer.signExercises(stored);
  assert.equal(stored[0].gifUrl, '/api/exercise-media/bench_111.gif');
  assert.ok(out[0].gifUrl.includes('sig='));
  assert.equal(out[0].videoUrl, 'https://cdn.example.com/external.mp4');
  assert.ok(out[0].images[0].includes('sig='));
  assert.equal(out[0].images[1], 'https://cdn.example.com/ext.webp');
});

test('hotlink protection blocks foreign referer and cross-site fetches', () => {
  const signer = createMediaSigner({
    secret: Buffer.from('unit-test-media-secret-key-32bytes'),
    origin: 'https://app.opengym.ir',
    strict: true,
  });

  assert.equal(signer.isHotlink({ headers: { referer: 'https://evil-clone.com/list', host: 'app.opengym.ir' } }), true);
  assert.equal(signer.isHotlink({ headers: { 'sec-fetch-site': 'cross-site', host: 'app.opengym.ir' } }), true);
  assert.equal(signer.isHotlink({ headers: { referer: 'https://app.opengym.ir/workout', host: 'app.opengym.ir' } }), false);
  assert.equal(signer.isHotlink({ headers: { origin: 'capacitor://localhost', host: 'app.opengym.ir' } }), false);
  assert.equal(signer.allowedOrigin({ headers: { origin: 'https://evil-clone.com', host: 'app.opengym.ir' } }), '');
  assert.equal(signer.allowedOrigin({ headers: { origin: 'https://app.opengym.ir', host: 'app.opengym.ir' } }), 'https://app.opengym.ir');
});

test('non-strict mode allows unsigned URLs but still rejects invalid signatures', () => {
  const signer = createMediaSigner({
    secret: Buffer.from('unit-test-media-secret-key-32bytes'),
    strict: false,
    now: () => 1_700_000_000_000,
  });

  assert.equal(signer.verifyUrl('a.gif', '/api/exercise-media/a.gif').ok, true);
  assert.equal(signer.verifyUrl('a.gif', '/api/exercise-media/a.gif?exp=9999999999&sig=bad').ok, false);
});

test('exercise-media anti-crawl policy uses tightened budgets', () => {
  const p = policyForRoute('GET /api/exercise-media/{file}');
  assert.ok(p);
  assert.equal(p.burstMax, 30);
  assert.equal(p.hourlyMax, 120);
  assert.equal(p.dailyMax, 280);
});
