const TODAY_PLAN_REQUESTS = [
  /^(?:تحلیل (?:برنامه(?: تمرینی)?|تمرین) امروز(?:م| من)?|(?:برنامه(?: تمرینی)?|تمرین) امروز(?:م| من)? (?:رو|را) تحلیل کن)$/,
  /^امروز (?:چه (?:برنامه(?: ای)?|تمرین(?:ی)?) دارم|چی تمرین دارم|تمرین دارم|(?:برنامم|برنامه ام|تمرینم) چیه)$/,
  /^(?:برنامه(?: تمرینی| ورزشی)?|تمرین|روتین) امروز(?:م| من)?(?: چیه| چیست| (?:رو|را) (?:بگو|نشون بده|نشان بده))?$/,
  /^(?:what(?:'s| is) (?:my|on my) (?:workout|training|schedule)(?: plan)? (?:for )?today|(?:my )?(?:workout|training plan) (?:for )?today)$/,
];

export function isTodayPlanRequest(message) {
  const query = String(message || '').toLowerCase()
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ')
    .replace(/[؟?!،.]/g, '').replace(/\s+/g, ' ').trim();
  return TODAY_PLAN_REQUESTS.some(pattern => pattern.test(query));
}

/** Answer direct calendar lookups from the app's resolved daily schedule. */
export function answerTodayPlan(message, context = {}) {
  if (!isTodayPlanRequest(message)) return null;

  const plan = context.workoutPlan;
  const routines = Array.isArray(plan?.todayRoutines)
    ? plan.todayRoutines
    : plan?.todayRoutine ? [plan.todayRoutine] : null;
  const result = {
    provider: 'saved-plan',
    isLiveLlm: false,
    metrics: [],
    exercises: [],
    suggestions: [],
    action: { label: 'مشاهده برنامه تمرین', route: '/plan' },
  };
  if (!routines) return { ...result, reply: 'در حال حاضر برنامهٔ ثبت‌شدهٔ امروز در دسترسم نیست.' };
  if (!routines.length) return { ...result, reply: 'برای امروز جلسهٔ تمرینی در تقویم بیوپاد ثبت نشده است.' };

  const analysis = [];
  const allMovements = routines.flatMap(routine =>
    (Array.isArray(routine?.exercises) ? routine.exercises : []).filter(Boolean).map(exercise => ({ routine, exercise }))
  );
  const totalMovements = allMovements.length;
  const prescribedMovements = allMovements.filter(({ exercise }) =>
    Number(exercise.sets) > 0 && (Number(exercise.reps) > 0 || Number(exercise.min) > 0 || Number(exercise.sec) > 0)
  ).length;
  const withHistory = allMovements.filter(({ exercise }) => Number(exercise.comparison?.sets) > 0).length;
  const setTotal = allMovements.reduce((sum, { exercise }) => sum + (Number(exercise.sets) || 0), 0);
  const prescriptionCoverage = totalMovements ? Math.round((prescribedMovements / totalMovements) * 100) : 0;
  const historyCoverage = totalMovements ? Math.round((withHistory / totalMovements) * 100) : 0;
  // This score describes data coverage only; it is not a medical or training-quality rating.
  const score = totalMovements ? Math.round(prescriptionCoverage * 0.65 + historyCoverage * 0.35) : 0;
  const sessions = routines.map(routine => {
    const exercises = Array.isArray(routine?.exercises) ? routine.exercises : [];
    const movements = exercises.filter(Boolean);
    const heading = routine?.name || 'جلسهٔ بدون نام';
    if (movements.length) {
      const comparable = movements.filter(exercise => exercise.comparison?.sets > 0);
      const focus = comparable.find(exercise => exercise.comparison.met < exercise.comparison.sets) || comparable[0];
      const missing = movements.filter(exercise => !(exercise.sets && (exercise.reps || exercise.min || exercise.sec)));
      if (focus) {
        const { date, target, sets, met } = focus.comparison;
        const advice = met < sets
          ? 'امروز اول رسیدن به کف تکرار در همین وزنه را بررسی کن.'
          : 'امروز بررسی کن که می‌توانی همین نتیجه را در ست‌های برنامه تکرار کنی.';
        analysis.push(`• «${heading}»: در آخرین اجرای ثبت‌شدهٔ «${focus.name || focus.id}»${date ? ` (${date})` : ''}، ${met} از ${sets} ست با وزنهٔ برنامه به هدفِ حداقل ${target} تکرار رسید. ${advice}`);
      } else {
        analysis.push(`• «${heading}»: ${movements.length} حرکت در برنامه است. برای مقایسهٔ تکرار در وزنهٔ امروز، سابقهٔ هم‌وزنه در همین جلسه در دسترس نیست. ثبت نتیجهٔ ست‌های کاری امروز، مبنای مقایسهٔ دفعهٔ بعد است.`);
      }
      if (missing.length) {
        const first = missing[0];
        analysis.push(`• برای ${missing.length} حرکتِ «${heading}» هدف کامل ثبت نشده، از جمله «${first.name || first.id || 'حرکت بدون نام'}». تعداد ست و هدف تکرار یا زمان را در برنامه بررسی کن.`);
      }
    }
    const lines = movements.map(exercise => {
      const { id, name, sets, reps, weight, min, sec } = exercise;
      const details = [
        sets ? `${sets} ست` : null,
        min ? `${min} دقیقه` : sec ? `${sec} ثانیه` : reps ? `${reps} تکرار` : null,
        weight > 0 && context.weightUnit ? `${weight} ${context.weightUnit}` : null,
      ].filter(Boolean).join('، ');
      return `• ${name || id || 'حرکت بدون نام'}${details ? ` (${details})` : ''}`;
    });
    return [`**${heading}**`, ...(lines.length ? lines : ['هنوز حرکتی برای این جلسه ثبت نشده است.'])].join('\n');
  });
  const summary = analysis.length ? `**تحلیل تمرین امروز از تقویم و سوابق بیوپاد**\n${analysis.join('\n')}` : null;
  return {
    ...result,
    workoutAnalysis: {
      title: 'تحلیل برنامه امروز',
      score,
      scoreLabel: 'امتیاز پوشش داده‌ها',
      scoreBasis: 'فرمول: ۶۵٪ کامل‌بودن نسخه حرکات + ۳۵٪ پوشش سابقه قابل مقایسه. این امتیاز کیفیت تمرین یا نتیجه پزشکی را ارزیابی نمی‌کند.',
      stats: [
        { label: 'جلسه', value: routines.length },
        { label: 'حرکت', value: totalMovements },
        { label: 'ست برنامه‌ریزی‌شده', value: setTotal },
        { label: 'نسخه کامل', value: `${prescriptionCoverage}%` },
        { label: 'دارای سابقه', value: `${historyCoverage}%` },
      ],
      coverage: [
        { label: 'حرکات دارای ست و تکرار/زمان', value: prescriptionCoverage },
        { label: 'حرکات دارای سابقه', value: historyCoverage },
      ],
      sessions: routines.map(routine => ({
        name: routine?.name || 'جلسه تمرینی',
        exercises: (Array.isArray(routine?.exercises) ? routine.exercises : []).filter(Boolean).map(exercise => ({
          name: exercise.name || exercise.id || 'حرکت',
          sets: Number(exercise.sets) || null,
          reps: Number(exercise.reps) || null,
          min: Number(exercise.min) || null,
          sec: Number(exercise.sec) || null,
          weight: Number(exercise.weight) || null,
          weightUnit: context.weightUnit || null,
          comparison: exercise.comparison ? {
            date: exercise.comparison.date || null,
            sets: Number(exercise.comparison.sets) || 0,
            met: Number(exercise.comparison.met) || 0,
            target: exercise.comparison.target || null,
          } : null,
        })),
      })),
      findings: analysis,
    },
    suggestions: analysis.length ? ['آخرین ست‌های ثبت‌شده برای حرکات تمرین امروز را نشان بده.', 'برای یکی از حرکات امروز جایگزین می‌خواهم'] : [],
    reply: [summary, 'طبق تقویم تمرین بیوپاد، برنامهٔ امروزت این است.', ...sessions].filter(Boolean).join('\n\n'),
  };
}

/** Summarize only the completed sets supplied by the device. */
export function summarizeRecordedWorkout(workout, unit) {
  const result = { metrics: [], exercises: [], suggestions: [], action: null };
  if (!workout) return { ...result, reply: 'جلسهٔ تکمیل‌شده‌ای برای این درخواست در دسترس نیست.' };
  const lines = (Array.isArray(workout.topExercises) ? workout.topExercises : [])
    .filter(exercise => exercise?.name && Number.isFinite(exercise.sets))
    .map(exercise => {
      const load = exercise.bestWeight > 0 && unit ? `، وزنهٔ ثبت‌شده ${exercise.bestWeight} ${unit}` : '';
      return `• ${exercise.name}: ${exercise.sets} ست ثبت‌شده${load}`;
    });
  const name = workout.name || 'جلسهٔ تمرین';
  const date = workout.date ? ` در ${workout.date}` : '';
  return { ...result, reply: [`طبق تاریخچهٔ بیوپاد، «${name}»${date} ثبت شده است.`, ...lines].join('\n') };
}
