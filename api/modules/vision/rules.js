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

  // 3. Fallback heuristic based on whole-word exercise name keywords
  // Split on whitespace/punctuation for Persian and English word-boundary matching
  const words = nameStr.split(/[\s،,.\-\/]+/).filter(Boolean);
  const hasWord = (...kws) => kws.some(kw => words.includes(kw));
  if (hasWord('squat', 'اسکات')) return rules.squat;
  if (hasWord('bench', 'شنا', 'push-up', 'pushup') || nameStr.includes('پرس سینه')) return rules.bench_press;
  if (hasWord('curl', 'جلوبازو', 'جلو‌بازو') || nameStr.includes('جلو بازو')) return rules.bicep_curl;
  if (hasWord('deadlift', 'ددلیفت')) return rules.deadlift;
  if (hasWord('press', 'سرشانه') && !nameStr.includes('bench')) return rules.shoulder_press;
  if (hasWord('side', 'bend', 'پهلو', 'جانبی') || nameStr.includes('خم شدن به پهلو')) return rules.side_bend;

  return null;
}
