/* Client-side Assistant Engine & Biometric Context Extractor
 * Gathers current health, workout, sleep, and recovery metrics from the live store
 * and provides instant fallback intelligence when offline.
 */

import { useStore } from '@store/core/useStore.js';
import { calculateComprehensiveReadiness } from '../../health/lib/readiness/readiness-model.js';
import { sleepOf } from '../../health/lib/sleep/sleep-model.js';
import { todayISO } from '@shared/lib/i18n/format.js';
import { effectiveRoutines, nextTrainingDay } from '../../workout/lib/history/history.js';
import { loadOfWeeklyPlan, rankOf } from '../../exercises/lib/muscles.js';
import { EXIDX, CATALOGUE, canonicalExId, normalizeStr } from '../../exercises/lib/exercises.js';
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js';

/**
 * Resolves an exercise by catalogue ID, English name, or localized Persian name
 */
export function resolveExerciseFromCatalogue(idOrName) {
  if (!idOrName) return null;
  const raw = String(idOrName).trim();
  if (!raw) return null;

  // 1. Direct ID lookup in EXIDX (e.g. "0314" or "0025")
  if (EXIDX[raw]) return EXIDX[raw];
  const canonical = canonicalExId(raw);
  if (EXIDX[canonical]) return EXIDX[canonical];

  const q = normalizeStr(raw);

  // 2. Exact English name match
  for (const ex of CATALOGUE) {
    if (normalizeStr(ex.n) === q) return ex;
  }

  // 3. Exact localized name match (Persian, etc.)
  for (const ex of CATALOGUE) {
    const locName = normalizeStr(exerciseNameFor(ex));
    if (locName === q) return ex;
  }

  // 4. Substring match (min 3 chars)
  if (q.length >= 3) {
    for (const ex of CATALOGUE) {
      const en = normalizeStr(ex.n);
      const loc = normalizeStr(exerciseNameFor(ex));
      if (en.includes(q) || loc.includes(q)) {
        return ex;
      }
    }
  }

  return null;
}

/**
 * Extracts live user biometric and workout context from store
 */
export function extractUserBiometricContext() {
  try {
    const S = useStore.getState().S;
    const iso = todayISO();

    // Readiness
    let readiness = null;
    try {
      readiness = calculateComprehensiveReadiness(S, iso);
    } catch {}

    // Sleep
    let sp = null;
    try {
      sp = sleepOf(S, iso);
    } catch {}

    // Active workout
    const active = S?.active;
    const activeWorkout = active ? {
      name: active.name || 'تمرین جاری',
      elapsedSeconds: active.start ? Math.floor((Date.now() - active.start) / 1000) : 0,
      exerciseCount: active.entries ? active.entries.length : 0
    } : null;

    // Routines & Workout Program (from Plan page)
    const rawRoutines = S?.routines || [];
    const routines = rawRoutines.slice(0, 8).map(r => ({
      id: r.id,
      name: r.name || 'روتین بدون نام',
      exerciseCount: (r.ex || []).length,
      exercises: (r.ex || []).slice(0, 10).map(e => ({
        id: e.id,
        name: e.name || e.id,
        sets: e.sets || 3,
        reps: e.reps || e.targetReps || '8-12',
        weight: e.weight || null,
        rir: e.rir ?? null
      }))
    }));

    // Today's scheduled routine
    let todayRoutine = null;
    try {
      const eff = effectiveRoutines(S, iso);
      if (eff && eff.length > 0) {
        const r = eff[0];
        todayRoutine = {
          id: r.id,
          name: r.name || 'برنامه امروز',
          exercises: (r.ex || []).map(e => ({
            id: e.id,
            name: e.name || e.id,
            sets: e.sets || 3,
            reps: e.reps || e.targetReps || '8-12',
            weight: e.weight || null,
            rir: e.rir ?? null
          }))
        };
      }
    } catch {}

    // Next scheduled training day
    let nextDay = null;
    try {
      const nxt = nextTrainingDay(S, iso);
      if (nxt) {
        nextDay = {
          iso: nxt.iso,
          routineName: nxt.routine?.name || null
        };
      }
    } catch {}

    // Recent completed workouts (last 5 sessions)
    const recentWorkouts = (S?.workouts || []).slice(-5).reverse().map(w => ({
      date: (w.d || w.date || '').slice(0, 10),
      name: w.name || w.routineName || 'تمرین',
      topExercises: (w.entries || []).slice(0, 5).map(e => {
        const doneSets = (e.sets || []).filter(s => s.done);
        const top = doneSets.reduce((max, s) => ((s.w || 0) > (max.w || 0) ? s : max), doneSets[0] || {});
        return {
          name: e.name || e.id,
          sets: doneSets.length,
          bestWeight: top?.w || null,
          bestReps: top?.r || null
        };
      })
    }));

    // Weekly muscle load distribution
    let weeklyMuscleSummary = null;
    try {
      const load = loadOfWeeklyPlan(S);
      if (load && Object.keys(load).length > 0) {
        const totalWeeklySets = Math.round(Object.values(load).reduce((sum, v) => sum + v, 0));
        weeklyMuscleSummary = {
          totalWeeklySets,
          workedMuscles: rankOf(load)?.worked?.slice(0, 4) || []
        };
      }
    } catch {}

    // User Profile, Demographics & Fitness Goal
    const prof = S?.profile || {};
    const bwArr = Array.isArray(S?.bodyweight) ? S.bodyweight : [];
    const latestBw = bwArr.length > 0 ? bwArr[bwArr.length - 1]?.w : (prof.weightKg || null);

    let calculatedAge = null;
    if (prof.birthDate) {
      const yearMatch = String(prof.birthDate).match(/^(\d{4})/);
      if (yearMatch) {
        const y = parseInt(yearMatch[1], 10);
        if (y > 1300 && y < 1450) {
          calculatedAge = 1403 - y;
        } else if (y > 1920 && y < 2030) {
          calculatedAge = 2026 - y;
        }
      }
    }

    const userProfile = {
      age: calculatedAge || 28,
      gender: prof.gender || S?.body || 'male',
      heightCm: prof.heightCm || 178,
      currentWeightKg: latestBw || 76,
      targetWeightKg: S?.targetW || null,
      goal: prof.goal || 'hypertrophy',
      trainingLevel: prof.trainingLevel || 'intermediate',
      workoutDaysPerWeek: prof.workoutDaysPerWeek || 4,
      injuries: prof.injuries || ['none'],
      supplements: prof.supplements || [],
      wakeTime: prof.wakeTime || '07:00',
      sleepTime: prof.sleepTime || '23:30',
      caffeineSensitivity: prof.caffeineSensitivity || 'normal'
    };

    return {
      battery: readiness?.score ?? null,
      readinessStatus: readiness?.status?.label ?? null,
      restingHr: readiness?.pillars?.hrv?.rhr ?? null,
      hrv: readiness?.pillars?.hrv?.value ?? null,
      sleepHours: sp && sp.totalMinutes > 0 ? +(sp.totalMinutes / 60).toFixed(1) : null,
      sleepDebtMinutes: sp?.debtMinutes ?? null,
      caffeineMg: S?.caffeineLogs?.length ? S.caffeineLogs.reduce((acc, log) => acc + (log.amount || 0), 0) : 0,
      hydrationMl: S?.hydrationLogs?.length ? S.hydrationLogs.reduce((acc, log) => acc + (log.amount || 0), 0) : 0,
      dayNotes: S?.dayNotes || {},
      activeWorkout,
      userProfile,
      workoutPlan: {
        routines,
        todayRoutine,
        nextDay,
        weeklyMuscleSummary
      },
      recentWorkouts
    };
  } catch (err) {
    return {
      battery: null,
      sleepHours: null,
      sleepDebtMinutes: null,
      restingHr: null,
      hrv: null,
      caffeineMg: 0,
      workoutPlan: null,
      recentWorkouts: []
    };
  }
}

/**
 * Client-side fallback reasoning engine (same logic as server engine)
 */
export function generateClientAssistantResponse(message, context = {}) {
  const query = (message || '').trim().toLowerCase();
  const battery = context.battery ?? null;
  const sleepHours = context.sleepHours ?? null;
  const sleepDebt = context.sleepDebtMinutes ?? null;
  const caffeineMg = context.caffeineMg ?? null;
  const hr = context.restingHr ?? null;
  const hrv = context.hrv ?? null;

  // 1. Exercise Substitution / Smart Swap
  if (query.includes('تعویض') || query.includes('جایگزین') || query.includes('اشغال') || query.includes('دستگاه') || query.includes('swap')) {
    const ex1 = resolveExerciseFromCatalogue('0314') || resolveExerciseFromCatalogue('incline dumbbell bench press');
    const ex2 = resolveExerciseFromCatalogue('0444') || resolveExerciseFromCatalogue('hack squat');
    const ex3 = resolveExerciseFromCatalogue('0652') || resolveExerciseFromCatalogue('pull-up');
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'جایگزین پرس سینه (دامنه امن شانه)', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'جایگزین اسکوات (تنش چهارسر بدون فشار مهره‌ها)', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'جایگزین لت (انقباض قله‌ای عضلات پشتی)', ex: ex3 } : null
    ].filter(Boolean);

    return {
      reply: `• **جایگزین پرس سینه:** دمبل بالاسینه (دامنه امن شانه) یا دیپ مایل به جلو.\n` +
        `• **جایگزین اسکوات:** هاک‌اسکوات یا پرس‌پا (تنش چهارسر بدون فشار محوری مهره‌ها).\n` +
        `• **جایگزین لت:** بارفیکس مچ‌برعکس یا زیربغل دمبل تک‌خم (انقباض قله‌ای لت).\n\n` +
        `برای مشاهده ویدیو، نحوه اجرا و عضلات درگیر، روی کارت هر حرکت ضربه بزنید:`,
      exercises,
      metrics: [
        { label: 'الگوی حرکتی', value: 'تطبیق بیومکانیک' },
        { label: 'کاهش ریسک مفصل', value: 'بهینه‌سازی' }
      ],
      suggestions: [
        'جایگزین ددلیفت با دمبل',
        'حرکات بخش بالایی سینه',
        'بانک حرکات باشگاه'
      ],
      action: { label: 'بانک حرکات و عضلات', route: '/library' }
    };
  }

  // 1.4 Post-Workout Review & Session Breakdown
  if (query.includes('تحلیل تمرین') || query.includes('بررسی تمرین') || query.includes('جلسه امروز چطور') || query.includes('review')) {
    const rw = context.recentWorkouts?.[0];
    const topEx = (rw?.topExercises || []).slice(0, 3).map(e => `${e.name} (${e.sets} ست${e.bestWeight ? ` با ${e.bestWeight}kg` : ''})`).join('، ');
    const exercises = (rw?.topExercises || []).slice(0, 3).map(e => {
      const resolved = resolveExerciseFromCatalogue(e.id || e.name);
      return resolved ? {
        id: resolved.id,
        name: exerciseNameFor(resolved) || resolved.n,
        note: `${e.sets} ست ثبت‌شده در آخرین جلسه`,
        ex: resolved
      } : null;
    }).filter(Boolean);

    return {
      reply: `• **حجم و تناژ:** جلسه «${rw?.name || 'تمرین بدنسازی'}» در تاریخ ${rw?.date || 'اخیر'} با موفقیت تکمیل شد.\n` +
        `• **سنگین‌ترین ست‌ها:** ${topEx || 'ست‌های کاری با اضافه بار مطلوب ثبت شدند.'}\n` +
        `• **توصیه ریکاوری:** مصرف ۳۰g پروتئین تا ۹۰ دقیقه پس از تمرین، حداقل ۷ ساعت خواب و هیدراتاسیون کامل.`,
      exercises,
      metrics: [
        { label: 'جلسه تمرین', value: rw?.name || 'تمرین بدنسازی' },
        { label: 'کیفیت بار کاری', value: 'بهینه' }
      ],
      suggestions: [
        'نیاز به دیسلود دارم؟',
        'پروتئین و مکمل امروز',
        'برنامه جلسه بعد'
      ],
      action: { label: 'مشاهده تاریخچه و سوابق تمرینات', route: '/history' }
    };
  }

  // 1.5 Today's Scheduled Routine
  if (query.includes('برنامه امروز') || query.includes('امروز چه') || query.includes('روتین امروز') || query.includes('تمرین امروز')) {
    const todayRoutine = context.workoutPlan?.todayRoutine;
    if (todayRoutine && todayRoutine.exercises && todayRoutine.exercises.length > 0) {
      const exercises = todayRoutine.exercises.slice(0, 4).map(e => {
        const resolved = resolveExerciseFromCatalogue(e.id || e.name);
        return resolved ? {
          id: resolved.id,
          name: exerciseNameFor(resolved) || resolved.n,
          note: `${e.sets || 3} ست × ${e.reps || '8-12'}${e.weight ? ` | ${e.weight}kg` : ''}`,
          ex: resolved
        } : null;
      }).filter(Boolean);

      const exNames = todayRoutine.exercises.map(e => `${e.name} (${e.sets} ست × ${e.reps})`).join('، ');
      return {
        reply: `• **برنامه امروز:** روتین «${todayRoutine.name}»\n` +
          `• **حرکات جلسه:** ${exNames}\n\n` +
          `برای مشاهده جزئیات، فیلم و سوابق وزنه، کارت‌های زیر را لمس کنید:`,
        exercises,
        metrics: [
          ...(battery !== null ? [{ label: 'آمادگی تمرین', value: `${battery}٪` }] : []),
          { label: 'تعداد حرکات', value: `${todayRoutine.exercises.length} حرکت` }
        ],
        suggestions: [
          'گرم‌کردن اختصاصی امروز',
          'شروع ثبت تمرین',
          'تعویض حرکت در برنامه'
        ],
        action: { label: 'شروع تمرین در باشگاه', route: '/workout' }
      };
    }
  }

  // 2. Progressive Overload & Weight Progression
  if (query.includes('اورلود') || query.includes('وزنه') || query.includes('اضافه‌بار') || query.includes('استپ') || query.includes('rir') || query.includes('rpe')) {
    const ex1 = resolveExerciseFromCatalogue('0025'); // Barbell Bench Press
    const ex2 = resolveExerciseFromCatalogue('0043'); // Barbell Full Squat
    const ex3 = resolveExerciseFromCatalogue('0032'); // Barbell Deadlift
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'پیشرفت دوگانه: تثبیت ست‌ها قبل افزایش وزنه', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'مدیریت RIR: حفظ ۱ تا ۲ تکرار ذخیره ایمن', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'شاخص دیسلود: کاهش بار در صورت افت سرعت میله', ex: ex3 } : null
    ].filter(Boolean);

    return {
      reply: `• **قاعده پیشرفت دوگانه:** ابتدا در تمام ست‌ها به سقف تکرار هدف (مثلاً ۱۲ تکرار) برسید، سپس در جلسه بعد وزنه را ۲.۵٪ تا ۵٪ افزایش دهید.\n` +
        `• **مدیریت RIR و توان:** در حرکات چندمفصلی روی RIR 1-2 کار کنید و ناتوانی کامل را فقط برای ست آخر حرکات تک‌مفصلی نگه دارید.\n` +
        `• **شاخص استپ و دیسلود:** اگر ۲ جلسه متوالی قادر به حفظ رکورد نبودید، یک هفته حجم را ۴۰٪ کاهش دهید.\n\n` +
        `برای مشاهده جزئیات تکنیک و رکورد ۱RM، روی هر حرکت ضربه بزنید:`,
      exercises,
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی عصبی', value: `${battery}٪` }] : []),
        { label: 'شدت هدف', value: 'RPE 8 / RIR 1-2' },
        { label: 'نرخ افزایش', value: '+۲.۵٪' }
      ],
      suggestions: [
        'زمان نیاز به دیسلود',
        'افزایش رکورد پرس سینه',
        'نمودار پیشرفت وزنه‌ها'
      ],
      action: { label: 'مشاهده آمار و نمودار رکوردها', route: '/stats' }
    };
  }

  // 3. Warm-up & Muscle Activation
  if (query.includes('گرم') || query.includes('warm') || query.includes('موبیلیتی') || query.includes('آماده‌سازی')) {
    const ex1 = resolveExerciseFromCatalogue('0662'); // Push-up
    const ex2 = resolveExerciseFromCatalogue('0043'); // Squat
    const ex3 = resolveExerciseFromCatalogue('0314'); // Incline DB Press
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'فعال‌سازی کمربند شانه‌ای و روتاتور کاف', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'موبیلیتی مچ پا و آماده‌سازی مفصل لگن', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'ست رمپ‌آپ با دمبل سبک بدون لاکتیک', ex: ex3 } : null
    ].filter(Boolean);

    return {
      reply: `• **موبیلیتی پویا (۳ دقیقه):** چرخش بازوها در صفحه اسکپولار، لانج پویا و کشش فعال همسترینگ.\n` +
        `• **ست‌های رمپ‌آپ صعودی:** میله خالی (۱۰ تکرار) ➔ ۵۰٪ وزنه کاری (۵ تکرار) ➔ ۸۰٪ (۲ تکرار سرعتی بدون خستگی عضلانی).\n` +
        `• **بازیابی فسفاژن:** ۲ دقیقه استراحت قبل از شروع سنگین‌ترین ست کاری.\n\n` +
        `حرکات پیشنهادی برای فعال‌سازی پیش از تمرین (لمس کارت برای مشاهده نحوه اجرا):`,
      exercises,
      metrics: [
        { label: 'مدت گرم‌کردن', value: '۵ تا ۷ دقیقه' },
        { label: 'ست‌های رمپ‌آپ', value: '۳ ست سبک' }
      ],
      suggestions: [
        'کشش پویا یا ایستا؟',
        'برنامه تمرینی امروز',
        'شروع ثبت تمرین'
      ],
      action: { label: 'ورود به محیط اجرای تمرین', route: '/workout' }
    };
  }

  // 4. Workout Splits & Program Design
  if (query.includes('اسپلیت') || query.includes('تقسیم') || query.includes('split') || query.includes('برنامه') || query.includes('ppl') || query.includes('فول بادی')) {
    const ex1 = resolveExerciseFromCatalogue('0025'); // Barbell Bench Press (Push)
    const ex2 = resolveExerciseFromCatalogue('0652'); // Pull-up (Pull)
    const ex3 = resolveExerciseFromCatalogue('0043'); // Barbell Squat (Legs)
    const ex4 = resolveExerciseFromCatalogue('0314'); // Incline Dumbbell Press (Upper)
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'شاخص روز هل (Push): سینه، سرشانه و پشت‌بازو', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'شاخص روز کشش (Pull): زیربغل، فیله و جلوبازو', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'شاخص روز پا (Legs): چهارسر ران، همسترینگ و باسن', ex: ex3 } : null,
      ex4 ? { id: ex4.id, name: exerciseNameFor(ex4) || ex4.n, note: 'شاخص روز بالاتنه (Upper): شیب بهینه بالاسینه', ex: ex4 } : null
    ].filter(Boolean);

    return {
      reply: `• **اسپلیت PPL (هل/کشش/پا):** بهترین ساختار برای ۳ تا ۶ جلسه در هفته با تفکیک کامل مفاصل فشاری و کششی.\n` +
        `• **اسپلیت بالا/پایین (Upper/Lower):** ایده آل برای ۴ روز در هفته (تحریک هر عضله ۲ بار در هفته برای سنتز پروتئین).\n` +
        `• **حجم بهینه هفتگی:** ۱۰ تا ۲۰ ست موثر نزدیک به ناتوانی برای هر گروه عضلانی اصلی.\n\n` +
        `حرکات ستون فقرات و شاخص این اسپلیت‌ها (روی هر کارت ضربه بزنید تا فیلم و جزئیات باز شود):`,
      exercises,
      metrics: [
        { label: 'تعداد روز', value: '۳ تا ۵ روز' },
        { label: 'حجم عضله', value: '۱۰-۲۰ ست/هفته' },
        { label: 'فرکانس', value: '۲ بار در هفته' }
      ],
      suggestions: [
        'اسپلیت PPL یا بالا/پایین؟',
        'حجم هفتگی هر عضله',
        'ساخت برنامه در پلن'
      ],
      action: { label: 'مشاهده و ساخت برنامه هفتگی', route: '/plan' }
    };
  }

  // 4.5 Intensity Techniques
  if (query.includes('شدت') || query.includes('سوپرست') || query.includes('دراپ') || query.includes('رست‌پاز')) {
    const ex1 = resolveExerciseFromCatalogue('0314'); // Incline DB Press
    const ex2 = resolveExerciseFromCatalogue('0446'); // Lat pulldown
    const ex3 = resolveExerciseFromCatalogue('0736'); // Leg Press
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'مناسب دراپ‌ست با کاهش ۲۰٪ وزنه', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'مناسب رست‌پاز (۱۵ ثانیه استراحت کوتاه)', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'سوپرست ایمن بدون فشار بر ستون فقرات', ex: ex3 } : null
    ].filter(Boolean);

    return {
      reply: `• **دراپ‌ست و رست‌پاز:** فقط روی دستگاه‌ها و دمبل‌ها اجرا شود؛ کاهش ۲۰٪ تا ۲۵٪ وزنه پس از رسیدن به ناتوانی.\n` +
        `• **سوپرست آنتاگونیست:** ترکیب هوشمند عضلات مخالف (مانند سینه/پشت یا جلو بازو/پشت بازو) برای افزایش تراکم تمرین.\n` +
        `• **سقف مجاز هفتگی:** حداکثر ۲ تا ۴ ست شدت در هفته برای هر عضله برای حفظ سیستم عصبی.\n\n` +
        `حرکات مناسب برای تکنیک‌های شدت (لمس برای باز شدن جزئیات):`,
      exercises,
      metrics: [
        { label: 'کاهش وزنه', value: '۲۰-۲۵٪' },
        { label: 'استراحت رست‌پاز', value: '۱۵ ثانیه' }
      ],
      suggestions: [
        'دراپ‌ست در حرکات چندمفصلی؟',
        'سوپرست بازو بدون افت قدرت',
        'برنامه تمرینی امروز'
      ],
      action: { label: 'ورود به محیط اجرای تمرین', route: '/workout' }
    };
  }

  // 4.6 Fatigue, Low Motivation, Burnout & Deload
  const isClientFatigue = [
    'خستم', 'خسته', 'حوصله ندارم', 'بی‌حوصله', 'بی‌حال', 'کسل',
    'رمق', 'انرژی ندارم', 'بی‌انرژی', 'توان ندارم', 'حال تمرین ندارم',
    'خستگی مفرط', 'افت توان', 'خواب‌آلوده', 'کوفتگی', 'انگیزه ندارم'
  ].some(w => query.includes(w));

  if (isClientFatigue) {
    const ex1 = resolveExerciseFromCatalogue('0662');
    const ex2 = resolveExerciseFromCatalogue('0810');
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'فعال‌سازی سیستم عصبی بدون وزنه محوری', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'تحریک گردش خون پاها بدون فشار دیسک', ex: ex2 } : null
    ].filter(Boolean);

    return {
      reply: `• **ریشه‌یابی فیزیولوژیک:** خستگی و بی‌حوصلگی پیش از تمرین معمولاً ناشی از اشباع سیستم عصبی مرکزی (CNS) یا خواب ناکافی است، نه تنبلی ارادی.\n` +
        `• **قانون طلایی ۱۰ دقیقه:** فقط برای ۱۰ دقیقه گرم‌کردن و موبیلیتی سبک وارد باشگاه شوید. اگر پس از ۱۰ دقیقه جریان خون و دوپامین بالا رفت ادامه دهید؛ اگر نه، بدون احساس گناه جلسه را متوقف کنید.\n` +
        `• **پروتکل دیسلود سبک امروز:** در صورت ادامه تمرین، وزنه‌ها را ۳۰٪ سبک‌تر کنید، تکرارها را روی RPE 5-6 (۳ تا ۴ تکرار ذخیره تا ناتوانی) نگه دارید و حجم کل را نصف کنید.`,
      exercises,
      metrics: [
        { label: 'سیستم عصبی', value: 'نیاز به ریکاوری' },
        { label: 'شدت پیشنهادی', value: 'RPE 5-6 (Deload)' },
        { label: 'استراتژی', value: 'قانون ۱۰ دقیقه' }
      ],
      suggestions: [
        'پروتکل دیسلود سبک امروز',
        'موبیلیتی و کشش ریکاوری',
        'بررسی وضعیت خواب دیشب'
      ],
      action: { label: 'مشاهده شاخص‌های ریکاوری', route: '/readiness' }
    };
  }

  // 4.7 Pre-Workout Priming, Mental Arousal & Energizing
  const isClientPriming = [
    'سرحال', 'شارژ بشم', 'آماده بشم', 'آماده و سرحال', 'بیدار بشم',
    'انرژی بگیرم', 'انرژی پیدا کنم', 'خواب‌آلودگی قبل تمرین',
    'حس تمرین بیاد', 'آماده‌سازی ذهنی', 'چجوری آماده بشم', 'چطور آماده بشم'
  ].some(w => query.includes(w));

  if (isClientPriming) {
    const ex1 = resolveExerciseFromCatalogue('0662');
    const ex2 = resolveExerciseFromCatalogue('0314');
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'فعال‌سازی انفجاری کمربند شانه‌ای پیش از وزنه', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'ست رمپ‌آپ با ۴۰٪ وزنه کاری بدون اسید لاکتیک', ex: ex2 } : null
    ].filter(Boolean);

    return {
      reply: `• **فعال‌سازی سمپاتیک (پروتکل PAP):** ۳ دقیقه موبیلیتی پویا + ۲ ست پرش جفت یا پروانه سرعتی (Post-Activation Potentiation) برای بیدارباش سیستم عصبی و فراخوانی تارهای تند‌انقباض.\n` +
        `• **سوخت سریع و الکترولیت:** یک لیوان آب خنک (۴۰۰ml) به همراه ۲۰ تا ۳۰ گرم کربوهیدرات ساده (یک موز یا دو عدد خرما) و مقدار اندکی نمک دریا جهت افزایش آنی حجم پلاسمای خون و پمپ عضله.\n` +
        `• **تحریک دوپامین کورتکس:** گوش دادن به موسیقی پرانرژی (۱۲۰-۱۴۰ BPM)، و در صورت نیاز ۱۰۰-۱۵۰ میلی‌گرم کافئین ۳۰ تا ۴۵ دقیقه پیش از شروع.`,
      exercises,
      metrics: [
        { label: 'فعال‌سازی سمپاتیک', value: 'PAP & موبیلیتی پویا' },
        { label: 'هیدراتاسیون و سدیم', value: '۴۰۰ml + الکترولیت' },
        { label: 'پنجره کافئین', value: '۳۰ دقیقه پیش از تمرین' }
      ],
      suggestions: [
        'روتین ۵ دقیقه‌ای گرم‌کردن PAP',
        'کربوهیدرات سریع‌جذب قبل تمرین',
        'تنظیم کافئین پیش‌تمرین'
      ],
      action: { label: 'ورود به محیط اجرای تمرین', route: '/workout' }
    };
  }

  // 5. Abdominals & Core Training (شکم و میان‌تنه)
  if (query.includes('شکم') || query.includes('abs') || query.includes('کرانچ') || query.includes('پلانک') || query.includes('سیکس پک') || query.includes('میان‌تنه') || query.includes('core')) {
    const ex1 = resolveExerciseFromCatalogue('2135'); // Plank
    const ex2 = resolveExerciseFromCatalogue('0872'); // Reverse Crunch
    const ex3 = resolveExerciseFromCatalogue('0865'); // Lying Leg Raise
    const ex4 = resolveExerciseFromCatalogue('0687'); // Russian Twist
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'ثبات ایزومتریک و تقویت عضلات عمقی شکم', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'تمرکز بر بخش پایینی شکم با چرخش لگن', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'تقویت فلکسورهای ران و دیواره شکمی', ex: ex3 } : null,
      ex4 ? { id: ex4.id, name: exerciseNameFor(ex4) || ex4.n, note: 'فعال‌سازی عضلات مورب شکمی (پهلو)', ex: ex4 } : null
    ].filter(Boolean);

    return {
      reply: `• **اصول تقویت شکم:** عضلات راست شکمی، زیرشکم و مورب نیازمند انقباض آگاهانه و کنترل‌شده بدون اعمال فشار محوری به گودی کمر هستند.\n` +
        `• **پروتکل اجرا:** ۳ ست تا مرز سوزش عضله (RIR 1-2) با مکث ۱ ثانیه‌ای در اوج انقباض و ۶۰ ثانیه استراحت بین ست‌ها.\n\n` +
        `حرکات پیشنهادی برای شکم و میان‌تنه (روی کارت ضربه بزنید تا فیلم و جزئیات باز شود):`,
      exercises,
      metrics: [
        { label: 'عضله هدف', value: 'عضلات شکم و کور' },
        { label: 'کنترل فاز منفی', value: '۲ ثانیه فرود' }
      ],
      suggestions: [
        'نحوه تنفس حین تمرین شکم',
        'چربی‌سوزی موضعی شکم',
        'برنامه تمرینی امروز'
      ],
      action: { label: 'بانک حرکات و عضلات', route: '/library' }
    };
  }

  // 5.1 General Workout Readiness Overview (only for broad overview queries, not specific exercise requests)
  const isGeneralReadinessOverview = [
    'وضعیت تمرین امروز', 'آمادگی تمرین امروز', 'اصول کلی تمرین', 'نکات تمرین امروز',
    'وضعیت تمرین من', 'آمادگی بدنی امروز', 'خلاصه تمرین امروز'
  ].some(w => query.includes(w));

  if (isGeneralReadinessOverview) {
    const ex1 = resolveExerciseFromCatalogue('0025');
    const ex2 = resolveExerciseFromCatalogue('0652');
    const ex3 = resolveExerciseFromCatalogue('0043');
    const exercises = [
      ex1 ? { id: ex1.id, name: exerciseNameFor(ex1) || ex1.n, note: 'الگوی فشاری بالاتنه (Horizontal Push)', ex: ex1 } : null,
      ex2 ? { id: ex2.id, name: exerciseNameFor(ex2) || ex2.n, note: 'الگوی کششی بالاتنه (Vertical Pull)', ex: ex2 } : null,
      ex3 ? { id: ex3.id, name: exerciseNameFor(ex3) || ex3.n, note: 'الگوی زانو-محور پایین‌تنه (Squat Pattern)', ex: ex3 } : null
    ].filter(Boolean);

    return {
      reply: `• **آمادگی تمرین:** ${battery !== null ? `${battery}٪` : 'محاسبه‌شده بر اساس سوابق'}.\n` +
        `• **استراحت بین ست‌ها:** ۲ تا ۳ دقیقه برای حرکات چندمفصلی پایه، ۶۰ تا ۹۰ ثانیه برای حرکات ایزولیشن.\n` +
        `• **توصیه بیومکانیک:** روی کنترل فاز منفی (۲ ثانیه فرود) تمرکز کنید و در صورت اشغال دستگاه از Smart Swap کمک بگیرید.\n\n` +
        `حرکات بنیادی جلسه (روی هر حرکت ضربه بزنید تا جزئیات کامل باز شود):`,
      exercises,
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی تمرین', value: `${battery}٪` }] : []),
        { label: 'شدت پیشنهادی', value: 'RPE 8' }
      ],
      suggestions: [
        'حرکات جایگزین تمرین امروز',
        'تنظیم ست و تکرار',
        'مکمل‌های پس از تمرین'
      ],
      action: { label: 'رفتن به صفحه اجرای تمرین', route: '/workout' }
    };
  }

  // 6. Sleep & Recovery
  if (query.includes('خواب') || query.includes('sleep') || query.includes('دیشب') || query.includes('استراحت')) {
    if (sleepHours === null) {
      return {
        reply: `• **وضعیت خواب:** هنوز داده‌ای برای خواب دیشب ثبت نکرده‌اید.\n` +
          `• **توصیه علمی:** ثبت منظم خواب به محاسبه دقیق باتری ریکاوری و بهینه‌سازی بار تمرینی کمک می‌کند.`,
        metrics: [
          { label: 'مدت خواب', value: 'ثبت نشده' }
        ],
        suggestions: [
          'ثبت خواب در صفحه خواب',
          'بهترین ساعت خواب برای هایپرتروفی',
          'برنامه تمرینی امروز'
        ],
        action: { label: 'مشاهده جزئیات خواب', route: '/sleep' }
      };
    }
    return {
      reply: `• **خواب دیشب:** ${sleepHours} ساعت (${sleepDebt && sleepDebt > 30 ? `حدود ${sleepDebt} دقیقه کسری` : 'مطلوب'}).\n` +
        `• **راهکار امشب:** قطع کافئین ۸ ساعت قبل خواب، تاریکی کامل و ۲۰ دقیقه خواب زودتر برای جبران بدهی خواب.`,
      metrics: [
        { label: 'مدت خواب', value: `${sleepHours}h` },
        ...(sleepDebt ? [{ label: 'کسری خواب', value: `${sleepDebt}m` }] : [])
      ],
      suggestions: [
        'جبران کسری خواب',
        'زمان قطع قهوه امروز',
        'تمرین سنگین با خواب کم؟'
      ],
      action: { label: 'مشاهده جزئیات خواب', route: '/sleep' }
    };
  }

  // 6.5 Whey vs Casein & Protein Supplements
  if (query.includes('کازئین') || query.includes('وی') || (query.includes('پروتئین') && (query.includes('فرق') || query.includes('تفاوت') || query.includes('whey') || query.includes('casein')))) {
    return {
      reply: `• **پروتئین وی (Whey):** پروتئین زودجذب (هضم ۱ تا ۲ ساعت)، سرشار از آمینواسید شاخه‌دار لوسین (محرک اصلی مسیر mTOR برای هایپرتروفی). بهترین زمان مصرف: بلافاصله پس از تمرین برای آغاز فوری سنتز پروتئین عضلانی (MPS).\n` +
        `• **پروتئین کازئین (Casein):** پروتئین دیرجذب (هضم ۶ تا ۸ ساعت)، تشکیل ژل در معده و رهایش پیوسته آمینواسیدها در خون. بهترین زمان مصرف: قبل از خواب شبانه یا دوره‌های ناشتایی طولانی برای مهار کاتابولیسم.\n` +
        `• **جمع‌بندی کاربردی:** هر دو از شیر مشتق می‌شوند (۸۰٪ کازئین، ۲۰٪ وی). ترکیب بهینه: وی بعد از تمرین + کازئین قبل از خواب.`,
      metrics: [
        { label: 'جذب پروتئین وی', value: '۱-۲ ساعت' },
        { label: 'جذب کازئین', value: '۶-۸ ساعت' },
        { label: 'سنتز پروتئین', value: 'حداکثر' }
      ],
      suggestions: [
        'دوز بهینه پروتئین بعد تمرین',
        'منابع غذایی طبیعی کازئین',
        'زمان مصرف کراتین با وی'
      ],
      action: { label: 'مشاهده تغذیه و کالری', route: '/nutrition' }
    };
  }

  // 6.6 Creatine
  if (query.includes('کراتین') || query.includes('creatine')) {
    return {
      reply: `• **دوز مصرف:** ۳ تا ۵ گرم روزانه به طور مداوم؛ دوره بارگیری الزامی نیست (مصرف روزانه ۵g پس از ۳ تا ۴ هفته مخازن فسفوکراتین عضلات را کاملاً پر می‌کند).\n` +
        `• **زمان مصرف:** پس از تمرین به همراه کربوهیدرات یا پروتئین برای جذب بهتر بر اثر ترشح انسولین.\n` +
        `• **هیدراتاسیون:** حتماً روزانه حداقل ۳ تا ۳.۵ لیتر آب بنوشید، زیرا کراتین آب را درون سلول‌های عضلانی حبس می‌کند.`,
      metrics: [
        { label: 'دوز روزانه', value: '۵ گرم' },
        { label: 'زمان بهینه', value: 'بعد از تمرین' }
      ],
      suggestions: [
        'کراتین مونوهیدرات یا ترکیبی؟',
        'کراتین باعث ریزش مو می‌شود؟',
        'بررسی آب مصرفی امروز'
      ],
      action: { label: 'بررسی وضعیت آب', route: '/hydration' }
    };
  }

  // 6.7 General Nutrition & Macros
  if (query.includes('تغذیه') || query.includes('پروتئین') || query.includes('کالری') || query.includes('غذا') || query.includes('رژیم') || query.includes('nutrition')) {
    return {
      reply: `• **پروتئین روزانه:** ۱.۸ تا ۲.۲ گرم به ازای هر کیلوگرم وزن بدن، تقسیم‌شده در ۳ تا ۴ وعده با حداقل ۳۰ گرم پروتئین در هر وعده.\n` +
        `• **تغذیه تمرینی:** کربوهیدرات پیچیده ۲ ساعت قبل تمرین و پروتئین زودجذب (وی یا تخم‌مرغ) تا ۶۰ دقیقه پس از تمرین.\n` +
        `• **کسری/مازاد کالری:** برای چربی‌سوزی ۳۰۰ تا ۵۰۰ کالری کسری و برای عضله‌سازی تمیز ۲۰۰ تا ۳۰۰ کالری مازاد.`,
      metrics: [
        { label: 'پروتئین هدف', value: '۱.۸-۲.۲ g/kg' },
        { label: 'تعداد وعده', value: '۳-۴ وعده' }
      ],
      suggestions: [
        'فرق پروتئین کازئین و وی',
        'زمان مصرف کراتین',
        'شمارنده کالری روزانه'
      ],
      action: { label: 'ثبت وعده در کالری‌شمار', route: '/nutrition' }
    };
  }

  // 7. General / Friendly Greeting or Honest Network Notice
  const isGreeting = !query || ['سلام', 'درود', 'صبح بخیر', 'عصر بخیر', 'شب بخیر', 'hi', 'hello'].some(g => query === g || query.startsWith(g));
  if (isGreeting) {
    return {
      reply: `سلام! مربی هوشمند تمرین آماده است. سوال درباره برنامه، تعویض حرکات، ریکاوری یا خواب بپرسید:`,
      metrics: [
        ...(battery !== null ? [{ label: 'آمادگی بدنی', value: `${battery}٪` }] : []),
        ...(sleepHours !== null ? [{ label: 'خواب ثبت‌شده', value: `${sleepHours}h` }] : [])
      ],
      suggestions: [
        'برنامه تمرینی امروز من',
        'تعویض هوشمند پرس سینه',
        'تحلیل ریکاوری و خواب'
      ],
      action: { label: 'مشاهده برنامه تمرینی', route: '/plan' }
    };
  }

  // If user asked an unhandled specific question while offline:
  return {
    reply: `• **وضعیت اتصال:** در حال حاضر اتصال به سرورهای هوش مصنوعی ابری برقرار نیست و پاسخ زنده دریافت نشد.\n` +
      `• **توصیه:** سوال شما درباره این موضوع در بانک محلی ثبت نشده است. لطفاً برای پاسخ تحلیلی زنده، دقایقی بعد با برقراری اتصال مجدداً تلاش فرمایید.`,
    metrics: [
      { label: 'وضعیت مدل', value: 'آفلاین' }
    ],
    suggestions: [
      'برنامه تمرینی امروز',
      'تعویض هوشمند حرکات',
      'فرق پروتئین کازئین و وی'
    ],
    action: { label: 'مشاهده برنامه تمرین', route: '/plan' }
  };
}
