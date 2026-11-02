/* The half of the assistant's RAG profile that is read out of the app's state file.
 *
 * The state file is opened here and nowhere else in the assistant, and each summariser below is
 * handed the parsed object rather than a uid — so what reaches the model as "your recent
 * sessions" is one file read, not eleven. user-data-reader.js decides the order and the shape.
 */

import fs from 'node:fs';
import path from 'node:path';
import { dataDir } from '../../../kernel/config.js';
import { log } from '../../../kernel/log.js';

const DATA = dataDir();

export function stateFileFor(uid) {
  if (!uid) return null;
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `state-${safeUid}.json`);
}

/**
 * Loads user state from disk if user id is present, or returns provided state.
 */
export function loadUserState(uid, fallbackState = null) {
  if (fallbackState && typeof fallbackState === 'object' && Object.keys(fallbackState).length > 0) {
    return fallbackState;
  }
  if (!uid) return null;
  try {
    const file = stateFileFor(uid);
    if (file && fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (err) {
    log.warn(`[rag-reader] Failed to read state file for ${uid}:`, err.message);
  }
  return null;
}

/**
 * Summarizes workout history (last 14 days, max 10 sessions)
 */
export function summarizeWorkouts(state) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  if (workouts.length === 0) {
    return 'هیچ سابقه تمرینی ثبت‌شده‌ای در سیستم یافت نشد.';
  }

  // Sort descending by date
  const sorted = [...workouts].sort((a, b) => new Date(b.d || b.date || 0) - new Date(a.d || a.date || 0));
  const recent = sorted.slice(0, 10);

  const lines = [];
  lines.push(`تعداد جلسات تمرینی اخیر: ${recent.length} جلسه`);

  recent.forEach((w) => {
    const d = (w.d || w.date || '').slice(0, 10);
    const name = w.name || w.routineName || 'تمرین';
    const entries = Array.isArray(w.entries) ? w.entries : [];

    const exerciseSummaries = entries.slice(0, 6).map(e => {
      const exName = e.name || e.id || 'حرکت';
      const sets = Array.isArray(e.sets) ? e.sets.filter(s => s.done) : [];
      if (sets.length === 0) return `${exName}`;

      const topSet = sets.reduce((max, s) => ((s.w || 0) > (max.w || 0) ? s : max), sets[0]);
      return topSet.w
        ? `${exName} ${sets.length}×${topSet.r || 0}@${topSet.w}kg`
        : `${exName} ${sets.length}×${topSet.r || 0}`;
    });

    lines.push(`• ${d} [${name}]: ${exerciseSummaries.join(' | ')}`);
  });

  return lines.join('\n');
}

/**
 * Summarizes workout routines, planned programs, and weekly schedule
 */
export function summarizeRoutines(state) {
  const routines = Array.isArray(state?.routines)
    ? state.routines
    : Array.isArray(state?.workoutPlan?.routines)
      ? state.workoutPlan.routines
      : [];
  if (routines.length === 0) {
    return 'هیچ روتین یا برنامه تمرینی در سیستم ثبت نشده است.';
  }

  const lines = [`تعداد برنامه‌ها/روتین‌های ورزشی: ${routines.length}`];

  routines.slice(0, 8).forEach(r => {
    const name = r.name || 'روتین بدون نام';
    const exercises = Array.isArray(r.ex) ? r.ex : [];
    const exList = exercises.slice(0, 10).map(e => {
      const exName = e.name || e.id || 'حرکت';
      const sets = e.sets ? `${e.sets} ست` : '';
      const reps = e.reps || e.targetReps ? `${e.reps || e.targetReps} تکرار` : '';
      const weight = e.weight ? `با وزن ${e.weight}kg` : '';
      const rir = e.rir !== undefined && e.rir !== null ? `RIR ${e.rir}` : '';
      const details = [sets, reps, weight, rir].filter(Boolean).join(' | ');
      return details ? `${exName} (${details})` : exName;
    }).join('، ');

    lines.push(`• روتین «${name}» (${exercises.length} حرکت): ${exList || 'بدون حرکت'}`);
  });

  // Weekday schedule mapping if present
  if (state?.week && typeof state.week === 'object') {
    const dayNames = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
    const scheduledDays = [];
    for (let d = 0; d < 7; d++) {
      const rids = [].concat(state.week[d] || []);
      if (rids.length > 0) {
        const names = rids.map(id => routines.find(r => r.id === id)?.name || id).join(' + ');
        scheduledDays.push(`${dayNames[d]}: ${names}`);
      }
    }
    if (scheduledDays.length > 0) {
      lines.push(`• برنامه روزهای هفته: ${scheduledDays.join(' | ')}`);
    }
  }

  return lines.join('\n');
}

/**
 * Summarizes bodyweight trend and measurements
 */
export function summarizeBodyweight(state) {
  const bw = Array.isArray(state?.bodyweight) ? state.bodyweight : [];
  if (bw.length === 0) {
    return 'وزن اخیر ثبت نشده است.';
  }
  const sorted = [...bw].sort((a, b) => new Date(b.d || 0) - new Date(a.d || 0));
  const latest = sorted[0];
  const prev = sorted[1];

  let str = `آخرین وزن ثبت‌شده: ${latest.w} ${state?.unit || 'kg'} (تاریخ ${latest.d || 'اخیر'})`;
  if (prev && prev.w) {
    const diff = +(latest.w - prev.w).toFixed(1);
    str += ` | تغییر نسبت به ثبت قبلی: ${diff > 0 ? '+' : ''}${diff}kg`;
  }
  return str;
}

/**
 * Summarizes daily sports nutrition, macros & supplements
 */
export function summarizeNutrition(state, todayISO) {
  const nutrition = state?.nutrition;
  const calories = state?.calories;
  const today = todayISO || new Date().toISOString().slice(0, 10);

  const targets = nutrition?.targets || { protein: 160, calories: 2400, creatine: 5 };
  const todayLogs = nutrition?.logs?.[today] || [];

  let proteinLogged = 0;
  let creatineLogged = 0;

  todayLogs.forEach(entry => {
    if (entry.type === 'protein') proteinLogged += (Number(entry.amount) || 0);
    if (entry.type === 'creatine') creatineLogged += (Number(entry.amount) || 0);
  });

  // Check calories state if present
  let calLogged = 0;
  if (calories?.days?.[today]) {
    const dayData = calories.days[today];
    calLogged = dayData.totalCalories || 0;
    if (dayData.totalProtein) proteinLogged = Math.max(proteinLogged, dayData.totalProtein);
  }

  const lines = [
    `• هدف پروتئین: ${targets.protein}g | مصرف ثبت‌شده امروز: ${proteinLogged}g (${Math.round((proteinLogged / (targets.protein || 1)) * 100)}%)`,
    `• هدف کراتین: ${targets.creatine || 5}g | مصرف ثبت‌شده امروز: ${creatineLogged}g`,
    `• کالری دریافتی امروز: ${calLogged || 'ثبت‌نشده'} کالری (هدف روزانه: ${targets.calories || 2400})`
  ];

  return lines.join('\n');
}

/**
 * Summarizes caffeine intake, circadian half-life and clearance
 */
export function summarizeCaffeine(state, todayISO) {
  const caffeine = state?.caffeine;
  const today = todayISO || new Date().toISOString().slice(0, 10);
  const logs = caffeine?.logs?.[today] || [];

  if (logs.length === 0) {
    return 'هیچ مصرف کافئینی برای امروز ثبت نشده است.';
  }

  const totalMg = logs.reduce((acc, l) => acc + (Number(l.amount) || 0), 0);
  const lastCup = logs[logs.length - 1];

  return `• مجموع کافئین مصرفی امروز: ${totalMg} میلی‌گرم (${logs.length} نوبت) | آخرین فنجان: ساعت ${lastCup?.time || 'نامشخص'}`;
}

/**
 * Summarizes weekly muscle volume load compared against Hypertrophy Landmarks (MEV/MRV)
 */
export function summarizeMuscleVolumeLoad(state, clientContext) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  if (workouts.length === 0) return '';

  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const recentWorkouts = workouts.filter(w => {
    const d = w.d || w.date;
    return d && new Date(d).getTime() >= sevenDaysAgo;
  });

  if (recentWorkouts.length === 0) return '';

  const counts = {
    chest: 0,
    back: 0,
    shoulders: 0,
    quads: 0,
    hamstrings: 0,
    arms: 0
  };

  recentWorkouts.forEach(w => {
    (w.entries || []).forEach(e => {
      const name = (e.name || e.id || '').toLowerCase();
      const doneSets = (e.sets || []).filter(s => s.done).length || 3;

      if (/سینه|bench|chest|fly|pushup/i.test(name)) counts.chest += doneSets;
      else if (/لت|زیربغل|back|lat|row|pullup|barfix/i.test(name)) counts.back += doneSets;
      else if (/سرشانه|شانه|shoulder|delt|press.*overhead|lateral/i.test(name)) counts.shoulders += doneSets;
      else if (/اسکوات|اسکات|squat|quad|چهارسر|leg.*press|هاک/i.test(name)) counts.quads += doneSets;
      else if (/ددلیفت|همسترینگ|پشت.*پا|hamstring|rdl|curl.*leg/i.test(name)) counts.hamstrings += doneSets;
      else if (/بازو|bicep|tricep|curl|dip|kickback/i.test(name)) counts.arms += doneSets;
    });
  });

  const muscleNamesFa = {
    chest: 'سینه',
    back: 'زیربغل و پشت',
    shoulders: 'سرشانه',
    quads: 'چهارسر ران',
    hamstrings: 'همسترینگ و باسن',
    arms: 'بازو (جلو/پشت)'
  };

  const lines = Object.entries(counts)
    .filter(([_, count]) => count > 0)
    .map(([m, count]) => {
      const status = count < 8 ? 'زیر MEV (حجم نگه‌دارنده)' : count <= 18 ? 'در بازه بهینه MAV (حداکثر رشد)' : 'نزدیک به سقف ریکاوری MRV';
      return `${muscleNamesFa[m]}: ${count} ست هفتگی (${status})`;
    });

  if (lines.length === 0) return '';

  return `• حجم هفتگی عضلات در ۷ روز گذشته و مقایسه با بنچ‌مارک‌های هایپرتروفی (MEV/MRV):\n  ${lines.join(' | ')}`;
}

/**
 * Summarizes progression and plateau detection on compound lifts using 1RM Epley formula
 */
export function summarizeLiftProgression(state) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  if (workouts.length < 2) return '';

  const lifts = {};

  workouts.slice(-10).forEach(w => {
    const d = (w.d || w.date || '').slice(0, 10);
    (w.entries || []).forEach(e => {
      const name = e.name || e.id;
      if (!name) return;
      const sets = (e.sets || []).filter(s => s.done && s.w > 0);
      if (sets.length === 0) return;
      const topSet = sets.reduce((max, s) => (s.w > max.w ? s : max), sets[0]);
      if (!lifts[name]) lifts[name] = [];
      lifts[name].push({ date: d, w: topSet.w, r: topSet.r || 8 });
    });
  });

  const progressionLines = [];

  Object.entries(lifts).forEach(([name, history]) => {
    if (history.length < 2) return;
    const latest = history[history.length - 1];
    const prev = history[history.length - 2];

    const epley1RM = Math.round(latest.w * (1 + (latest.r / 30)));
    const prev1RM = Math.round(prev.w * (1 + (prev.r / 30)));

    if (epley1RM > prev1RM) {
      progressionLines.push(`• حرکت «${name}»: پیشرفت ثبت‌شده (+${epley1RM - prev1RM}kg در تخمین 1RM | وزنه جدید: ${latest.w}kg × ${latest.r} تکرار)`);
    } else if (history.length >= 3 && history.slice(-3).every(h => h.w === latest.w && h.r === latest.r)) {
      progressionLines.push(`• حرکت «${name}»: در ۳ جلسه اخیر روی وزنه ${latest.w}kg استپ وزنه (Plateau) دارد ➔ پیشنهاد اضافه کردن ۱ تکرار یا تغییر دامنه حرکت`);
    }
  });

  if (progressionLines.length === 0) return '';
  return `• وضعیت پیشرفت رکوردی و اورلود در حرکات شاخص:\n${progressionLines.slice(0, 4).join('\n')}`;
}
