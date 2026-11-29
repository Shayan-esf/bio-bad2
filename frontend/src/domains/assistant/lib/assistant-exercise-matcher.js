/* Exercise matcher and semantic lookup for AI Assistant
 * Maps Persian and English movement keywords to exact catalogue items.
 */

import { EXIDX, CATALOGUE } from '../../exercises/lib/exercises.js';
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js';
import { resolveExerciseFromCatalogue } from './assistant-engine.js';
import { bestWeightFor, lastEntryFor } from '../../workout/lib/history/history.js';

export const EXERCISE_KEYWORD_MAP = [
  // Chest / سینه
  { keywords: ['پرس سینه هالتر', 'پرس سینه با هالتر', 'پرس سینه', 'bench press', 'barbell bench press'], id: '0025' },
  { keywords: ['بالاسینه دمبل', 'پرس بالاسینه با دمبل', 'پرس بالاسینه دمبل', 'پرس بالاسینه', 'incline dumbbell bench press', 'incline bench press', 'incline dumbbell press'], id: '0314' },
  { keywords: ['دیپ', 'پارالل', 'dips', 'chest dip'], id: '0251' },
  { keywords: ['شنا سوئدی', 'شنا', 'push-up', 'pushup'], id: '0662' },
  { keywords: ['فلای سینه', 'قفسه سینه', 'chest fly', 'dumbbell fly'], id: '0308' },
  { keywords: ['فلای دستگاه', 'pec deck'], id: '1030' },
  { keywords: ['پرس سینه دمبل', 'دمبل سینه', 'dumbbell bench press'], id: '0289' },

  // Back / زیربغل و پشت
  { keywords: ['بارفیکس', 'بارفیکس مچ‌برعکس', 'بارفیکس دست موازی', 'pull-up', 'pull up', 'chin-up'], id: '0652' },
  { keywords: ['لت سیم‌کش', 'لت سیمکش', 'لت دست باز', 'زیربغل سیم‌کش', 'زیربغل سیمکش', 'لت', 'lat pulldown', 'pulldown'], id: '0198' },
  { keywords: ['زیربغل دمبل تک‌خم', 'زیربغل دمبل تک خم', 'زیربغل دمبل', 'single-arm dumbbell row', 'dumbbell row'], id: '0293' },
  { keywords: ['زیربغل هالتر خم', 'هالتر خم', 'barbell bent over row', 'bent over row'], id: '0027' },
  { keywords: ['زیربغل قایقی', 'قایقی سیم‌کش', 'قایقی', 'seated cable row', 'cable row'], id: '0861' },
  { keywords: ['ددلیفت هالتر', 'ددلیفت با هالتر', 'ددلیفت', 'deadlift', 'barbell deadlift'], id: '0032' },
  { keywords: ['ددلیفت رومانیایی با دمبل', 'رومانیایی دمبل', 'dumbbell romanian deadlift'], id: '1459' },
  { keywords: ['ددلیفت رومانیایی', 'رومانیایی', 'rdl', 'romanian deadlift'], id: '0085' },

  // Legs / پا و پایین‌تنه
  { keywords: ['اسکوات هالتر', 'اسکوات با هالتر', 'اسکوات کامل', 'اسکوات', 'اسکات هالتر', 'اسکات', 'squat', 'barbell squat', 'barbell full squat'], id: '0043' },
  { keywords: ['هاک اسکوات', 'هاک اسکات', 'hack squat'], id: '0743' },
  { keywords: ['پرس پا ۴۵ درجه', 'پرس پا', 'پرس‌پا', 'leg press'], id: '0739' },
  { keywords: ['اسپلیت اسکوات بلغاری', 'اسپلیت اسکوات', 'اسکوات بلغاری', 'بلغاری', 'bulgarian split squat'], id: '2290' },
  { keywords: ['جلو پا دستگاه', 'جلو پا', 'جلوپا', 'leg extension'], id: '0585' },
  { keywords: ['پشت پا دستگاه', 'پشت پا خوابیده', 'پشت پا', 'leg curl'], id: '0586' },
  { keywords: ['هیپ تراست', 'هیپ‌تراست', 'hip thrust'], id: '1060' },
  { keywords: ['ساق پا ایستاده', 'ساق پا', 'ساق', 'calf raise'], id: '1373' },

  // Shoulders / سرشانه
  { keywords: ['پرس سرشانه هالتر', 'پرس سرشانه', 'overhead press', 'military press'], id: '1162' },
  { keywords: ['پرس سرشانه پشت گردن', 'behind the neck press', 'behind head military press'], id: '0086' },
  { keywords: ['پرس سرشانه دمبل', 'سرشانه دمبل', 'dumbbell shoulder press'], id: '0405' },
  { keywords: ['نشر جانب', 'نشر از جانب', 'lateral raise'], id: '0334' },
  { keywords: ['فیس پول', 'face pull'], id: '5656' },
  { keywords: ['نشر خم', 'rear lateral raise'], id: '0380' },

  // Arms / بازو
  { keywords: ['جلو بازو هالتر', 'جلوبازو هالتر', 'جلو بازو', 'جلوبازو', 'barbell curl'], id: '0031' },
  { keywords: ['جلو بازو دمبل', 'جلوبازو دمبل', 'dumbbell curl'], id: '0294' },
  { keywords: ['پشت بازو سیم‌کش', 'پشت بازو سیمکش', 'پشت بازو طناب', 'پشت بازو', 'triceps pushdown'], id: '0201' },
  { keywords: ['پشت بازو هالتر', 'پشت بازو فرانسوی', 'skull crusher', 'french press'], id: '0060' },

  // Abdominals & Core / شکم و میان‌تنه
  { keywords: ['پلانک', 'plank'], id: '2135' },
  { keywords: ['کرانچ معکوس', 'ریورس کرانچ', 'reverse crunch'], id: '0872' },
  { keywords: ['زیرشکم خوابیده', 'بالا آوردن پا خوابیده', 'زیرشکم', 'lying leg raise', 'leg raise'], id: '0865' },
  { keywords: ['راشن توئیست', 'چرخش روسی', 'russian twist'], id: '0687' },
  { keywords: ['کرانچ', 'شکم کرانچ', 'crunch'], id: '0872' }
];

/**
 * Finds the first matching catalogue exercise mentioned in a line or phrase
 */
export function findExerciseInText(text) {
  if (!text || typeof text !== 'string') return null;
  const raw = text.toLowerCase();

  // 1. Direct ID or tag match like [0025] or [ex:0025] or id: 0025
  const idMatch = raw.match(/\[(?:ex:|id:\s*)?([0-9]{4})\]/) || raw.match(/\b([0-9]{4})\b/);
  if (idMatch && EXIDX[idMatch[1]]) {
    return EXIDX[idMatch[1]];
  }

  let bestMatch = null;
  for (const item of EXERCISE_KEYWORD_MAP) {
    for (const keyword of item.keywords) {
      if (raw.includes(keyword) && keyword.length > (bestMatch?.length || 0) && EXIDX[item.id]) {
        bestMatch = { exercise: EXIDX[item.id], length: keyword.length };
      }
    }
  }
  if (bestMatch) return bestMatch.exercise;

  // 3. Fallback resolve
  return resolveExerciseFromCatalogue(text);
}

/**
 * Extracts all unique exercises mentioned across a full response
 */
export function extractAllExercisesFromText(text) {
  if (!text || typeof text !== 'string') return [];
  const raw = text.toLowerCase();
  const foundExercises = [];
  const seenIds = new Set();

  for (const item of EXERCISE_KEYWORD_MAP) {
    for (const kw of item.keywords) {
      if (raw.includes(kw.toLowerCase())) {
        const ex = EXIDX[item.id] || resolveExerciseFromCatalogue(item.id);
        if (ex && !seenIds.has(ex.id)) {
          seenIds.add(ex.id);
          foundExercises.push({
            id: ex.id,
            name: exerciseNameFor(ex) || ex.n,
            note: null,
            ex
          });
        }
        break; // found one keyword for this exercise
      }
    }
    if (foundExercises.length >= 4) break;
  }

  return foundExercises;
}

/**
 * Finds top 2 biomechanically matched swap alternatives for an exercise
 */
export function getSmartExerciseSwaps(ex, limit = 2) {
  if (!ex) return [];
  const targetMuscle = ex.tg || ex.bp;
  const currentEq = ex.eq;

  // Filter catalogue exercises targeting the same muscle group
  const candidates = CATALOGUE.filter(c => {
    if (!c || c.id === ex.id) return false;
    const sameMuscle = (c.tg && c.tg === targetMuscle) || (c.bp && c.bp === targetMuscle);
    return sameMuscle;
  });

  // Sort candidates: prefer different equipment first (e.g. dumbbell or cable if barbell is busy)
  candidates.sort((a, b) => {
    const aEqDiff = a.eq !== currentEq ? 1 : 0;
    const bEqDiff = b.eq !== currentEq ? 1 : 0;
    return bEqDiff - aEqDiff;
  });

  return candidates.slice(0, limit);
}

/**
 * Calculates personalized 1RM and recommended overload weight from user workout history
 */
export function getPersonalizedExerciseStats(S, exId) {
  if (!S || !exId) return null;
  const bestWeight = bestWeightFor(S, exId) || 0;
  const last = lastEntryFor(S, exId, null);

  let topWeight = 0;
  let topReps = 0;
  if (last && Array.isArray(last.sets)) {
    const doneSets = last.sets.filter(s => s.done);
    if (doneSets.length > 0) {
      const top = doneSets.reduce((max, s) => ((s.w || 0) > (max.w || 0) ? s : max), doneSets[0]);
      topWeight = top.w || 0;
      topReps = top.r || 0;
    }
  }

  const effectiveWeight = topWeight || bestWeight;
  if (!effectiveWeight || effectiveWeight <= 0) {
    return {
      hasHistory: false,
      bestWeight: 0,
      est1RM: null,
      targetWeight: null,
      setsCount: 3,
      targetReps: '8-10'
    };
  }

  // Epley 1RM formula: w * (1 + r / 30)
  const est1RM = topReps > 1
    ? Math.round(effectiveWeight * (1 + topReps / 30) * 10) / 10
    : Math.round(effectiveWeight * 1.05 * 10) / 10;

  // Progressive working weight for 8-10 reps (~75-80% of 1RM or topWeight + 2.5%)
  let targetWeight = topWeight > 0
    ? Math.round((topWeight * 1.025) * 2) / 2
    : Math.round((effectiveWeight * 0.8) * 2) / 2;

  if (targetWeight <= 0) targetWeight = effectiveWeight;

  return {
    hasHistory: true,
    bestWeight,
    lastWeight: topWeight || bestWeight,
    lastReps: topReps || null,
    est1RM,
    targetWeight,
    setsCount: 3,
    targetReps: '8-10'
  };
}
