/**
 * scripts/vision/refine-vision-catalog-with-gymmane.mjs
 *
 * Uses GymMane's 32-category Garmin biomechanical taxonomy, OpenGym ID mappings,
 * and exercise aliases (`D:\code\GymMane\lib\catalog\*.dart`) alongside our
 * `catalogue/exercises/*.json` metadata to audit and fix `vision-catalog.json`:
 *   - Enforces anatomically correct primary joint (`j`: k/h/e/s/t)
 *   - Enforces correct movement direction (`d`: 1=decreasing, 0=increasing)
 *   - Removes isometric holds/planks/carries/stretches that should not be rep-counted
 *   - Sets `a: 1` for alternating / single-limb exercises
 *   - Sets accurate `fb` (forbidden dominant joints) for type-mismatch detection
 *
 * Usage: node scripts/vision/refine-vision-catalog-with-gymmane.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const GYMMANE_CATALOG = 'D:/code/GymMane/lib/catalog';
const EXERCISES_DIR = path.join(ROOT, 'catalogue/exercises');
const VISION_CATALOG_PATH = path.join(ROOT, 'frontend/public/models/vision-catalog.json');

// Garmin category -> biomechanical joint, direction (1=decreasing, 0=increasing), forbidden joints
const GARMIN_FAMILY_RULES = {
  'Bench Press':       { j: 'e', d: 1, fb: ['k', 'h'] },
  'Push Up':           { j: 'e', d: 1, fb: ['k', 'h'] },
  'Flye':              { j: 's', d: 1, fb: ['k', 'h'] },
  'Shoulder Press':    { j: 'e', d: 0, fb: ['k', 'h'] },
  'Lateral Raise':     { j: 's', d: 0, fb: ['k', 'h'] },
  'Curl':              { j: 'e', d: 1, fb: ['k', 'h'] },
  'Triceps Extension': { j: 'e', d: 0, fb: ['k', 'h'] },
  'Row':               { j: 'e', d: 1, fb: ['k'] },
  'Pull Up':           { j: 'e', d: 1, fb: ['k'] },
  'Squat':             { j: 'k', d: 1, fb: ['e', 's'] },
  'Lunge':             { j: 'k', d: 1, fb: ['e', 's'] },
  'Deadlift':          { j: 'h', d: 1, fb: ['e', 's'] },
  'Hip Raise':         { j: 'h', d: 0, fb: ['e', 's'] },
  'Hip Swing':         { j: 'h', d: 0, fb: ['e'] },
  'Hyperextension':    { j: 'h', d: 0, fb: ['k', 'e'] },
  'Leg Curl':          { j: 'k', d: 1, fb: ['e', 's'] },
  'Leg Raise':         { j: 'h', d: 1, fb: ['e', 's'] },
  'Crunch':            { j: 'h', d: 1, fb: ['k', 'e'] },
  'Sit Up':            { j: 'h', d: 1, fb: ['k', 'e'] },
  'Chop':              { j: 't', d: 0, fb: ['k', 'e'] },
};

const SKIP_GARMIN_CATEGORIES = new Set([
  'Plank', 'Carry', 'Calf Raise', 'Shrug', 'Cardio', 'Pose',
  'Run', 'Bike', 'Indoor Bike', 'Elliptical', 'Floor Climb', 'Stair Stepper',
]);

const ALTERNATING_RE = /\b(?:alternate|alternating|single arm|one arm|single leg|one leg|unilateral)\b/i;

function parseGymManeGarminMap() {
  const garminPath = path.join(GYMMANE_CATALOG, 'garmin_exercises.dart');
  const ogIdsPath = path.join(GYMMANE_CATALOG, 'opengym_ids.dart');
  const exCatPath = path.join(GYMMANE_CATALOG, 'exercise_catalog.dart');
  const nameToGarminCat = new Map();
  const ogIdToName = new Map();

  if (fs.existsSync(garminPath)) {
    const raw = fs.readFileSync(garminPath, 'utf8');
    const catNames = new Map();
    const catHeaderEnd = raw.indexOf('const kGarminExercises');
    const headerPart = catHeaderEnd > 0 ? raw.slice(0, catHeaderEnd) : raw;
    for (const m of headerPart.matchAll(/(\d+):\s*'([^']+)'/g)) {
      catNames.set(Number(m[1]), m[2]);
    }
    const bodyPart = catHeaderEnd > 0 ? raw.slice(catHeaderEnd) : '';
    const blockRe = /(\d+):\s*\{([^}]+)\}/g;
    for (const block of bodyPart.matchAll(blockRe)) {
      const catName = catNames.get(Number(block[1]));
      if (!catName) continue;
      for (const exMatch of block[2].matchAll(/\d+:\s*'([^']+)'/g)) {
        nameToGarminCat.set(exMatch[1].toLowerCase().trim(), catName);
      }
    }
  }

  if (fs.existsSync(exCatPath) && fs.existsSync(ogIdsPath)) {
    const catRaw = fs.readFileSync(exCatPath, 'utf8');
    const gmIdToName = new Map();
    for (const m of catRaw.matchAll(/Exercise\(\s*id:\s*'([^']+)',\s*name:\s*'([^']+)'/g)) {
      gmIdToName.set(m[1], m[2].toLowerCase().trim());
    }
    const ogRaw = fs.readFileSync(ogIdsPath, 'utf8');
    for (const m of ogRaw.matchAll(/'(\d{4})':\s*'([^']+)'/g)) {
      const name = gmIdToName.get(m[2]);
      if (name) ogIdToName.set(m[1], name);
    }
  }

  return { nameToGarminCat, ogIdToName };
}

function inferFamilyFromText(name, bodyPart, target) {
  const n = String(name || '').toLowerCase();
  const bp = String(bodyPart || '').toLowerCase();
  const tg = String(target || '').toLowerCase();

  if (/\b(?:plank|side bridge|wall sit|dead hang|active hang|l-sit|planche|front lever|back lever|stretch|foam roll|hold)\b/.test(n)) {
    return { skip: true, reason: 'isometric_or_stretch' };
  }
  if (/\b(?:front raise|lateral raise|side raise|rear delt raise|upright row)\b/.test(n)) {
    return { family: 'Lateral Raise' };
  }
  if (/\b(?:fly|flye|pec deck|crossover|chest dip)\b/.test(n) && bp === 'chest') {
    return { family: 'Flye' };
  }
  if (/\b(?:bench press|chest press|push-?up|floor press)\b/.test(n)) {
    return { family: 'Bench Press' };
  }
  if (/\b(?:shoulder press|overhead press|military press|arnold press|pike press|handstand push)\b/.test(n)) {
    return { family: 'Shoulder Press' };
  }
  if (/\b(?:triceps? (?:extension|pushdown|kickback)|skull ?crusher|overhead extension|french press|triceps dip|close[- ]grip)\b/.test(n) || tg === 'triceps') {
    return { family: 'Triceps Extension' };
  }
  if (/\b(?:biceps? curl|hammer curl|preacher curl|concentration curl|cable curl|barbell curl|dumbbell curl|ez[- ]bar curl)\b/.test(n) || tg === 'biceps') {
    return { family: 'Curl' };
  }
  if (/\b(?:pulldown|pull[- ]?up|chin[- ]?up)\b/.test(n)) {
    return { family: 'Pull Up' };
  }
  if (/\b(?:bent[- ]over row|seated row|cable row|t-bar row|inverted row|pendlay row|chest[- ]supported row|meadows row)\b/.test(n) || (bp === 'back' && /\brow\b/.test(n))) {
    return { family: 'Row' };
  }
  if (/\b(?:squat|goblet|thruster)\b/.test(n)) {
    return { family: 'Squat' };
  }
  if (/\b(?:lunge|split squat|step[- ]?up)\b/.test(n)) {
    return { family: 'Lunge' };
  }
  if (/\b(?:deadlift|rdl|good morning|kettlebell swing)\b/.test(n)) {
    return { family: 'Deadlift' };
  }
  if (/\b(?:hip thrust|glute bridge)\b/.test(n)) {
    return { family: 'Hip Raise' };
  }
  if (/\b(?:leg curl|hamstring curl)\b/.test(n)) {
    return { family: 'Leg Curl' };
  }
  if (/\b(?:side bend|lateral flexion)\b/.test(n)) {
    return { family: 'Chop' };
  }
  if (/\b(?:crunch|sit[- ]?up|v-up|jackknife|leg raise|knee raise|toe touch)\b/.test(n)) {
    return { family: 'Crunch' };
  }
  return null;
}

function main() {
  if (!fs.existsSync(VISION_CATALOG_PATH)) {
    throw new Error(`Missing ${VISION_CATALOG_PATH}`);
  }
  const catalog = JSON.parse(fs.readFileSync(VISION_CATALOG_PATH, 'utf8'));
  const entries = catalog.entries || {};
  const { nameToGarminCat, ogIdToName } = parseGymManeGarminMap();

  let jointFixed = 0;
  let directionFixed = 0;
  let removedIsometric = 0;
  let alternatingTagged = 0;

  for (const id of Object.keys(entries)) {
    const exFile = path.join(EXERCISES_DIR, `${id}.json`);
    if (!fs.existsSync(exFile)) continue;
    const ex = JSON.parse(fs.readFileSync(exFile, 'utf8'));
    const entry = entries[id];

    // 1. Tag alternating / single-limb exercises
    if (ALTERNATING_RE.test(ex.name || '')) {
      entry.a = 1;
      alternatingTagged++;
    }

    // 2. Determine true biomechanical family via GymMane taxonomy first, then name heuristics
    const gmName = ogIdToName.get(id) || String(ex.name || '').toLowerCase().trim();
    const garminCat = nameToGarminCat.get(gmName);
    let inferred = null;
    if (garminCat) {
      if (SKIP_GARMIN_CATEGORIES.has(garminCat)) {
        inferred = { skip: true, reason: `garmin_${garminCat}` };
      } else if (GARMIN_FAMILY_RULES[garminCat]) {
        inferred = { family: garminCat };
      }
    }
    if (!inferred) {
      inferred = inferFamilyFromText(ex.name, ex.bodyPart, ex.target);
    }

    if (!inferred) continue;

    if (inferred.skip) {
      delete entries[id];
      removedIsometric++;
      continue;
    }

    const rule = GARMIN_FAMILY_RULES[inferred.family];
    if (!rule) continue;

    if (entry.j !== rule.j) {
      entry.j = rule.j;
      // Reset nominal angles to anatomically sound defaults for the corrected joint
      if (rule.j === 's') {
        entry.r = rule.d ? 145 : 18;
        entry.f = rule.d ? 55 : 88;
      } else if (rule.j === 'e') {
        entry.r = rule.d ? 155 : 75;
        entry.f = rule.d ? 65 : 160;
      } else if (rule.j === 'k') {
        entry.r = 165;
        entry.f = 85;
      } else if (rule.j === 'h') {
        entry.r = rule.d ? 165 : 100;
        entry.f = rule.d ? 85 : 170;
      } else if (rule.j === 't') {
        entry.r = 2;
        entry.f = 30;
      }
      jointFixed++;
    }

    if (entry.d !== rule.d) {
      entry.d = rule.d;
      if ((rule.d === 1 && entry.r < entry.f) || (rule.d === 0 && entry.r > entry.f)) {
        const tmp = entry.r;
        entry.r = entry.f;
        entry.f = tmp;
      }
      directionFixed++;
    }

    if (rule.fb?.length) {
      entry.fb = rule.fb;
    }
  }

  catalog.count = Object.keys(entries).length;
  catalog.refinedAt = new Date().toISOString();
  fs.writeFileSync(VISION_CATALOG_PATH, JSON.stringify(catalog), 'utf8');

  console.log(
    `[refine-vision-catalog] Total=${catalog.count} | jointFixed=${jointFixed} | directionFixed=${directionFixed} | removedIsometric=${removedIsometric} | alternatingTagged=${alternatingTagged}`,
  );
}

main();
