// The body and training badges. What went into the body — water, macros, calories, caffeine — is
// evaluated in ./badges-model-nutrition.js and re-exported from here, so importers still see one
// module of badge evaluators.
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { bestWeightFor } from '../../workout/lib/history/history.js'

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
    {
      id: 'weight_first_log',
      title: 'نخستین وزن‌کشی',
      requirement: 'ثبت اولین اندازه وزن در برنامه',
      detail: 'آغاز نقطه مبنای پایش تحول فیزیکی و محاسبه دقیق روند متابولیک.',
      icon: 'scale',
      color: '#3B82F6',
      progress: Math.min(1, daysLogged / 1),
      earned: daysLogged >= 1,
      earnedAt: daysLogged >= 1 ? 'ثبت شد' : null,
      currentValue: daysLogged,
      targetValue: 1,
      unit: 'روز',
    },
    {
      id: 'weight_log_14',
      title: 'ثبات ۲ هفته‌ای وزن',
      requirement: 'ثبت ۱۴ روز پایش وزن در تاریخچه',
      detail: 'فیلتر کامل خطای احتباس آب و آشکارسازی شیب واقعی چربی‌سوزی.',
      icon: 'shield',
      color: '#06B6D4',
      progress: Math.min(1, daysLogged / 14),
      earned: daysLogged >= 14,
      earnedAt: daysLogged >= 14 ? 'ثبت‌شده' : null,
      currentValue: daysLogged,
      targetValue: 14,
      unit: 'روز',
    },
    {
      id: 'weight_log_60',
      title: 'انضباط ماندگار (۶۰ روز)',
      requirement: 'ثبت ۶۰ رکورد وزن در برنامه',
      detail: 'تثبیت دائم فرهنگ خودارزیابی بیومتریک و تسلط بر نوسانات بدنی.',
      icon: 'crown',
      color: '#EC4899',
      progress: Math.min(1, daysLogged / 60),
      earned: daysLogged >= 60,
      earnedAt: daysLogged >= 60 ? 'ثبت‌شده' : null,
      currentValue: daysLogged,
      targetValue: 60,
      unit: 'روز',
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
    {
      id: 'weight_drop_2kg',
      title: 'پیشروی هدفمند (۲ کیلو)',
      requirement: 'کاهش ۲ کیلوگرم از وزن اولیه',
      detail: 'سازگاری مسیرهای متابولیک چربی‌سوزی با حفظ کامل بافت خالص عضلانی.',
      icon: 'trendingDown',
      color: '#10B981',
      progress: Math.min(1, totalLost / 2),
      earned: totalLost >= 2,
      earnedAt: totalLost >= 2 ? 'کسب شد' : null,
    },
    {
      id: 'weight_drop_7kg',
      title: 'تحول فیزیکی عمیق (۷ کیلو)',
      requirement: 'کاهش ۷ کیلوگرم از وزن اولیه',
      detail: 'بازتعریف فرم اسکلتی-عضلانی، تخلیه ذخایر چربی مقاوم و سبکی چشمگیر بدن.',
      icon: 'medal',
      color: '#8B5CF6',
      progress: Math.min(1, totalLost / 7),
      earned: totalLost >= 7,
      earnedAt: totalLost >= 7 ? 'کسب شد' : null,
    },
    {
      id: 'weight_drop_10kg',
      title: 'دگرگونی بزرگ (۱۰ کیلو)',
      requirement: 'کاهش ۱۰ کیلوگرم وزن در مسیر هدف',
      detail: 'شاهکار تحول ترکیب بدنی، ارتقای سلامت عروقی و تولد فیزیکی نوین.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, totalLost / 10),
      earned: totalLost >= 10,
      earnedAt: totalLost >= 10 ? 'کسب شد' : null,
    },
  ]

  return [
    { label: 'روند و پایش', badges: currentScopeBadges },
    { label: 'نقاط عطف وزن', badges: milestoneScopeBadges },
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
    {
      id: 'battery_super_95',
      title: 'شارژ فوق‌العاده عصبی (+۹۵٪)',
      requirement: 'رسیدن شارژ آمادگی به بالای ۹۵٪',
      detail: 'نقطه اوج سینرژی عصب-عضله جهت ثبت بیشترین تناژ و رکوردشکنی بی‌خطر.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, batteryPct / 95),
      earned: batteryPct >= 95,
      earnedAt: batteryPct >= 95 ? 'فوق آماده' : null,
      currentValue: batteryPct,
      targetValue: 95,
      unit: '٪',
    },
    {
      id: 'readiness_green_zone',
      title: 'محدوده ایمن تمرین (+۷۰٪)',
      requirement: 'قرار گرفتن شارژ بدنی بالای ۷۰٪',
      detail: 'کاهش استرس بافت همبند و آمادگی کامل برای تمرینات مقاومتی با حجم معمول.',
      icon: 'shield',
      color: '#06B6D4',
      progress: Math.min(1, batteryPct / 70),
      earned: batteryPct >= 70,
      earnedAt: batteryPct >= 70 ? 'منطقه سبز' : null,
      currentValue: batteryPct,
      targetValue: 70,
      unit: '٪',
    },
    {
      id: 'mind_body_sync',
      title: 'همگامی ذهن و عضله',
      requirement: 'هماهنگی شارژ بالای ۷۵٪ با ارزیابی انرژی',
      detail: 'پیوند داده‌های بیومتریک با آمادگی ذهنی برای اجرای پرفشار تکنیک‌های تمرینی.',
      icon: 'sparkles',
      color: '#EC4899',
      progress: (batteryPct >= 75 && hasLoggedMood) ? 1 : (batteryPct >= 75 ? 0.7 : 0.4),
      earned: batteryPct >= 75 && hasLoggedMood,
      earnedAt: (batteryPct >= 75 && hasLoggedMood) ? 'همگام' : null,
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
    {
      id: 'mood_consistency_3d',
      title: '۳ روز پایش ریکاوری',
      requirement: 'ثبت یادداشت و وضعیت انرژی در ۳ روز',
      detail: 'شناسایی زودهنگام نوسانات خستگی ناشی از تمرینات سنگین متوالی.',
      icon: 'pencil',
      color: '#10B981',
      progress: Math.min(1, loggedMoodDays / 3),
      earned: loggedMoodDays >= 3,
      earnedAt: loggedMoodDays >= 3 ? 'کسب شد' : null,
    },
    {
      id: 'recovery_streak_14d',
      title: 'دو هفته مدیریت تنش (۱۴ روز)',
      requirement: '۱۴ روز ثبت و مدیریت هوشمند ریکاوری',
      detail: 'سازگاری بهینه دستگاه عصبی سمپاتیک و پاراسمپاتیک در برابر بار تمرینی.',
      icon: 'calendar',
      color: '#06B6D4',
      progress: Math.min(1, loggedMoodDays / 14),
      earned: loggedMoodDays >= 14,
      earnedAt: loggedMoodDays >= 14 ? 'کسب شد' : null,
    },
    {
      id: 'cns_mastery_21d',
      title: '۳ هفته هماهنگی CNS (۲۱ روز)',
      requirement: '۲۱ روز پایش تعادل تمرین و استراحت',
      detail: 'ثبات کامل ضربان قلب استراحتی و بازتوانی عمیق واحدهای حرکتی عضله.',
      icon: 'trophy',
      color: '#8B5CF6',
      progress: Math.min(1, loggedMoodDays / 21),
      earned: loggedMoodDays >= 21,
      earnedAt: loggedMoodDays >= 21 ? 'کسب شد' : null,
    },
    {
      id: 'cns_titan_60d',
      title: 'تایتان بازیابی بیومتریک (۶۰ روز)',
      requirement: '۶۰ روز همگام‌سازی استراحت و ریکاوری پیشرفته',
      detail: 'بالاترین رتبه استقامت سیستم عصبی و مهار دائمی خستگی ساختاری مفاصل.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, loggedMoodDays / 60),
      earned: loggedMoodDays >= 60,
      earnedAt: loggedMoodDays >= 60 ? 'کسب شد' : null,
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
    {
      id: 'sleep_champion_8h',
      title: 'خواب طلایی قهرمان (۸+ ساعت)',
      requirement: 'ثبت حداقل ۸ ساعت خواب کامل و پیوسته',
      detail: 'آزادسازی حداکثری هورمون رشد شبانه و ریکاوری کامل ریزآسیب‌های فیبرهای عضلانی.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, hours / 8),
      earned: hours >= 8,
      earnedAt: hours >= 8 ? `${toPersianDigits(hours)} ساعت` : null,
      currentValue: hours,
      targetValue: 8,
      unit: 'h',
    },
    {
      id: 'sleep_baseline_6h',
      title: 'کف ایمنی خواب (۶+ ساعت)',
      requirement: 'تأمین حداقل ۶ ساعت استراحت شبانه',
      detail: 'حفظ هوشیاری شناختی و پیشگیری از افت هماهنگی عصب-عضله در تمرینات روز بعد.',
      icon: 'shield',
      color: '#3B82F6',
      progress: Math.min(1, hours / 6),
      earned: hours >= 6,
      earnedAt: hours >= 6 ? 'تأمین شد' : null,
      currentValue: hours,
      targetValue: 6,
      unit: 'h',
    },
    {
      id: 'sleep_circadian_harmony',
      title: 'سازگاری ریتم شبانه‌روزی',
      requirement: 'پایش کامل خواب شبانه همراه با برنامه بیداری منظم',
      detail: 'همگام‌سازی ترشح ملاتونین و تثبیت الگوهای انرژی پایدار در طول روز.',
      icon: 'clock',
      color: '#EC4899',
      progress: hours >= 6.5 ? 1 : Math.min(1, hours / 6.5),
      earned: hours >= 6.5,
      earnedAt: hours >= 6.5 ? 'متعادل' : null,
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
    {
      id: 'sleep_streak_3d',
      title: '۳ شب ثبات اولیه خواب',
      requirement: 'ثبت منظم خواب در ۳ شب پیاپی',
      detail: 'تنظیم اولیه ساعت زیستی و کاهش خستگی و کسالت صبحگاهی.',
      icon: 'moon',
      color: '#10B981',
      progress: Math.min(1, totalDaysLogged / 3),
      earned: totalDaysLogged >= 3,
      earnedAt: totalDaysLogged >= 3 ? 'کسب شد' : null,
    },
    {
      id: 'sleep_streak_14d',
      title: 'دو هفته تعادل سیرکادین (۱۴ شب)',
      requirement: '۱۴ شب پایش مستمر خواب و ریکاوری',
      detail: 'کاهش ترشح کورتیزول مزمن و بهبود محسوس کیفیت خواب امواج آهسته.',
      icon: 'calendar',
      color: '#06B6D4',
      progress: Math.min(1, totalDaysLogged / 14),
      earned: totalDaysLogged >= 14,
      earnedAt: totalDaysLogged >= 14 ? 'کسب شد' : null,
    },
    {
      id: 'sleep_streak_21d',
      title: 'تثبیت عادت شبانه (۲۱ شب)',
      requirement: '۲۱ شب پایبندی به ریتم استراحت منظم',
      detail: 'تثبیت سازوکارهای خواب عمیق و تقویت فرآیندهای بازسازی سلولی.',
      icon: 'trophy',
      color: '#8B5CF6',
      progress: Math.min(1, totalDaysLogged / 21),
      earned: totalDaysLogged >= 21,
      earnedAt: totalDaysLogged >= 21 ? 'کسب شد' : null,
    },
    {
      id: 'sleep_titan_60d',
      title: 'تایتان آرامش شبانه (۶۰ شب)',
      requirement: '۶۰ شب ثبت منظم خواب باکیفیت',
      detail: 'بالاترین رتبه بازسازی سلولی، شادابی عصبی و بهینه‌سازی ترشح هورمون‌ها.',
      icon: 'sparkles',
      color: '#F43F5E',
      progress: Math.min(1, totalDaysLogged / 60),
      earned: totalDaysLogged >= 60,
      earnedAt: totalDaysLogged >= 60 ? 'کسب شد' : null,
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
    {
      id: 'pr_5_exercises',
      title: 'تنوع قدرتی (۵ حرکت)',
      requirement: 'ثبت رکورد وزنه در ۵ حرکت تمرینی مختلف',
      detail: 'ایجاد تعادل اولیه در الگوهای حرکتی کششی و فشاری بالا و پایین‌تنه.',
      icon: 'target',
      color: '#10B981',
      progress: Math.min(1, exercisesWithWeight / 5),
      earned: exercisesWithWeight >= 5,
      earnedAt: exercisesWithWeight >= 5 ? `${toPersianDigits(exercisesWithWeight)} حرکت` : null,
      currentValue: exercisesWithWeight,
      targetValue: 5,
      unit: 'حرکت',
    },
    {
      id: 'tonnage_25_tons',
      title: 'ماشین تناژ (۲۵ تن جابجایی)',
      requirement: 'جابجایی ۲۵ تن بار تمرینی در سوابق',
      detail: 'سازگاری فیبرهای تند-انقباض و تقویت چشمگیر چگالی استخوان‌ها.',
      icon: 'chartLine',
      color: '#06B6D4',
      progress: Math.min(1, totalTonnageTons / 25),
      earned: totalTonnageTons >= 25,
      earnedAt: totalTonnageTons >= 25 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 25,
      unit: 'تن',
    },
    {
      id: 'workouts_total_25',
      title: 'تعهد باشگاهی (۲۵ جلسه تمرین)',
      requirement: 'ثبت و تکمیل ۲۵ جلسه تمرین در تاریخچه',
      detail: 'تبدیل نظم و اراده تمرینی به هویت پایدار یک ورزشکار متعهد.',
      icon: 'shield',
      color: '#EC4899',
      progress: Math.min(1, totalWorkouts / 25),
      earned: totalWorkouts >= 25,
      earnedAt: totalWorkouts >= 25 ? `${toPersianDigits(totalWorkouts)} جلسه` : null,
      currentValue: totalWorkouts,
      targetValue: 25,
      unit: 'جلسه',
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
    {
      id: 'club_deadlift_160',
      title: 'کلوب ۱۶۰ کیلو ددلیفت',
      requirement: 'رسیدن به رکورد ۱۶۰ کیلو ددلیفت',
      detail: 'نقطه کمال قدرت زنجیره خلفی بدن شامل همسترینگ، باسن و فیله‌های کمری.',
      icon: 'bolt',
      color: '#F97316',
      progress: Math.min(1, deadliftWeight / 160),
      earned: deadliftWeight >= 160,
      earnedAt: deadliftWeight >= 160 ? `${toPersianDigits(deadliftWeight)} kg` : null,
      currentValue: deadliftWeight,
      targetValue: 160,
      unit: 'kg',
    },
    {
      id: 'club_big3_350',
      title: 'کلوب ۳۵۰ کیلو سه‌گانه قدرت',
      requirement: 'مجموع رکورد اسکوات، پرس و ددلیفت به ۳۵۰ کیلو',
      detail: 'ورود به جمع نخبگان قدرتی با توازن کامل توان در حرکات بنیادین.',
      icon: 'medal',
      color: '#8B5CF6',
      progress: Math.min(1, (benchWeight + squatWeight + deadliftWeight) / 350),
      earned: (benchWeight + squatWeight + deadliftWeight) >= 350,
      earnedAt: (benchWeight + squatWeight + deadliftWeight) >= 350 ? `${toPersianDigits(benchWeight + squatWeight + deadliftWeight)} kg` : null,
      currentValue: benchWeight + squatWeight + deadliftWeight,
      targetValue: 350,
      unit: 'kg',
    },
    {
      id: 'tonnage_100_tons',
      title: 'افسانه صد تنی (۱۰۰ تن تناژ)',
      requirement: 'جابجایی ۱۰۰ تن بار کل در کارنامه تمرینی',
      detail: 'ورود به تالار افتخار تناژ با اراده پولادین و پایبندی تمام‌عیار به پولاد سرد.',
      icon: 'crown',
      color: '#F43F5E',
      progress: Math.min(1, totalTonnageTons / 100),
      earned: totalTonnageTons >= 100,
      earnedAt: totalTonnageTons >= 100 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 100,
      unit: 'تن',
    },
  ]

  return [
    { label: 'نقاط عطف رکورد', badges: milestoneBadges },
    { label: 'کلوب‌های پولادین', badges: eliteBadges },
  ]
}

/**
 * Long-term lifetime consistency awards (sets, sessions, training hours).
 */
export function evaluateLifetimeAwards(S) {
  const workouts = S?.workouts || []
  const totalWorkouts = workouts.length
  const totalSets = workouts.reduce(
    (sum, w) => sum + (w.entries || []).reduce((es, e) => es + (e.sets || []).filter(s => s.done).length, 0),
    0,
  )
  const totalHours = Math.floor(workouts.reduce((sum, w) => sum + (Number(w.dur) || 0), 0) / 3600)

  return [
    {
      id: 'sets_total_1000',
      title: 'هزار ست پولادین',
      requirement: 'تکمیل ۱۰۰۰ ست تمرینی در کارنامه',
      detail: 'هزار ست متعهدانه؛ پایه و اساس استقامت عضلانی و مهارت حرکتی.',
      icon: 'flame',
      color: '#F59E0B',
      progress: Math.min(1, totalSets / 1000),
      earned: totalSets >= 1000,
      earnedAt: totalSets >= 1000 ? `${toPersianDigits(totalSets)} ست` : null,
      currentValue: totalSets,
      targetValue: 1000,
      unit: 'ست',
    },
    {
      id: 'workouts_total_100',
      title: 'صد جلسه تمرین',
      requirement: 'تکمیل ۱۰۰ جلسه تمرین ثبت‌شده',
      detail: 'ثبات سه‌رقمی؛ ورزش به بخشی جدایی‌ناپذیر از سبک زندگی شما تبدیل شده است.',
      icon: 'trophy',
      color: '#10B981',
      progress: Math.min(1, totalWorkouts / 100),
      earned: totalWorkouts >= 100,
      earnedAt: totalWorkouts >= 100 ? `${toPersianDigits(totalWorkouts)} جلسه` : null,
      currentValue: totalWorkouts,
      targetValue: 100,
      unit: 'جلسه',
    },
    {
      id: 'hours_total_100',
      title: 'صد ساعت باشگاه',
      requirement: 'ثبت ۱۰۰ ساعت زمان خالص تمرین',
      detail: 'صد ساعت سرمایه‌گذاری مستقیم روی قدرت، سلامت قلب و متابولیسم.',
      icon: 'clock',
      color: '#0EA5E9',
      progress: Math.min(1, totalHours / 100),
      earned: totalHours >= 100,
      earnedAt: totalHours >= 100 ? `${toPersianDigits(totalHours)} ساعت` : null,
      currentValue: totalHours,
      targetValue: 100,
      unit: 'ساعت',
    },
    {
      id: 'workouts_total_365',
      title: 'قهرمان ۳۶۵ روزه',
      requirement: 'تکمیل ۳۶۵ جلسه تمرین در تاریخچه',
      detail: 'یک سال کاملِ تمرین؛ نشانِ نهایی تعهد و استمرار ورزشی.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, totalWorkouts / 365),
      earned: totalWorkouts >= 365,
      earnedAt: totalWorkouts >= 365 ? `${toPersianDigits(totalWorkouts)} جلسه` : null,
      currentValue: totalWorkouts,
      targetValue: 365,
      unit: 'جلسه',
    },
  ]
}

export { evaluateCaffeineBadges } from './badges-model-nutrition.js'
export { evaluateCalorieBadges } from './badges-model-nutrition.js'
export { evaluateHydrationBadges } from './badges-model-nutrition.js'
export { evaluateNutritionBadges } from './badges-model-nutrition.js'
export { evaluateStepsBadges } from './badges-model-steps.js'
