#!/usr/bin/env node
/**
 * scripts/download-pose-models.mjs
 * Mirrors the MediaPipe Pose Landmarker model and every Wasm runtime variant the
 * FilesetResolver may request, so pose tracking works without hitting a CDN.
 *
 * FilesetResolver picks simd / nosimd / module at runtime based on browser support,
 * and it only discovers a missing asset when createFromOptions throws. Mirroring all
 * three variants up front is what makes the offline path actually offline.
 *
 * Sources, in order: the installed @mediapipe/tasks-vision package (version-exact),
 * then the CDN. Run after `npm install` or whenever the package is upgraded.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');
const PUBLIC_MODELS_DIR = path.join(FRONTEND_DIR, 'public', 'models');
const API_MODELS_DIR = path.join(ROOT_DIR, 'api', 'data', 'models');
const PKG_WASM_DIR = path.join(FRONTEND_DIR, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');

const TARGET_DIRS = [PUBLIC_MODELS_DIR, API_MODELS_DIR];

const MEDIAPIPE_VERSION = '0.10.18';
const CDN_WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

const WASM_VARIANTS = [
  'vision_wasm_internal.js',
  'vision_wasm_internal.wasm',
  'vision_wasm_nosimd_internal.js',
  'vision_wasm_nosimd_internal.wasm',
  'vision_wasm_module_internal.js',
  'vision_wasm_module_internal.wasm',
];

const MODEL_FILE = 'pose_landmarker_lite.task';

// Anything smaller than this means a truncated download or an HTML error page.
const MIN_SIZE = {
  [MODEL_FILE]: 3 * 1024 * 1024,
  'vision_wasm_internal.wasm': 5 * 1024 * 1024,
  'vision_wasm_nosimd_internal.wasm': 5 * 1024 * 1024,
  'vision_wasm_module_internal.wasm': 5 * 1024 * 1024,
  'vision_wasm_internal.js': 50 * 1024,
  'vision_wasm_nosimd_internal.js': 50 * 1024,
  'vision_wasm_module_internal.js': 50 * 1024,
};
const DEFAULT_MIN_SIZE = 1024;

function isGoodCopy(dest, minSize) {
  try {
    return fs.statSync(dest).size >= minSize;
  } catch {
    return false;
  }
}

async function fetchTo(url, dest, minSize) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`[download-models] HTTP ${res.status} ${res.statusText} for ${url}`);
      return false;
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < minSize) {
      console.warn(`[download-models] ${url} returned only ${buffer.length} bytes, discarding`);
      return false;
    }
    fs.writeFileSync(dest, buffer);
    console.log(`[download-models] Fetched ${path.basename(dest)} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
    return true;
  } catch (err) {
    console.warn(`[download-models] Could not fetch ${url}: ${err.message}`);
    return false;
  }
}

/** Materialise one asset into the primary dir, preferring the installed package. */
async function acquire(name) {
  const dest = path.join(PUBLIC_MODELS_DIR, name);
  const minSize = MIN_SIZE[name] ?? DEFAULT_MIN_SIZE;

  if (isGoodCopy(dest, minSize)) {
    console.log(`[download-models] ${name} already mirrored (${(fs.statSync(dest).size / 1024 / 1024).toFixed(2)} MB)`);
    return true;
  }

  // The wasm runtimes ship inside @mediapipe/tasks-vision — copying those guarantees the
  // runtime matches the JS that loads it, and skips the network entirely.
  const packaged = path.join(PKG_WASM_DIR, name);
  if (name !== MODEL_FILE && isGoodCopy(packaged, minSize)) {
    fs.copyFileSync(packaged, dest);
    console.log(`[download-models] Copied ${name} from node_modules (${(fs.statSync(dest).size / 1024 / 1024).toFixed(2)} MB)`);
    return true;
  }

  const url = name === MODEL_FILE ? MODEL_URL : `${CDN_WASM_BASE}/${name}`;
  return fetchTo(url, dest, minSize);
}

function mirrorToSecondaryDirs(name) {
  const source = path.join(PUBLIC_MODELS_DIR, name);
  if (!fs.existsSync(source)) return;
  for (const dir of TARGET_DIRS) {
    if (dir === PUBLIC_MODELS_DIR) continue;
    try {
      fs.copyFileSync(source, path.join(dir, name));
    } catch {}
  }
}

async function main() {
  for (const dir of TARGET_DIRS) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(PKG_WASM_DIR)) {
    console.warn('[download-models] @mediapipe/tasks-vision not installed — run `npm install` in frontend/ first.');
  }

  const assets = [MODEL_FILE, ...WASM_VARIANTS];
  const failed = [];

  for (const name of assets) {
    const ok = await acquire(name);
    if (ok) mirrorToSecondaryDirs(name);
    else failed.push(name);
  }

  if (failed.length) {
    // The app falls back to the CDN at runtime, so this is a warning, not a build failure.
    console.warn(`[download-models] ${failed.length} asset(s) not mirrored: ${failed.join(', ')}`);
    console.warn('[download-models] Pose tracking will still work online via the CDN fallback.');
    return;
  }

  console.log(`[download-models] All ${assets.length} assets mirrored to ${PUBLIC_MODELS_DIR} for offline use.`);
}

main().catch(err => {
  console.error('[download-models] Fatal error:', err);
  process.exit(1);
});
