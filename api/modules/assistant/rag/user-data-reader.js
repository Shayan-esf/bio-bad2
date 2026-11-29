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
  summarizeSubjectiveFeedback,
} from './reader-body.js';
import { summarizeConnectedHealth, summarizeDailyLogs } from './analysis-data.js';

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
  const circadianSummary = summarizeCircadianAndSleep(profile, clientContext, state);
  const dailyLogsSummary = summarizeDailyLogs(state, message);
  const volumeLoadSummary = summarizeMuscleVolumeLoad(state, clientContext);
  const liftProgressionSummary = summarizeLiftProgression(state);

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
    circadianSummary,
    healthVitalsSummary,
    dailyLogsSummary,
    volumeLoadSummary,
    liftProgressionSummary,
    `• برنامه‌ها و روتین‌های تمرینی کاربر (از صفحه برنامه):\n${routinesSummary}`,
    `• سابقه وزن: ${bwSummary}`,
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
      sleepDebtMinutes: clientContext?.sleepDebtMinutes ?? null,
      restingHr: clientContext?.restingHr ?? null,
      workoutsCount: (state?.workouts || []).length,
      routinesCount: (state?.routines || []).length
    }
  };
}
