import { todayISO } from '../i18n/format.js'
import { toPersianDigits } from '../i18n/persian-date.js'
import { bestWeightFor } from '../history/history.js'
import {
  calcCaffeineDaySummary,
  calcCaffeineCutoff,
  DEFAULT_CAFFEINE_SETTINGS,
} from '../caffeine/caffeine.js'

/**
 * Normalized badge object shape:
 * {
 *   id: string,
 *   title: string,
 *   requirement: string,
 *   detail: string,
 *   icon: string,
 *   color: string, // hex or css color
 *   progress: number, // 0 to 1
 *   earned: boolean,
 *   earnedAt?: string,
 *   currentValue?: number,
 *   targetValue?: number,
 *   unit?: string
 * }
 */

// -----------------------------------------------------------------------------
// 1. Weight Loss Badges
// -----------------------------------------------------------------------------
export function evaluateWeightBadges(S) {
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const first = hasData ? list[0] : null
  const latest = hasData ? list[list.length - 1] : null
  const targetW = S?.targetW ? Number(S.targetW) : null

  const daysLogged = list.length
  const totalLost = (first && latest && first.w > latest.w) ? Math.round((first.w - latest.w) * 10) / 10 : 0
  const isTargetAchieved = targetW && latest && latest.w <= targetW

  const currentScopeBadges = [
    {
      id: 'weight_log_7',
      title: 'استمرار ۷ روزه وزن',
      requirement: 'ثبت ۷ روز وزن در برنامه',
      detail: 'پایش هفتگی نوسانات مایعات و چربی بدن، انحرافات مقطعی را فیلتر می‌کند.',
      icon: 'scale',
      color: '#0284C7',
      progress: Math.min(1, daysLogged / 7),
      earned: daysLogged >= 7,
      earnedAt: daysLogged >= 7 ? 'ثبت‌شده' : null,
      currentValue: daysLogged,
      targetValue: 7,
      unit: 'روز',
    },
    {
      id: 'weight_log_30',
      title: 'عادت طلایی ۳۰ روزه',
      requirement: 'ثبت ۳۰ رکورد وزن در تاریخچه',
      detail: 'تبدیل توزین صبحگاهی ناشتا به یک عادت تثبیت‌شده و پایدار.',
      icon: 'sparkles',
      color: '#8B5CF6',
      progress: Math.min(1, daysLogged / 30),
      earned: daysLogged >= 30,
      earnedAt: daysLogged >= 30 ? 'ثبت‌شده' : null,
      currentValue: daysLogged,
      targetValue: 30,
      unit: 'روز',
    },
    {
      id: 'weight_target_reached',
      title: 'رسیدن به وزن هدف',
      requirement: targetW ? `رسیدن به مرز ${toPersianDigits(targetW)} کیلوگرم` : 'تنظیم و لمس وزن هدف',
      detail: 'مهم‌ترین دستاورد ترکیب بدنی و اجرای دقیق کالری دریافتی.',
      icon: 'trophy',
      color: '#10B981',
      progress: isTargetAchieved ? 1 : (first && targetW && first.w !== targetW ? Math.max(0, Math.min(1, (first.w - latest.w) / (first.w - targetW))) : 0),
      earned: !!isTargetAchieved,
      earnedAt: isTargetAchieved ? 'محقق شد' : null,
    },
  ]

  const milestoneScopeBadges = [
    {
      id: 'weight_drop_1kg',
      title: 'نخستین پیروزی (۱ کیلو)',
      requirement: 'کاهش ۱ کیلوگرم وزن ثبت‌شده',
      detail: 'شروع روند تجزیه گلیکوژن مازاد و فعال‌سازی اکسیداسیون چربی.',
      icon: 'flame',
      color: '#F97316',
      progress: Math.min(1, totalLost / 1),
      earned: totalLost >= 1,
      earnedAt: totalLost >= 1 ? 'کسب شد' : null,
    },
    {
      id: 'weight_drop_3kg',
      title: 'تغییر محسوس (۳ کیلو)',
      requirement: 'کاهش ۳ کیلوگرم از وزن اولیه',
      detail: 'تغییر فرم لباس‌ها، کاهش فشار روی مفاصل زانو و بهبود چشمگیر حساسیت انسولینی.',
      icon: 'chartLine',
      color: '#06B6D4',
      progress: Math.min(1, totalLost / 3),
      earned: totalLost >= 3,
      earnedAt: totalLost >= 3 ? 'کسب شد' : null,
    },
    {
      id: 'weight_drop_5kg',
      title: 'جهش پولادین (۵ کیلو)',
      requirement: 'کاهش ۵ کیلوگرم وزن خالص',
      detail: 'ارتقای مشهود VO2max، کاهش ویسکوزیته خون و کاهش بافت چربی احشایی.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, totalLost / 5),
      earned: totalLost >= 5,
      earnedAt: totalLost >= 5 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'روند و پایش', badges: currentScopeBadges },
    { label: 'نقاط عطف وزن', badges: milestoneScopeBadges },
  ]
}

// -----------------------------------------------------------------------------
// 2. Hydration Badges
// -----------------------------------------------------------------------------
export function evaluateHydrationBadges(S, dateIso = todayISO()) {
  const hydState = S?.hydration || {}
  const dayLog = hydState.logs?.[dateIso] || {}
  const target = hydState.dailyTargetMl || 2500
  const todayTotal = (dayLog.entries || []).reduce((acc, e) => acc + (Number(e.amountMl) || 0), 0)
  const intraTotal = (dayLog.entries || []).filter(e => e.type === 'intra_workout').reduce((acc, e) => acc + (Number(e.amountMl) || 0), 0)

  // Count past days reaching target
  const allLogs = Object.values(hydState.logs || {})
  const daysReachedTarget = allLogs.filter(d => {
    const sum = (d.entries || []).reduce((acc, e) => acc + (Number(e.amountMl) || 0), 0)
    return sum >= target
  }).length

  const todayBadges = [
    {
      id: 'water_target_100',
      title: 'سیراب کامل روزانه',
      requirement: `نوشیدن ۱۰۰٪ آب تارگت (${toPersianDigits(target)} میلی‌لیتر)`,
      detail: 'حفظ حجم پلاسما، انتقال ریزمغذی‌ها و دفع بهینه اسید لاکتیک عضلانی.',
      icon: 'drop',
      color: '#0284C7',
      progress: Math.min(1, todayTotal / target),
      earned: todayTotal >= target,
      earnedAt: todayTotal >= target ? 'امروز' : null,
      currentValue: todayTotal,
      targetValue: target,
      unit: 'ml',
    },
    {
      id: 'water_intra_workout',
      title: 'سوخت‌رسان حین تمرین',
      requirement: 'ثبت آب حین تمرین (حداقل ۵۰۰ میلی‌لیتر)',
      detail: 'پیشگیری از افت ۲ درصدی توان انقباضی عضله ناشی از کم‌آبی تمرینی.',
      icon: 'dumbbell',
      color: '#06B6D4',
      progress: Math.min(1, intraTotal / 500),
      earned: intraTotal >= 500,
      earnedAt: intraTotal >= 500 ? 'ثبت شد' : null,
      currentValue: intraTotal,
      targetValue: 500,
      unit: 'ml',
    },
    {
      id: 'water_electrolytes',
      title: 'تعادل الکترولیت',
      requirement: 'ثبت مصرف سدیم و املاح معدنی در روز',
      detail: 'جلوگیری از گرفتگی عضلات، بهبود پمپ سدیم-پتاسیم و هیدراتاسیون داخل سلولی.',
      icon: 'sparkles',
      color: '#8B5CF6',
      progress: dayLog.electrolyte ? 1 : 0,
      earned: !!dayLog.electrolyte,
      earnedAt: dayLog.electrolyte ? 'مصرف شد' : null,
    },
  ]

  const streakBadges = [
    {
      id: 'water_streak_3d',
      title: '۳ روز سیراب مستمر',
      requirement: 'تکمیل هدف آب در ۳ روز',
      detail: 'سم‌زدایی کلیوی و افزایش متابولیسم پایه به همراه ریکاوری سریع‌تر تاندون‌ها.',
      icon: 'flame',
      color: '#3B82F6',
      progress: Math.min(1, daysReachedTarget / 3),
      earned: daysReachedTarget >= 3,
      earnedAt: daysReachedTarget >= 3 ? 'کسب شد' : null,
    },
    {
      id: 'water_streak_7d',
      title: 'انضباط آبی ۱ هفته',
      requirement: 'تکمیل هدف روزانه در ۷ روز',
      detail: 'بهینه‌سازی کامل سنتز پروتئین عضلانی ناشی از هیدراتاسیون پایدار.',
      icon: 'shield',
      color: '#10B981',
      progress: Math.min(1, daysReachedTarget / 7),
      earned: daysReachedTarget >= 7,
      earnedAt: daysReachedTarget >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'water_master_30d',
      title: 'استاد هیدراتاسیون (۳۰ روز)',
      requirement: '۳۰ روز ثبت و دستیابی به تارگت',
      detail: 'ثبات فشار اسمزی خون و ماکزیمم عملکرد سیستم قلبی عروقی.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, daysReachedTarget / 30),
      earned: daysReachedTarget >= 30,
      earnedAt: daysReachedTarget >= 30 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'هدف امروز', badges: todayBadges },
    { label: 'زنجیره و استمرار', badges: streakBadges },
  ]
}

// -----------------------------------------------------------------------------
// 3. Nutrition & Supplements Badges
// -----------------------------------------------------------------------------
export function evaluateNutritionBadges(S, dateIso = todayISO()) {
  const nutritionState = S?.nutrition || {}
  const targets = nutritionState.targets || {}
  const dayLog = nutritionState.logs?.[dateIso] || {}
  const targetProtein = targets.proteinTarget || 140
  const targetCreatine = targets.creatineTarget || 5

  const proteinLogged = Number(dayLog.proteinTotal) || 0
  const creatineLogged = Number(dayLog.creatineTotal) || 0
  const vitaminsLogged = (dayLog.vitamins && Object.values(dayLog.vitamins).filter(Boolean).length) || 0

  const allLogs = Object.values(nutritionState.logs || {})
  const daysCreatineTaken = allLogs.filter(d => (Number(d.creatineTotal) || 0) >= targetCreatine).length
  const daysProteinReached = allLogs.filter(d => (Number(d.proteinTotal) || 0) >= targetProtein).length

  const todayBadges = [
    {
      id: 'protein_target_hit',
      title: 'سقف آنابولیک پروتئین',
      requirement: `دریافت ۱۰۰٪ تارگت پروتئین (${toPersianDigits(targetProtein)} گرم)`,
      detail: 'تحریک سیگنالینگ mTOR و تأمین زنجیره اسیدهای آمینه ضروری برای رشد عضلانی.',
      icon: 'dumbbell',
      color: '#10B981',
      progress: Math.min(1, proteinLogged / targetProtein),
      earned: proteinLogged >= targetProtein,
      earnedAt: proteinLogged >= targetProtein ? 'تکمیل شد' : null,
      currentValue: proteinLogged,
      targetValue: targetProtein,
      unit: 'g',
    },
    {
      id: 'creatine_logged',
      title: 'شارژ فسفاژن کراتین',
      requirement: `مصرف ${toPersianDigits(targetCreatine)} گرم کراتین مونوهیدرات`,
      detail: 'اشباع ذخایر فسفوکراتین عضلات جهت بازسازی ATP در تمرینات پرتوان بی‌هوازی.',
      icon: 'sparkles',
      color: '#8B5CF6',
      progress: Math.min(1, creatineLogged / targetCreatine),
      earned: creatineLogged >= targetCreatine,
      earnedAt: creatineLogged >= targetCreatine ? 'امروز' : null,
      currentValue: creatineLogged,
      targetValue: targetCreatine,
      unit: 'g',
    },
    {
      id: 'vitamins_taken',
      title: 'سپر ایمنی ویتامینی',
      requirement: 'ثبت و مصرف ویتامین‌های ضروری امروز',
      detail: 'کاهش استرس اکسیداتیو و بهبود عملکرد میتوکندریایی با ریزمغذی‌ها.',
      icon: 'shield',
      color: '#0284C7',
      progress: Math.min(1, vitaminsLogged / 3),
      earned: vitaminsLogged >= 3,
      earnedAt: vitaminsLogged >= 3 ? 'کسب شد' : null,
    },
  ]

  const streakBadges = [
    {
      id: 'creatine_saturation_20',
      title: 'اشباع کامل کراتین (۲۰ روز)',
      requirement: '۲۰ روز مداوم مصرف کراتین',
      detail: 'رسیدن به حداکثر غلظت کراتین درون‌عضلانی و افزایش ۲ الی ۴ درصدی توان بیشینه.',
      icon: 'flame',
      color: '#EC4899',
      progress: Math.min(1, daysCreatineTaken / 20),
      earned: daysCreatineTaken >= 20,
      earnedAt: daysCreatineTaken >= 20 ? 'کسب شد' : null,
    },
    {
      id: 'protein_streak_7d',
      title: 'انضباط پروتئین (۷ روز)',
      requirement: 'تکمیل هدف پروتئین در ۷ روز پیاپی',
      detail: 'حفظ تراز مثبت نیتروژن در کل هفته و بهینه‌سازی فرآیند هایپرتروفی.',
      icon: 'trophy',
      color: '#EAB308',
      progress: Math.min(1, daysProteinReached / 7),
      earned: daysProteinReached >= 7,
      earnedAt: daysProteinReached >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'supplement_master_30d',
      title: 'تعهد کامل تغذیه (۳۰ روز)',
      requirement: '۳۰ روز رعایت پروتئین و مکمل‌های ورزشی',
      detail: 'تثبیت محیط هورمونی بهینه، تقویت آنابولیسم و دستیابی به حداکثر چگالی عضلانی.',
      icon: 'crown',
      color: '#06B6D4',
      progress: Math.min(1, daysProteinReached / 30),
      earned: daysProteinReached >= 30,
      earnedAt: daysProteinReached >= 30 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'تغذیه امروز', badges: todayBadges },
    { label: 'استمرار مکمل‌ها', badges: streakBadges },
  ]
}

// -----------------------------------------------------------------------------
// 4. Recovery & CNS Readiness Badges
// -----------------------------------------------------------------------------
export function evaluateReadinessBadges(S, dateIso = todayISO()) {
  const readinessEntry = S?.readiness?.[dateIso] || {}
  const batteryPct = Number(readinessEntry.score) || 75
  const dayNotes = S?.dayNotes || {}
  const hasLoggedMood = !!dayNotes[dateIso]
  const loggedMoodDays = Object.keys(dayNotes).length

  const todayBadges = [
    {
      id: 'battery_charged_85',
      title: 'باتری سبز ریکاوری (+۸۵٪)',
      requirement: 'رسیدن شارژ آمادگی عصبی به بالای ۸۵٪',
      detail: 'آمادگی سیستم عصبی مرکزی (CNS) برای تحمل شدت‌های بالای بیشینه و جابجایی وزنه‌های سنگین.',
      icon: 'bolt',
      color: '#10B981',
      progress: Math.min(1, batteryPct / 85),
      earned: batteryPct >= 85,
      earnedAt: batteryPct >= 85 ? 'آماده رکورد' : null,
      currentValue: batteryPct,
      targetValue: 85,
      unit: '٪',
    },
    {
      id: 'mood_checkin_done',
      title: 'خودآگاهی بیومتریک',
      requirement: 'ثبت خوداظهاری مود و انرژی امروز',
      detail: 'کالیبراسیون داده‌های بدنی با درک شخصی از خستگی و آمادگی روانی.',
      icon: 'pencil',
      color: '#0284C7',
      progress: hasLoggedMood ? 1 : 0,
      earned: hasLoggedMood,
      earnedAt: hasLoggedMood ? 'ثبت شد' : null,
    },
    {
      id: 'active_recovery',
      title: 'ریکاوری هوشمند',
      requirement: 'مدیریت شدت تمرین در روزهای خستگی',
      detail: 'جلوگیری از سندرم تمرین‌زدگی (Overtraining) با استراحت هدفمند.',
      icon: 'heart',
      color: '#8B5CF6',
      progress: 1,
      earned: true,
      earnedAt: 'فعال',
    },
  ]

  const consistencyBadges = [
    {
      id: 'mood_consistency_7d',
      title: 'پایش مستمر خلق‌وخو (۷ روز)',
      requirement: 'ثبت یادداشت و مود در ۷ روز',
      detail: 'تشخیص الگوهای افت انرژی مرتبط با بار تمرین و خواب شبانه.',
      icon: 'shield',
      color: '#3B82F6',
      progress: Math.min(1, loggedMoodDays / 7),
      earned: loggedMoodDays >= 7,
      earnedAt: loggedMoodDays >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'cns_mastery_30d',
      title: 'تسلط بر ریکاوری (۳۰ روز)',
      requirement: '۳۰ روز هماهنگی بار تمرین و استراحت',
      detail: 'تضمین سازگاری‌های پایدار عضلانی بدون آسیب‌دیدگی ساختاری.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, loggedMoodDays / 30),
      earned: loggedMoodDays >= 30,
      earnedAt: loggedMoodDays >= 30 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'آمادگی امروز', badges: todayBadges },
    { label: 'پایداری ریکاوری', badges: consistencyBadges },
  ]
}

// -----------------------------------------------------------------------------
// 5. Sleep & Sleep Debt Badges
// -----------------------------------------------------------------------------
export function evaluateSleepBadges(S, dateIso = todayISO()) {
  const sleepState = S?.sleep || {}
  const dayLog = sleepState.logs?.[dateIso] || {}
  const minutes = Number(dayLog.totalMinutes) || 0
  const hours = Math.round((minutes / 60) * 10) / 10

  const allSleepLogs = Object.values(sleepState.logs || {})
  const totalDaysLogged = allSleepLogs.filter(d => (Number(d.totalMinutes) || 0) > 0).length

  const todayBadges = [
    {
      id: 'sleep_7_hours',
      title: 'خواب بهینه (۷+ ساعت)',
      requirement: 'ثبت حداقل ۷ ساعت خواب باکیفیت',
      detail: 'تکمیل چرخه‌های REM و NREM برای آزادسازی هورمون رشد (GH) و ترمیم بافت‌ها.',
      icon: 'moon',
      color: '#7C3AED',
      progress: Math.min(1, hours / 7),
      earned: hours >= 7,
      earnedAt: hours >= 7 ? `${toPersianDigits(hours)} ساعت` : null,
      currentValue: hours,
      targetValue: 7,
      unit: 'h',
    },
    {
      id: 'sleep_deep_recorded',
      title: 'پایش خواب عمیق',
      requirement: 'ثبت جزئیات خواب و زمان بیداری',
      detail: 'تثبیت حافظه حرکتی تکنیک‌ها و آرام‌سازی سیستم عصبی سمپاتیک.',
      icon: 'sparkles',
      color: '#06B6D4',
      progress: minutes > 0 ? 1 : 0,
      earned: minutes > 0,
      earnedAt: minutes > 0 ? 'ثبت شد' : null,
    },
    {
      id: 'sleep_zero_debt',
      title: 'بدهی خواب صفر',
      requirement: 'خواب کامل بدون کسری انباشته',
      detail: 'جلوگیری از افت انگیزه، کاهش سطح کورتیزول و بهبود حساسیت به انسولین.',
      icon: 'trophy',
      color: '#10B981',
      progress: hours >= 7.5 ? 1 : Math.min(1, hours / 7.5),
      earned: hours >= 7.5,
      earnedAt: hours >= 7.5 ? 'صفر شد' : null,
    },
  ]

  const streakBadges = [
    {
      id: 'sleep_streak_7d',
      title: 'ریتم خواب ۷ شب پایدار',
      requirement: 'ثبت منظم خواب در ۷ شب پیاپی',
      detail: 'همگام‌سازی ساعت بیولوژیک بدن با ریتم شبانه‌روزی (Circadian Rhythm).',
      icon: 'shield',
      color: '#3B82F6',
      progress: Math.min(1, totalDaysLogged / 7),
      earned: totalDaysLogged >= 7,
      earnedAt: totalDaysLogged >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'sleep_master_30d',
      title: 'معماری خواب (۳۰ شب)',
      requirement: '۳۰ روز ثبت و بهبود کیفیت خواب',
      detail: 'افزایش ماندگار تمرکز ذهنی، سرعت واکنش عصب-عضله و پایداری ایمنی.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, totalDaysLogged / 30),
      earned: totalDaysLogged >= 30,
      earnedAt: totalDaysLogged >= 30 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'خواب دیشب', badges: todayBadges },
    { label: 'ثبات خواب', badges: streakBadges },
  ]
}

// -----------------------------------------------------------------------------
// 6. Workout PR & Strength Record Badges
// -----------------------------------------------------------------------------
export function evaluateWorkoutPrBadges(S) {
  const workouts = S?.workouts || []
  const totalWorkouts = workouts.length

  // Total PR counts across exercises
  const exWeights = S?.exWeights || {}
  const exercisesWithWeight = Object.keys(exWeights).length

  // Core Big 3 lifts checks
  const squatWeight = Number(bestWeightFor(S, 'barbell-squat') || bestWeightFor(S, 'squat') || 0)
  const benchWeight = Number(bestWeightFor(S, 'barbell-bench-press') || bestWeightFor(S, 'bench-press') || 0)
  const deadliftWeight = Number(bestWeightFor(S, 'barbell-deadlift') || bestWeightFor(S, 'deadlift') || 0)

  // Lifetime volume roughly calculated
  const totalTonnageKg = workouts.reduce((sum, w) => sum + (Number(w.vol) || 0), 0)
  const totalTonnageTons = Math.round(totalTonnageKg / 1000)

  const milestoneBadges = [
    {
      id: 'pr_first_recorded',
      title: 'اولین رکورد شخصی (PR)',
      requirement: 'ثبت نخستین وزنه بیشینه در تمرین',
      detail: 'آغاز نقطه مبنای اضافه بار تدریجی (Progressive Overload).',
      icon: 'medal',
      color: '#F97316',
      progress: totalWorkouts > 0 ? 1 : 0,
      earned: totalWorkouts > 0,
      earnedAt: totalWorkouts > 0 ? 'کسب شد' : null,
    },
    {
      id: 'pr_10_exercises',
      title: 'کلوب ۱۰ حرکت رکورددار',
      requirement: 'ثبت رکورد در ۱۰ تمرین مختلف',
      detail: 'توسعه همه‌جانبه زنجیره‌های حرکتی قدامی و خلفی بدن.',
      icon: 'dumbbell',
      color: '#0284C7',
      progress: Math.min(1, exercisesWithWeight / 10),
      earned: exercisesWithWeight >= 10,
      earnedAt: exercisesWithWeight >= 10 ? `${toPersianDigits(exercisesWithWeight)} حرکت` : null,
      currentValue: exercisesWithWeight,
      targetValue: 10,
      unit: 'حرکت',
    },
    {
      id: 'tonnage_10_tons',
      title: 'کلوب ۱۰ تن جابجایی',
      requirement: 'جابجایی ۱۰ تن بار تمرینی در سوابق',
      detail: 'انباشت حجم مکانیکی لازم برای تقویت لیگامان‌ها و چگالی استخوان.',
      icon: 'flame',
      color: '#8B5CF6',
      progress: Math.min(1, totalTonnageTons / 10),
      earned: totalTonnageTons >= 10,
      earnedAt: totalTonnageTons >= 10 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 10,
      unit: 'تن',
    },
  ]

  const eliteBadges = [
    {
      id: 'club_bench_100',
      title: 'کلوب ۱۰۰ کیلو پرس سینه',
      requirement: 'رسیدن به رکورد ۱۰۰ کیلو پرس سینه',
      detail: 'نقطه عطف قدرت پرسینگ بالاتنه و ثبات مفاصل شانه و کتف.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, benchWeight / 100),
      earned: benchWeight >= 100,
      earnedAt: benchWeight >= 100 ? `${toPersianDigits(benchWeight)} kg` : null,
      currentValue: benchWeight,
      targetValue: 100,
      unit: 'kg',
    },
    {
      id: 'club_squat_140',
      title: 'کلوب ۱۴۰ کیلو اسکوات',
      requirement: 'رسیدن به رکورد ۱۴۰ کیلو اسکوات',
      detail: 'اوج توان تولید نیرو در عضلات چهارسر ران، سرینی و میان‌تنه.',
      icon: 'trophy',
      color: '#10B981',
      progress: Math.min(1, squatWeight / 140),
      earned: squatWeight >= 140,
      earnedAt: squatWeight >= 140 ? `${toPersianDigits(squatWeight)} kg` : null,
      currentValue: squatWeight,
      targetValue: 140,
      unit: 'kg',
    },
    {
      id: 'tonnage_50_tons',
      title: 'غول تناژ (۵۰ تن جابجایی)',
      requirement: '۵۰ تن تناژ کل تمرینات در کارنامه',
      detail: 'وفاداری خارق‌العاده به تمرین سنگین و ساخت فیزیک بدنی مستحکم.',
      icon: 'sparkles',
      color: '#EC4899',
      progress: Math.min(1, totalTonnageTons / 50),
      earned: totalTonnageTons >= 50,
      earnedAt: totalTonnageTons >= 50 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 50,
      unit: 'تن',
    },
  ]

  return [
    { label: 'نقاط عطف رکورد', badges: milestoneBadges },
    { label: 'کلوب‌های پولادین', badges: eliteBadges },
  ]
}

// -----------------------------------------------------------------------------
// 7. Caffeine Hygiene & Ergogenic Badges
// -----------------------------------------------------------------------------
export function evaluateCaffeineBadges(S, dateIso = todayISO()) {
  const caffeineState = S?.caffeine || {}
  const settings = caffeineState.settings || DEFAULT_CAFFEINE_SETTINGS
  const logs = caffeineState.logs || {}
  const dayLog = logs[dateIso] || {}
  const summary = calcCaffeineDaySummary(dayLog, settings, new Date(dateIso))

  const totalMg = summary.totalMg || 0
  const goal = summary.goal || 200
  const isUnderGoal = totalMg > 0 && totalMg <= goal
  const hasLogged = (dayLog.entries || []).length > 0
  const preWorkoutDrinks = (dayLog.entries || []).filter(e => e.kind === 'pre_workout' || e.drinkId === 'pre_workout')
  const preWorkoutMg = preWorkoutDrinks.reduce((s, e) => s + (Number(e.mg) || 0), 0)

  // Cutoff calculation: was any drink consumed after cutoff?
  const cutoffTime = calcCaffeineCutoff(new Date(dateIso), settings).getTime()
  const anyLateDrink = (dayLog.entries || []).some(e => {
    const at = e.at ? new Date(e.at).getTime() : 0
    return at >= cutoffTime
  })
  const respectedCutoff = hasLogged && !anyLateDrink

  // History counts for consistency
  const allDayLogs = Object.values(logs)
  const daysWithinCap = allDayLogs.filter(d => {
    const sum = (d.entries || []).reduce((acc, e) => acc + (Number(e.mg) || 0), 0)
    return sum > 0 && sum <= goal
  }).length

  const daysConfirmed = allDayLogs.filter(d => !!d.confirmed).length

  const todayBadges = [
    {
      id: 'caff_within_cap',
      title: 'رعایت سقف مجاز روزانه',
      requirement: `مصرف حداکثر ${toPersianDigits(goal)} میلی‌گرم کافئین در روز`,
      detail: 'جلوگیری از تحریک بیش‌ازحد غدد فوق‌کلیوی و حفظ حساسیت گیرنده‌های آدنوزین.',
      icon: 'cup',
      color: '#10B981',
      progress: totalMg === 0 ? 0 : Math.min(1, totalMg <= goal ? 1 : goal / totalMg),
      earned: isUnderGoal,
      earnedAt: isUnderGoal ? `${toPersianDigits(totalMg)} mg` : null,
      currentValue: totalMg,
      targetValue: goal,
      unit: 'mg',
    },
    {
      id: 'caff_cutoff_respected',
      title: 'رعایت پنجره طلایی خواب',
      requirement: 'قطع کامل کافئین پیش از شروع بازه شبانه',
      detail: 'تخلیه نیمه‌عمر کافئین خون قبل از خواب عمیق و حفظ امواج دلتای مغزی.',
      icon: 'moon',
      color: '#8B5CF6',
      progress: respectedCutoff ? 1 : (hasLogged && anyLateDrink ? 0.3 : 0),
      earned: respectedCutoff,
      earnedAt: respectedCutoff ? 'رعایت شد' : null,
    },
    {
      id: 'caff_ergogenic_boost',
      title: 'بوستر ارگوژنیک تمرین',
      requirement: 'مصرف اصولی کافئین قبل از تمرین',
      detail: 'افزایش فراخوانی واحدهای حرکتی عضله و کاهش درک فشار خستگی (RPE).',
      icon: 'bolt',
      color: '#F97316',
      progress: preWorkoutMg >= 150 ? 1 : Math.min(1, preWorkoutMg / 150),
      earned: preWorkoutMg >= 150,
      earnedAt: preWorkoutMg >= 150 ? `${toPersianDigits(preWorkoutMg)} mg` : null,
    },
  ]

  const streakBadges = [
    {
      id: 'caff_control_3d',
      title: 'انضباط ۳ روزه کافئین',
      requirement: '۳ روز رعایت سقف مجاز کافئین',
      detail: 'تنظیم ریتم انرژی طبیعی بدن بدون افت و خستگی ناگهانی عصرگاهی.',
      icon: 'shield',
      color: '#3B82F6',
      progress: Math.min(1, daysWithinCap / 3),
      earned: daysWithinCap >= 3,
      earnedAt: daysWithinCap >= 3 ? 'کسب شد' : null,
    },
    {
      id: 'caff_mastery_7d',
      title: 'هفته هوشمند کافئین',
      requirement: '۷ روز پایش مستمر و رعایت سقف کافئین',
      detail: 'تثبیت کیفیت خواب REM و محافظت از سیستم قلبی عروقی در طول هفته.',
      icon: 'flame',
      color: '#06B6D4',
      progress: Math.min(1, daysWithinCap / 7),
      earned: daysWithinCap >= 7,
      earnedAt: daysWithinCap >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'caff_zen_30d',
      title: 'استاد تعادل عصبی (۳۰ روز)',
      requirement: '۳۰ روز کنترل دقیق مصرف و تأیید روزانه',
      detail: 'تسلط کامل بر عملکرد مغز، تمرکز پایدار و خواب عمیق بدون وابستگی مفرط.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, daysConfirmed / 30),
      earned: daysConfirmed >= 30,
      earnedAt: daysConfirmed >= 30 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'کافئین امروز', badges: todayBadges },
    { label: 'انضباط و عادات', badges: streakBadges },
  ]
}

// -----------------------------------------------------------------------------
// 9. Calorie Counter & Nutrition Achievement Badges
// -----------------------------------------------------------------------------
export function evaluateCalorieBadges(S, dateIso = todayISO()) {
  const calorieState = S?.calories || {}
  const goals = calorieState.goals || {
    targetKcal: 2000,
    proteinGrams: 100,
    carbsGrams: 250,
    fatGrams: 67,
  }
  const targetKcal = Number(goals.targetKcal) || 2000
  const targetProtein = Number(goals.proteinGrams) || 100

  const dayLogs = calorieState.days?.[dateIso] || {}
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']

  let totalKcal = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0
  let loggedSlotsCount = 0

  slots.forEach(slot => {
    const items = dayLogs[slot] || []
    if (items.length > 0) loggedSlotsCount++
    items.forEach(it => {
      totalKcal += Number(it.kcal) || 0
      totalProtein += Number(it.protein) || 0
      totalCarbs += Number(it.carbs) || 0
      totalFat += Number(it.fat) || 0
    })
  })

  const waterGlasses = Number(calorieState.waterGlassesByDate?.[dateIso]) || 0

  const allDays = Object.keys(calorieState.days || {})
  const totalDaysWithLogs = Math.max(
    1,
    allDays.filter(d => {
      const dLog = calorieState.days[d]
      return slots.some(s => (dLog?.[s] || []).length > 0)
    }).length
  )

  const isBalancedKcal = totalKcal >= targetKcal * 0.85 && totalKcal <= targetKcal * 1.15
  const isProteinMet = totalProtein >= targetProtein

  const todayBadges = [
    {
      id: 'cal_protein_hero',
      title: 'قهرمان پروتئین',
      requirement: `تأمین ۱۰۰٪ نیاز پروتئین (${toPersianDigits(targetProtein)} گرم)`,
      detail: 'تحریک حداکثری سنتز پروتئین عضلانی (MPS) و حفظ توده عضلانی بدون چربی.',
      icon: 'dumbbell',
      color: '#0284C7',
      progress: Math.min(1, Math.round(totalProtein) / targetProtein),
      earned: isProteinMet,
      earnedAt: isProteinMet ? `${toPersianDigits(Math.round(totalProtein))}g` : null,
      currentValue: Math.round(totalProtein),
      targetValue: targetProtein,
      unit: 'g',
    },
    {
      id: 'cal_budget_balance',
      title: 'انضباط تراز انرژی',
      requirement: `رعایت محدوده بودجه کالری (${toPersianDigits(targetKcal)} کالری)`,
      detail: 'پایبندی به سقف کالری تعیین‌شده متناسب با نرخ بهینه متابولیسم و اهداف بدنی.',
      icon: 'flame',
      color: '#F59E0B',
      progress: targetKcal > 0 ? Math.min(1, Math.round(totalKcal) / targetKcal) : 0,
      earned: isBalancedKcal,
      earnedAt: isBalancedKcal ? `${toPersianDigits(Math.round(totalKcal))} kcal` : null,
      currentValue: Math.round(totalKcal),
      targetValue: targetKcal,
      unit: 'kcal',
    },
    {
      id: 'cal_all_slots',
      title: 'ثبت جامع وعده‌ها',
      requirement: 'ثبت حداقل ۳ وعده غذایی در طول روز',
      detail: 'پایش پیوسته وعده‌های غذایی برای درک دقیق‌تر ریتم انرژی و گوارش.',
      icon: 'clipboard',
      color: '#10B981',
      progress: Math.min(1, loggedSlotsCount / 3),
      earned: loggedSlotsCount >= 3,
      earnedAt: loggedSlotsCount >= 3 ? 'کامل شد' : null,
      currentValue: loggedSlotsCount,
      targetValue: 3,
      unit: 'وعده',
    },
    {
      id: 'cal_macro_master',
      title: 'استاد تعادل ماکروها',
      requirement: 'تعادل مطلوب میان پروتئین، کربوهیدرات و چربی',
      detail: 'حفظ توازن مثلث درشت‌مغذی‌ها برای تأمین گلیکوژن و اسیدهای چرب ضروری.',
      icon: 'sparkles',
      color: '#8B5CF6',
      progress: (totalProtein > 0 && totalCarbs > 0 && totalFat > 0) ? 1 : 0.4,
      earned: totalProtein >= targetProtein * 0.8 && totalCarbs > 40 && totalFat > 15,
      earnedAt: (totalProtein >= targetProtein * 0.8 && totalCarbs > 40 && totalFat > 15) ? 'متعادل' : null,
    },
  ]

  const streakBadges = [
    {
      id: 'cal_water_champ',
      title: 'هیدراتاسیون هوشمند',
      requirement: 'مصرف حداقل ۸ لیوان آب در کنار تغذیه',
      detail: 'بهینه‌سازی متابولیسم درشت‌مغذی‌ها، فیلتراسیون کلیوی و ریکاوری بافتی.',
      icon: 'droplet',
      color: '#06B6D4',
      progress: Math.min(1, waterGlasses / 8),
      earned: waterGlasses >= 8,
      earnedAt: waterGlasses >= 8 ? `${toPersianDigits(waterGlasses)} لیوان` : null,
      currentValue: waterGlasses,
      targetValue: 8,
      unit: 'لیوان',
    },
    {
      id: 'cal_streak_3d',
      title: 'انضباط ۳ روزه کالری',
      requirement: '۳ روز متوالی ثبت مستمر وعده‌ها',
      detail: 'پایه‌گذاری عادت روزانه ثبت مواد غذایی برای کنترل ناخودآگاه وزن.',
      icon: 'shield',
      color: '#3B82F6',
      progress: Math.min(1, totalDaysWithLogs / 3),
      earned: totalDaysWithLogs >= 3,
      earnedAt: totalDaysWithLogs >= 3 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 3,
      unit: 'روز',
    },
    {
      id: 'cal_streak_7d',
      title: 'هفته طلایی تغذیه',
      requirement: '۷ روز انضباط کامل در ثبت کالری',
      detail: 'تحلیل هفتگی دقیق از انرژی دریافتی و ایجاد سازگاری عصبی-رفتاری پایدار.',
      icon: 'trophy',
      color: '#EC4899',
      progress: Math.min(1, totalDaysWithLogs / 7),
      earned: totalDaysWithLogs >= 7,
      earnedAt: totalDaysWithLogs >= 7 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 7,
      unit: 'روز',
    },
    {
      id: 'cal_streak_30d',
      title: 'استاد دگرگونی متابولیک (۳۰ روز)',
      requirement: '۳۰ روز پایش بی‌وقفه رژیم و انرژی',
      detail: 'تغییر پایدار ترکیب بدنی، تسلط بر نشانه‌های گرسنگی کاذب و سلامت بلندمدت.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, totalDaysWithLogs / 30),
      earned: totalDaysWithLogs >= 30,
      earnedAt: totalDaysWithLogs >= 30 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 30,
      unit: 'روز',
    },
  ]

  return [
    { label: 'کالری و ماکروها', badges: todayBadges },
    { label: 'انضباط و زنجیره‌ها', badges: streakBadges },
  ]
}
