// Comprehensive Smart Tips Bank with activity-state and time-of-day conditioning
// Full bilingual support (Persian & English) with category tags and contextual tones

export const SMART_TIPS = [
  // --- Intra-Workout Tips (Active session in progress) ---
  {
    id: 'intra-breathing',
    activity: 'active',
    time: null,
    icon: 'bolt',
    tone: 'emerald',
    tag: { fa: 'حین تمرین', en: 'In-Workout' },
    title: {
      fa: 'تکنیک تنفس والسالوا و ثبات تنه',
      en: 'Valsalva Maneuver & Core Bracing'
    },
    desc: {
      fa: 'قبل از شروع فاز منفی نفس عمیق شکمی بگیرید و تنه را قفل کنید. بازدم را بعد از عبور از سخت‌ترین نقطه حرکت انجام دهید.',
      en: 'Inhale deeply into your abdomen and brace your core before the eccentric phase. Exhale after clearing the sticking point.'
    }
  },
  {
    id: 'intra-rir',
    activity: 'active',
    time: null,
    icon: 'flame',
    tone: 'amber',
    tag: { fa: 'شدت ست', en: 'Set Intensity' },
    title: {
      fa: 'مدیریت فاصله تا ناتوانی (RIR)',
      en: 'Reps in Reserve (RIR) Control'
    },
    desc: {
      fa: 'در ست‌های تمرینی، ۱ تا ۲ تکرار ذخیره قبل از ناتوانی کامل نگه دارید تا کیفیت ست‌های بعدی حفظ شود.',
      en: 'Keep 1 to 2 reps in reserve on hypertrophy sets to prevent excessive neural fatigue and sustain performance across sets.'
    }
  },
  {
    id: 'intra-tempo',
    activity: 'active',
    time: null,
    icon: 'timer',
    tone: 'blue',
    tag: { fa: 'تمپوی حرکت', en: 'Movement Tempo' },
    title: {
      fa: 'کنترل فاز منفی حرکت (۲ تا ۳ ثانیه)',
      en: 'Control the Eccentric Phase'
    },
    desc: {
      fa: 'پایین آوردن کنترل‌شده وزنه بیشترین تنش مکانیکی را ایجاد می‌کند. از پرتاب وزنه یا سقوط آزاد خودداری کنید.',
      en: 'Lowering the weight under control (2-3 seconds) maximizes mechanical tension, the primary driver for hypertrophy.'
    }
  },
  {
    id: 'intra-rest',
    activity: 'active',
    time: null,
    icon: 'heart',
    tone: 'purple',
    tag: { fa: 'استراحت ست', en: 'Rest Intervals' },
    title: {
      fa: 'استراحت کافی بین ست‌های سنگین',
      en: 'Optimal Inter-Set Rest'
    },
    desc: {
      fa: 'برای حرکات چندمفصلی ۲ تا ۳ دقیقه و حرکات تک‌مفصلی ۶۰ تا ۹۰ ثانیه استراحت کنید تا ATP عضلانی بازسازی شود.',
      en: 'Rest 2-3 minutes for heavy compound lifts and 60-90 seconds for isolation moves to fully resynthesize cellular ATP.'
    }
  },

  // --- Post-Workout Tips (Workout completed today) ---
  {
    id: 'post-protein',
    activity: 'post',
    time: null,
    icon: 'sparkles',
    tone: 'emerald',
    tag: { fa: 'ریکاوری فوری', en: 'Post-Workout' },
    title: {
      fa: 'پنجره سنتز پروتئین عضلانی',
      en: 'Protein Synthesis Window'
    },
    desc: {
      fa: 'مصرف ۲۰ تا ۳۵ گرم پروتئین باکیفیت به همراه کربوهیدرات در ۲ ساعت پس از تمرین، فرایند ترمیم بافت را تسریع می‌کند.',
      en: 'Consuming 20-35g of high-quality protein with carbohydrates within 2 hours kicks off muscle protein synthesis.'
    }
  },
  {
    id: 'post-hydration',
    activity: 'post',
    time: null,
    icon: 'water',
    tone: 'blue',
    tag: { fa: 'هیدراتاسیون', en: 'Hydration' },
    title: {
      fa: 'جبران مایعات و الکترولیت‌ها',
      en: 'Replenish Fluids & Electrolytes'
    },
    desc: {
      fa: 'به ازای هر کیلوگرم کاهش وزن ناشی از تعریق، ۱ تا ۱.۲ لیتر آب همراه با اندکی نمک یا سدیم بنوشید.',
      en: 'Drink 1 to 1.2 liters of water with a pinch of electrolytes for every kilogram of fluid lost through perspiration.'
    }
  },
  {
    id: 'post-cooldown',
    activity: 'post',
    time: null,
    icon: 'heart',
    tone: 'teal',
    tag: { fa: 'آرام‌سازی', en: 'Cooldown' },
    title: {
      fa: 'فعال‌سازی سیستم پاراسمپاتیک',
      en: 'Parasympathetic Reset'
    },
    desc: {
      fa: '۵ دقیقه تنفس آرام دیافراگمی یا کشش ملایم به سیستم عصبی سیگنال پایان استرس و آغاز ریکاوری می‌دهد.',
      en: '5 minutes of slow diaphragmatic breathing signals your nervous system to switch from fight-or-flight into recovery.'
    }
  },

  // --- Pre-Workout Tips (Routine scheduled, not completed yet) ---
  {
    id: 'pre-warmup',
    activity: 'pre',
    time: null,
    icon: 'flame',
    tone: 'amber',
    tag: { fa: 'آماده‌سازی', en: 'Pre-Workout' },
    title: {
      fa: 'گرم کردن پویا و فعال‌سازی مفاصل',
      en: 'Dynamic Warmup & Joint Mobility'
    },
    desc: {
      fa: '۵ تا ۸ دقیقه تحرک‌پذیری مفاصل و ست‌های سبک هرمی باعث افزایش دمای عضلانی و کاهش خطر آسیب‌دیدگی می‌شود.',
      en: '5 to 8 minutes of dynamic joint mobility and ramp-up sets increases tissue temperature and primes synovial fluid.'
    }
  },
  {
    id: 'pre-fuel',
    activity: 'pre',
    time: null,
    icon: 'bolt',
    tone: 'blue',
    tag: { fa: 'انرژی تمرین', en: 'Pre-Fuel' },
    title: {
      fa: 'کربوهیدرات زودهضم قبل از تمرین',
      en: 'Fast-Digesting Pre-Workout Carbs'
    },
    desc: {
      fa: 'یک میان‌وعده سبک شامل ۳۰ تا ۴۰ گرم کربوهیدرات ساده (مانند موز یا جو دوسر) ۱ ساعت قبل از تمرین به پر ماندن گلیکوژن کمک می‌کند.',
      en: 'A light snack with 30-40g of easily digestible carbs 45-60 minutes prior ensures readily available blood glucose.'
    }
  },

  // --- Rest Day Tips ---
  {
    id: 'rest-active',
    activity: 'rest',
    time: null,
    icon: 'sparkles',
    tone: 'teal',
    tag: { fa: 'ریکاوری فعال', en: 'Active Recovery' },
    title: {
      fa: 'پیاده‌روی سبک و تخلیه اسید لاکتیک',
      en: 'Active Recovery & NEAT'
    },
    desc: {
      fa: '۲۰ تا ۳۰ دقیقه پیاده‌روی ملایم جریان خون به عضلات را تقویت کرده و بدون وارد کردن استرس، ترمیم بافت‌ها را سرعت می‌بخشد.',
      en: 'A light 20-30 minute walk promotes muscular blood flow and nutrient delivery without inducing systemic fatigue.'
    }
  },
  {
    id: 'rest-nutrition',
    activity: 'rest',
    time: null,
    icon: 'heart',
    tone: 'purple',
    tag: { fa: 'تغذیه روز استراحت', en: 'Rest Day Nutrition' },
    title: {
      fa: 'حفظ مصرف پروتئین در روز استراحت',
      en: 'Maintain Protein on Rest Days'
    },
    desc: {
      fa: 'رشد و ترمیم عضلات در روزهای استراحت رخ می‌دهد؛ پروتئین دریافتی خود را همانند روزهای تمرین بالا نگه دارید.',
      en: 'Muscles grow when you rest, not when you lift. Keep daily protein intake consistent even when not working out.'
    }
  },

  // --- Time-of-Day Specific Tips ---
  {
    id: 'time-morning-light',
    activity: null,
    time: 'morning',
    icon: 'sun',
    tone: 'amber',
    tag: { fa: 'صبحگاه', en: 'Morning' },
    title: {
      fa: 'نور طبیعی صبحگاهی و ریتم شبانه‌روزی',
      en: 'Morning Sunlight & Circadian Clock'
    },
    desc: {
      fa: '۱۰ تا ۱۵ دقیقه قرار گرفتن در معرض نور خورشید پس از بیداری ترشح کورتیزول طبیعی را تنظیم و تمرکز روزانه را بالا می‌برد.',
      en: 'Getting 10-15 minutes of outdoor sunlight early anchors your circadian clock and optimizes daytime alertness.'
    }
  },
  {
    id: 'time-afternoon-peak',
    activity: null,
    time: 'afternoon',
    icon: 'bolt',
    tone: 'blue',
    tag: { fa: 'عصرگاه', en: 'Afternoon' },
    title: {
      fa: 'اوج دمای بدن و قدرت انقباض عضلانی',
      en: 'Afternoon Peak Strength Window'
    },
    desc: {
      fa: 'دمای مرکزی بدن و هماهنگی عصبی-عضلانی در ساعات عصر در بالاترین حد است؛ زمانی عالی برای زدن رکوردهای شخصی.',
      en: 'Core body temperature and nerve conduction velocity peak in late afternoon, making it prime time for heavy lifts.'
    }
  },
  {
    id: 'time-night-sleep',
    activity: null,
    time: 'night',
    icon: 'moon',
    tone: 'purple',
    tag: { fa: 'بهداشت خواب', en: 'Sleep Hygiene' },
    title: {
      fa: 'خواب عمیق و ترشح هورمون رشد (GH)',
      en: 'Deep Sleep & Growth Hormone'
    },
    desc: {
      fa: 'بیش از ۷۰٪ ترشح شبانه هورمون رشد در فاز امواج آهسته خواب رخ می‌دهد. اتاق تاریک و خنک (۱۸-۱۹ درجه) خواب عمیق را تضمین می‌کند.',
      en: 'Up to 70% of daily human growth hormone is pulsed during deep slow-wave sleep. Keep the bedroom cool and dark.'
    }
  },

  // --- Foundational Science & Hypertrophy ---
  {
    id: 'science-overload',
    activity: null,
    time: null,
    icon: 'sparkles',
    tone: 'blue',
    tag: { fa: 'هایپرتروفی', en: 'Hypertrophy' },
    title: {
      fa: 'اصل اضافه‌بار تدریجی (Progressive Overload)',
      en: 'Progressive Overload Principle'
    },
    desc: {
      fa: 'برای رشد مداوم، در هر جلسه تلاش کنید یا ۱ تکرار به ست‌ها بیفزایید یا بار وزنه را ۱ تا ۲.۵ درصد افزایش دهید.',
      en: 'To stimulate growth, incrementally add 1 rep to your sets or increase weight by 1-2.5% over time.'
    }
  }
]

/**
 * Determine the user's current context and pick an intelligent tip
 * @param {Object} context { isActive, isDoneToday, hasRoutinesToday }
 * @param {Date} [now]
 * @returns {Array} List of matched tips sorted by relevance
 */
export function getSmartTipsForContext({ isActive, isDoneToday, hasRoutinesToday }, now = new Date()) {
  const hour = now.getHours()
  const timeOfDay = hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'night'

  let currentActivity = 'rest'
  if (isActive) currentActivity = 'active'
  else if (isDoneToday) currentActivity = 'post'
  else if (hasRoutinesToday) currentActivity = 'pre'

  // Score tips by relevance
  const scored = SMART_TIPS.map(tip => {
    let score = 0
    if (tip.activity === currentActivity) score += 10
    if (tip.time === timeOfDay) score += 6
    if (!tip.activity && !tip.time) score += 1 // general tips
    return { tip, score }
  })

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score)
  return scored.map(s => s.tip)
}
