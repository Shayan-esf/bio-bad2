import { useStore } from '@store/core/useStore.js';
import { calculateComprehensiveReadiness } from '../../health/lib/readiness/readiness-model.js';
import { sleepOf } from '../../health/lib/sleep/sleep-model.js';
import { todayISO } from '@shared/lib/i18n/format.js';
import { effectiveRoutines, lastEntryFor, modeOf, nextTrainingDay, workoutDay } from '../../workout/lib/history/history.js';
import { estimateWorkoutBurnLocal } from '../../workout/lib/mets-burn.js';
import { calculateDayTotals } from '../../nutrition/features/calories/calorie-model.js';
import { loadOfWeeklyPlan, rankOf } from '../../exercises/lib/muscles.js';
import { EXIDX, allExercises, canonicalExId } from '../../exercises/lib/exercises.js';
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js';
import { activeWorkoutLimit } from './workout-decisions.js';

/**
 * Extracts live user biometric and workout context from store
 */
export function extractUserBiometricContext({ S: snapshot, activeWorkout: workout } = {}) {
  try {
    const S = snapshot ?? useStore.getState().S;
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
    const active = workout ?? S?.active;
    const current = active?.entries?.[active.cur ?? 0];
    const currentExercise = current && allExercises(S).find(ex => ex.id === current.id);
    const activeWorkout = active ? {
      name: active.name || 'تمرین جاری',
      elapsedSeconds: active.start ? Math.floor((Date.now() - active.start) / 1000) : 0,
      exerciseCount: active.entries ? active.entries.length : 0,
      currentExercise: current ? {
        id: current.id,
        name: current.name || (currentExercise && exerciseNameFor(currentExercise)) || current.id,
        target: current.target ?? null,
      } : null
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
        sets: e.sets ?? null,
        reps: e.reps ?? e.targetReps ?? null,
        weight: e.weight ?? null,
        rir: e.rir ?? null
      }))
    }));

    // Today's scheduled routine
    let todayRoutines = null;
    try {
      if (Array.isArray(S?.routines)) {
        const prior = { ...S, workouts: (S.workouts || []).filter(workout => workoutDay(workout) < iso) };
        todayRoutines = effectiveRoutines(S, iso).map(routine => ({
          id: routine.id,
          name: routine.name,
          exercises: (routine.ex || []).map(exercise => {
            const catalogue = EXIDX[canonicalExId(exercise.id)];
            const reps = exercise.reps ?? exercise.targetReps;
            const previous = lastEntryFor(prior, exercise.id, routine.id);
            const target = Number(exercise.repsMin || reps);
            const comparable = previous?.rid === routine.id && modeOf(exercise) === 'reps'
              && target > 0 && Number(exercise.weight) > 0
              ? previous.sets.filter(set => !set.sides && Number(set.w) === Number(exercise.weight) && Number(set.r) > 0)
              : [];
            return {
              id: exercise.id,
              name: exercise.name || (catalogue && exerciseNameFor(catalogue)),
              sets: exercise.setsMax > exercise.sets ? `${exercise.sets}–${exercise.setsMax}` : exercise.sets,
              reps: exercise.repsMin > 0 && exercise.repsMin < reps ? `${exercise.repsMin}–${reps}` : reps,
              weight: exercise.weight,
              comparison: comparable.length ? {
                date: previous.d,
                target,
                sets: comparable.length,
                met: comparable.filter(set => Number(set.r) >= target).length,
              } : null,
              min: exercise.min,
              sec: exercise.sec,
              rir: exercise.rir,
            };
          }),
        }));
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
      age: calculatedAge,
      gender: prof.gender || S?.body || 'male',
      heightCm: prof.heightCm ?? null,
      currentWeightKg: latestBw,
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

    // Today & 7-day Readiness / Stress / Mood / Energy / Soreness
    const todayReadinessLog = S?.readiness?.[iso] || null;
    const recentReadinessLogs = Object.entries(S?.readiness || {})
      .filter(([d, v]) => v && (v.recorded || v.stress != null || v.mood != null || v.energy != null))
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 7)
      .map(([d, v]) => ({
        date: d,
        stress: v.stress ?? null,
        mood: v.mood ?? null,
        energy: v.energy ?? null,
        soreness: v.soreness ?? null,
        hrvRmssd: v.hrvRmssd ?? null,
        restingHeartRate: v.restingHeartRate ?? null,
      }));

    const avgOf = (arr, key) => {
      const vals = arr.map(x => Number(x[key])).filter(Number.isFinite);
      return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
    };

    // 7-day Sleep summary
    const recentSleepLogs = Object.entries(S?.sleep || {})
      .filter(([, v]) => v && (Number(v.totalMinutes) > 0 || Number(v.durationMinutes) > 0))
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 7)
      .map(([d, v]) => ({
        date: d,
        hours: +(((Number(v.totalMinutes) || Number(v.durationMinutes) || 0)) / 60).toFixed(1),
        quality: v.quality ?? null,
        factors: Array.isArray(v.factors) ? v.factors : [],
      }));

    // Today's nutrition macros & hydration
    const todayCalDay = S?.calories?.days?.[iso] || null;
    const calItems = Array.isArray(todayCalDay?.items) ? todayCalDay.items : (Array.isArray(todayCalDay?.entries) ? todayCalDay.entries : []);
    const nutritionToday = calItems.length > 0 ? {
      calories: Math.round(calItems.reduce((s, it) => s + (Number(it.kcal ?? it.calories) || 0), 0)),
      proteinG: Math.round(calItems.reduce((s, it) => s + (Number(it.p ?? it.protein) || 0), 0)),
      carbsG: Math.round(calItems.reduce((s, it) => s + (Number(it.c ?? it.carbs) || 0), 0)),
      fatG: Math.round(calItems.reduce((s, it) => s + (Number(it.f ?? it.fat) || 0), 0)),
    } : null;

    // Steps & connected health snapshot
    const healthDay = S?.health?.dailySummaries?.[iso] || S?.healthData?.[iso] || null;
    const stepsToday = healthDay?.steps ?? S?.steps?.[iso] ?? null;

    // 7-day METs Workout Energy Burn & Nutrition Energy Balance
    let weeklyEnergyBalance = null;
    try {
      const todayMs = Date.parse(`${iso}T12:00:00Z`);
      let sessions7d = 0;
      let totalGrossKcal = 0;
      let totalNetActiveKcal = 0;
      let totalDurationMin = 0;
      let totalActiveMin = 0;
      let weightedMetSum = 0;
      let todayNetActiveKcal = 0;
      let todayGrossKcal = 0;

      for (const w of (S?.workouts || [])) {
        if (!w) continue;
        const d = workoutDay(w);
        if (!d) continue;
        const ms = Date.parse(`${d}T12:00:00Z`);
        const diffDays = Number.isFinite(ms) && Number.isFinite(todayMs) ? Math.round((todayMs - ms) / 86400000) : -1;
        if (diffDays < 0 || diffDays > 6) continue;
        const burn = estimateWorkoutBurnLocal(w, S);
        if (!burn) continue;
        sessions7d += 1;
        totalGrossKcal += burn.grossKcal;
        totalNetActiveKcal += burn.netActiveKcal;
        totalDurationMin += burn.durationMin;
        totalActiveMin += burn.activeWorkMin;
        weightedMetSum += burn.effectiveAvgMet * burn.durationMin;
        if (d === iso) {
          todayNetActiveKcal += burn.netActiveKcal;
          todayGrossKcal += burn.grossKcal;
        }
      }

      const calDays = S?.calories?.days || {};
      let loggedFoodDays = 0;
      let totalIntake7d = 0;
      let todayIntakeKcal = 0;
      for (const [dIso, dayLog] of Object.entries(calDays)) {
        const ms = Date.parse(`${String(dIso).slice(0, 10)}T12:00:00Z`);
        const diffDays = Number.isFinite(ms) && Number.isFinite(todayMs) ? Math.round((todayMs - ms) / 86400000) : -1;
        if (diffDays < 0 || diffDays > 6) continue;
        const totals = calculateDayTotals(dayLog);
        if (totals.kcal > 0) {
          loggedFoodDays += 1;
          totalIntake7d += totals.kcal;
          if (dIso === iso) todayIntakeKcal = Math.round(totals.kcal);
        }
      }

      const targetKcal = Number(S?.calories?.goals?.targetKcal) || 0;
      const avgEffectiveMet = totalDurationMin > 0 ? Number((weightedMetSum / totalDurationMin).toFixed(2)) : 0;
      const activePct = totalDurationMin > 0 ? Math.round((totalActiveMin / totalDurationMin) * 100) : 0;
      const avgIntakeKcal = loggedFoodDays > 0 ? Math.round(totalIntake7d / loggedFoodDays) : 0;
      const avgDailyBurnNet = Math.round(totalNetActiveKcal / 7);
      const netDailyVsTarget = loggedFoodDays > 0 && targetKcal > 0
        ? Math.round(avgIntakeKcal - (targetKcal + avgDailyBurnNet))
        : null;

      if (sessions7d > 0 || loggedFoodDays > 0) {
        weeklyEnergyBalance = {
          sessions7d,
          totalGrossKcal: Math.round(totalGrossKcal),
          totalNetActiveKcal: Math.round(totalNetActiveKcal),
          totalDurationMin: Math.round(totalDurationMin),
          totalActiveMin: Math.round(totalActiveMin),
          avgEffectiveMet,
          activePct,
          todayNetActiveKcal: Math.round(todayNetActiveKcal),
          todayGrossKcal: Math.round(todayGrossKcal),
          loggedFoodDays,
          avgIntakeKcal,
          todayIntakeKcal,
          targetKcal,
          avgDailyBurnNet,
          netDailyVsTarget,
        };
      }
    } catch {}

    return {
      date: iso,
      weeklyEnergyBalance,
      workoutTimePreference: activeWorkoutLimit(S, iso),
      weightUnit: S?.unit || 'kg',
      battery: readiness?.score ?? null,
      readinessStatus: readiness?.status?.label ?? readiness?.label ?? null,
      restingHr: readiness?.pillars?.hrv?.rhr ?? todayReadinessLog?.restingHeartRate ?? healthDay?.restingHeartRate ?? null,
      hrv: readiness?.pillars?.hrv?.value ?? todayReadinessLog?.hrvRmssd ?? healthDay?.hrvRmssd ?? null,
      stress: todayReadinessLog?.stress ?? null,
      mood: todayReadinessLog?.mood ?? null,
      energy: todayReadinessLog?.energy ?? null,
      soreness: todayReadinessLog?.soreness ?? null,
      stressAvg7d: avgOf(recentReadinessLogs, 'stress'),
      moodAvg7d: avgOf(recentReadinessLogs, 'mood'),
      energyAvg7d: avgOf(recentReadinessLogs, 'energy'),
      sleepHours: sp && sp.totalMinutes > 0 ? +(sp.totalMinutes / 60).toFixed(1) : (healthDay?.sleepMinutes ? +(healthDay.sleepMinutes / 60).toFixed(1) : null),
      sleepDebtMinutes: sp?.debtMinutes ?? null,
      sleepQuality: sp?.quality ?? null,
      sleepBedTime: sp?.bedTime ?? null,
      sleepWakeTime: sp?.wakeTime ?? null,
      sleepFactors: Array.isArray(sp?.factors) ? sp.factors : [],
      deepSleepMinutes: sp?.deepMinutes ?? healthDay?.deepSleepMinutes ?? null,
      remSleepMinutes: sp?.remMinutes ?? healthDay?.remSleepMinutes ?? null,
      sleepEfficiency: sp?.efficiency ?? healthDay?.sleepEfficiency ?? null,
      sleepAvg7dHours: avgOf(recentSleepLogs, 'hours'),
      steps: stepsToday,
      spo2: healthDay?.oxygenSaturation ?? null,
      respiratoryRate: healthDay?.respiratoryRate ?? null,
      skinTemp: healthDay?.skinTemperature ?? null,
      caffeineMg: S?.caffeine?.logs?.[iso]?.length
        ? S.caffeine.logs[iso].reduce((sum, log) => sum + (Number(log.amount) || 0), 0) : null,
      hydrationMl: todayCalDay?.waterMl ?? S?.waterLogs?.[iso] ?? null,
      nutritionToday,
      recentReadinessLogs,
      recentSleepLogs,
      dayNotes: S?.dayNotes || {},
      activeWorkout,
      userProfile,
      workoutPlan: {
        routines,
        todayRoutines,
        todayRoutine: todayRoutines?.[0] ?? null,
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
