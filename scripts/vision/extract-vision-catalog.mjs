/**
 * scripts/vision/extract-vision-catalog.mjs
 *
 * Scalable, parallel, resumable offline extractor for ALL 6,554 exercise clips
 * in `catalogue/media/clip/*.mp4`.
 *
 * For each clip:
 *   1. Decodes frames via FFmpeg.
 *   2. Runs MediaPipe PoseLandmarker in headless Chrome worker pool.
 *   3. Automatically identifies the dominant moving joint (knee/hip/elbow/shoulder/trunk),
 *      direction (decreasing vs increasing), real angle thresholds, camera orientation,
 *      static/forbidden joints, and 16-point normalized DTW reference curve.
 *   4. Filters out isometric holds / untrackable clips so Vision Coach never shows a broken counter.
 *   5. Saves compact pre-cached catalog to `frontend/public/models/vision-catalog.json`
 *      with resumable checkpointing after every batch.
 *
 * Usage:
 *   node scripts/vision/extract-vision-catalog.mjs --limit=50 --diverse
 *   node scripts/vision/extract-vision-catalog.mjs --workers=4
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const MODELS_DIR = path.join(ROOT, 'frontend/public/models');
const VISION_DIR = path.join(ROOT, 'frontend/node_modules/@mediapipe/tasks-vision');
const CLIPS_DIR = path.join(ROOT, 'catalogue/media/clip');
const EXERCISES_DIR = path.join(ROOT, 'catalogue/exercises');
const OUTPUT_PATH = path.join(ROOT, 'frontend/public/models/vision-catalog.json');
const CHECKPOINT_PATH = path.join(ROOT, 'scripts/vision/.vision-catalog-checkpoint.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

function parseArgs(argv) {
  const args = { limit: 0, workers: 4, fps: 8, batch: 25, diverse: false, reset: false };
  for (const raw of argv) {
    if (raw === '--diverse') args.diverse = true;
    else if (raw === '--reset') args.reset = true;
    else if (raw.startsWith('--limit=')) args.limit = Math.max(0, Number(raw.split('=')[1]) || 0);
    else if (raw.startsWith('--workers=')) args.workers = Math.max(1, Math.min(8, Number(raw.split('=')[1]) || 4));
    else if (raw.startsWith('--fps=')) args.fps = Math.max(4, Math.min(20, Number(raw.split('=')[1]) || 8));
    else if (raw.startsWith('--batch=')) args.batch = Math.max(5, Math.min(100, Number(raw.split('=')[1]) || 25));
  }
  return args;
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome/Edge executable not found. Set CHROME_PATH env var.');
}

const UNTRACKABLE_NAME_RE = /\b(?:stretch(?:ing)?|hold|plank|isometric|foam roll|massage|calf raise|wrist curl|reverse wrist|finger|grip strength|hand grip|shrug)\b/i;

function loadAllExercises() {
  const files = fs.readdirSync(EXERCISES_DIR).filter(f => f.endsWith('.json')).sort();
  const list = [];
  for (const f of files) {
    const id = f.slice(0, -5);
    const clipPath = path.join(CLIPS_DIR, `${id}.mp4`);
    if (!fs.existsSync(clipPath)) continue;
    try {
      const meta = JSON.parse(fs.readFileSync(path.join(EXERCISES_DIR, f), 'utf8'));
      const name = String(meta.name || id);
      const bodyPart = String(meta.bodyPart || '').toLowerCase();
      const reverseGripCurl = /\breverse[- ]grip\b.*\bcurl\b/i.test(name);
      const untrackable = bodyPart === 'neck' || (bodyPart === 'lower arms' && !reverseGripCurl)
        || UNTRACKABLE_NAME_RE.test(name);
      list.push({
        id,
        name,
        bodyPart,
        target: String(meta.target || '').toLowerCase(),
        untrackable,
      });
    } catch {
      list.push({ id, name: id, bodyPart: '', target: '', untrackable: false });
    }
  }
  return list;
}

function selectExercises(all, { limit, diverse }, processedSet) {
  const remaining = all.filter(ex => !processedSet.has(ex.id));
  if (!limit || remaining.length <= limit) return remaining;
  if (!diverse) return remaining.slice(0, limit);

  // Round-robin across bodyPart buckets so a limited sample tests every movement family.
  const buckets = new Map();
  for (const ex of remaining) {
    const key = ex.bodyPart || 'other';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(ex);
  }
  const selected = [];
  const keys = Array.from(buckets.keys()).sort();
  let round = 0;
  while (selected.length < limit) {
    let added = false;
    for (const k of keys) {
      const arr = buckets.get(k);
      if (round < arr.length) {
        selected.push(arr[round]);
        added = true;
        if (selected.length >= limit) break;
      }
    }
    if (!added) break;
    round++;
  }
  return selected;
}

async function decodeBatchFrames(batch, tmpDir, fps) {
  const decoded = [];
  const concurrency = 6;
  let idx = 0;
  async function worker() {
    while (idx < batch.length) {
      const item = batch[idx++];
      const clipPath = path.join(CLIPS_DIR, `${item.id}.mp4`);
      const outDir = path.join(tmpDir, item.id);
      fs.mkdirSync(outDir, { recursive: true });
      try {
        await execFileAsync('ffmpeg', [
          '-v', 'error',
          '-i', clipPath,
          '-vf', `fps=${fps},scale=256:-2`,
          path.join(outDir, 'f_%03d.png'),
        ]);
        const frames = fs.readdirSync(outDir).filter(f => f.endsWith('.png')).sort().slice(0, 32);
        decoded.push({ ...item, frames });
      } catch {
        decoded.push({ ...item, frames: [] });
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, batch.length) }, worker));
  return decoded;
}

function buildWorkerHtml() {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Vision Catalog Worker</title></head>
<body>
<script type="module">
import { FilesetResolver, PoseLandmarker } from '/vision/vision_bundle.mjs';

const CURVE_LEN = 16;
const JOINTS = {
  k: { left: [23, 25, 27], right: [24, 26, 28] },
  h: { left: [11, 23, 25], right: [12, 24, 26] },
  e: { left: [11, 13, 15], right: [12, 14, 16] },
  s: { left: [23, 11, 13], right: [24, 12, 14] },
};

const BODY_PART_ALLOWED = {
  'upper legs': ['k', 'h'],
  'lower legs': ['k', 'h'],
  'upper arms': ['e', 's'],
  'lower arms': ['e'],
  'chest': ['e', 's'],
  'shoulders': ['s', 'e'],
  'back': ['e', 's', 'h'],
  'waist': ['t', 'h', 'k'],
};

const COMPOUND_PAIRS = {
  k: ['h'],
  h: ['k', 't'],
  e: ['s'],
  s: ['e'],
  t: ['h'],
};

function calcAngle(a, b, c) {
  if (!a || !b || !c) return null;
  const abX = a.x - b.x, abY = a.y - b.y, abZ = (a.z || 0) - (b.z || 0);
  const cbX = c.x - b.x, cbY = c.y - b.y, cbZ = (c.z || 0) - (b.z || 0);
  const dot = abX * cbX + abY * cbY + abZ * cbZ;
  const m1 = Math.hypot(abX, abY, abZ);
  const m2 = Math.hypot(cbX, cbY, cbZ);
  if (m1 === 0 || m2 === 0) return null;
  const cos = Math.max(-1, Math.min(1, dot / (m1 * m2)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function calcTrunkTilt(lm, aspect) {
  const ls = lm[11], rs = lm[12], lh = lm[23], rh = lm[24];
  if (!ls || !rs || !lh || !rh) return null;
  if ([ls, rs, lh, rh].some(p => (p.visibility ?? 1) < 0.35)) return null;
  const midS = { x: ((ls.x + rs.x) / 2) * aspect, y: (ls.y + rs.y) / 2 };
  const midH = { x: ((lh.x + rh.x) / 2) * aspect, y: (lh.y + rh.y) / 2 };
  const dx = midS.x - midH.x;
  const dy = midS.y - midH.y;
  if (Math.hypot(dx, dy) < 1e-4) return null;
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  while (deg > 90) deg -= 180;
  while (deg <= -90) deg += 180;
  return Math.round(Math.abs(deg));
}

function detectOrientation(lm) {
  const ls = lm[11], rs = lm[12], lh = lm[23], rh = lm[24];
  if (!ls || !rs || !lh || !rh) return 'f';
  const sw = Math.abs(ls.x - rs.x);
  const th = Math.abs((ls.y + rs.y) / 2 - (lh.y + rh.y) / 2);
  return (sw / Math.max(0.01, th)) < 0.35 ? 's' : 'f';
}

function median3(arr) {
  return arr.map((v, i) => {
    const w = [arr[Math.max(0, i - 1)], v, arr[Math.min(arr.length - 1, i + 1)]].sort((a, b) => a - b);
    return w[1];
  });
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return sorted[idx];
}

function resample(values, targetLen) {
  if (!values.length) return [];
  if (values.length === 1) return Array(targetLen).fill(Math.round(values[0]));
  const out = [];
  const scale = (values.length - 1) / Math.max(1, targetLen - 1);
  for (let i = 0; i < targetLen; i++) {
    const pos = i * scale;
    const lo = Math.floor(pos);
    const hi = Math.min(values.length - 1, lo + 1);
    const frac = pos - lo;
    out.push(Math.round(values[lo] + (values[hi] - values[lo]) * frac));
  }
  return out;
}

function extractCurve(series, decreasing) {
  const clean = median3(series);
  let startIdx = 0;
  for (let i = 1; i < clean.length; i++) {
    if (decreasing ? clean[i] > clean[startIdx] : clean[i] < clean[startIdx]) startIdx = i;
  }
  const rotated = [...clean.slice(startIdx), ...clean.slice(0, startIdx), clean[startIdx]];
  const minV = Math.min(...rotated);
  const maxV = Math.max(...rotated);
  const span = Math.max(1, maxV - minV);
  const startVal = decreasing ? maxV : minV;
  const activeTh = span * 0.08;
  let first = 0;
  while (first < rotated.length - 2 && Math.abs(rotated[first] - startVal) < activeTh) first++;
  let last = rotated.length - 1;
  while (last > first + 2 && Math.abs(rotated[last] - startVal) < activeTh) last--;
  const trimmed = [startVal, ...rotated.slice(first, last + 1), startVal];
  const resampled = resample(trimmed, CURVE_LEN);
  return resampled.map(v => Math.round((Math.abs(v - startVal) / span) * 100));
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('img load failed'));
    img.src = src;
  });
}

async function analyzeClip(landmarker, item) {
  if (!item.frames || item.frames.length < 4) return { id: item.id, ok: false, reason: 'few_frames' };

  const series = { k: [], h: [], e: [], s: [], t: [] };
  const orientations = [];
  let detected = 0;

  for (const f of item.frames) {
    let img;
    try { img = await loadImg('/frames/' + item.id + '/' + f); } catch { continue; }
    const aspect = (img.naturalWidth || 1) / (img.naturalHeight || 1);
    const res = landmarker.detect(img);
    const lm = res.landmarks?.[0];
    const world = res.worldLandmarks?.[0];
    if (!lm) continue;
    detected++;
    orientations.push(detectOrientation(lm));

    const geom = world?.length === lm.length ? world : lm.map(p => ({ ...p, x: p.x * aspect, z: 0 }));
    for (const [code, sides] of Object.entries(JOINTS)) {
      const evalSide = s => {
        const idx = sides[s];
        const vis = Math.min(...idx.map(k => lm[k]?.visibility ?? 1));
        return vis >= 0.35 ? { a: calcAngle(geom[idx[0]], geom[idx[1]], geom[idx[2]]), v: vis } : null;
      };
      const l = evalSide('left');
      const r = evalSide('right');
      let angle = null;
      if (l && r) angle = Math.round((l.a * l.v + r.a * r.v) / (l.v + r.v));
      else if (l) angle = l.a;
      else if (r) angle = r.a;
      if (Number.isFinite(angle)) series[code].push(angle);
    }
    const tilt = calcTrunkTilt(lm, aspect);
    if (Number.isFinite(tilt)) series.t.push(tilt);
  }

  if (detected < Math.max(4, item.frames.length * 0.4)) {
    return { id: item.id, ok: false, reason: 'low_pose_detection' };
  }

  const allowed = BODY_PART_ALLOWED[item.bodyPart] || ['k', 'h', 'e', 's', 't'];
  const stats = {};
  let best = null;

  for (const [code, vals] of Object.entries(series)) {
    const coverage = vals.length / Math.max(1, detected);
    if (coverage < 0.5 || vals.length < 4) continue;
    const clean = median3(vals);
    const sorted = [...clean].sort((a, b) => a - b);
    const p10 = percentile(sorted, 0.1);
    const p50 = percentile(sorted, 0.5);
    const p90 = percentile(sorted, 0.9);
    const excursion = p90 - p10;
    stats[code] = { clean, p10, p50, p90, excursion, coverage };

    if (!allowed.includes(code)) continue;
    const minExcursion = code === 't' ? 12 : 22;
    if (excursion < minExcursion) continue;
    const rankBoost = allowed[0] === code ? 1.2 : 1.0;
    const score = excursion * rankBoost * (0.7 + 0.3 * coverage);
    if (!best || score > best.score) {
      best = { code, score, ...stats[code] };
    }
  }

  if (!best) {
    return { id: item.id, ok: false, reason: 'isometric_or_small_rom' };
  }

  // Decide direction: if median sits closer to p90 (high angle), athlete spends more time extended -> decreasing motion (1).
  // Exception: trunk tilt (t) always starts upright (min) and bends up (increasing -> 0).
  const decreasing = best.code === 't'
    ? 0
    : (Math.abs(best.p90 - best.p50) <= Math.abs(best.p50 - best.p10) ? 1 : 0);

  const readyAngle = decreasing ? best.p90 : best.p10;
  const fullRom = decreasing ? best.p10 : best.p90;
  const curve = extractCurve(best.clean, decreasing === 1);
  const sideCount = orientations.filter(o => o === 's').length;
  const orientation = sideCount > orientations.length * 0.5 ? 's' : 'f';

  // Identify static limb joints as forbidden dominant joints for type-mismatch detection.
  const allowedCoMovers = new Set([best.code, ...(COMPOUND_PAIRS[best.code] || [])]);
  const fb = [];
  for (const code of ['k', 'h', 'e', 's']) {
    if (allowedCoMovers.has(code)) continue;
    const st = stats[code];
    if (st && st.excursion < 12) fb.push(code);
  }

  return {
    id: item.id,
    ok: true,
    entry: {
      j: best.code,
      d: decreasing,
      r: readyAngle,
      f: fullRom,
      o: orientation,
      ...(fb.length ? { fb } : {}),
      c: curve,
    },
  };
}

async function runWorker() {
  const vision = await FilesetResolver.forVisionTasks('/models');
  const landmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: '/models/pose_landmarker_lite.task', delegate: 'CPU' },
    runningMode: 'IMAGE',
    numPoses: 1,
    minPoseDetectionConfidence: 0.35,
    minPosePresenceConfidence: 0.35,
  });

  while (true) {
    const res = await fetch('/next-batch');
    const job = await res.json();
    if (job.done) break;
    const results = [];
    for (const item of job.items) {
      results.push(await analyzeClip(landmarker, item));
    }
    await fetch('/submit-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batchId: job.batchId, results }),
    });
  }
  landmarker.close();
}

runWorker().catch(err => {
  fetch('/worker-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ error: String(err?.stack || err) }),
  });
});
</script>
</body>
</html>`;
}

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

function loadCheckpoint(reset) {
  if (!reset && fs.existsSync(CHECKPOINT_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(CHECKPOINT_PATH, 'utf8'));
    } catch { /* fall through */ }
  }
  return { entries: {}, skipped: {} };
}

function saveState(state) {
  fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify(state), 'utf8');
  const catalogPayload = {
    v: 1,
    generatedAt: new Date().toISOString(),
    count: Object.keys(state.entries).length,
    entries: state.entries,
  };
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(catalogPayload), 'utf8');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const chromePath = findChrome();
  const state = loadCheckpoint(args.reset);
  const processedSet = new Set([...Object.keys(state.entries), ...Object.keys(state.skipped)]);

  const allExercises = loadAllExercises();
  // Immediately mark stretches/isometrics/neck/wrist exercises as skipped without spending CPU.
  for (const ex of allExercises) {
    // Revisit old category exclusions when the filter changes, including grip variants.
    if (!ex.untrackable && state.skipped[ex.id] === 'untrackable_category') {
      delete state.skipped[ex.id];
      processedSet.delete(ex.id);
    }
    if (ex.untrackable && !processedSet.has(ex.id)) {
      state.skipped[ex.id] = 'untrackable_category';
      processedSet.add(ex.id);
    }
  }
  const queue = selectExercises(allExercises, args, processedSet);

  console.log(
    `[vision-catalog] Total clips: ${allExercises.length} | Already done: ${processedSet.size} (trackable=${Object.keys(state.entries).length}, skipped=${Object.keys(state.skipped).length}) | To process now: ${queue.length}`,
  );
  if (queue.length === 0) {
    saveState(state);
    console.log('[vision-catalog] Nothing left to process.');
    return;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vision-cat-'));
  let cursor = 0;
  let batchSeq = 0;
  let completedCount = 0;
  const startedAt = Date.now();
  const activeBatches = new Map();
  let resolveAll;
  let rejectAll;
  const allDone = new Promise((res, rej) => { resolveAll = res; rejectAll = rej; });

  const server = http.createServer(async (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/' || urlPath === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(buildWorkerHtml());
      return;
    }
    if (urlPath === '/next-batch') {
      if (cursor >= queue.length) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ done: true }));
        return;
      }
      const slice = queue.slice(cursor, cursor + args.batch);
      cursor += slice.length;
      const batchId = ++batchSeq;
      const decoded = await decodeBatchFrames(slice, tmpDir, args.fps);
      activeBatches.set(batchId, slice.map(x => x.id));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ done: false, batchId, items: decoded }));
      return;
    }
    if (urlPath === '/submit-batch' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
        try {
          const { batchId, results } = JSON.parse(body);
          for (const r of results) {
            if (r.ok && r.entry) state.entries[r.id] = r.entry;
            else state.skipped[r.id] = r.reason || 'untrackable';
            completedCount++;
          }
          const ids = activeBatches.get(batchId) || [];
          activeBatches.delete(batchId);
          for (const id of ids) {
            fs.rmSync(path.join(tmpDir, id), { recursive: true, force: true });
          }
          saveState(state);
          const elapsedSec = Math.max(1, (Date.now() - startedAt) / 1000);
          const rate = (completedCount / elapsedSec).toFixed(1);
          const etaMin = (((queue.length - completedCount) / Math.max(0.1, completedCount / elapsedSec)) / 60).toFixed(1);
          console.log(
            `[vision-catalog] ${completedCount}/${queue.length} (${rate} clips/s, ETA ~${etaMin}m) | trackable=${Object.keys(state.entries).length}, skipped=${Object.keys(state.skipped).length}`,
          );
          if (completedCount >= queue.length) resolveAll();
        } catch (err) {
          rejectAll(err);
        }
      });
      return;
    }
    if (urlPath === '/worker-error' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        res.writeHead(200);
        res.end('ok');
        rejectAll(new Error(`Worker error: ${body}`));
      });
      return;
    }
    if (urlPath.startsWith('/models/')) {
      return serveFile(res, path.join(MODELS_DIR, path.basename(urlPath)));
    }
    if (urlPath.startsWith('/vision/')) {
      return serveFile(res, path.join(VISION_DIR, path.basename(urlPath)));
    }
    if (urlPath.startsWith('/frames/')) {
      const parts = urlPath.replace('/frames/', '').split('/');
      if (parts.length === 2) {
        return serveFile(res, path.join(tmpDir, path.basename(parts[0]), path.basename(parts[1])));
      }
    }
    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const workerCount = Math.min(args.workers, Math.max(1, Math.ceil(queue.length / args.batch)));
  console.log(`[vision-catalog] Spawning ${workerCount} headless Chrome worker(s) at ${url}`);

  const procs = [];
  for (let i = 0; i < workerCount; i++) {
    const proc = spawn(chromePath, [
      '--headless=new',
      '--disable-gpu',
      '--user-data-dir=' + path.join(tmpDir, 'profile-' + i),
      '--disable-background-timer-throttling',
      `${url}?w=${i}`,
    ], { stdio: 'ignore' });
    procs.push(proc);
  }

  try {
    await allDone;
    saveState(state);
    const sizeKb = (fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1);
    console.log(`[vision-catalog] DONE! Catalog saved to ${OUTPUT_PATH} (${sizeKb} KB, ${Object.keys(state.entries).length} trackable exercises).`);
  } finally {
    for (const p of procs) {
      try { p.kill(); } catch { /* ignore */ }
    }
    server.close();
    await fs.promises.rm(tmpDir, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  }
}

main().catch(err => {
  console.error('[vision-catalog] FAILED:', err);
  process.exit(1);
});
