/* Endurance tiers, factors, levers, badges & ceiling helpers for Stamina Engine.
 * Derived strictly from real data BioPad collects: movement load (ACWR), active calories,
 * training minutes/frequency, hard sets, and daily steps. Zero VO2max dependency.
 */

export function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

export function round1(n) {
  return Math.round(n * 10) / 10;
}

/** 5 score-based endurance tiers derived from real training & calorie history. */
export function staminaBandsFor() {
  return [
    { id: 'elite', labelFa: 'نخبه تمرینی', labelEn: 'Peak endurance', min: 85, rangeFa: '۸۵ تا ۱۰۰', rangeEn: '85–100', color: '#12A594' },
    { id: 'excellent', labelFa: 'آمادگی عالی', labelEn: 'Excellent', min: 70, rangeFa: '۷۰ تا ۸۴', rangeEn: '70–84', color: '#0F9F7A' },
    { id: 'good', labelFa: 'پایهٔ خوب', labelEn: 'Solid base', min: 55, rangeFa: '۵۵ تا ۶۹', rangeEn: '55–69', color: '#41B0F1' },
    { id: 'fair', labelFa: 'در حال رشد', labelEn: 'Building', min: 40, rangeFa: '۴۰ تا ۵۴', rangeEn: '40–54', color: '#FFB71B' },
    { id: 'low', labelFa: 'شروع مسیر', labelEn: 'Starting out', min: 0, rangeFa: 'زیر ۴۰', rangeEn: '< 40', color: '#E5484D' },
  ];
}

export function classifyBandIndex(score, bands) {
  if (score == null) return null;
  const idx = bands.findIndex(b => score >= b.min);
  return idx >= 0 ? idx : bands.length - 1;
}

export function evaluateLoadStatus(ratio) {
  if (ratio == null) return { status: 'unknown', labelFa: 'سابقه ناکافی', labelEn: 'Insufficient history', color: '#94A3B8' };
  if (ratio < 0.8) return { status: 'underload', labelFa: 'کم‌باری', labelEn: 'Underload', color: '#41B0F1' };
  if (ratio > 1.3) return { status: 'overload', labelFa: 'پرباری و فشار بالا', labelEn: 'Overload', color: '#E5484D' };
  return { status: 'optimal', labelFa: 'محدودهٔ بهینه', labelEn: 'Optimal zone', color: '#0F9F7A' };
}

export function buildStaminaFactors({
  acwr, acuteLoad, loadScore, loadState, weeklyHardSets,
  avgDailyCalories, weeklyCalories, calorieScore, calorieGoal,
  loadDaysWithData, weeklyMinutes, consistencyScore, weeklySessions, activeDays7,
  capacityScore, avgDailySteps, stepsGoal,
}) {
  const hasSets = weeklyHardSets > 0;
  return [
    {
      id: 'training_load',
      titleFa: 'فشار حرکات (بار حاد/مزمن)',
      titleEn: 'Movement load (ACWR)',
      value: acwr != null ? String(acwr) : (acuteLoad != null ? String(acuteLoad) : null),
      unitFa: acwr != null ? 'نسبت' : 'بار/روز',
      unitEn: acwr != null ? 'ratio' : 'load/day',
      share: loadScore != null ? round1(loadScore / 100) : 0,
      score: loadScore,
      good: loadState.status === 'optimal',
      noteFa: acwr != null ? `${loadState.labelFa} · بار حاد ${acuteLoad} در روز` : 'برای نسبت ACWR حداقل ۷ روز سابقه لازم است',
      noteEn: acwr != null ? `${loadState.labelEn} · acute load ${acuteLoad}/day` : 'Needs 7 days of activity history',
    },
    {
      id: 'calorie_burn',
      titleFa: 'کالری‌سوزی فعال',
      titleEn: 'Active calorie burn',
      value: avgDailyCalories != null ? String(avgDailyCalories) : null,
      unitFa: 'کالری/روز',
      unitEn: 'kcal/day',
      share: calorieScore != null ? round1(calorieScore / 100) : 0,
      score: calorieScore,
      good: avgDailyCalories != null && avgDailyCalories >= calorieGoal * 0.7,
      noteFa: weeklyCalories != null ? `مجموع ۷ روز: ${weeklyCalories.toLocaleString('en-US')} کیلوکالری` : 'هنوز کالری فعالی ثبت نشده',
      noteEn: weeklyCalories != null ? `7-day total: ${weeklyCalories.toLocaleString('en-US')} kcal` : 'No active burn logged yet',
    },
    {
      id: 'aerobic_consistency',
      titleFa: 'تداوم و حجم حرکت',
      titleEn: 'Consistency & volume',
      value: loadDaysWithData > 0 ? String(weeklyMinutes) : null,
      unitFa: 'دقیقه/هفته',
      unitEn: 'min/wk',
      share: consistencyScore != null ? round1(consistencyScore / 100) : 0,
      score: consistencyScore,
      good: consistencyScore != null && consistencyScore >= 60,
      noteFa: `${weeklySessions} جلسه و ${activeDays7} روز فعال در هفته`,
      noteEn: `${weeklySessions} sessions · ${activeDays7} active days`,
    },
    {
      id: 'work_capacity',
      titleFa: hasSets ? 'ظرفیت کاری و ست‌های موثر' : 'تحرک روزانه و گام‌ها',
      titleEn: hasSets ? 'Work capacity & hard sets' : 'Daily step capacity',
      value: hasSets ? String(weeklyHardSets) : (avgDailySteps != null ? String(avgDailySteps) : null),
      unitFa: hasSets ? 'ست موثر' : 'قدم/روز',
      unitEn: hasSets ? 'hard sets' : 'steps/day',
      share: capacityScore != null ? round1(capacityScore / 100) : 0,
      score: capacityScore,
      good: capacityScore != null && capacityScore >= 60,
      noteFa: hasSets
        ? `مجموع ست‌های اصلی ۷ روز اخیر${avgDailySteps != null ? ` · میانگین ${avgDailySteps} قدم` : ''}`
        : `میانگین روزانه در برابر هدف ${stepsGoal.toLocaleString('en-US')} قدم`,
      noteEn: hasSets
        ? `Completed working sets in last 7 days${avgDailySteps != null ? ` · ${avgDailySteps} avg steps` : ''}`
        : `Daily average vs ${stepsGoal.toLocaleString('en-US')} step goal`,
    },
  ];
}

export function buildStaminaLevers({ acwr, calorieGoal, stepsGoal }) {
  return [
    {
      id: 'load_balance',
      titleFa: 'نگه‌داشتن فشار حرکات در محدودهٔ بهینه',
      titleEn: 'Keep movement load balanced',
      points: 6,
      whyFa: acwr != null && acwr > 1.3
        ? 'نسبت بار بالاست؛ دو روز سبک‌تر مانع فرسودگی و افت استقامت می‌شود.'
        : 'رشد تدریجی بار (نسبت ۰.۸ تا ۱.۳) بدون آسیب‌دیدگی ظرفیت را بالا می‌برد.',
      whyEn: 'Keeping acute:chronic load between 0.8–1.3 sustains adaptation safely.',
      color: '#0F9F7A',
    },
    {
      id: 'calorie_target',
      titleFa: 'رسیدن به هدف کالری‌سوزی روزانه',
      titleEn: 'Hit daily active calorie target',
      points: 5,
      whyFa: `هدف روزانهٔ شما ${calorieGoal} کیلوکالری فعال است؛ تداوم انرژی مصرفی پایهٔ استقامت را می‌سازد.`,
      whyEn: `Your daily target is ${calorieGoal} active kcal; consistency compounds endurance.`,
      color: '#F97316',
    },
    {
      id: 'active_days',
      titleFa: 'افزودن یک جلسه یا روز فعال بیشتر',
      titleEn: 'Add one more active day',
      points: 5,
      whyFa: `حتی ۳۰ دقیقه تمرین منظم یا رسیدن به ${stepsGoal.toLocaleString('en-US')} قدم تداوم استقامت را بالا می‌برد.`,
      whyEn: `Even 30 min of movement or hitting ${stepsGoal.toLocaleString('en-US')} steps builds endurance.`,
      color: '#41B0F1',
    },
    {
      id: 'sleep_adapt',
      titleFa: 'خواب بالای ۷ ساعت در شب‌های تمرین',
      titleEn: 'Sleep 7+ hours on training days',
      points: 4,
      whyFa: 'سازگاری عضلانی و بازسازی انرژی حین خواب اتفاق می‌افتد، نه حین تمرین.',
      whyEn: 'Muscular and energy adaptation happen overnight during sleep.',
      color: '#8B5BE8',
    },
  ];
}

export function buildStaminaBadges({ weeklySessions, avgDailyCalories, calorieGoal, acwr, loadState, weeklyMinutes, weeklyHardSets, activeDays7 }) {
  return [
    {
      id: 'stamina_sessions3',
      titleFa: 'سه جلسه در هفته',
      titleEn: '3 weekly sessions',
      requirementFa: 'ثبت ۳ جلسه تمرینی در ۷ روز اخیر',
      requirementEn: 'Log 3 sessions in the last 7 days',
      detailFa: 'تداوم حداقل سه جلسه در هفته ستون اصلی ساخت استقامت است.',
      detailEn: 'Three sessions a week anchors sustainable endurance gains.',
      progress: clamp(weeklySessions / 3, 0, 1),
      earned: weeklySessions >= 3,
      color: '#8B5BE8',
      icon: 'dumbbell',
    },
    {
      id: 'stamina_burn_goal',
      titleFa: 'کورهٔ انرژی',
      titleEn: 'Calorie engine',
      requirementFa: `میانگین روزانه بالای ${calorieGoal} کالری فعال`,
      requirementEn: `Avg above ${calorieGoal} active kcal/day`,
      detailFa: 'رسیدن به میانگین کالری فعال هدف، استقامت متابولیک را تقویت می‌کند.',
      detailEn: 'Meeting your daily active burn target builds metabolic endurance.',
      progress: avgDailyCalories != null ? clamp(avgDailyCalories / calorieGoal, 0, 1) : 0,
      earned: avgDailyCalories != null && avgDailyCalories >= calorieGoal,
      color: '#F97316',
      icon: 'flame',
    },
    {
      id: 'stamina_optimal_load',
      titleFa: 'تعادل فشار',
      titleEn: 'Balanced load',
      requirementFa: 'نسبت بار حاد به مزمن بین ۰.۸ تا ۱.۳',
      requirementEn: 'ACWR between 0.8 and 1.3',
      detailFa: 'رعایت تعادل فشار حرکات باعث رشد بدون خستگی مزمن می‌شود.',
      detailEn: 'Balanced load drives progress without overtraining.',
      progress: acwr != null ? (loadState.status === 'optimal' ? 1 : 0.5) : 0,
      earned: loadState.status === 'optimal',
      color: '#0F9F7A',
      icon: 'gauge',
    },
    {
      id: 'stamina_minutes150',
      titleFa: '۱۵۰ دقیقه حرکت',
      titleEn: '150 active minutes',
      requirementFa: 'ثبت حداقل ۱۵۰ دقیقه تمرین هفتگی',
      requirementEn: 'At least 150 training minutes this week',
      detailFa: '۱۵۰ دقیقه فعالیت هفتگی استاندارد جهانی برای سلامت قلب و استقامت است.',
      detailEn: '150 active weekly minutes supports cardiovascular endurance.',
      progress: clamp(weeklyMinutes / 150, 0, 1),
      earned: weeklyMinutes >= 150,
      color: '#41B0F1',
      icon: 'timer',
    },
    {
      id: 'stamina_sets20',
      titleFa: '۲۰ ست موثر',
      titleEn: '20 hard sets',
      requirementFa: 'انجام ۲۰ ست اصلی در ۷ روز اخیر',
      requirementEn: 'Complete 20 working sets in 7 days',
      detailFa: 'ثبت ست‌های موثر نشان‌دهندهٔ استقامت عضلانی و تحمل حجم تمرین است.',
      detailEn: 'Completed hard sets reflect muscular endurance and work capacity.',
      progress: clamp(weeklyHardSets / 20, 0, 1),
      earned: weeklyHardSets >= 20,
      color: '#12A594',
      icon: 'bolt',
    },
    {
      id: 'stamina_active5',
      titleFa: 'پنج روز پویا',
      titleEn: '5 active days',
      requirementFa: 'فعالیت موثر در ۵ روز از ۷ روز اخیر',
      requirementEn: 'Meaningful activity on 5 of 7 days',
      detailFa: 'پخش فعالیت در طول هفته راندمان انرژی را بهتر از یک روز سنگین بالا می‌برد.',
      detailEn: 'Spreading movement across the week beats cramming volume into one day.',
      progress: clamp(activeDays7 / 5, 0, 1),
      earned: activeDays7 >= 5,
      color: '#FFB71B',
      icon: 'calendar',
    },
  ];
}

export function buildStaminaCeiling({ acwr, avgDailyCalories, calorieGoal }) {
  const overloaded = acwr != null && acwr > 1.3;
  return {
    overloaded,
    maxMinutes: overloaded ? 35 : (acwr != null && acwr < 0.8 ? 60 : 55),
    targetZoneFa: overloaded ? 'سبک / ریکاوری' : 'متوسط تا نسبتا سنگین',
    targetZoneEn: overloaded ? 'Light / recovery' : 'Moderate–hard',
    rpeCeiling: overloaded ? 5 : 7,
    calorieTarget: calorieGoal,
    noteFa: overloaded
      ? `نسبت فشار حرکات به ${acwr} رسیده است؛ امروز شدت را سبک‌تر نگه دار تا خستگی انباشته نشود.`
      : avgDailyCalories != null
        ? `با میانگین کالری‌سوزی ${avgDailyCalories} در روز، بدنت برای تمرین متعادل آماده است.`
        : 'با ثبت تمرین‌ها و کالری‌سوزی روزانه، سقف فشار هوشمندانه تنظیم می‌شود.',
    noteEn: overloaded
      ? `Movement load ratio is ${acwr}; keep today lighter to avoid accumulated fatigue.`
      : avgDailyCalories != null
        ? `At ${avgDailyCalories} avg active kcal/day, you are paced for balanced training.`
        : 'Log workouts and daily active calories to unlock personalized load ceilings.',
  };
}
