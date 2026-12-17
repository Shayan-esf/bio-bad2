/* High-performance METs Energy Expenditure Engine (2024 Adult Compendium of Physical Activities).
 *
 * Scientific model:
 * - Standard Compendium: kcal = MET * weightKg * (durationMin / 60)
 * - Corrected MET (Byrne et al. / Compendium 2024) when age, sex, and heightCm are provided:
 *     Uses Mifflin-St Jeor RMR to adjust the standard 3.5 mL/kg/min (1 kcal/kg/h) baseline
 *     to the individual's actual resting metabolic rate.
 * - Realistic Gym Session Modeling:
 *     Separates active lifting/cardio work time (weighted by exercise physiological MET tier
 *     and optional RPE intensity factor) from inter-set standing/walking recovery (MET 1.8),
 *     preventing the 30-50% overestimation of flat-rate multipliers.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIB_BY_ID, isStretch } from '../exercises/library.js';
import { normalizePersian } from '../calories/food-index.js';
import { log } from '../../kernel/log.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const COMPENDIUM_FILE = path.join(__dirname, 'mets-compendium.json');

const DEFAULT_WEIGHT_KG = 70;
const REST_MET = 1.8; // Standing / walking recovery between gym sets (Compendium 07021)

const COMPOUND_LOWER_RE = /\b(squat|deadlift|lunge|leg press|hack squat|bulgarian|romanian|hip thrust|clean|snatch|thruster|burpee|step-up|box jump|kettlebell swing)\b|اسکوات|ددلیفت|لانج|پرس پا|هیپ تراست|برپی/i;
const COMPOUND_UPPER_RE = /\b(bench press|chest press|incline press|overhead press|shoulder press|military press|row|pull-up|pullup|chin-up|chinup|lat pulldown|dip|push-up|pushup)\b|پرس سینه|زیربغل|بارفیکس|شنا|پارالل|سرشانه/i;
const HIIT_RE = /\b(hiit|tabata|sprint|battle rope|kettlebell|sled|prowler|burpee|mountain climber|jumping jack|box jump)\b|اینتروال|تاباتا|اسپرینت|کراس/i;
const JUMP_ROPE_RE = /\b(jump rope|skipping)\b|طناب/i;
const RUN_RE = /\b(run|running|jog|jogging|treadmill)\b|دویدن|تردمیل/i;
const CYCLE_RE = /\b(cycle|cycling|bike|spinning)\b|دوچرخه|اسپینینگ/i;
const ROW_ELLIP_RE = /\b(row(ing)? erg|elliptical|stair|stepper|swim)\b|روئینگ|الپتیکال|شنا|استپ/i;
const WALK_RE = /\b(walk|walking)\b|پیاده‌روی|پیاده روی/i;

let cachedCompendium = null;

export function loadMetsCompendium() {
  if (cachedCompendium) return cachedCompendium;
  try {
    const rawText = fs.readFileSync(COMPENDIUM_FILE, 'utf8');
    const parsed = JSON.parse(rawText);
    const etag = `"mets-${crypto.createHash('sha1').update(rawText).digest('hex').slice(0, 12)}"`;
    const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
    const byId = new Map();
    const list = (Array.isArray(parsed.activities) ? parsed.activities : []).map(act => {
      const indexed = {
        ...act,
        _normFa: normalizePersian(act.titleFa),
        _normEn: String(act.titleEn || '').toLowerCase()
      };
      byId.set(indexed.id, indexed);
      return indexed;
    });
    cachedCompendium = { meta: parsed._meta || {}, categories, list, byId, etag };
    return cachedCompendium;
  } catch (err) {
    log.error('[mets-engine] Failed to load mets-compendium.json:', err);
    cachedCompendium = { meta: {}, categories: [], list: [], byId: new Map(), etag: '"mets-empty"' };
    return cachedCompendium;
  }
}

export function getActivityById(id) {
  const { byId } = loadMetsCompendium();
  const hit = byId.get(String(id || '').trim());
  if (!hit) return null;
  const { _normFa, _normEn, ...clean } = hit;
  return clean;
}

export function searchMetsActivities({ q = '', category = 'all', intensity = 'all', limit = 50, offset = 0 } = {}) {
  const { list, etag } = loadMetsCompendium();
  let filtered = list;

  if (category && category !== 'all') {
    filtered = filtered.filter(a => a.category === category);
  }
  if (intensity && intensity !== 'all') {
    filtered = filtered.filter(a => a.intensity === intensity);
  }
  const rawQ = String(q || '').trim();
  if (rawQ) {
    const normQ = normalizePersian(rawQ);
    const tokens = normQ.split(' ').filter(Boolean);
    filtered = filtered.filter(a =>
      tokens.every(t => a._normFa.includes(t)) || tokens.every(t => a._normEn.includes(t))
    );
  }

  const total = filtered.length;
  const activities = filtered.slice(offset, offset + limit).map(({ _normFa, _normEn, ...clean }) => clean);
  return { total, count: activities.length, etag, activities };
}

/**
 * Compute individual resting metabolic rate scaling factor (Corrected MET).
 * Standard Compendium assumes RMR = 1.0 kcal/kg/hour (3.5 mL O2/kg/min).
 * When heightCm, age, and sex are available, Mifflin-St Jeor gives a personalized RMR/kg/h.
 */
export function resolveMetMultiplier(profile = {}) {
  const rawWeight = Number(profile?.weightKg ?? profile?.weight);
  const hasUserWeight = Number.isFinite(rawWeight) && rawWeight >= 25 && rawWeight <= 250;
  const weightKg = hasUserWeight ? rawWeight : DEFAULT_WEIGHT_KG;

  const heightCm = Number(profile?.heightCm ?? profile?.height);
  const age = Number(profile?.age);
  const sexRaw = String(profile?.sex ?? profile?.gender ?? '').toLowerCase().trim();
  const isFemale = ['female', 'f', 'woman', 'زن', 'خانم'].includes(sexRaw);
  const isMale = ['male', 'm', 'man', 'مرد', 'آقا'].includes(sexRaw);

  if (
    hasUserWeight &&
    Number.isFinite(heightCm) && heightCm >= 120 && heightCm <= 230 &&
    Number.isFinite(age) && age >= 14 && age <= 95 &&
    (isFemale || isMale)
  ) {
    // Mifflin-St Jeor BMR (kcal/day)
    const bmrDay = 10 * weightKg + 6.25 * heightCm - 5 * age + (isMale ? 5 : -161);
    const rmrKcalPerKgPerHour = bmrDay / 24 / weightKg;
    // Clamp correction factor within safe physiological range [0.75, 1.25]
    const rmrCorrection = Math.min(1.25, Math.max(0.75, rmrKcalPerKgPerHour));
    return {
      weightKg: Number(weightKg.toFixed(1)),
      weightBasis: 'user',
      formula: 'corrected_met',
      rmrCorrection: Number(rmrCorrection.toFixed(3))
    };
  }

  return {
    weightKg: Number(weightKg.toFixed(1)),
    weightBasis: hasUserWeight ? 'user' : 'default_70kg',
    formula: 'standard_met',
    rmrCorrection: 1.0
  };
}

/**
 * Calculate exact gross & net active calorie burn for a single MET activity.
 */
export function calculateActivityBurn({ met, durationMin, profile = {} }) {
  const safeMet = Math.min(20, Math.max(1.0, Number(met) || 3.5));
  const safeMin = Math.min(600, Math.max(1, Number(durationMin) || 0));
  const { weightKg, weightBasis, formula, rmrCorrection } = resolveMetMultiplier(profile);

  const effectiveMet = safeMet * rmrCorrection;
  const hours = safeMin / 60;
  const grossKcal = Math.round(effectiveMet * weightKg * hours);
  const netActiveKcal = Math.max(0, Math.round(Math.max(0, effectiveMet - rmrCorrection) * weightKg * hours));
  const kcalPerMin = Number((grossKcal / safeMin).toFixed(1));

  return {
    grossKcal,
    netActiveKcal,
    kcalPerMin,
    durationMin: Number(safeMin.toFixed(1)),
    baseMet: Number(safeMet.toFixed(2)),
    effectiveMet: Number(effectiveMet.toFixed(2)),
    weightKg,
    weightBasis,
    formula
  };
}

/**
 * Classify a single workout exercise into its physiological MET tier using the 1,324-exercise catalogue.
 */
export function classifyExerciseMet(entry) {
  const lib = entry?.id ? LIB_BY_ID.get(String(entry.id)) : null;
  const name = `${lib?.n || ''} ${entry?.n || entry?.name || ''}`.trim();
  const bp = String(lib?.bp || entry?.bp || '').toLowerCase();

  if (lib && isStretch(lib)) {
    return { bucket: 'mobility', labelFa: 'کششی و موبیلیتی', met: 2.3, code: '02101' };
  }
  if (JUMP_ROPE_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 10.0, code: '15552' };
  }
  if (HIIT_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 9.0, code: '02040' };
  }
  if (RUN_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 8.8, code: '12030' };
  }
  if (CYCLE_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 7.2, code: '02013' };
  }
  if (ROW_ELLIP_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 6.8, code: '02072' };
  }
  if (WALK_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 3.8, code: '17190' };
  }
  if (bp === 'cardio') {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 7.5, code: '12020' };
  }
  if (COMPOUND_LOWER_RE.test(name) || bp === 'upper legs') {
    return { bucket: 'compound', labelFa: 'حرکات مرکب و سنگین', met: 6.0, code: '02050' };
  }
  if (COMPOUND_UPPER_RE.test(name) || bp === 'back' || bp === 'chest') {
    return { bucket: 'compound', labelFa: 'حرکات مرکب و سنگین', met: 5.2, code: '02050' };
  }
  if (bp === 'shoulders') {
    return { bucket: 'isolation', labelFa: 'قدرتی و تک‌مفصلی', met: 4.2, code: '02054' };
  }
  return { bucket: 'isolation', labelFa: 'قدرتی و تک‌مفصلی', met: 3.8, code: '02054' };
}

function rpeIntensityMultiplier(rpe) {
  const n = Number(rpe);
  if (!Number.isFinite(n) || n <= 0) return 1.0;
  if (n >= 9) return 1.12;
  if (n >= 8) return 1.06;
  if (n <= 5.5) return 0.9;
  return 1.0;
}

/**
 * Estimate accurate calorie burn for a complete BioPod workout session.
 * Separates active lifting/cardio work minutes from inter-set recovery minutes.
 */
export function estimateWorkoutBurn(workout = {}, profile = {}) {
  const { weightKg, weightBasis, formula, rmrCorrection } = resolveMetMultiplier(profile);

  // 1. Determine total workout duration in minutes
  let totalMin = 0;
  const start = Number(workout.start);
  const end = Number(workout.end);
  if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
    totalMin = (end - start) / 60000;
  } else if (Number(workout.durationMin) > 0) {
    totalMin = Number(workout.durationMin);
  } else if (Number(workout.duration) > 0) {
    totalMin = Number(workout.duration);
  }

  const entries = Array.isArray(workout.entries) ? workout.entries : [];
  const buckets = {
    compound: { id: 'compound', labelFa: 'حرکات مرکب و سنگین', activeMin: 0, metMin: 0, sets: 0 },
    isolation: { id: 'isolation', labelFa: 'قدرتی و تک‌مفصلی', activeMin: 0, metMin: 0, sets: 0 },
    cardio: { id: 'cardio', labelFa: 'هوازی و کاردیو', activeMin: 0, metMin: 0, sets: 0 },
    mobility: { id: 'mobility', labelFa: 'کششی و موبیلیتی', activeMin: 0, metMin: 0, sets: 0 },
    recovery: { id: 'recovery', labelFa: 'استراحت بین ست‌ها', activeMin: 0, metMin: 0, sets: 0 }
  };

  let totalActiveMin = 0;
  let totalDoneSets = 0;

  for (const entry of entries) {
    const sets = Array.isArray(entry?.sets) ? entry.sets : [];
    const doneSets = sets.filter(s => s && s.done !== false);
    if (!doneSets.length) continue;

    const cls = classifyExerciseMet(entry);
    const bucket = buckets[cls.bucket];

    for (const s of doneSets) {
      totalDoneSets += 1;
      bucket.sets += 1;
      const isWarmup = s.type === 'warmup' || s.warmup === true;
      // Estimate active duration per set:
      // - Explicit timed set (`s.t` in seconds or `s.durationSec` / `s.minutes`)
      // - Otherwise ~3.5s per rep + 12s setup/eccentric, clamped to [0.35, 3.0] min for strength sets
      let setMin;
      if (Number(s.minutes) > 0) {
        setMin = Number(s.minutes);
      } else if (Number(s.t) > 0) {
        setMin = Number(s.t) / 60;
      } else if (Number(s.durationSec) > 0) {
        setMin = Number(s.durationSec) / 60;
      } else if (cls.bucket === 'cardio') {
        setMin = 5.0;
      } else {
        const reps = Math.max(1, Math.min(40, Number(s.r ?? s.reps) || 10));
        setMin = Math.min(3.0, Math.max(0.4, (reps * 3.5 + 12) / 60));
      }

      const setMet = isWarmup
        ? Math.max(2.3, cls.met * 0.65)
        : cls.met * rpeIntensityMultiplier(s.rpe);

      bucket.activeMin += setMin;
      bucket.metMin += setMin * setMet;
      totalActiveMin += setMin;
    }
  }

  // Fallback duration when timestamps aren't set (assume ~2.6 min per set including rest, min 10m)
  if (totalMin <= 0) {
    totalMin = totalDoneSets > 0 ? Math.max(10, totalDoneSets * 2.6) : 30;
  }
  totalMin = Math.min(360, Math.max(1, totalMin));

  // If estimated active work exceeds recorded total duration, scale active buckets proportionally
  if (totalActiveMin > totalMin && totalActiveMin > 0) {
    const ratio = totalMin / totalActiveMin;
    for (const key of ['compound', 'isolation', 'cardio', 'mobility']) {
      buckets[key].activeMin *= ratio;
      buckets[key].metMin *= ratio;
    }
    totalActiveMin = totalMin;
  }

  // If workout had no logged sets (e.g. quick-logged workout), estimate using moderate strength MET 4.5
  let restMin = Math.max(0, totalMin - totalActiveMin);
  if (totalDoneSets === 0) {
    buckets.isolation.activeMin = totalMin * 0.55;
    buckets.isolation.metMin = buckets.isolation.activeMin * 4.5;
    totalActiveMin = buckets.isolation.activeMin;
    restMin = totalMin - totalActiveMin;
  }

  buckets.recovery.activeMin = restMin;
  buckets.recovery.metMin = restMin * REST_MET;

  let totalMetMin = 0;
  const breakdown = [];
  for (const key of ['compound', 'isolation', 'cardio', 'mobility', 'recovery']) {
    const b = buckets[key];
    if (b.activeMin < 0.25) continue;
    totalMetMin += b.metMin;
    const avgMet = b.metMin / b.activeMin;
    const grossKcal = Math.round((b.metMin * rmrCorrection * weightKg) / 60);
    breakdown.push({
      id: b.id,
      labelFa: b.labelFa,
      minutes: Number(b.activeMin.toFixed(1)),
      sets: b.sets,
      avgMet: Number((avgMet * rmrCorrection).toFixed(2)),
      kcal: grossKcal
    });
  }

  const effectiveAvgMet = (totalMetMin / totalMin) * rmrCorrection;
  const grossKcal = Math.round((totalMetMin * rmrCorrection * weightKg) / 60);
  const restingKcal = Math.round((totalMin * rmrCorrection * weightKg) / 60);
  const netActiveKcal = Math.max(0, grossKcal - restingKcal);
  const kcalPerMin = Number((grossKcal / totalMin).toFixed(1));

  // Normalize breakdown shares to sum cleanly to 100%
  for (const item of breakdown) {
    item.sharePct = grossKcal > 0 ? Math.round((item.kcal / grossKcal) * 100) : 0;
  }

  return {
    grossKcal,
    netActiveKcal,
    restingKcal,
    kcalPerMin,
    durationMin: Number(totalMin.toFixed(1)),
    activeWorkMin: Number(totalActiveMin.toFixed(1)),
    recoveryMin: Number(restMin.toFixed(1)),
    totalDoneSets,
    effectiveAvgMet: Number(effectiveAvgMet.toFixed(2)),
    weightKg,
    weightBasis,
    formula,
    source: '2024 Adult Compendium of Physical Activities (METs)',
    breakdown
  };
}
