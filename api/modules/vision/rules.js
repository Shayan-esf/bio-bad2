/* Biomechanical rules registry for exercise Pose estimation & ROM analysis.
   Maps MediaPipe Pose 33-point landmarks to anatomical angles and fault thresholds. */

import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';

const DATA = dataDir();

/* The table itself moved to ./rule-data.js; the door keeps answering it by name, so
   everything that imported rules.js — routes, the vision engine, the tests — still does. */
import { DEFAULT_RULES, LANDMARK_INDEXES } from './rule-data.js';
export { DEFAULT_RULES, LANDMARK_INDEXES };

/**
 * Load customized or runtime rules merged with defaults
 */
let cachedRules = null;

/* One file for every profile: DATA/vision-rules.json, defaults merged on read the same way they
   were before. The rules are merged over the defaults and the result is kept in memory, so this
   store is the singleton mode of the shared factory rather than a fourth hand-rolled reader. */
const rulesFile = createDocumentStore({
  dataDir: DATA,
  prefix: 'vision-rules',
  singleton: true,
  tag: 'vision/rules',
  log: 'warn',
  shape: value => ({ ...DEFAULT_RULES, ...(value || {}) })
});

export function loadVisionRules() {
  if (cachedRules) return cachedRules;
  cachedRules = rulesFile.load(null);
  return cachedRules;
}

export function saveVisionRules(rules) {
  try {
    cachedRules = rulesFile.save(null, rules);
    return true;
  } catch (err) {
    log.error('[vision/rules] Failed to save custom rules:', err.message);
    return false;
  }
}

/**
 * Find matched rule by exercise ID or name
 */
export function findRuleForExercise(exerciseId, exerciseName = '') {
  const rules = loadVisionRules();
  const idStr = String(exerciseId || '').toLowerCase().trim();
  const nameStr = String(exerciseName || '').toLowerCase().trim();

  // 1. Direct rule id match
  if (rules[idStr]) return rules[idStr];

  // 2. Search by aliases
  for (const rule of Object.values(rules)) {
    if (rule.aliases && Array.isArray(rule.aliases)) {
      if (rule.aliases.some(a => a.toLowerCase() === idStr || (nameStr && nameStr.includes(a.toLowerCase())))) {
        return rule;
      }
    }
  }

  // 3. Strict Persian/English movement-pattern match (aligned with frontend rules.js)
  const norm = nameStr.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c_-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(?:triceps?|tricep)\b.*\b(?:extension|pushdown|pressdown|kickback|skull ?crusher)\b|\bdips?\b|پشت\s*بازو|پارالل/.test(norm)) return rules.triceps_extension;
  if (/\b(?:leg|knee) extension\b|جلو\s*پا/.test(norm)) return rules.leg_extension;
  if (/\b(?:leg|hamstring|nordic) curl\b|پشت\s*پا/.test(norm)) return rules.leg_curl;
  if (/\b(?:crunch(?:es)?|sit ?ups?|v ?ups?|leg raises?|knee raises?)\b|کرانچ|دراز\s*نشست|زیر\s*شکم/.test(norm) && !/\b(?:side bend|plank)\b/.test(norm)) return rules.crunch;
  if (/\bshrugs?\b|شراگ|کول/.test(norm)) return rules.shrug;
  if (/\b(?:pull ?ups?|chin ?ups?)\b|بارفیکس/.test(norm)) return rules.pull_up;
  if (/\b(?:lat(?:eral)? pulldown|cable pulldown)\b|زیر\s*بغل سیم/.test(norm)) return rules.lat_pulldown;
  if (/\bcalf raises?\b|ساق پا/.test(norm)) return rules.calf_raise;
  if (/\bhip thrusts?\b|هیپ تراست/.test(norm)) return rules.hip_thrust;
  if (/\blunges?\b|لانج|لانگز/.test(norm)) return rules.lunge;
  if (/\bfront (?:[a-z]+ )?raises?\b|نشر (?:از )?جلو/.test(norm) && !/\b(?:leg|hip|calf)\b/.test(norm)) return rules.front_raise;
  if (/\b(?:lateral|side) (?:[a-z]+ )?raises?\b|نشر (?:از )?(?:جانب|طرفین|بغل)/.test(norm) && !/\b(?:leg|hip|rear|front|lying|plank|over|landmine)\b|خمیده|خوابیده/.test(norm)) return rules.lateral_raise;
  if (/side bends?|lateral (?:flexion|bend)|خم شدن به پهلو|خمش جانبی/.test(norm)) return rules.side_bend;
  if (/shoulder press|overhead press|military press|پرس\s*(?:سر\s*شانه|شانه)/.test(norm)) return rules.shoulder_press;
  if (/bench press|پرس\s*سینه|\bpush ?ups?\b|^شنا(?:\s|$)/.test(norm)) return rules.bench_press;
  if (/bent ?over row|barbell row|زیر\s*بغل هالتر|زیر\s*بغل دمبل خم/.test(norm)) return rules.barbell_row;
  if (/deadlift|ددلیفت|دد لیفت|\brdl\b/.test(norm)) return rules.deadlift;
  if (/squat|اسکات|اسکوات/.test(norm) && !/\b(?:split|hack|jump|jumping|pulse|pistol|single leg|lunge)\b|جهشی|پالسی|تپانچه|تک پا/.test(norm)) return rules.squat;
  if (/bicep|hammer curl|barbell curl|dumbbell curl|cable curl|جلو\s*بازو/.test(norm) && !/leg curl|wrist curl/.test(norm)) return rules.bicep_curl;

  return null;
}
