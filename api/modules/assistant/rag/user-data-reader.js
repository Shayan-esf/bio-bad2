/* User Data Extractor and Aggregator for AI Assistant RAG.
 * Safely reads the user state (from server state file or client request context)
 * and formats clinical & athletic summaries for LLM prompt augmentation.
 */

import fs from 'node:fs';
import path from 'node:path';
import { loadHealthStore } from '../../health/store.js';

const DATA = process.env.DATA_DIR || '/data';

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
    console.warn(`[rag-reader] Failed to read state file for ${uid}:`, err.message);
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

  todayLogs.forEach(log => {
    if (log.type === 'protein') proteinLogged += (Number(log.amount) || 0);
    if (log.type === 'creatine') creatineLogged += (Number(log.amount) || 0);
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
 * Summarizes joint injuries, anatomical restrictions, and biomechanical safety guidelines
 */
export function summarizeInjuriesAndSafety(profile, clientUp) {
  const injuries = clientUp?.injuries || profile?.injuries || ['none'];
  const activeInjuries = injuries.filter(id => id && id !== 'none');

  if (activeInjuries.length === 0) {
    return '• سلامت مفاصل: وضعیت عالی و بدون محدودیت حرکتی ثبت‌شده.';
  }

  const injuryLabels = {
    knee: 'مفصل زانو (رباط یا مینیسک)',
    lower_back: 'کمر و ستون فقرات (دیسک یا اسپاسم کمری)',
    shoulder: 'شانه و روتاتور کاف',
    wrist: 'مچ دست یا آرنج',
    heart: 'فشار خون یا قلب'
  };

  const directives = [];
  if (activeInjuries.includes('knee')) {
    directives.push('مفصل زانو: منع حرکات با گشتاور برشی شدید مانند جلوپا دستگاه سنگین در دامنه قفل زانو. اولویت با هک‌اسکوات با تکیه‌گاه، پرس پا دامنه کنترل‌شده و باکس‌اسکوات.');
  }
  if (activeInjuries.includes('lower_back')) {
    directives.push('کمر و ستون فقرات: منع بارگذاری محوری سنگین (ددلیفت و اسکوات سنگین هالتر آزاد). حرکات با ساپورت سینه (Chest-Supported Rows)، پرس پا با لگن چسبیده به صندلی، و زیربغل دمبل تک‌خم جایگزین شود.');
  }
  if (activeInjuries.includes('shoulder')) {
    directives.push('شانه و روتاتور کاف: پرس‌ها اکیداً در صفحه اسکپولار (Scapular Plane شیب ۳۰ درجه) و با دمبل موازی؛ پرهیز از پرس بالاسینه هالتر صاف و دیپ عمیق و نشر از جانب مچ به داخل.');
  }
  if (activeInjuries.includes('wrist')) {
    directives.push('مچ دست و آرنج: استفاده از میله EZ، دستگیره خنثی (Neutral Grip) یا بند لیفت؛ پرهیز از جلوبازو هالتر صاف یا اکستنشن مچ در پرس‌ها.');
  }
  if (activeInjuries.includes('heart')) {
    directives.push('سیستم قلبی/فشار خون: پرهیز از مانور والسالوا شدید (حبس نفس)، استراحت بین ست‌ها حداقل ۹۰ تا ۱۲۰ ثانیه، پرهیز از دراپ‌ست‌های ناتوانی شدید.');
  }

  const names = activeInjuries.map(id => injuryLabels[id] || id).join('، ');
  return `• هشدارهای حیاتی آسیب‌دیدگی مفاصل و ایمنی بیومکانیک:\n  - مفاصل آسیب‌دیده کاربر: ${names}\n  - دستورالعمل‌های بیومکانیک الزامی:\n    ${directives.map(d => `* ${d}`).join('\n    ')}`;
}

/**
 * Summarizes subjective biofeedback, DOMS, and muscle soreness from daily logs
 */
export function summarizeSubjectiveFeedback(state, clientContext) {
  const dayNotes = clientContext?.dayNotes || state?.dayNotes || {};
  const entries = Object.entries(dayNotes);
  if (entries.length === 0) {
    return '• بازخورد زیستی (Biofeedback): اطلاعات کوفتگی و انرژی روزهای اخیر ثبت نشده است.';
  }

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 86400000;
  const recent = entries.filter(([iso, note]) => {
    const ts = note?._ts || new Date(iso).getTime();
    return ts >= sevenDaysAgo;
  });

  if (recent.length === 0) {
    return '• بازخورد زیستی: در ۷ روز اخیر یادداشت خستگی یا کوفتگی ثبت نشده است.';
  }

  let totalEnergy = 0;
  let energyCount = 0;
  const sorenessSet = new Set();
  const recentNotes = [];

  const SORENESS_FA = {
    neck: 'گردن',
    shoulder: 'شانه',
    chest: 'سینه',
    biceps: 'جلوبازو',
    triceps: 'پشت‌بازو',
    forearms: 'ساعد',
    upper_back: 'پشت/ذوزنقه',
    lats: 'زیربغل',
    lower_back: 'فیله کمر',
    abs: 'شکم',
    glutes: 'باسن',
    quads: 'چهارسر ران',
    hamstrings: 'همسترینگ',
    calves: 'ساق پا',
    knees: 'زانو'
  };

  recent.forEach(([iso, note]) => {
    if (note.energy && typeof note.energy === 'number') {
      totalEnergy += note.energy;
      energyCount++;
    }
    if (Array.isArray(note.soreness)) {
      note.soreness.forEach(s => {
        if (s && s !== 'none') sorenessSet.add(s);
      });
    }
    if (note.text && note.text.trim()) {
      recentNotes.push(`[${iso}]: «${note.text.trim()}»`);
    } else if (note.tag && note.tag !== 'rest') {
      recentNotes.push(`[${iso}]: برچسب ${note.tag}`);
    }
  });

  const avgEnergy = energyCount > 0 ? (totalEnergy / energyCount).toFixed(1) : null;
  const sorenessList = Array.from(sorenessSet).map(s => SORENESS_FA[s] || s);

  const lines = [];
  if (avgEnergy) {
    const levelStr = avgEnergy >= 4.0 ? 'عالی و پرانرژی' : avgEnergy >= 3.0 ? 'متوسط و نرمال' : 'خستگی انباشته و نیاز به مدیریت حجم';
    lines.push(`میانگین انرژی ۷ روز اخیر: ${avgEnergy} از ۵ (${levelStr})`);
  }
  if (sorenessList.length > 0) {
    lines.push(`کوفتگی عضلانی فعال (DOMS): ${sorenessList.join('، ')} (از تمرین مستقیم سنگین این عضلات در صورت درد خودداری شود)`);
  }
  if (recentNotes.length > 0) {
    lines.push(`یادداشت‌های کاربر: ${recentNotes.slice(-2).join(' | ')}`);
  }

  return `• وضعیت بازخورد حسی و خستگی عضلانی (Biofeedback):\n  ${lines.join('\n  ')}`;
}

/**
 * Summarizes circadian rhythm, sleep architecture, and caffeine clearance window
 */
export function summarizeCircadianAndSleep(profile, clientContext, state) {
  const wakeTime = clientContext?.userProfile?.wakeTime || profile?.wakeTime || '07:00';
  const sleepTime = clientContext?.userProfile?.sleepTime || profile?.sleepTime || '23:30';
  const sensitivity = clientContext?.userProfile?.caffeineSensitivity || profile?.caffeineSensitivity || 'normal';

  let cutoffHour = 14;
  let cutoffMin = 30;
  const parts = sleepTime.split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0])) {
    let target = parts[0] * 60 + (parts[1] || 0) - (sensitivity === 'sensitive' ? 10 * 60 : 9 * 60);
    if (target < 0) target += 24 * 60;
    cutoffHour = Math.floor(target / 60);
    cutoffMin = target % 60;
  }
  const cutoffStr = `${String(cutoffHour).padStart(2, '0')}:${String(cutoffMin).padStart(2, '0')}`;

  const sensLabels = {
    sensitive: 'حساس به کافئین (نیمه‌عمر طولانی‌تر در کبد)',
    normal: 'نرمال و استاندارد',
    tolerant: 'مقاوم / تحمل بالا'
  };

  return `• ریتم شبانه‌روزی (Circadian Rhythm) و زمان‌بندی بیولوژیک:\n  - ساعت بیداری: ${wakeTime} | ساعت خواب هدف: ${sleepTime} | حساسیت کافئین: ${sensLabels[sensitivity] || sensitivity}\n  - زمان ممنوعیت کافئین (Caffeine Cutoff): ساعت ${cutoffStr} به بعد (جهت جلوگیری از بلوکه شدن گیرنده‌های آدنوزین و اختلال در خواب عمیق SWS)`;
}

/**
 * Summarizes connected Health Connect biometric telemetry (RHR, HRV, sleep, steps)
 */
export function summarizeHealthVitals(uid) {
  if (!uid) return '';
  const store = loadHealthStore(uid);
  if (!store || !store.dailySummaries || Object.keys(store.dailySummaries).length === 0) return '';

  const dates = Object.keys(store.dailySummaries).sort();
  const recentDates = dates.slice(-7);
  if (recentDates.length === 0) return '';

  const latestDate = recentDates[recentDates.length - 1];
  const latest = store.dailySummaries[latestDate] || {};

  const lines = [];
  if (latest.sleepMinutes) {
    const hrs = (latest.sleepMinutes / 60).toFixed(1);
    lines.push(`خواب آخرین روز ثبت‌شده (${latestDate}): ${hrs} ساعت (کیفیت/امتیاز: ${latest.sleepScore || 'نرمال'}٪)`);
  }
  if (latest.restingHeartRate) {
    lines.push(`ضربان قلب استراحت (RHR): ${latest.restingHeartRate} bpm`);
  }
  if (latest.hrvRmssd) {
    lines.push(`شاخص نوسان ضربان (HRV RMSSD): ${latest.hrvRmssd} ms (آمادگی سیستم عصبی خودمختار)`);
  }
  if (latest.steps) {
    lines.push(`گام‌های روزانه: ${latest.steps.toLocaleString('fa-IR')} گام${latest.activeCalories ? ` | کالری فعال: ${latest.activeCalories} kcal` : ''}`);
  }

  if (lines.length === 0) return '';
  return `• داده‌های بیومتریک و پایش سلامت متصل (Health Connect):\n  ${lines.join('\n  ')}`;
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

/**
 * Builds the comprehensive structured user context block for RAG prompt augmentation
 */
export function extractFullUserRagProfile(uid, clientContext = null) {
  const state = loadUserState(uid, clientContext);
  const today = new Date().toISOString().slice(0, 10);

  if (!state) {
    return {
      hasData: false,
      textChunk: 'کاربر هنوز لاگین نکرده یا سوابقی در اپلیکیشن ثبت نکرده است. بر اساس اصول علمی تمرین و بدون حدس و گمان پاسخ دهید.',
      metrics: { battery: null, sleepHours: null, rhr: null }
    };
  }

  const profile = state.profile || {};
  const clientUp = clientContext?.userProfile || {};

  // Age calculation
  let calculatedAge = clientUp.age || null;
  const bDate = profile.birthDate;
  if (!calculatedAge && bDate) {
    const ym = String(bDate).match(/^(\d{4})/);
    if (ym) {
      const y = parseInt(ym[1], 10);
      calculatedAge = y > 1300 && y < 1450 ? 1403 - y : 2026 - y;
    }
  }
  const ageDisplay = calculatedAge ? `${calculatedAge} سال` : '۲۸ سال';

  // Goals & Training Level
  const goalMap = {
    hypertrophy: 'هایپرتروفی و عضله‌سازی',
    fat_loss: 'چربی‌سوزی و کات بدنی',
    strength: 'افزایش قدرت و رکورد ۱RM',
    fitness: 'تناسب اندام و سلامت عمومی',
    recovery: 'بهبود خواب و ریکاوری'
  };
  const levelMap = {
    beginner: 'مبتدی (کمتر از ۶ ماه)',
    intermediate: 'متوسط (۱ تا ۳ سال)',
    advanced: 'پیشرفته (بیش از ۳ سال)'
  };
  const userGoal = goalMap[clientUp.goal || profile.goal] || clientUp.goal || profile.goal || 'هایپرتروفی و عضله‌سازی';
  const userLevel = levelMap[clientUp.trainingLevel || profile.trainingLevel] || 'متوسط (۱ تا ۳ سال)';
  const userGender = (clientUp.gender || state.body || profile.gender) === 'female' ? 'زن' : 'مرد';

  // Weight & Target Weight
  const bwArr = Array.isArray(state?.bodyweight) ? state.bodyweight : [];
  const latestWeight = clientUp.currentWeightKg || (bwArr.length > 0 ? bwArr[bwArr.length - 1]?.w : (profile.weightKg || 76));
  const targetWeight = clientUp.targetWeightKg || state?.targetW || null;

  const hasBattery = clientContext?.battery !== undefined && clientContext?.battery !== null;
  const readiness = hasBattery ? `${clientContext.battery}٪` : 'ثبت نشده';

  const hasSleep = clientContext?.sleepHours !== undefined && clientContext?.sleepHours !== null;
  const sleepHours = hasSleep ? `${clientContext.sleepHours} ساعت` : 'ثبت نشده';
  const sleepDebt = clientContext?.sleepDebtMinutes !== undefined && clientContext?.sleepDebtMinutes !== null
    ? `${clientContext.sleepDebtMinutes} دقیقه`
    : 'نامشخص';

  const workoutSummary = summarizeWorkouts(state);
  const routinesSummary = summarizeRoutines(state);
  const bwSummary = summarizeBodyweight(state);
  const nutritionSummary = summarizeNutrition(state, today);
  const caffeineSummary = summarizeCaffeine(state, today);
  const safetySummary = summarizeInjuriesAndSafety(profile, clientUp);
  const biofeedbackSummary = summarizeSubjectiveFeedback(state, clientContext);
  const circadianSummary = summarizeCircadianAndSleep(profile, clientContext, state);
  const healthVitalsSummary = summarizeHealthVitals(uid);
  const volumeLoadSummary = summarizeMuscleVolumeLoad(state, clientContext);
  const liftProgressionSummary = summarizeLiftProgression(state);

  // Client context workout plan if provided
  const todayRoutine = clientContext?.todayRoutine || clientContext?.workoutPlan?.todayRoutine;
  let todayPlanStr = '';
  if (todayRoutine) {
    const tr = todayRoutine;
    const exStr = (tr.exercises || []).map(e => `${e.name} (${e.sets || 3} ست × ${e.reps || '8-12'} تکرار)`).join('، ');
    todayPlanStr = `\n• برنامه تمرینی تعیین‌شده برای امروز: روتین «${tr.name || 'امروز'}» شامل: ${exStr || 'بدون حرکت'}`;
  }

  const sections = [
    `[مشخصات فیزیولوژیک، آنتروپومتریک و هدف ورزشکار]:`,
    `• سن: ${ageDisplay} | جنسیت: ${userGender} | وزن فعلی: ${latestWeight}kg${targetWeight ? ` (هدف وزنی: ${targetWeight}kg)` : ''}`,
    `• هدف اصلی تمرین: ${userGoal} | سطح سابقه تمرین: ${userLevel}`,
    `• شاخص‌های امروز: باتری ریکاوری: ${readiness} | خواب دیشب: ${sleepHours} (کسری خواب: ${sleepDebt})${todayPlanStr}`,
    safetySummary,
    biofeedbackSummary,
    circadianSummary,
    healthVitalsSummary,
    volumeLoadSummary,
    liftProgressionSummary,
    `• برنامه‌ها و روتین‌های تمرینی کاربر (از صفحه برنامه):\n${routinesSummary}`,
    `• سابقه وزن: ${bwSummary}`,
    `• وضعیت تغذیه و مکمل‌ها:\n${nutritionSummary}`,
    `• وضعیت کافئین:\n${caffeineSummary}`,
    `• سوابق و رکوردهای تمرینی اخیر (۱۴ روز اخیر):\n${workoutSummary}`
  ].filter(Boolean);

  const textChunk = sections.join('\n\n').trim();

  return {
    hasData: true,
    textChunk,
    raw: {
      battery: clientContext?.battery ?? null,
      sleepHours: clientContext?.sleepHours ?? null,
      sleepDebt: clientContext?.sleepDebtMinutes ?? null,
      workoutsCount: (state.workouts || []).length,
      routinesCount: (state.routines || []).length
    }
  };
}
