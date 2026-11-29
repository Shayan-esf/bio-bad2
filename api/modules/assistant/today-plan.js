const TODAY_PLAN_REQUESTS = [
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

  const sessions = routines.map(routine => {
    const exercises = Array.isArray(routine?.exercises) ? routine.exercises : [];
    const lines = exercises.filter(Boolean).map(exercise => {
      const { id, name, sets, reps, weight, min, sec } = exercise;
      const details = [
        sets ? `${sets} ست` : null,
        min ? `${min} دقیقه` : sec ? `${sec} ثانیه` : reps ? `${reps} تکرار` : null,
        weight > 0 && context.weightUnit ? `${weight} ${context.weightUnit}` : null,
      ].filter(Boolean).join('، ');
      return `• ${name || id || 'حرکت بدون نام'}${details ? ` (${details})` : ''}`;
    });
    const heading = `**${routine?.name || 'جلسهٔ بدون نام'}**`;
    return [heading, ...(lines.length ? lines : ['هنوز حرکتی برای این جلسه ثبت نشده است.'])].join('\n');
  });
  return { ...result, reply: ['طبق تقویم تمرین بیوپاد، برنامهٔ امروزت این است.', ...sessions].join('\n\n') };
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
