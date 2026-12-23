/* User Data Extractor and Aggregator for AI Assistant RAG.
 * Safely reads the user state (from server state file or client request context)
 * and formats clinical & athletic summaries for LLM prompt augmentation.
 *
 * The assembling is this file; the reading of each block is next to it — reader-state.js for what
 * comes out of the app's own files, reader-body.js for what comes out of the body. They are
 * separate because the two halves change for different reasons: one for what the app records, the
 * other for what a clinician would want to see.
 */
import {
  loadUserState, summarizeBodyweight, summarizeCaffeine, summarizeLiftProgression,
  summarizeMuscleVolumeLoad, summarizeRoutines, summarizeWorkouts,
} from './reader-state.js';
import {
  summarizeCircadianAndSleep, summarizeInjuriesAndSafety,
  summarizeStressAndVitals, summarizeSubjectiveFeedback,
} from './reader-body.js';
import { summarizeConnectedHealth, summarizeDailyLogs } from './analysis-data.js';
import { estimateWorkoutBurn } from '../../workouts/mets-engine.js';

function summarizeWeeklyEnergyBalance(state, clientContext, today) {
  const parts = [];
  const todayMs = Date.parse(`${today}T12:00:00Z`);

  // 1. Compute 7-day METs workout energy expenditure from server state (or clientContext fallback)
  let sessions7d = 0;
  let totalGrossKcal = 0;
  let totalNetActiveKcal = 0;
  let totalDurationMin = 0;
  let totalActiveMin = 0;
  let weightedMetSum = 0;
  let todayNetActiveKcal = 0;
  let todayGrossKcal = 0;

  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  const profile = {
    weightKg:
      clientContext?.userProfile?.currentWeightKg ||
      state?.calories?.profile?.weightKg ||
      state?.profile?.weightKg ||
      (Array.isArray(state?.bodyweight) && state.bodyweight.length
        ? state.bodyweight[state.bodyweight.length - 1]?.w
        : null),
    heightCm: clientContext?.userProfile?.heightCm || state?.calories?.profile?.heightCm || state?.profile?.heightCm,
    age: clientContext?.userProfile?.age || state?.calories?.profile?.age || state?.profile?.age,
    sex: clientContext?.userProfile?.gender || state?.calories?.profile?.sex || state?.profile?.gender
  };

  if (workouts.length > 0 && Number.isFinite(todayMs)) {
    for (const w of workouts) {
      if (!w) continue;
      const rawDate = w.d || w.date || (w.start ? new Date(w.start).toISOString().slice(0, 10) : null);
      if (!rawDate) continue;
      const iso = String(rawDate).slice(0, 10);
      const ms = Date.parse(`${iso}T12:00:00Z`);
      if (!Number.isFinite(ms)) continue;
      const diffDays = Math.round((todayMs - ms) / 86400000);
      if (diffDays < 0 || diffDays > 6) continue;

      const burn = estimateWorkoutBurn(w, profile);
      if (!burn) continue;
      sessions7d += 1;
      totalGrossKcal += burn.grossKcal;
      totalNetActiveKcal += burn.netActiveKcal;
      totalDurationMin += burn.durationMin;
      totalActiveMin += burn.activeWorkMin;
      weightedMetSum += burn.effectiveAvgMet * burn.durationMin;
      if (iso === today) {
        todayNetActiveKcal += burn.netActiveKcal;
        todayGrossKcal += burn.grossKcal;
      }
    }
  } else if (clientContext?.weeklyEnergyBalance) {
    const web = clientContext.weeklyEnergyBalance;
    sessions7d = Number(web.sessions7d) || 0;
    totalGrossKcal = Number(web.totalGrossKcal) || 0;
    totalNetActiveKcal = Number(web.totalNetActiveKcal) || 0;
    totalDurationMin = Number(web.totalDurationMin) || 0;
    totalActiveMin = Number(web.totalActiveMin) || 0;
    weightedMetSum = (Number(web.avgEffectiveMet) || 0) * totalDurationMin;
    todayNetActiveKcal = Number(web.todayNetActiveKcal) || 0;
    todayGrossKcal = Number(web.todayGrossKcal) || 0;
  }

  const avgEffectiveMet = totalDurationMin > 0
    ? Number((weightedMetSum / totalDurationMin).toFixed(2))
    : (Number(clientContext?.weeklyEnergyBalance?.avgEffectiveMet) || 0);
  const activePct = totalDurationMin > 0 ? Math.round((totalActiveMin / totalDurationMin) * 100) : 0;

  if (sessions7d > 0) {
    parts.push(
      `تمرینات ۷ روز اخیر (METs): ${sessions7d} جلسه | مجموع کالری خالص فعال: ${Math.round(totalNetActiveKcal)} کیلوکالری (کالری کل: ${Math.round(totalGrossKcal)} کیلوکالری) | میانگین شدت: ${avgEffectiveMet} MET | نسبت کار فعال: ${activePct}٪`
    );
    if (todayNetActiveKcal > 0) {
      parts.push(`کالری سوزانده‌شده امروز: ${Math.round(todayNetActiveKcal)} کیلوکالری خالص فعال (${Math.round(todayGrossKcal)} کل)`);
    }
  }

  // 2. Compute 7-day nutrition intake & real energy balance from state.calories (or clientContext)
  const calDays = state?.calories?.days && typeof state.calories.days === 'object' ? state.calories.days : null;
  const targetKcal = Number(state?.calories?.goals?.targetKcal || clientContext?.weeklyEnergyBalance?.targetKcal) || 0;
  let loggedFoodDays = 0;
  let totalIntake7d = 0;
  let todayIntakeKcal = 0;

  if (calDays && Number.isFinite(todayMs)) {
    for (const [iso, dayLog] of Object.entries(calDays)) {
      const ms = Date.parse(`${String(iso).slice(0, 10)}T12:00:00Z`);
      if (!Number.isFinite(ms)) continue;
      const diffDays = Math.round((todayMs - ms) / 86400000);
      if (diffDays < 0 || diffDays > 6) continue;

      let dayKcal = 0;
      for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
        const items = Array.isArray(dayLog?.[slot]) ? dayLog[slot] : [];
        for (const item of items) {
          if (item && item.consumed !== false && Number(item.kcal) > 0) {
            dayKcal += Number(item.kcal);
          }
        }
      }
      if (dayKcal > 0) {
        loggedFoodDays += 1;
        totalIntake7d += dayKcal;
        if (iso === today) todayIntakeKcal = Math.round(dayKcal);
      }
    }
  } else if (clientContext?.weeklyEnergyBalance) {
    loggedFoodDays = Number(clientContext.weeklyEnergyBalance.loggedFoodDays) || 0;
    totalIntake7d = (Number(clientContext.weeklyEnergyBalance.avgIntakeKcal) || 0) * loggedFoodDays;
    todayIntakeKcal = Number(clientContext.weeklyEnergyBalance.todayIntakeKcal) || 0;
  }

  if (loggedFoodDays > 0) {
    const avgIntake = Math.round(totalIntake7d / loggedFoodDays);
    const avgDailyBurnNet = Math.round(totalNetActiveKcal / 7);
    const netDailyVsTarget = targetKcal > 0 ? Math.round(avgIntake - (targetKcal + avgDailyBurnNet)) : null;
    parts.push(
      `تغذیه ۷ روز اخیر (${loggedFoodDays} روز ثبت‌شده): میانگین دریافتی ${avgIntake} کیلوکالری/روز${targetKcal > 0 ? ` | هدف پایه: ${targetKcal} کیلوکالری` : ''}${todayIntakeKcal > 0 ? ` | دریافتی امروز: ${todayIntakeKcal} کیلوکالری` : ''}`
    );
    if (netDailyVsTarget !== null) {
      const sign = netDailyVsTarget > 0 ? `+${netDailyVsTarget}` : `${netDailyVsTarget}`;
      parts.push(
        `تراز واقعی روزانه (دریافتی منهای هدف پایه + میانگین تمرین فعال ${avgDailyBurnNet} کالری/روز): ${sign} کیلوکالری/روز`
      );
    }
  }

  if (parts.length === 0) return '';
  return `[تراز انرژی و کالری‌سوزی ۷ روز اخیر (METs Energy Balance)]:\n• ${parts.join('\n• ')}`;
}

function summarizeTrainingTrends(state, today) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  const todayMs = Date.parse(`${today}T12:00:00Z`);
  const parts = [];
  let daysSinceLastWorkout = null;

  if (workouts.length > 0 && Number.isFinite(todayMs)) {
    const dates = workouts
      .map(w => w?.d || w?.date || (w?.start ? new Date(w.start).toISOString().slice(0, 10) : null) || (w?.ts ? new Date(w.ts).toISOString().slice(0, 10) : null))
      .filter(Boolean)
      .map(d => Date.parse(`${String(d).slice(0, 10)}T12:00:00Z`))
      .filter(Number.isFinite)
      .sort((a, b) => b - a);

    if (dates.length > 0) {
      daysSinceLastWorkout = Math.max(0, Math.round((todayMs - dates[0]) / 86400000));
      const last7 = dates.filter(ms => todayMs - ms >= 0 && todayMs - ms <= 7 * 86400000).length;
      const prev7 = dates.filter(ms => todayMs - ms > 7 * 86400000 && todayMs - ms <= 14 * 86400000).length;
      parts.push(`فاصله از آخرین تمرین: ${daysSinceLastWorkout} روز | جلسات ۷ روز اخیر: ${last7} (هفته قبلش: ${prev7})`);
      if (daysSinceLastWorkout >= 4) {
        parts.push('هشدار بازگشت به تمرین: بیش از ۴ روز وقفه ثبت شده؛ برای جلوگیری از کوفتگی شدید (DOMS)، جلسه اول با حجم ملایم و RIR 2-3 پیشنهاد شود.');
      }
    }
  }

  const bwArr = Array.isArray(state?.bodyweight) ? state.bodyweight.filter(e => e && Number.isFinite(Number(e.w))) : [];
  if (bwArr.length >= 2) {
    const first = Number(bwArr[Math.max(0, bwArr.length - 8)].w);
    const last = Number(bwArr[bwArr.length - 1].w);
    const diff = Math.round((last - first) * 10) / 10;
    if (diff !== 0) {
      parts.push(`روند وزن اخیر: ${diff > 0 ? `+${diff}` : diff} کیلوگرم در ثبت‌های اخیر`);
    }
  }

  return {
    text: parts.length > 0 ? `[روندها و پیوستگی اخیر ورزشکار (Trend Intelligence)]:\n• ${parts.join('\n• ')}` : '',
    daysSinceLastWorkout
  };
}

/**
 * Builds the comprehensive structured user context block for RAG prompt augmentation
 */
export function extractFullUserRagProfile(uid, clientContext = null, { readHealthStore, message = '' } = {}) {
  const state = loadUserState(uid, clientContext);
  const healthVitalsSummary = summarizeConnectedHealth(uid && readHealthStore ? readHealthStore(uid) : null, message);
  const today = /^\d{4}-\d{2}-\d{2}$/.test(clientContext?.date)
    ? clientContext.date : new Date().toISOString().slice(0, 10);

  if (!state && !healthVitalsSummary) {
    return {
      hasData: false,
      textChunk: 'کاربر هنوز لاگین نکرده یا سوابقی در اپلیکیشن ثبت نکرده است. بر اساس اصول علمی تمرین و بدون حدس و گمان پاسخ دهید.',
      metrics: { battery: null, sleepHours: null, rhr: null }
    };
  }

  const profile = state?.profile || {};
  const clientUp = clientContext?.userProfile || {};

  // Age calculation
  let calculatedAge = clientUp.age || null;
  const bDate = profile.birthDate;
  if (!calculatedAge && bDate) {
    const ym = String(bDate).match(/^(\d{4})/);
    if (ym) {
      const y = parseInt(ym[1], 10);
      const currentGregorian = Number(today.slice(0, 4)) || new Date().getUTCFullYear();
      const currentJalali = currentGregorian - 621;
      calculatedAge = y > 1300 && y < 1450 ? currentJalali - y : currentGregorian - y;
    }
  }
  const ageDisplay = calculatedAge ? `${calculatedAge} سال` : 'ثبت نشده';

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
  const userGoal = goalMap[clientUp.goal || profile.goal] || clientUp.goal || profile.goal || 'ثبت نشده';
  const userLevel = levelMap[clientUp.trainingLevel || profile.trainingLevel] || 'ثبت نشده';
  const userGender = clientUp.gender || profile.gender || state?.body || 'unrecorded';

  // Weight & Target Weight
  const bwArr = Array.isArray(state?.bodyweight) ? state.bodyweight : [];
  const latestWeight = clientUp.currentWeightKg || (bwArr.length > 0 ? bwArr[bwArr.length - 1]?.w : (profile.weightKg ?? null));
  const targetWeight = clientUp.targetWeightKg || state?.targetW || null;

  const hasBattery = clientContext?.battery !== undefined && clientContext?.battery !== null;
  const readiness = hasBattery ? `${clientContext.battery}٪` : 'ثبت نشده';

  const hasSleep = clientContext?.sleepHours !== undefined && clientContext?.sleepHours !== null;
  const sleepHours = hasSleep ? `${clientContext.sleepHours} ساعت` : 'ثبت نشده';
  const sleepDebt = clientContext?.sleepDebtMinutes !== undefined && clientContext?.sleepDebtMinutes !== null
    ? `${clientContext.sleepDebtMinutes} دقیقه`
    : 'نامشخص';

  const workoutSummary = summarizeWorkouts(state, message);
  const routinesSummary = summarizeRoutines(state);
  const bwSummary = summarizeBodyweight(state);
  const caffeineSummary = summarizeCaffeine(state, today);
  const safetySummary = summarizeInjuriesAndSafety(profile, clientUp);
  const biofeedbackSummary = summarizeSubjectiveFeedback(state, clientContext);
  const stressVitalsSummary = summarizeStressAndVitals(state, clientContext);
  const circadianSummary = summarizeCircadianAndSleep(profile, clientContext, state);
  const dailyLogsSummary = summarizeDailyLogs(state, message);
  const volumeLoadSummary = summarizeMuscleVolumeLoad(state, clientContext);
  const liftProgressionSummary = summarizeLiftProgression(state);
  const trends = summarizeTrainingTrends(state, today);
  const weeklyEnergyBalance = summarizeWeeklyEnergyBalance(state, clientContext, today);

  // Client context workout plan if provided
  const workoutPlan = clientContext?.workoutPlan;
  const todayRoutine = clientContext?.todayRoutine || workoutPlan?.todayRoutine;
  const todayRoutines = Array.isArray(workoutPlan?.todayRoutines) ? workoutPlan.todayRoutines : todayRoutine ? [todayRoutine] : [];
  const todayPlanStr = todayRoutines.filter(Boolean).map(routine => {
    const exStr = (Array.isArray(routine.exercises) ? routine.exercises : []).filter(Boolean).map(exercise => {
      const targets = [exercise.sets && `${exercise.sets} ست`, exercise.reps && `${exercise.reps} تکرار`].filter(Boolean).join(' × ');
      return `${exercise.name || exercise.id || 'حرکت'}${targets ? ` (${targets})` : ''}`;
    }).join('، ');
    return `\n• برنامه تمرینی تعیین‌شده برای امروز: روتین «${routine.name || 'امروز'}» شامل: ${exStr || 'بدون حرکت'}`;
  }).join('');

  const sections = [
    `[مشخصات فیزیولوژیک، آنتروپومتریک و هدف ورزشکار]:`,
    `• سن: ${ageDisplay} | جنسیت: ${userGender} | وزن فعلی: ${latestWeight == null ? "unrecorded" : latestWeight + " " + (state?.unit || "kg")}${targetWeight ? ` (هدف وزنی: ${targetWeight}kg)` : ''}`,
    `• هدف اصلی تمرین: ${userGoal} | سطح سابقه تمرین: ${userLevel}`,
    `• شاخص‌های امروز: باتری ریکاوری: ${readiness} | خواب دیشب: ${sleepHours} (کسری خواب: ${sleepDebt})${todayPlanStr}`,
    safetySummary,
    biofeedbackSummary,
    stressVitalsSummary,
    circadianSummary,
    healthVitalsSummary,
    dailyLogsSummary,
    volumeLoadSummary,
    liftProgressionSummary,
    trends.text,
    weeklyEnergyBalance,
    `• برنامه‌ها و روتین‌های تمرینی کاربر (از صفحه برنامه):\n${routinesSummary}`,
    `• سابقه وزن: ${bwSummary}`,
    `• وضعیت کافئین:\n${caffeineSummary}`,
    `• سوابق و رکوردهای تمرینی اخیر (۱۴ روز اخیر):\n${workoutSummary}`
  ].filter(Boolean);

  const textChunk = sections.join('\n\n').trim();

  const rawInjuries = clientUp?.injuries || profile?.injuries || [];
  const activeInjuries = Array.isArray(rawInjuries)
    ? rawInjuries.filter(id => id && id !== 'none')
    : [];

  return {
    hasData: true,
    textChunk,
    raw: {
      battery: clientContext?.battery ?? null,
      sleepHours: clientContext?.sleepHours ?? null,
      sleepDebtMinutes: clientContext?.sleepDebtMinutes ?? null,
      restingHr: clientContext?.restingHr ?? null,
      hrv: clientContext?.hrv ?? null,
      stress: clientContext?.stress ?? null,
      mood: clientContext?.mood ?? null,
      injuries: activeInjuries,
      workoutsCount: (state?.workouts || []).length,
      routinesCount: (state?.routines || []).length,
      daysSinceLastWorkout: trends.daysSinceLastWorkout
    }
  };
}
