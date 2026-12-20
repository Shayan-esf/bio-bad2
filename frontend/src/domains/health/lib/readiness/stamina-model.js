import { todayISO } from '@shared/lib/i18n/format.js'
import { dateBefore, validNumber, mean, clampScore } from './readiness-pillars.js'

const round1 = n => Math.round(n * 10) / 10
const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n))

/** 5 score-based endurance tiers derived from real training & calorie history. */
export function staminaBandsFor() {
  return [
    { id: 'elite', labelFa: 'نخبه تمرینی', labelEn: 'Peak endurance', min: 85, rangeFa: '۸۵ تا ۱۰۰', rangeEn: '85–100', color: '#12A594' },
    { id: 'excellent', labelFa: 'آمادگی عالی', labelEn: 'Excellent', min: 70, rangeFa: '۷۰ تا ۸۴', rangeEn: '70–84', color: '#0F9F7A' },
    { id: 'good', labelFa: 'پایهٔ خوب', labelEn: 'Solid base', min: 55, rangeFa: '۵۵ تا ۶۹', rangeEn: '55–69', color: '#41B0F1' },
    { id: 'fair', labelFa: 'در حال رشد', labelEn: 'Building', min: 40, rangeFa: '۴۰ تا ۵۴', rangeEn: '40–54', color: '#FFB71B' },
    { id: 'low', labelFa: 'شروع مسیر', labelEn: 'Starting out', min: 0, rangeFa: 'زیر ۴۰', rangeEn: '< 40', color: '#E5484D' },
  ]
}

function classifyLoad(ratio) {
  if (ratio == null) return { status: 'unknown', labelFa: 'سابقه ناکافی', labelEn: 'Insufficient history', color: '#94A3B8' }
  if (ratio < 0.8) return { status: 'underload', labelFa: 'کم‌باری', labelEn: 'Underload', color: '#41B0F1' }
  if (ratio > 1.3) return { status: 'overload', labelFa: 'پرباری و فشار بالا', labelEn: 'Overload', color: '#E5484D' }
  return { status: 'optimal', labelFa: 'محدودهٔ بهینه', labelEn: 'Optimal zone', color: '#0F9F7A' }
}

/**
 * Local-first mirror of backend /api/health-metrics/stamina (biopad-stamina-v2).
 * Uses only real logged workouts, hard sets, RPE/RIR, active calories & steps.
 */
export function computeLocalStaminaReport(S, iso = todayISO()) {
  const summaries = S?.healthMetrics?.dailySummaries || {}
  const calorieGoal = validNumber(S?.goals?.activity?.calories ?? S?.goals?.activeCalories, 100, 5000) ?? 600
  const stepsGoal = validNumber(S?.goals?.activity?.steps ?? S?.goals?.steps, 500, 100000) ?? 10000

  const byDate = new Map()
  const ensure = key => {
    if (!byDate.has(key)) byDate.set(key, { minutes: 0, calories: 0, load: 0, sessions: 0, hardSets: 0 })
    return byDate.get(key)
  }
  const seen = new Set()
  for (const listKey of ['workouts', 'sessions', 'activities']) {
    for (const w of Array.isArray(S?.[listKey]) ? S[listKey] : []) {
      if (!w || w.completed === false || w.deleted || w._deleted || w.status === 'planned' || w.status === 'cancelled') continue
      const key = typeof w.d === 'string' ? w.d.slice(0, 10) : (typeof w.date === 'string' ? w.date.slice(0, 10) : null)
      if (!key || key > iso) continue
      const id = `${listKey}:${w.id ?? w._wid ?? w.workoutId ?? `${key}_${w.start ?? w.at ?? ''}`}`
      if (seen.has(id)) continue
      seen.add(id)
      const startTs = validNumber(w.start ?? w.startedAt, 1)
      const endTs = validNumber(w.end ?? w.endedAt ?? w.completedAt, 1)
      const elapsedMin = startTs != null && endTs != null && endTs > startTs ? (endTs - startTs) / 60000 : null
      const dur = Math.max(0, Math.min(360, validNumber(elapsedMin ?? w.durationMin ?? w.durationMinutes ?? w.minutes ?? (w.durationSec != null ? w.durationSec / 60 : null) ?? w.duration, 0, 1440) || 0))
      const kcal = validNumber(w.netActiveKcal ?? w.activeCalories ?? w.kcal ?? w.calories ?? w.telemetry?.calories, 0, 10000) || 0
      let hardSets = 0
      const rpeSamples = []
      for (const entry of Array.isArray(w.entries) ? w.entries : []) {
        for (const set of Array.isArray(entry?.sets) ? entry.sets : []) {
          if (!set || set.done === false || set.warmup || set.isWarmup || set.type === 'warmup') continue
          hardSets += 1
          const rpe = validNumber(set.rpe, 1, 10)
          const rir = validNumber(set.rir, 0, 10)
          if (rpe != null) rpeSamples.push(rpe)
          else if (rir != null) rpeSamples.push(clamp(10 - rir, 1, 10))
        }
      }
      const effort = validNumber(w.rpe ?? w.sessionRpe, 1, 10) ?? mean(rpeSamples)
      let load = 0
      if (dur > 0 && effort != null) load = dur * (effort / 10) * 1.45
      else if (dur > 0) load = dur * (kcal > 0 ? clamp(kcal / (dur * 8), 0.45, 1.35) : 0.72)
      else if (hardSets > 0) load = hardSets * 4.2
      else if (kcal > 0) load = kcal / 6.5

      const day = ensure(key)
      day.minutes += dur
      day.calories += kcal
      day.load += load
      day.sessions += 1
      day.hardSets += hardSets
    }
  }

  const dates28 = Array.from({ length: 28 }, (_, i) => dateBefore(iso, 27 - i))
  const dailySeries = dates28.map(date => {
    const row = summaries[date] || {}
    const act = byDate.get(date) || { minutes: 0, calories: 0, load: 0, sessions: 0, hardSets: 0 }
    const sensorCal = validNumber(row.activeCalories, 0, 10000)
    const steps = validNumber(row.steps, 0, 100000)
    const activeCalories = sensorCal != null && sensorCal > 0
      ? Math.round(sensorCal)
      : (act.calories > 0 ? Math.round(act.calories) : (steps != null && steps > 0 ? Math.round(steps * 0.04) : null))
    const hasActivity = act.sessions > 0 || (activeCalories != null && activeCalories > 0) || (steps != null && steps > 0)
    const rawLoad = act.load > 0 ? act.load : (activeCalories != null && activeCalories > 0 ? activeCalories / 8.5 : (steps != null && steps > 2000 ? steps / 220 : 0))
    return {
      date,
      load: Math.round(rawLoad),
      minutes: Math.round(act.minutes),
      sessions: act.sessions,
      hardSets: act.hardSets,
      activeCalories,
      steps,
      hrv: validNumber(row.hrvRmssd, 5, 300),
      hasActivity,
    }
  })

  const last7 = dailySeries.slice(-7)
  const prior21 = dailySeries.slice(0, 21)
  const firstActiveIdx = dailySeries.findIndex(d => d.hasActivity || d.load > 0)
  const trackedDays = firstActiveIdx >= 0 ? dailySeries.slice(firstActiveIdx) : []
  const loadDays = trackedDays.filter(d => d.hasActivity || d.load > 0).length
  const firstPriorIdx = prior21.findIndex(d => d.hasActivity || d.load > 0)
  const priorTracked = firstPriorIdx >= 0 ? prior21.slice(firstPriorIdx) : []
  const priorActiveCount = priorTracked.filter(d => d.hasActivity || d.load > 0).length
  const acuteRaw = loadDays > 0 ? (mean(last7.map(d => d.load)) || 0) : null
  const chronicRaw = (priorTracked.length >= 7 && priorActiveCount >= 3)
    ? mean(priorTracked.map(d => d.load))
    : (trackedDays.length >= 7
      ? mean(trackedDays.map(d => d.load))
      : (loadDays >= 3 ? mean(trackedDays.filter(d => d.hasActivity).map(d => d.load)) : null))
  const acuteLoad = acuteRaw != null ? Math.round(acuteRaw) : null
  const chronicLoad = chronicRaw != null && chronicRaw > 0 ? Math.round(chronicRaw) : null
  const acwrRaw = acuteRaw != null && chronicRaw != null && chronicRaw >= 10 ? acuteRaw / chronicRaw : null
  const acwr = acwrRaw != null ? round1(acwrRaw) : null
  const loadState = classifyLoad(acwrRaw)

  const calories7 = last7.map(d => d.activeCalories).filter(v => v != null)
  const avgDailyCalories = calories7.length ? Math.round(mean(calories7)) : null
  const weeklyCalories = calories7.length ? calories7.reduce((a, b) => a + b, 0) : null
  const todayCalories = last7[last7.length - 1]?.activeCalories ?? null
  const steps7 = last7.map(d => d.steps).filter(v => v != null)
  const avgDailySteps = steps7.length ? Math.round(mean(steps7)) : null
  const weeklyMinutes = last7.reduce((s, d) => s + d.minutes, 0)
  const weeklySessions = last7.reduce((s, d) => s + d.sessions, 0)
  const weeklyHardSets = last7.reduce((s, d) => s + d.hardSets, 0)
  const activeDays7 = last7.filter(d => d.sessions > 0 || (d.steps != null && d.steps >= stepsGoal * 0.6)).length

  const components = []
  const loadScore = acwrRaw == null ? null : (acwrRaw >= 0.85 && acwrRaw <= 1.25
    ? clampScore(92 - Math.abs(acwrRaw - 1.05) * 40)
    : acwrRaw < 0.85 ? clampScore(78 - (0.85 - acwrRaw) * 70) : clampScore(82 - (acwrRaw - 1.25) * 85))
  if (loadScore != null) components.push({ key: 'training_load', score: loadScore, weight: 0.30 })
  const calorieScore = avgDailyCalories != null ? clampScore((avgDailyCalories / calorieGoal) * 100) : null
  if (calorieScore != null) components.push({ key: 'calorie_burn', score: calorieScore, weight: 0.25 })
  const consistencyScore = loadDays > 0 ? clampScore(clamp((weeklyMinutes / 150) * 100) * 0.55 + clamp((activeDays7 / 5) * 100) * 0.45) : null
  if (consistencyScore != null) components.push({ key: 'aerobic_consistency', score: consistencyScore, weight: 0.25 })
  const capacityScore = weeklyHardSets > 0
    ? clampScore((weeklyHardSets / 36) * 100)
    : (avgDailySteps != null ? clampScore((avgDailySteps / stepsGoal) * 100) : null)
  if (capacityScore != null) components.push({ key: 'work_capacity', score: capacityScore, weight: 0.20 })

  const totalWeight = components.reduce((s, c) => s + c.weight, 0)
  const score = components.length >= 2 && totalWeight >= 0.40
    ? clampScore(components.reduce((s, c) => s + c.score * c.weight, 0) / totalWeight)
    : null

  const bands = staminaBandsFor()
  const bandIdx = score != null ? bands.findIndex(b => score >= b.min) : -1
  const bandIndex = bandIdx >= 0 ? bandIdx : (score != null ? bands.length - 1 : null)
  const gapToNextBand = score != null && bandIndex != null && bandIndex > 0 ? Math.max(0, bands[bandIndex - 1].min - score) : null
  const overloaded = acwr != null && acwr > 1.3
  const hasSets = weeklyHardSets > 0
  const priorLoadAvg = prior21.some(d => d.hasActivity) ? Math.round(mean(prior21.map(d => d.load)) || 0) : null
  const loadDelta = acuteLoad != null && priorLoadAvg != null ? acuteLoad - priorLoadAvg : (last7.length >= 2 && loadDays > 0 ? last7[last7.length - 1].load - last7[0].load : null)

  return {
    ok: true,
    version: 'biopad-stamina-local-v2',
    date: iso,
    score,
    captionFa: score == null ? 'داده ناکافی' : score >= 85 ? 'نخبه تمرینی' : score >= 70 ? 'آمادگی عالی' : score >= 55 ? 'پایهٔ خوب' : score >= 40 ? 'در حال رشد' : 'شروع مسیر',
    captionEn: score == null ? 'Insufficient data' : score >= 85 ? 'Peak endurance' : score >= 70 ? 'Excellent' : score >= 55 ? 'Solid base' : score >= 40 ? 'Building' : 'Starting out',
    insufficientData: score == null,
    coverage: Math.round(totalWeight * 100),
    bands,
    bandIndex,
    gapToNextBand,
    load: { acute: acuteLoad, chronic: chronicLoad, priorAvg: priorLoadAvg, acwr, ...loadState, weeklyMinutes, weeklySessions, weeklyHardSets, activeDays7 },
    calories: { today: todayCalories, avgDaily: avgDailyCalories, weeklyTotal: weeklyCalories, dailyGoal: calorieGoal },
    steps: { avgDaily: avgDailySteps, dailyGoal: stepsGoal },
    factors: [
      { id: 'training_load', titleFa: 'فشار حرکات (بار حاد/مزمن)', titleEn: 'Movement load (ACWR)', value: acwr != null ? String(acwr) : (acuteLoad != null ? String(acuteLoad) : null), unitFa: acwr != null ? 'نسبت' : 'بار/روز', unitEn: acwr != null ? 'ratio' : 'load/day', share: loadScore != null ? loadScore / 100 : 0, score: loadScore, good: loadState.status === 'optimal', noteFa: acwr != null ? `${loadState.labelFa} · بار حاد ${acuteLoad} در روز` : 'برای نسبت ACWR حداقل ۷ روز سابقه لازم است', noteEn: acwr != null ? `${loadState.labelEn} · acute load ${acuteLoad}/day` : 'Needs 7 days of activity history' },
      { id: 'calorie_burn', titleFa: 'کالری‌سوزی فعال', titleEn: 'Active calorie burn', value: avgDailyCalories != null ? String(avgDailyCalories) : null, unitFa: 'کالری/روز', unitEn: 'kcal/day', share: calorieScore != null ? calorieScore / 100 : 0, score: calorieScore, good: avgDailyCalories != null && avgDailyCalories >= calorieGoal * 0.7, noteFa: weeklyCalories != null ? `مجموع ۷ روز: ${weeklyCalories.toLocaleString('en-US')} کیلوکالری` : 'هنوز کالری فعالی ثبت نشده', noteEn: weeklyCalories != null ? `7-day total: ${weeklyCalories.toLocaleString('en-US')} kcal` : 'No active burn logged yet' },
      { id: 'aerobic_consistency', titleFa: 'تداوم و حجم حرکت', titleEn: 'Consistency & volume', value: loadDays > 0 ? String(weeklyMinutes) : null, unitFa: 'دقیقه/هفته', unitEn: 'min/wk', share: consistencyScore != null ? consistencyScore / 100 : 0, score: consistencyScore, good: consistencyScore != null && consistencyScore >= 60, noteFa: `${weeklySessions} جلسه و ${activeDays7} روز فعال در هفته`, noteEn: `${weeklySessions} sessions · ${activeDays7} active days` },
      { id: 'work_capacity', titleFa: hasSets ? 'ظرفیت کاری و ست‌های موثر' : 'تحرک روزانه و گام‌ها', titleEn: hasSets ? 'Work capacity & hard sets' : 'Daily step capacity', value: hasSets ? String(weeklyHardSets) : (avgDailySteps != null ? String(avgDailySteps) : null), unitFa: hasSets ? 'ست موثر' : 'قدم/روز', unitEn: hasSets ? 'hard sets' : 'steps/day', share: capacityScore != null ? capacityScore / 100 : 0, score: capacityScore, good: capacityScore != null && capacityScore >= 60, noteFa: hasSets ? `مجموع ست‌های اصلی ۷ روز اخیر${avgDailySteps != null ? ` · میانگین ${avgDailySteps} قدم` : ''}` : `میانگین روزانه در برابر هدف ${stepsGoal.toLocaleString('en-US')} قدم`, noteEn: hasSets ? `Completed working sets in last 7 days${avgDailySteps != null ? ` · ${avgDailySteps} avg steps` : ''}` : `Daily average vs ${stepsGoal.toLocaleString('en-US')} step goal` },
    ],
    levers: [
      { id: 'load_balance', titleFa: 'نگه‌داشتن فشار حرکات در محدودهٔ بهینه', titleEn: 'Keep movement load balanced', points: 6, whyFa: overloaded ? 'نسبت بار بالاست؛ دو روز سبک‌تر مانع فرسودگی و افت استقامت می‌شود.' : 'رشد تدریجی بار (نسبت ۰.۸ تا ۱.۳) بدون آسیب‌دیدگی ظرفیت را بالا می‌برد.', whyEn: 'Keeping acute:chronic load between 0.8–1.3 sustains adaptation safely.', color: '#0F9F7A' },
      { id: 'calorie_target', titleFa: 'رسیدن به هدف کالری‌سوزی روزانه', titleEn: 'Hit daily active calorie target', points: 5, whyFa: `هدف روزانهٔ شما ${calorieGoal} کیلوکالری فعال است؛ تداوم انرژی مصرفی پایهٔ استقامت را می‌سازد.`, whyEn: `Your daily target is ${calorieGoal} active kcal; consistency compounds endurance.`, color: '#F97316' },
      { id: 'active_days', titleFa: 'افزودن یک جلسه یا روز فعال بیشتر', titleEn: 'Add one more active day', points: 5, whyFa: `حتی ۳۰ دقیقه تمرین منظم یا رسیدن به ${stepsGoal.toLocaleString('en-US')} قدم تداوم استقامت را بالا می‌برد.`, whyEn: `Even 30 min of movement or hitting ${stepsGoal.toLocaleString('en-US')} steps builds endurance.`, color: '#41B0F1' },
      { id: 'sleep_adapt', titleFa: 'خواب بالای ۷ ساعت در شب‌های تمرین', titleEn: 'Sleep 7+ hours on training days', points: 4, whyFa: 'سازگاری عضلانی و بازسازی انرژی حین خواب اتفاق می‌افتد، نه حین تمرین.', whyEn: 'Muscular and energy adaptation happen overnight during sleep.', color: '#8B5BE8' },
    ],
    badges: [
      { id: 'stamina_sessions3', titleFa: 'سه جلسه در هفته', titleEn: '3 weekly sessions', requirementFa: 'ثبت ۳ جلسه تمرینی در ۷ روز اخیر', requirementEn: 'Log 3 sessions in the last 7 days', detailFa: 'تداوم حداقل سه جلسه در هفته ستون اصلی ساخت استقامت است.', detailEn: 'Three sessions a week anchors sustainable endurance gains.', progress: clamp(weeklySessions / 3, 0, 1), earned: weeklySessions >= 3, color: '#8B5BE8', icon: 'dumbbell' },
      { id: 'stamina_burn_goal', titleFa: 'کورهٔ انرژی', titleEn: 'Calorie engine', requirementFa: `میانگین روزانه بالای ${calorieGoal} کالری فعال`, requirementEn: `Avg above ${calorieGoal} active kcal/day`, detailFa: 'رسیدن به میانگین کالری فعال هدف، استقامت متابولیک را تقویت می‌کند.', detailEn: 'Meeting your daily active burn target builds metabolic endurance.', progress: avgDailyCalories != null ? clamp(avgDailyCalories / calorieGoal, 0, 1) : 0, earned: avgDailyCalories != null && avgDailyCalories >= calorieGoal, color: '#F97316', icon: 'flame' },
      { id: 'stamina_optimal_load', titleFa: 'تعادل فشار', titleEn: 'Balanced load', requirementFa: 'نسبت بار حاد به مزمن بین ۰.۸ تا ۱.۳', requirementEn: 'ACWR between 0.8 and 1.3', detailFa: 'رعایت تعادل فشار حرکات باعث رشد بدون خستگی مزمن می‌شود.', detailEn: 'Balanced load drives progress without overtraining.', progress: acwr != null ? (loadState.status === 'optimal' ? 1 : 0.5) : 0, earned: loadState.status === 'optimal', color: '#0F9F7A', icon: 'gauge' },
      { id: 'stamina_minutes150', titleFa: '۱۵۰ دقیقه حرکت', titleEn: '150 active minutes', requirementFa: 'ثبت حداقل ۱۵۰ دقیقه تمرین هفتگی', requirementEn: 'At least 150 training minutes this week', detailFa: '۱۵۰ دقیقه فعالیت هفتگی استاندارد جهانی برای سلامت قلب و استقامت است.', detailEn: '150 active weekly minutes supports cardiovascular endurance.', progress: clamp(weeklyMinutes / 150, 0, 1), earned: weeklyMinutes >= 150, color: '#41B0F1', icon: 'timer' },
      { id: 'stamina_sets20', titleFa: '۲۰ ست موثر', titleEn: '20 hard sets', requirementFa: 'انجام ۲۰ ست اصلی در ۷ روز اخیر', requirementEn: 'Complete 20 working sets in 7 days', detailFa: 'ثبت ست‌های موثر نشان‌دهندهٔ استقامت عضلانی و تحمل حجم تمرین است.', detailEn: 'Completed hard sets reflect muscular endurance and work capacity.', progress: clamp(weeklyHardSets / 20, 0, 1), earned: weeklyHardSets >= 20, color: '#12A594', icon: 'bolt' },
      { id: 'stamina_active5', titleFa: 'پنج روز پویا', titleEn: '5 active days', requirementFa: 'فعالیت موثر در ۵ روز از ۷ روز اخیر', requirementEn: 'Meaningful activity on 5 of 7 days', detailFa: 'پخش فعالیت در طول هفته راندمان انرژی را بهتر از یک روز سنگین بالا می‌برد.', detailEn: 'Spreading movement across the week beats cramming volume into one day.', progress: clamp(activeDays7 / 5, 0, 1), earned: activeDays7 >= 5, color: '#FFB71B', icon: 'calendar' },
    ],
    ceiling: {
      overloaded,
      maxMinutes: overloaded ? 35 : (acwr != null && acwr < 0.8 ? 60 : 55),
      targetZoneFa: overloaded ? 'سبک / ریکاوری' : 'متوسط تا نسبتا سنگین',
      targetZoneEn: overloaded ? 'Light / recovery' : 'Moderate–hard',
      rpeCeiling: overloaded ? 5 : 7,
      calorieTarget: calorieGoal,
      noteFa: overloaded ? `نسبت فشار حرکات به ${acwr} رسیده است؛ امروز شدت را سبک‌تر نگه دار تا خستگی انباشته نشود.` : avgDailyCalories != null ? `با میانگین کالری‌سوزی ${avgDailyCalories} در روز، بدنت برای تمرین متعادل آماده است.` : 'با ثبت تمرین‌ها و کالری‌سوزی روزانه، سقف فشار هوشمندانه تنظیم می‌شود.',
      noteEn: overloaded ? `Movement load ratio is ${acwr}; keep today lighter to avoid accumulated fatigue.` : avgDailyCalories != null ? `At ${avgDailyCalories} avg active kcal/day, you are paced for balanced training.` : 'Log workouts and daily active calories to unlock personalized load ceilings.',
    },
    growthSeries: { kind: 'load', unit: 'بار تمرینی', points: last7.map(d => ({ date: d.date, value: d.load })), delta: loadDelta },
    weekSeries: last7,
    dailySeries28: dailySeries,
  }
}
