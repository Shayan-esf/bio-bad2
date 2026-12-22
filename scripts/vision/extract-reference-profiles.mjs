/**
 * scripts/vision/extract-reference-profiles.mjs
 *
 * Offline build-time extractor that decodes canonical reference exercise clips
 * from `catalogue/media/clip/*.mp4` with FFmpeg, runs MediaPipe PoseLandmarker
 * over every frame in headless Chrome, and writes a compact pre-cached JSON:
 *   `frontend/src/domains/workout/lib/vision/reference-profiles.json`
 *
 * Zero video processing happens on the user's phone — the phone only loads the
 * tiny pre-extracted angle curves and compares each completed rep via DTW.
 *
 * Usage: node scripts/vision/extract-reference-profiles.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const MODELS_DIR = path.join(ROOT, 'frontend/public/models');
const VISION_DIR = path.join(ROOT, 'frontend/node_modules/@mediapipe/tasks-vision');
const CLIPS_DIR = path.join(ROOT, 'catalogue/media/clip');
const OUTPUT_PATH = path.join(ROOT, 'frontend/src/domains/workout/lib/vision/reference-profiles.json');

const TARGET_CLIPS = [
  { ruleId: 'squat', clipId: '0043', metric: 'jointAngle', joints: { left: [23, 25, 27], right: [24, 26, 28] }, decreasing: true },
  { ruleId: 'bench_press', clipId: '0662', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: true },
  { ruleId: 'bicep_curl', clipId: '0294', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: true },
  { ruleId: 'deadlift', clipId: '0032', metric: 'jointAngle', joints: { left: [11, 23, 25], right: [12, 24, 26] }, decreasing: true },
  { ruleId: 'shoulder_press', clipId: '0426', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: false },
  { ruleId: 'front_raise', clipId: '4341', metric: 'jointAngle', joints: { left: [23, 11, 13], right: [24, 12, 14] }, decreasing: false },
  { ruleId: 'lateral_raise', clipId: '0334', metric: 'lateralRaise', joints: { left: [23, 11, 13], right: [24, 12, 14] }, decreasing: false },
  { ruleId: 'lunge', clipId: '0612', metric: 'jointAngle', joints: { left: [23, 25, 27], right: [24, 26, 28] }, decreasing: true },
  { ruleId: 'barbell_row', clipId: '0293', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: true },
  { ruleId: 'pull_up', clipId: '0652', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: true },
  { ruleId: 'lat_pulldown', clipId: '0150', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: true },
  { ruleId: 'calf_raise', clipId: '0417', metric: 'jointAngle', joints: { left: [25, 27, 31], right: [26, 28, 32] }, decreasing: false },
  { ruleId: 'hip_thrust', clipId: '1060', metric: 'jointAngle', joints: { left: [11, 23, 25], right: [12, 24, 26] }, decreasing: false },
  { ruleId: 'triceps_extension', clipId: '0061', metric: 'jointAngle', joints: { left: [11, 13, 15], right: [12, 14, 16] }, decreasing: false },
  { ruleId: 'leg_extension', clipId: '0585', metric: 'jointAngle', joints: { left: [23, 25, 27], right: [24, 26, 28] }, decreasing: false },
  { ruleId: 'leg_curl', clipId: '0586', metric: 'jointAngle', joints: { left: [23, 25, 27], right: [24, 26, 28] }, decreasing: true },
  { ruleId: 'crunch', clipId: '0001', metric: 'jointAngle', joints: { left: [11, 23, 25], right: [12, 24, 26] }, decreasing: true },
  { ruleId: 'shrug', clipId: '0095', metric: 'jointAngle', joints: { left: [23, 11, 13], right: [24, 12, 14] }, decreasing: false },
  { ruleId: 'side_bend', clipId: '0222', metric: 'trunkTilt', joints: null, decreasing: false },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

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

function decodeClipFrames(tmpDir) {
  const manifest = [];
  for (const target of TARGET_CLIPS) {
    const clipPath = path.join(CLIPS_DIR, `${target.clipId}.mp4`);
    if (!fs.existsSync(clipPath)) {
      throw new Error(`Missing reference clip: ${clipPath}`);
    }
    const outDir = path.join(tmpDir, target.clipId);
    fs.mkdirSync(outDir, { recursive: true });
    execFileSync('ffmpeg', [
      '-v', 'error',
      '-i', clipPath,
      '-vf', 'fps=15',
      path.join(outDir, 'f_%04d.png'),
    ], { stdio: 'inherit' });
    const frames = fs.readdirSync(outDir).filter(f => f.endsWith('.png')).sort();
    manifest.push({ ...target, frames });
  }
  return manifest;
}

function buildHtmlPage(manifest) {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Vision Reference Extractor</title></head>
<body>
<script type="module">
import { FilesetResolver, PoseLandmarker } from '/vision/vision_bundle.mjs';

const TARGETS = ${JSON.stringify(manifest)};
const CURVE_LENGTH = 24;

function calculateAngle(a, b, c) {
  if (!a || !b || !c) return null;
  const abX = a.x - b.x, abY = a.y - b.y, abZ = (a.z || 0) - (b.z || 0);
  const cbX = c.x - b.x, cbY = c.y - b.y, cbZ = (c.z || 0) - (b.z || 0);
  const dot = abX * cbX + abY * cbY + abZ * cbZ;
  const magAB = Math.hypot(abX, abY, abZ);
  const magCB = Math.hypot(cbX, cbY, cbZ);
  if (magAB === 0 || magCB === 0) return null;
  const cos = Math.max(-1, Math.min(1, dot / (magAB * magCB)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function calculateLateralRaiseAngle(hip, shoulder, oppositeShoulder, elbow) {
  const vec = (f, t) => [t.x - f.x, t.y - f.y, (t.z || 0) - (f.z || 0)];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const down = vec(shoulder, hip);
  const shoulders = vec(oppositeShoulder, shoulder);
  const arm = vec(shoulder, elbow);
  const d2 = dot(down, down);
  if (d2 < 1e-8) return null;
  const along = dot(shoulders, down) / d2;
  const outward = shoulders.map((v, i) => v - along * down[i]);
  const scale = Math.hypot(...outward) * Math.hypot(...arm);
  if (scale < 1e-8) return null;
  const abd = Math.max(0, Math.min(1, dot(arm, outward) / scale));
  return Math.round((Math.asin(abd) * 180) / Math.PI);
}

function calculateTrunkTilt(lm, aspect) {
  const ls = lm[11], rs = lm[12], lh = lm[23], rh = lm[24];
  if (!ls || !rs || !lh || !rh) return null;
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
  if (!ls || !rs || !lh || !rh) return 'front';
  const sw = Math.abs(ls.x - rs.x);
  const th = Math.abs((ls.y + rs.y) / 2 - (lh.y + rh.y) / 2);
  return (sw / Math.max(0.01, th)) < 0.35 ? 'side' : 'front';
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

function interpolateGaps(samples) {
  const validIndices = [];
  for (let i = 0; i < samples.length; i++) {
    if (Number.isFinite(samples[i])) validIndices.push(i);
  }
  if (!validIndices.length) return [];
  const out = samples.slice();
  const first = validIndices[0];
  const last = validIndices[validIndices.length - 1];
  for (let i = 0; i < first; i++) out[i] = out[first];
  for (let i = last + 1; i < out.length; i++) out[i] = out[last];
  for (let k = 0; k < validIndices.length - 1; k++) {
    const a = validIndices[k];
    const b = validIndices[k + 1];
    if (b - a > 1) {
      const va = out[a];
      const vb = out[b];
      for (let i = a + 1; i < b; i++) {
        out[i] = va + ((vb - va) * (i - a)) / (b - a);
      }
    }
  }
  return out;
}

function smoothSeries(values, passes = 3) {
  if (values.length < 3) return values;
  // 1) Median-3 despiking
  let cur = values.map((v, i) => {
    const win = [values[Math.max(0, i - 1)], v, values[Math.min(values.length - 1, i + 1)]].sort((a, b) => a - b);
    return win[1];
  });
  // 2) Binomial/Gaussian [0.25, 0.5, 0.25] smoothing
  for (let p = 0; p < passes; p++) {
    cur = cur.map((v, i) => {
      if (i === 0 || i === cur.length - 1) return v;
      return 0.25 * cur[i - 1] + 0.5 * v + 0.25 * cur[i + 1];
    });
  }
  return cur;
}

function maxFlatRunOf(arr) {
  if (!arr.length) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < arr.length; i++) {
    run = arr[i] === arr[i - 1] ? run + 1 : 1;
    if (run > best) best = run;
  }
  return best;
}

function extractCanonicalCycle(series, decreasing) {
  if (series.length < 6) return { curve: resample(series, CURVE_LENGTH), normalizedCurve: [] };
  const clean = smoothSeries(series, 3);
  // Rotate cyclic clip so index 0 sits at the start-position extremum.
  let startIdx = 0;
  for (let i = 1; i < clean.length; i++) {
    if (decreasing ? clean[i] > clean[startIdx] : clean[i] < clean[startIdx]) startIdx = i;
  }
  const rotated = [...clean.slice(startIdx), ...clean.slice(0, startIdx), clean[startIdx]];
  const minV = Math.min(...rotated);
  const maxV = Math.max(...rotated);
  const span = Math.max(1, maxV - minV);
  const startVal = decreasing ? maxV : minV;
  // Trim long flat idle plateaus at start/end so the active rep cycle fills the curve.
  const activeThreshold = span * 0.08;
  let firstActive = 0;
  while (firstActive < rotated.length - 2 && Math.abs(rotated[firstActive] - startVal) < activeThreshold) {
    firstActive++;
  }
  let lastActive = rotated.length - 1;
  while (lastActive > firstActive + 2 && Math.abs(rotated[lastActive] - startVal) < activeThreshold) {
    lastActive--;
  }
  const trimmed = [startVal, ...rotated.slice(firstActive, lastActive + 1), startVal];
  const curve = resample(trimmed, CURVE_LENGTH);
  const normalizedCurve = curve.map(v => Math.round((Math.abs(v - startVal) / span) * 100));
  return { curve, normalizedCurve };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load ' + src));
    img.src = src;
  });
}

async function processClip(landmarker, target) {
  const rawAngles = [];
  const orientations = [];
  let detectedFrames = 0;

  for (const frame of target.frames) {
    const img = await loadImage('/frames/' + target.clipId + '/' + frame);
    const aspect = (img.naturalWidth || 1) / (img.naturalHeight || 1);
    const res = landmarker.detect(img);
    const lm = res.landmarks?.[0];
    const world = res.worldLandmarks?.[0];
    if (!lm) {
      rawAngles.push(null);
      continue;
    }

    orientations.push(detectOrientation(lm));
    const geom = world?.length === lm.length
      ? world
      : lm.map(p => ({ ...p, x: p.x * aspect, z: 0 }));

    let angle = null;
    if (target.metric === 'trunkTilt') {
      angle = calculateTrunkTilt(lm, aspect);
    } else if (target.metric === 'lateralRaise') {
      const aL = calculateLateralRaiseAngle(geom[23], geom[11], geom[12], geom[13]);
      const aR = calculateLateralRaiseAngle(geom[24], geom[12], geom[11], geom[14]);
      const valid = [aL, aR].filter(Number.isFinite);
      angle = valid.length ? Math.max(...valid) : null;
    } else {
      const evalSide = side => {
        const idx = target.joints[side];
        const vis = Math.min(...idx.map(k => lm[k]?.visibility ?? 1));
        return vis >= 0.35 ? { angle: calculateAngle(geom[idx[0]], geom[idx[1]], geom[idx[2]]), vis } : null;
      };
      const l = evalSide('left');
      const r = evalSide('right');
      if (l && r) angle = Math.round((l.angle * l.vis + r.angle * r.vis) / (l.vis + r.vis));
      else if (l) angle = l.angle;
      else if (r) angle = r.angle;
    }
    if (Number.isFinite(angle)) {
      detectedFrames++;
      rawAngles.push(angle);
    } else {
      rawAngles.push(null);
    }
  }

  const angles = interpolateGaps(rawAngles);
  const { curve, normalizedCurve } = extractCanonicalCycle(angles, target.decreasing);
  const sideCount = orientations.filter(o => o === 'side').length;
  const orientation = sideCount > orientations.length * 0.5 ? 'side' : 'front';
  const minAngle = angles.length ? Math.round(Math.min(...angles)) : null;
  const maxAngle = angles.length ? Math.round(Math.max(...angles)) : null;
  const rawDetectedRatio = target.frames.length ? Number((detectedFrames / target.frames.length).toFixed(2)) : 0;
  const maxFlatRun = maxFlatRunOf(curve);
  const span = (maxAngle ?? 0) - (minAngle ?? 0);
  const calibrationConfidence =
    rawDetectedRatio >= 0.85 && maxFlatRun <= 4 && span >= 20
      ? 'high'
      : rawDetectedRatio >= 0.6 && maxFlatRun <= 8 && span >= 12
        ? 'medium'
        : 'low';

  return {
    clipId: target.clipId,
    detectedFrames,
    totalSamples: target.frames.length,
    rawDetectedRatio,
    maxFlatRun,
    smoothingMethod: 'interpolate+median3+gaussian3',
    calibrationConfidence,
    orientation,
    minAngle,
    maxAngle,
    toleranceDeg: target.metric === 'trunkTilt' ? 5 : 8,
    curve,
    normalizedCurve,
  };
}

async function run() {
  try {
    const vision = await FilesetResolver.forVisionTasks('/models');
    const landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: '/models/pose_landmarker_lite.task', delegate: 'CPU' },
      runningMode: 'IMAGE',
      numPoses: 1,
      minPoseDetectionConfidence: 0.4,
      minPosePresenceConfidence: 0.4,
    });

    const profiles = {};
    for (const target of TARGETS) {
      profiles[target.ruleId] = await processClip(landmarker, target);
    }
    landmarker.close();

    await fetch('/result', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true, profiles }),
    });
  } catch (err) {
    await fetch('/result', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: String(err?.stack || err) }),
    });
  }
}

run();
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

async function main() {
  const chromePath = findChrome();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vision-ref-frames-'));
  console.log('[extract-reference-profiles] Decoding MP4 frames via FFmpeg...');
  const manifest = decodeClipFrames(tmpDir);

  let resolveDone;
  let rejectDone;
  const donePromise = new Promise((resolve, reject) => {
    resolveDone = resolve;
    rejectDone = reject;
  });

  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/' || urlPath === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(buildHtmlPage(manifest));
      return;
    }
    if (urlPath === '/result' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"received":true}');
        try {
          const parsed = JSON.parse(body);
          if (parsed.ok) resolveDone(parsed.profiles);
          else rejectDone(new Error(parsed.error || 'Unknown extraction error'));
        } catch (err) {
          rejectDone(err);
        }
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
  console.log(`[extract-reference-profiles] Running MediaPipe in headless Chrome at ${url}`);

  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-background-timer-throttling',
    url,
  ], { stdio: 'ignore' });

  const timeout = setTimeout(() => {
    rejectDone(new Error('Timed out waiting for headless Chrome extraction (120s)'));
  }, 120_000);

  try {
    const profiles = await donePromise;
    clearTimeout(timeout);
    const payload = {
      generatedAt: new Date().toISOString(),
      source: 'catalogue/media/clip/*.mp4',
      profiles,
    };
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    console.log(`[extract-reference-profiles] Saved ${Object.keys(profiles).length} profiles to ${OUTPUT_PATH}`);
    for (const [id, p] of Object.entries(profiles)) {
      console.log(`  - ${id} (${p.clipId}.mp4): ${p.detectedFrames}/${p.totalSamples} frames, range=${p.minAngle}..${p.maxAngle}°, orientation=${p.orientation}`);
    }
  } finally {
    chrome.kill();
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch(err => {
  console.error('[extract-reference-profiles] FAILED:', err);
  process.exit(1);
});
