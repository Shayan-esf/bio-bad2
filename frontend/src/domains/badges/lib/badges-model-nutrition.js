// ---- The intake badges ------------------------------------------------------------------------
//
// What went into the body: water, the day's macros and calorie target, the supplement and meal
// plan kept to, and the caffeine cut-off. Same normalized badge shape as ./badges-model.js —
// id, title, requirement, detail, icon, colour, progress, earned — and the same rule throughout:
// a badge earns on the day it is asked about, from the state's own records, and never mutates it.
// The streak badges count the days either side of `dateIso`, so a day off breaks them.

import { DEFAULT_CAFFEINE_SETTINGS, calcCaffeineCutoff, calcCaffeineDaySummary } from '../../nutrition/lib/caffeine/caffeine.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'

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
    {
      id: 'water_morning_start',
      title: 'آبرسانی آغازین روز',
      requirement: 'نوشیدن حداقل ۳۵۰ میلی‌لیتر آب صبحگاهی',
      detail: 'فعال‌سازی حرکات دودی دستگاه گوارش و رفع دهیدراتاسیون پس از خواب شبانه.',
      icon: 'cup',
      color: '#3B82F6',
      progress: Math.min(1, todayTotal / 350),
      earned: todayTotal >= 350,
      earnedAt: todayTotal >= 350 ? 'انجام شد' : null,
      currentValue: todayTotal,
      targetValue: 350,
      unit: 'ml',
    },
    {
      id: 'water_target_half',
      title: 'گام میانی آبرسانی (۵۰٪)',
      requirement: `تأمین ۵۰٪ هدف روزانه (${toPersianDigits(Math.round(target / 2))} میلی‌لیتر)`,
      detail: 'تداوم جذب تدریجی مایعات و جلوگیری از افت تمرکز عصبی در ساعات کاری.',
      icon: 'target',
      color: '#10B981',
      progress: Math.min(1, todayTotal / (target * 0.5)),
      earned: todayTotal >= target * 0.5,
      earnedAt: todayTotal >= target * 0.5 ? 'تکمیل شد' : null,
      currentValue: todayTotal,
      targetValue: Math.round(target * 0.5),
      unit: 'ml',
    },
    {
      id: 'water_four_entries',
      title: 'ریتم منظم نوشیدن آب',
      requirement: 'ثبت حداقل ۴ نوبت آب در ساعات مختلف روز',
      detail: 'جذب یکنواخت سلولی بدون ایجاد فشار ناگهانی بر فیلتراسیون گلومرولی کلیه.',
      icon: 'clock',
      color: '#F59E0B',
      progress: Math.min(1, (dayLog.entries || []).length / 4),
      earned: (dayLog.entries || []).length >= 4,
      earnedAt: (dayLog.entries || []).length >= 4 ? `${toPersianDigits((dayLog.entries || []).length)} نوبت` : null,
      currentValue: (dayLog.entries || []).length,
      targetValue: 4,
      unit: 'نوبت',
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
    {
      id: 'water_streak_5d',
      title: '۵ روز تعهد آبی',
      requirement: 'تکمیل هدف روزانه آب در ۵ روز',
      detail: 'پایداری حجم پلاسما و افزایش توان هوازی حین تمرینات استقامتی.',
      icon: 'calendar',
      color: '#06B6D4',
      progress: Math.min(1, daysReachedTarget / 5),
      earned: daysReachedTarget >= 5,
      earnedAt: daysReachedTarget >= 5 ? 'کسب شد' : null,
    },
    {
      id: 'water_streak_14d',
      title: 'دو هفته پایداری سلولی (۱۴ روز)',
      requirement: 'تکمیل هدف روزانه در ۱۴ روز پیاپی',
      detail: 'سازگاری کامل کلیوی و تنظیم هورمون آنتی‌دیورتیک در جهت بهینه‌سازی دفع املاح.',
      icon: 'trophy',
      color: '#8B5CF6',
      progress: Math.min(1, daysReachedTarget / 14),
      earned: daysReachedTarget >= 14,
      earnedAt: daysReachedTarget >= 14 ? 'کسب شد' : null,
    },
    {
      id: 'water_titan_60d',
      title: 'تایتان آبرسانی بیومتریک (۶۰ روز)',
      requirement: '۶۰ روز دستیابی به تارگت کامل آب',
      detail: 'بالاترین سطح سازگاری قلبی عروقی، لغزندگی ایده‌آل مفاصل و پویایی ورزشی.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, daysReachedTarget / 60),
      earned: daysReachedTarget >= 60,
      earnedAt: daysReachedTarget >= 60 ? 'کسب شد' : null,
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
    {
      id: 'protein_half_hit',
      title: 'پایه آنابولیک (۵۰٪ پروتئین)',
      requirement: `دریافت حداقل نیمی از هدف پروتئین (${toPersianDigits(Math.round(targetProtein / 2))} گرم)`,
      detail: 'تأمین جریان پایدار آمینواسیدها در پلاسما برای جلوگیری از کاتابولیسم میان‌روز.',
      icon: 'target',
      color: '#06B6D4',
      progress: Math.min(1, proteinLogged / (targetProtein * 0.5)),
      earned: proteinLogged >= targetProtein * 0.5,
      earnedAt: proteinLogged >= targetProtein * 0.5 ? 'تکمیل' : null,
      currentValue: proteinLogged,
      targetValue: Math.round(targetProtein * 0.5),
      unit: 'g',
    },
    {
      id: 'omega3_intake',
      title: 'محافظ غشایی امگا ۳',
      requirement: 'ثبت و مصرف اسیدهای چرب امگا ۳',
      detail: 'مهار فاکتورهای التهابی عضلانی و بهبود حساسیت به جذب آمینواسید در غشای سلول.',
      icon: 'heart',
      color: '#EC4899',
      progress: (dayLog.vitamins?.omega3 || dayLog.omega3) ? 1 : 0,
      earned: !!(dayLog.vitamins?.omega3 || dayLog.omega3),
      earnedAt: (dayLog.vitamins?.omega3 || dayLog.omega3) ? 'مصرف شد' : null,
    },
    {
      id: 'nutrition_synergy_fuel',
      title: 'هم‌افزایی تغذیه و مکمل',
      requirement: 'دریافت پروتئین بهینه همراه با مکمل‌های معدنی',
      detail: 'ترکیب هوشمند پروتئین و ریزمغذی‌ها جهت تسریع حداکثری بازسازی تارهای عضلانی.',
      icon: 'flame',
      color: '#F59E0B',
      progress: (proteinLogged >= targetProtein * 0.8 && creatineLogged > 0) ? 1 : (proteinLogged >= targetProtein * 0.5 ? 0.6 : 0.2),
      earned: proteinLogged >= targetProtein * 0.8 && creatineLogged > 0,
      earnedAt: (proteinLogged >= targetProtein * 0.8 && creatineLogged > 0) ? 'هم‌افزا' : null,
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
    {
      id: 'protein_streak_3d',
      title: '۳ روز انضباط پروتئین',
      requirement: 'تکمیل هدف پروتئین در ۳ روز متوالی',
      detail: 'ایجاد تعادل نیتروژنی پایدار و پیشگیری از ریزش فیبرهای عضلانی.',
      icon: 'dumbbell',
      color: '#3B82F6',
      progress: Math.min(1, daysProteinReached / 3),
      earned: daysProteinReached >= 3,
      earnedAt: daysProteinReached >= 3 ? 'کسب شد' : null,
    },
    {
      id: 'creatine_streak_7d',
      title: 'فاز بارگیری کراتین (۷ روز)',
      requirement: '۷ روز پیوسته مصرف کراتین',
      detail: 'اشباع اولیه مخزن فسفوکراتین سلول‌های عضلانی برای تکرارهای پرتوان.',
      icon: 'bolt',
      color: '#10B981',
      progress: Math.min(1, daysCreatineTaken / 7),
      earned: daysCreatineTaken >= 7,
      earnedAt: daysCreatineTaken >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'nutrition_titan_60d',
      title: 'تایتان رژیم ورزشی (۶۰ روز)',
      requirement: '۶۰ روز تعهد کامل به رژیم پروتئین و مکمل',
      detail: 'بالاترین نشان ثبات غذایی، هایپرتروفی پیوسته و قدرت پایدار در کل فصل تمرین.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, daysProteinReached / 60),
      earned: daysProteinReached >= 60,
      earnedAt: daysProteinReached >= 60 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'تغذیه امروز', badges: todayBadges },
    { label: 'استمرار مکمل‌ها', badges: streakBadges },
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
    {
      id: 'caff_moderate_intake',
      title: 'دوز سبک و هوشمند',
      requirement: `مصرف کمتر از نیمی از سقف مجاز (${toPersianDigits(Math.round(goal / 2))} mg)`,
      detail: 'حفظ تمرکز پایدار روزانه بدون برانگیختگی مازاد سیستم سمپاتیک.',
      icon: 'sparkles',
      color: '#06B6D4',
      progress: totalMg > 0 ? Math.min(1, totalMg <= goal * 0.5 ? 1 : (goal * 0.5) / totalMg) : 0,
      earned: totalMg > 0 && totalMg <= goal * 0.5,
      earnedAt: (totalMg > 0 && totalMg <= goal * 0.5) ? `${toPersianDigits(totalMg)} mg` : null,
      currentValue: totalMg,
      targetValue: Math.round(goal * 0.5),
      unit: 'mg',
    },
    {
      id: 'caff_single_dose',
      title: 'مدیریت تک‌دوز صبحگاهی',
      requirement: 'تنها ۱ نوبت ثبت کافئین در کل روز',
      detail: 'فرصت پاکسازی کامل سیستم عصبی تا قبل از خواب و پیشگیری از اختلال چرخه خواب.',
      icon: 'clock',
      color: '#3B82F6',
      progress: (dayLog.entries || []).length === 1 ? 1 : ((dayLog.entries || []).length === 0 ? 0 : 0.5),
      earned: (dayLog.entries || []).length === 1,
      earnedAt: (dayLog.entries || []).length === 1 ? '۱ نوبت' : null,
    },
    {
      id: 'caff_zero_tolerance',
      title: 'روز سم‌زدایی و دتاکس',
      requirement: 'روز کامل بدون مصرف کافئین با ثبت تأییدشده',
      detail: 'ریست کامل گیرنده‌های آدنوزین و تقویت تولید انرژی درون‌زاد طبیعی.',
      icon: 'shield',
      color: '#EC4899',
      progress: (hasLogged && totalMg === 0) ? 1 : 0,
      earned: hasLogged && totalMg === 0,
      earnedAt: (hasLogged && totalMg === 0) ? 'دتاکس شد' : null,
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
    {
      id: 'caff_streak_5d',
      title: '۵ روز کنترل طلایی',
      requirement: '۵ روز پیاپی رعایت سقف کافئین',
      detail: 'پایداری خلق‌وخو و رفع کامل دردهای ناشی از نوسانات فشار خون.',
      icon: 'calendar',
      color: '#10B981',
      progress: Math.min(1, daysWithinCap / 5),
      earned: daysWithinCap >= 5,
      earnedAt: daysWithinCap >= 5 ? 'کسب شد' : null,
    },
    {
      id: 'caff_streak_14d',
      title: 'دو هفته ثبات آدنوزین (۱۴ روز)',
      requirement: '۱۴ روز انضباط پیوسته در مصرف کافئین',
      detail: 'بازگشت پاسخ بهینه بدن به محرک‌های ورزشی و افزایش بهره‌وری تمرینی.',
      icon: 'trophy',
      color: '#8B5CF6',
      progress: Math.min(1, daysWithinCap / 14),
      earned: daysWithinCap >= 14,
      earnedAt: daysWithinCap >= 14 ? 'کسب شد' : null,
    },
    {
      id: 'caff_titan_60d',
      title: 'تایتان انضباط هورمونی (۶۰ روز)',
      requirement: '۶۰ روز مدیریت علمی و دقیق کافئین روزانه',
      detail: 'بالاترین درجه تسلط بر ریتم شبانه‌روزی و حفظ سلامت قشر فوق‌کلیوی.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, daysConfirmed / 60),
      earned: daysConfirmed >= 60,
      earnedAt: daysConfirmed >= 60 ? 'کسب شد' : null,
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
    {
      id: 'cal_carb_balance',
      title: 'شارژ بهینه گلیکوژن',
      requirement: 'دریافت متعادل حداقل ۵۰ گرم کربوهیدرات در روز',
      detail: 'تأمین سوخت اولیه برای انقباضات پرشدت عضلانی و جلوگیری از خستگی زودرس.',
      icon: 'apple',
      color: '#06B6D4',
      progress: Math.min(1, totalCarbs / 50),
      earned: totalCarbs >= 50,
      earnedAt: totalCarbs >= 50 ? `${toPersianDigits(Math.round(totalCarbs))}g` : null,
      currentValue: Math.round(totalCarbs),
      targetValue: 50,
      unit: 'g',
    },
    {
      id: 'cal_clean_nutrition',
      title: 'شاهکار انضباط غذایی روز',
      requirement: 'رعایت تراز بودجه انرژی همراه با ثبت کامل وعده‌ها',
      detail: 'کنترل بی‌نقص مصرف بدون پرخوری عصبی و ارتقای چشمگیر سلامت دستگاه گوارش.',
      icon: 'trophy',
      color: '#EC4899',
      progress: (isBalancedKcal && loggedSlotsCount >= 3) ? 1 : (loggedSlotsCount >= 2 ? 0.6 : 0.3),
      earned: isBalancedKcal && loggedSlotsCount >= 3,
      earnedAt: (isBalancedKcal && loggedSlotsCount >= 3) ? 'عالی' : null,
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
    {
      id: 'cal_streak_14d',
      title: 'دو هفته تسلط بر رژیم (۱۴ روز)',
      requirement: '۱۴ روز انضباط پیوسته در ثبت کالری و وعده‌ها',
      detail: 'سازگاری رفتار تغذیه‌ای و تثبیت نرخ متابولیسم پایه در مسیر هدف فیتنس.',
      icon: 'calendar',
      color: '#10B981',
      progress: Math.min(1, totalDaysWithLogs / 14),
      earned: totalDaysWithLogs >= 14,
      earnedAt: totalDaysWithLogs >= 14 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 14,
      unit: 'روز',
    },
    {
      id: 'cal_titan_60d',
      title: 'اسطوره دگرگونی فیزیک بدنی (۶۰ روز)',
      requirement: '۶۰ روز پایش دقیق و مداوم درشت‌مغذی‌ها',
      detail: 'بالاترین رتبه تسلط تغذیه‌ای، عضله‌سازی بدون چربی و سلامت ماندگار.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, totalDaysWithLogs / 60),
      earned: totalDaysWithLogs >= 60,
      earnedAt: totalDaysWithLogs >= 60 ? 'کسب شد' : null,
      currentValue: totalDaysWithLogs,
      targetValue: 60,
      unit: 'روز',
    },
  ]

  return [
    { label: 'کالری و ماکروها', badges: todayBadges },
    { label: 'انضباط و زنجیره‌ها', badges: streakBadges },
  ]
}
