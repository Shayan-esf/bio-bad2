/* W04: Contract tests pinning PWA Service Worker & Nginx cache consistency invariants. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const NGINX = fs.readFileSync(path.join(ROOT, 'web/nginx.conf.template'), 'utf8');
const SW = fs.readFileSync(path.join(ROOT, 'frontend/public/sw.js'), 'utf8');

test('W04: nginx never caches sw.js, marks hashed /assets/ immutable, and revalidates unhashed shell/models', () => {
  assert.match(NGINX, /location\s*=\s*\$\{BASE_PATH\}\/sw\.js[\s\S]*?no-store,\s*no-cache,\s*must-revalidate/);
  const assetRules = NGINX.split('location ').filter(rule => rule.split(' {')[0].includes('/assets/'));
  assert.equal(assetRules.length, 2);
  assert.ok(assetRules[0].includes('-[A-Za-z0-9_-]{8}'));
  assert.ok(assetRules[0].includes('immutable'));
  assert.ok(assetRules[1].includes('no-cache, must-revalidate'));
  assert.equal(assetRules[1].includes('immutable'), false);
  assert.match(NGINX, /location\s*~\*\s*\\\.\(js\|css\|json\|html\|webmanifest\|wasm\|task\)\$[\s\S]*?no-cache,\s*must-revalidate/);
});

test('W04: service worker bypasses /api/ and /sw.js, ignores 206 partial responses, and never caches HTML under JS/CSS URLs', () => {
  assert.match(SW, /url\.pathname\.startsWith\('\/api\/'\)/);
  assert.match(SW, /url\.pathname\.endsWith\('\/sw\.js'\)/);
  assert.match(SW, /res\.status\s*!==\s*200/);
  assert.match(SW, /ct\.includes\('text\/html'\)/);
});
