/**
 * Pure domain logic for Women's Health & Physiological Cycle
 * Follows Delband Flutter implementation (lib/features/womens)
 * Combines Health Connect telemetry with local logging & physiological models.
 */

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function womensAsset(file) {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'
  return `${base.endsWith('/') ? base : `${base}/`}assets/womens/${file}`
}

export const WOMENS_CYCLE_SYNC_EVENT = 'biopod:womens-cycle-updated'

export const CYCLE_PALETTE = {
  ink: '#0A090A',
  muted: '#777677',
  surface: '#F7F7F7',
  track: '#ECECEE',
  period: '#FF4D6D',
  follicular: '#10B981',
  ovulation: '#00B4D8',
  luteal: '#8B5CF6',
  pms: '#FFB703',
  pink: '#FF7F8F',
  pinkTint: '#FFE4E8'
}

export const CYCLE_PHASES = {
  period: {
    id: 'period',
    name: 'پریود',
    titleFa: 'دوران قاعدگی',
    titleEn: 'Menstrual Phase',
    icon: 'droplet',
    color: '#FF4D6D',
    bg: 'rgba(255, 77, 109, 0.12)',
    border: 'rgba(255, 77, 109, 0.25)',
    descriptionFa: 'بدن در حال بازیابی است. هورمون‌ها در سطح پایه؛ تمرکز بر حرکات کششی، موبیلیتی و گرم نگه‌داشتن بدن.',
    descriptionEn: 'Hormones at baseline. Prioritize mobility, gentle walking, and active recovery.',
    trainingStrategyFa: 'ریکاوری فعال و موبیلیتی',
    trainingStrategyEn: 'Active Recovery & Mobility',
    trainingIntensityPct: 45,
    assistantPrompt: 'برای تسکین گرفتگی و خستگی روزهای پریود چه تمرینی مناسب است؟'
  },
  follicular: {
    id: 'follicular',
    name: 'فولیکولار',
    titleFa: 'فاز فولیکولار',
    titleEn: 'Follicular Phase',
    icon: 'activity',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.25)',
    descriptionFa: 'افزایش ترشح استروژن و حساسیت بالا به انسولین؛ سطح انرژی رو به بالا و بهترین پنجره هایپرتروفی.',
    descriptionEn: 'Estrogen rising; high insulin sensitivity and rapid recovery. Prime time for heavy lifting.',
    trainingStrategyFa: 'تمرینات پرفشار و افزایش وزنه',
    trainingStrategyEn: 'Progressive Overload & Strength',
    trainingIntensityPct: 85,
    assistantPrompt: 'در فاز فولیکولار چه نوع برنامه قدرتی بیشترین بازدهی هایپرتروفی را دارد؟'
  },
  ovulation: {
    id: 'ovulation',
    name: 'تخمک‌گذاری',
    titleFa: 'پنجره تخمک‌گذاری',
    titleEn: 'Ovulation Window',
    icon: 'sun',
    color: '#00B4D8',
    bg: 'rgba(0, 180, 216, 0.12)',
    border: 'rgba(0, 180, 216, 0.25)',
    descriptionFa: 'اوج توان انفجاری عصبی-عضلانی؛ ترشح حداکثری استروژن و پنجره طلایی ثبت رکوردهای جدید (PR).',
    descriptionEn: 'Peak neuromuscular power. Golden window for personal records and maximal efforts.',
    trainingStrategyFa: 'ثبت رکورد جدید (PR) و توان انفجاری',
    trainingStrategyEn: 'Peak Power & PR Attempts',
    trainingIntensityPct: 100,
    assistantPrompt: 'تمرین پرفشار در روزهای تخمک‌گذاری چه شرایط احتیاطی در مفاصل دارد؟'
  },
  luteal: {
    id: 'luteal',
    name: 'لوتئال',
    titleFa: 'فاز لوتئال',
    titleEn: 'Luteal Phase',
    icon: 'moon',
    color: '#8B5CF6',
    bg: 'rgba(139, 92, 246, 0.12)',
    border: 'rgba(139, 92, 246, 0.25)',
    descriptionFa: 'برتری پروژسترون و افزایش اندک دمای پایه؛ ضربان قلب استراحت کمی بالاتر و تمرکز بر تمپوی کنترل‌شده.',
    descriptionEn: 'Progesterone dominant. Slight increase in resting HR. Maintain steady cadence and hydration.',
    trainingStrategyFa: 'حجم متوسط و تکرارهای با ثبات',
    trainingStrategyEn: 'Moderate Volume & Steady Tempo',
    trainingIntensityPct: 70,
    assistantPrompt: 'چرا ضربان قلب استراحت در فاز لوتئال بالاتر است و چگونه باید تمرین کرد؟'
  },
  pms: {
    id: 'pms',
    name: 'PMS',
    titleFa: 'سندرم پیش‌قاعدگی',
    titleEn: 'Premenstrual Phase (PMS)',
    icon: 'bolt',
    color: '#FFB703',
    bg: 'rgba(255, 183, 3, 0.12)',
    border: 'rgba(255, 183, 3, 0.25)',
    descriptionFa: 'روزهای حساس هورمونی؛ خواب کافی، کاهش سدیم و کافئین و پیاده‌روی منظم شدت علائم را مهار می‌کند.',
    descriptionEn: 'Hormonal shift before menses. Optimize sleep, hydrate, and reduce sodium/stimulants.',
    trainingStrategyFa: 'تمرین ملایم هوازی، پیاده‌روی و یوگا',
    trainingStrategyEn: 'Light Aerobic, Yoga & De-stress',
    trainingIntensityPct: 55,
    assistantPrompt: 'چطور نوسانات خلقی و بی‌خوابی روزهای پیش از قاعدگی را مدیریت کنم؟'
  }
}

export const CYCLE_MODES = [
  { id: 'track', labelFa: 'پایش چرخه', shortLabelFa: 'ردیابی', icon: 'calendar', descFa: 'پیش‌بینی پریود و علائم، بدون توصیه‌ی باروری.' },
  { id: 'conceive', labelFa: 'اقدام به بارداری', shortLabelFa: 'بارداری‌خواهی', icon: 'heart', descFa: 'پنجره‌ی باروری و بهترین روزها، بر پایه‌ی دما و علائم.' },
  { id: 'prevent', labelFa: 'پیشگیری', shortLabelFa: 'پیشگیری', icon: 'shield', descFa: 'روزهای کم‌خطر و پرخطر، با روش دمایی — همراه با روش دوم.' },
  { id: 'pregnant', labelFa: 'بارداری', shortLabelFa: 'باردارم', icon: 'heartFill', descFa: 'خط پایه‌ی تازه، اهداف تمرینی خاموش، تمرکز بر علائم حیاتی.' }
]

export const FLOW_LEVELS = [
  { id: 'spotting', labelFa: 'لکه‌بینی', bars: 1, descFa: 'بدون نیاز به تعویض مکرر' },
  { id: 'light', labelFa: 'خون‌ریزی کم', bars: 2, descFa: '۱ تا ۲ پد در روز' },
  { id: 'medium', labelFa: 'متوسط', bars: 3, descFa: '۳ تا ۴ پد در روز' },
  { id: 'heavy', labelFa: 'شدید', bars: 4, descFa: '۵ پد یا بیشتر؛ نیازمند توجه به ذخایر آهن' }
]

export const SYMPTOM_ITEMS = [
  { id: 'cramps', labelFa: 'گرفتگی شکمی', icon: 'zap' },
  { id: 'headache', labelFa: 'سردرد', icon: 'alert-circle' },
  { id: 'bloating', labelFa: 'احساس نفخ', icon: 'droplet' },
  { id: 'fatigue', labelFa: 'خستگی مفرط', icon: 'battery-charging' },
  { id: 'mood_swings', labelFa: 'نوسان خلق‌وخو', icon: 'smile' },
  { id: 'tender_breasts', labelFa: 'حساسیت سینه', icon: 'shield' },
  { id: 'acne', labelFa: 'آکنه و پوست', icon: 'sun' },
  { id: 'cravings', labelFa: 'میل به شیرینی', icon: 'coffee' }
]

export const SUPPLEMENTS_BY_PHASE = {
  period: [
    { id: 'iron', nameFa: 'آهن و ویتامین C', reasonFa: 'جبران افت هموگلوبین و اکسیژن‌رسانی' },
    { id: 'magnesium', nameFa: 'منیزیم گلایسینات', reasonFa: 'کاهش اسپاسم و انقباض عضلات رحم' }
  ],
  follicular: [
    { id: 'omega3', nameFa: 'امگا ۳ (EPA/DHA)', reasonFa: 'کاهش التهاب و تقویت ریکاوری عضلانی' },
    { id: 'b_complex', nameFa: 'ب کمپلکس', reasonFa: 'حمایت از سوخت‌وساز کربوهیدرات در تمرین سنگین' }
  ],
  ovulation: [
    { id: 'zinc', nameFa: 'روی (زینک)', reasonFa: 'پشتیبانی از تعادل هورمونی و تقسیم سلولی' },
    { id: 'antioxidants', nameFa: 'آنتی‌اکسیدان‌ها / کوکیوتن', reasonFa: 'حفاظت در برابر استرس اکسیداتیو توان بیشینه' }
  ],
  luteal: [
    { id: 'vitamin_b6', nameFa: 'ویتامین B6', reasonFa: 'تسهیل تولید دوپامین و سروتونین برای ثبات خلق' },
    { id: 'magnesium', nameFa: 'منیزیم شبانه', reasonFa: 'بهبود کیفیت خواب عمیق و تعدیل ضربان قلب' }
  ],
  pms: [
    { id: 'chasteberry', nameFa: 'عصاره گیاه ویتکس / چست‌بری', reasonFa: 'کاهش حساسیت سینه و ورم پیش از قاعدگی' },
    { id: 'magnesium', nameFa: 'منیزیم و ال‌تیانین', reasonFa: 'آرام‌بخشی سیستم عصبی خودمختار' }
  ]
}

/**
 * Determines which physiological phase a day falls in
 * Scaled to 28-day reference model
 */
export function calculateCyclePhase(day, cycleLength = 28) {
  if (!day || day <= 0) return 'period'
  const scaled = cycleLength === 28 ? day : Math.min(28, Math.max(1, Math.round((day / cycleLength) * 28)))
  if (scaled <= 5) return 'period'
  if (scaled <= 11) return 'follicular'
  if (scaled <= 16) return 'ovulation'
  if (scaled <= 23) return 'luteal'
  return 'pms'
}

export function calculateDaysToPeriod(day, cycleLength = 28) {
  if (!day || day <= 0) return cycleLength
  const remaining = cycleLength - day
  return remaining >= 0 ? remaining : 0
}

export function toPersianDecimal(val, digits = 1) {
  if (val == null || isNaN(val)) return '--'
  const fixed = Number(val).toFixed(digits)
  return fixed.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫')
}

export function getCycleTips(day, cycleLength = 28) {
  const phase = calculateCyclePhase(day, cycleLength)
  const tipMap = {
    period: [
      'دمنوش زنجبیل یا بابونه انقباض و التهاب عضله را کاهش می‌دهد.',
      'پیاده‌روی سبک و حرکات موبیلیتی لگن از استراحت مطلق بسیار مؤثرتر است.'
    ],
    follicular: [
      'بدن در این فاز کربوهیدرات‌ها را با بازدهی بالا مصرف می‌کند؛ زمان ایده‌آل افزایش وزنه.',
      'توان ریکاوری عضلانی بالاست؛ برنامه تمرینی پرحجم را اکنون آغاز کن.'
    ],
    ovulation: [
      'بیشترین قدرت عصبی-عضلانی در این ۴۸ ساعت است؛ فرصت ثبت رکورد یک تکرار بیشینه (1RM).',
      'به دلیل اثر استروژن بر رباط‌ها، گرم‌کردن کامل مفاصل را جدی بگیر.'
    ],
    luteal: [
      'تمایل به شیرینی پاسخی طبیعی به افزایش متابولیسم است؛ از مغزها و پروتئین استفاده کن.',
      'ضربان استراحت بالاتر است؛ سرعت تمرین را متعادل نگه دار و آب فراوان بنوش.'
    ],
    pms: [
      'کافئین و نمک اضافه را کاهش بده تا نفخ و بی‌قراری شبانه کنترل شود.',
      'دوش آب گرم و تنفس دیافراگمی زمان به خواب رفتن را به شکل محسوس کوتاه می‌کند.'
    ]
  }
  return tipMap[phase] || tipMap.follicular
}

/**
 * Historical cycle records for regularity chart
 */
export function generateCycleHistory() {
  return [
    { month: 'آبان', days: 28, regularity: 'منظم', status: 'optimal' },
    { month: 'آذر', days: 29, regularity: 'طبیعی', status: 'optimal' },
    { month: 'دی', days: 27, regularity: 'طبیعی', status: 'optimal' },
    { month: 'بهمن', days: 28, regularity: 'منظم', status: 'optimal' },
    { month: 'اسفند', days: 30, regularity: 'طبیعی', status: 'optimal' },
    { month: 'فروردین', days: 28, regularity: 'منظم (دوره جاری)', status: 'current' }
  ]
}

/**
 * Generates synthetic but physiologically accurate diurnal/nocturnal telemetry trends
 * (Basal Body Temperature in °C + Heart Rate Variability in ms across the 28 days)
 */
export function generateBodySignalsTrend(cycleLength = 28, currentDay = 14) {
  const points = []
  for (let d = 1; d <= cycleLength; d++) {
    // Follicular: temp ~36.3 - 36.4°C, HRV ~55 - 65ms
    // Post-ovulation luteal shift: temp jumps by +0.3 to +0.45°C, HRV dips to ~42 - 50ms
    const isLutealOrPms = d >= 15
    const baseTemp = isLutealOrPms ? 36.75 : 36.35
    const noiseTemp = Math.sin(d * 1.3) * 0.08
    const temp = Number((baseTemp + noiseTemp).toFixed(2))

    const baseHrv = isLutealOrPms ? 46 : 60
    const noiseHrv = Math.round(Math.cos(d * 0.9) * 5)
    const hrv = baseHrv + noiseHrv

    points.push({
      day: d,
      temp,
      hrv,
      isToday: d === currentDay
    })
  }
  return points
}

/**
 * Module toggles config definition
 * Some modules enabled by default, others disabled until user activates them.
 */
export const DEFAULT_WOMENS_MODULES = {
  womens_ring: { id: 'womens_ring', labelFa: 'حلقه تعاملی چرخه و انتخاب روز', category: 'core', defaultOn: true },
  womens_quick_log: { id: 'womens_quick_log', labelFa: 'ثبت سریع علائم روزانه', category: 'tracking', defaultOn: true },
  womens_phase: { id: 'womens_phase', labelFa: 'تشریح فیزیولوژی و راهبرد تمرین', category: 'core', defaultOn: true },
  womens_calendar: { id: 'womens_calendar', labelFa: 'تقویم شبکه‌ای کل چرخه', category: 'tracking', defaultOn: true },
  womens_mode_selector: { id: 'womens_mode_selector', labelFa: 'انتخاب موقعیت کاربری (۴ مود)', category: 'core', defaultOn: true },
  womens_period_flow: { id: 'womens_period_flow', labelFa: 'ردیاب شدت و رنگ خون‌ریزی', category: 'tracking', defaultOn: true },
  womens_fertility: { id: 'womens_fertility', labelFa: 'پنجره باروری و تأیید تخمک‌گذاری', category: 'analysis', defaultOn: true },
  womens_body_signals: { id: 'womens_body_signals', labelFa: 'نمودار ترند دمای پایه و HRV', category: 'analysis', defaultOn: true },
  womens_training_load: { id: 'womens_training_load', labelFa: 'سقف بار تمرینی ورزشی', category: 'athletics', defaultOn: true },
  cycle_protocol: { id: 'cycle_protocol', labelFa: 'دستور تغذیه، کافئین و تمرین روز', category: 'athletics', defaultOn: true },
  cycle_readiness: { id: 'cycle_readiness', labelFa: 'شاخص آمادگی عصبی چرخه', category: 'athletics', defaultOn: true },
  cycle_advice: { id: 'cycle_advice', labelFa: 'بایدها و نبایدهای فاز هورمونی', category: 'athletics', defaultOn: true },
  womens_predictions: { id: 'womens_predictions', labelFa: 'پیش‌بینی رویدادها، آمادگی پریود و PMS', category: 'analysis', defaultOn: true },
  womens_supplements: { id: 'womens_supplements', labelFa: 'چک‌لیست مکمل‌های هماهنگ با فاز', category: 'lifestyle', defaultOn: true },
  womens_care: { id: 'womens_care', labelFa: 'همراه این روزها و اقدامات تسکین', category: 'care', defaultOn: true },
  womens_red_flags: { id: 'womens_red_flags', labelFa: 'علائم هشدار و راهنمای مراجعه به پزشک', category: 'care', defaultOn: true },
  womens_log_history: { id: 'womens_log_history', labelFa: 'تاریخچه خوداظهاری‌ها و لاگ‌ها', category: 'tracking', defaultOn: true },
  womens_sharing: { id: 'womens_sharing', labelFa: 'اشتراک‌گذاری با پارتنر و دوستان', category: 'care', defaultOn: true },
  womens_regularity: { id: 'womens_regularity', labelFa: 'آنالیز پایداری چرخه', category: 'analysis', defaultOn: true },
  pregnancy_brief: { id: 'pregnancy_brief', labelFa: 'خلاصه تکامل هفتگی جنین', category: 'pregnancy', defaultOn: true },
  pregnancy_temp: { id: 'pregnancy_temp', labelFa: 'ثبات دمای پوست در بارداری', category: 'pregnancy', defaultOn: true },
  pregnancy_details: { id: 'pregnancy_details', labelFa: 'جزئیات بارداری و برچسب‌های روز', category: 'pregnancy', defaultOn: true }
}

export const BLOOD_COLORS = [
  { id: 'orange', labelFa: 'نارنجی', hex: '#FF8A00' },
  { id: 'light', labelFa: 'قرمز روشن', hex: '#FF3366' },
  { id: 'dark', labelFa: 'قرمز تیره', hex: '#8E001A' },
  { id: 'brown', labelFa: 'قهوه‌ای', hex: '#6D4C41' }
]

export const SYMPTOM_GROUPS = [
  {
    id: 'bleeding',
    title: 'میزان خونریزی',
    style: 'icons',
    multi: false,
    periodOnly: true,
    options: [
      { id: 'spot', label: 'لکه‌بینی' },
      { id: 'low', label: 'کم' },
      { id: 'medium', label: 'متوسط' },
      { id: 'high', label: 'زیاد' }
    ]
  },
  {
    id: 'color',
    title: 'رنگ خون',
    style: 'swatches',
    multi: false,
    periodOnly: true,
    options: [
      { id: 'orange', label: 'نارنجی' },
      { id: 'light', label: 'قرمز روشن' },
      { id: 'dark', label: 'قرمز تیره' },
      { id: 'brown', label: 'قهوه‌ای' }
    ]
  },
  {
    id: 'physical',
    title: 'وضعیت جسمی',
    style: 'chips',
    multi: true,
    options: [
      { id: 'cramps', label: 'درد شکم' },
      { id: 'headache', label: 'سردرد' },
      { id: 'breast', label: 'درد سینه' },
      { id: 'back', label: 'کمردرد' },
      { id: 'bloating', label: 'نفخ' },
      { id: 'acne', label: 'جوش پوستی' },
      { id: 'fatigue', label: 'خستگی' },
      { id: 'none', label: 'بدون علامت' }
    ]
  },
  {
    id: 'mood',
    title: 'حال و خلق',
    style: 'chips',
    multi: true,
    options: [
      { id: 'calm', label: 'آرام' },
      { id: 'happy', label: 'سرحال' },
      { id: 'irritable', label: 'زودرنج' },
      { id: 'anxious', label: 'مضطرب' },
      { id: 'low', label: 'بی‌حوصله' },
      { id: 'focused', label: 'متمرکز' }
    ]
  },
  {
    id: 'discharge',
    title: 'ترشحات',
    style: 'chips',
    hint: 'شفاف و کِشدار معمولاً نزدیک تخمک‌گذاری دیده می‌شود.',
    multi: false,
    options: [
      { id: 'none', label: 'ندارم' },
      { id: 'sticky', label: 'چسبنده' },
      { id: 'creamy', label: 'کرمی' },
      { id: 'eggwhite', label: 'شفاف و کِشدار' }
    ]
  },
  {
    id: 'pain',
    title: 'شدت درد',
    style: 'scale',
    scale: true,
    hint: 'اگر چند روز پشت‌سرهم بالای «زیاد» بماند، ارزش پیگیری دارد.',
    options: [
      { id: '0', label: 'ندارم' },
      { id: '1', label: 'خیلی کم' },
      { id: '2', label: 'کم' },
      { id: '3', label: 'متوسط' },
      { id: '4', label: 'زیاد' },
      { id: '5', label: 'خیلی زیاد' }
    ]
  },
  {
    id: 'energy',
    title: 'سطح انرژی',
    style: 'scale',
    scale: true,
    options: [
      { id: '1', label: 'بسیار کم' },
      { id: '2', label: 'کم' },
      { id: '3', label: 'معمولی' },
      { id: '4', label: 'خوب' },
      { id: '5', label: 'عالی' }
    ]
  },
  {
    id: 'sleep',
    title: 'کیفیت خواب دیشب',
    style: 'scale',
    scale: true,
    hint: 'این را کنار عدد پایشگر می‌گذاریم؛ حس تو و داده گاهی فرق دارند.',
    options: [
      { id: '1', label: 'خیلی بد' },
      { id: '2', label: 'بد' },
      { id: '3', label: 'معمولی' },
      { id: '4', label: 'خوب' },
      { id: '5', label: 'عالی' }
    ]
  },
  {
    id: 'meds',
    title: 'دارو و مکمل',
    style: 'chips',
    multi: true,
    options: [
      { id: 'none', label: 'مصرف نکردم' },
      { id: 'painkiller', label: 'مسکن' },
      { id: 'iron', label: 'آهن' },
      { id: 'magnesium', label: 'منیزیم' },
      { id: 'vitd', label: 'ویتامین D' },
      { id: 'ocp', label: 'قرص هورمونی' }
    ]
  }
]

export const PHASE_PROTOCOLS = {
  period: [
    { id: 'diet', icon: 'coffee', title: 'تغذیه', value: 'آهن ۱۸ میلی‌گرم', detail: 'عدس، اسفناج، گوشت قرمز کم‌چرب با ویتامین C برای حداکثر جذب.' },
    { id: 'caffeine', icon: 'alertCircle', title: 'کافئین', value: 'حداکثر ۲۰۰ میلی‌گرم', detail: 'معادل حدود ۲ فنجان؛ بیش از این گرفتگی و انقباض رحمی را تشدید می‌کند.' },
    { id: 'workout', icon: 'activity', title: 'تمرین', value: 'سبک، موبیلیتی و پیاده‌روی', detail: 'کشش ملایم مفاصل لگن؛ گرم نگه‌داشتن شکم بسیار تسکین‌بخش است.' }
  ],
  follicular: [
    { id: 'diet', icon: 'coffee', title: 'تغذیه', value: 'پروتئین ۱٫۶ گرم/کیلوگرم', detail: 'بالاترین بازده هایپرتروفی عضلانی؛ از وعده‌های پروتئینی غافل نشو.' },
    { id: 'caffeine', icon: 'alertCircle', title: 'کافئین', value: 'تا ۳۰۰ میلی‌گرم', detail: 'تحمل کافئین در این فاز بالاست؛ تا ۶ ساعت قبل خواب بدون مانع است.' },
    { id: 'workout', icon: 'activity', title: 'تمرین', value: 'قدرتی سنگین و افزایش وزنه', detail: 'سنگین‌ترین جلسات تمرینی ماه را اکنون برنامه‌ریزی کن.' }
  ],
  ovulation: [
    { id: 'diet', icon: 'coffee', title: 'تغذیه', value: 'فیبر بالا و هیدراتاسیون فراوان', detail: 'استروژن در اوج است؛ آب و سبزیجات تازه نفخ احتمالی را مهار می‌کنند.' },
    { id: 'caffeine', icon: 'alertCircle', title: 'کافئین', value: 'تا ۲۵۰ میلی‌گرم', detail: 'خواب این روزها کمی حساس‌تر است؛ مصرف کافئین را به صبح محدود کن.' },
    { id: 'workout', icon: 'activity', title: 'تمرین', value: 'سرعتی-انفجاری با گرم‌کردن کامل', detail: 'توان بیشینه است اما رباط‌ها به دلیل استروژن شل‌ترند؛ مفاصل را کامل گرم کن.' }
  ],
  luteal: [
    { id: 'diet', icon: 'coffee', title: 'تغذیه', value: '۱۰۰ تا ۲۰۰ کیلوکالری مازاد', detail: 'متابولیسم پایه بالاتر است؛ کم‌خوری باعث ایجاد ولع قند شدید شبانه می‌شود.' },
    { id: 'caffeine', icon: 'alertCircle', title: 'کافئین', value: 'حداکثر ۱۵۰ میلی‌گرم', detail: 'حساسیت سیستم عصبی به کافئین بالاست و خواب شب را مختل می‌سازد.' },
    { id: 'workout', icon: 'activity', title: 'تمرین', value: 'حجم متوسط و تکرارهای باثبات', detail: 'تمپوی کنترل‌شده را جایگزین وزنه‌های بیشینه کن.' }
  ],
  pms: [
    { id: 'diet', icon: 'coffee', title: 'تغذیه', value: 'کاهش شدید سدیم و قند ساده', detail: 'کاهش نمک از احتباس مایعات و تورم دردناک جلوگیری می‌کند.' },
    { id: 'caffeine', icon: 'alertCircle', title: 'کافئین', value: 'حداکثر ۱۰۰ میلی‌گرم یا دمنوش', detail: 'ترجیحاً دمنوش بابونه یا زنجبیل بدون کافئین مصرف کن.' },
    { id: 'workout', icon: 'activity', title: 'تمرین', value: 'یوگا، تنفس عمیق و پیاده‌روی', detail: 'تمرکز بر کاهش سطح کورتیزول و بهبود کیفیت خواب شب.' }
  ]
}

export const PHASE_ADVICE = {
  period: {
    dos: [
      { text: 'کمپرس گرم روی شکم و لگن', icon: 'zap' },
      { text: 'پیاده‌روی سبک و کشش عضلات لگن', icon: 'activity' },
      { text: 'دمنوش زنجبیل یا بابونه', icon: 'coffee' },
      { text: 'خواب زودهنگام و استراحت کافی', icon: 'moon' }
    ],
    donts: [
      { text: 'تمرینات پرفشار یا رکوردگیری سنگین', icon: 'x' },
      { text: 'کافئین زیاد و نوشیدنی‌های گازدار', icon: 'x' },
      { text: 'سرد ماندن پاها و ناحیه شکم', icon: 'x' }
    ]
  },
  follicular: {
    dos: [
      { text: 'تمرینات قدرتی و اضافه بار تدریجی', icon: 'activity' },
      { text: 'یادگیری حرکات پیچیده و مهارت تازه', icon: 'sun' },
      { text: 'پروتئین باکیفیت و کربوهیدرات پیچیده', icon: 'coffee' },
      { text: 'قرارگیری در معرض نور خورشید صبحگاهی', icon: 'sun' }
    ],
    donts: [
      { text: 'بی‌تحرکی طولانی در طول روز', icon: 'x' },
      { text: 'وعده‌های پرقند و فرآوری‌شده', icon: 'x' }
    ]
  },
  ovulation: {
    dos: [
      { text: 'ثبت رکوردهای ورزشی و توان بیشینه (PR)', icon: 'zap' },
      { text: 'کارهای گروهی، ارائه و فعالیت‌های اجتماعی', icon: 'sun' },
      { text: 'نوشیدن آب و الکترولیت‌های کافی', icon: 'droplet' }
    ],
    donts: [
      { text: 'رد کردن مرحله گرم‌کردن مفاصل و زانو', icon: 'x' },
      { text: 'کم‌خوابی و استرس‌های فرساینده شبانه', icon: 'x' }
    ]
  },
  luteal: {
    dos: [
      { text: 'یوگا، پیلاتس و تمرینات با شدت متوسط', icon: 'activity' },
      { text: 'وعده‌های غذایی کوچک و منظم برای ثبات قند', icon: 'coffee' },
      { text: 'تنفس عمیق شکمی پیش از خواب', icon: 'moon' },
      { text: 'مصرف منیزیم شبانه و فیبرهای غذایی', icon: 'zap' }
    ],
    donts: [
      { text: 'تمرینات شدید متوالی بدون روز استراحت', icon: 'x' },
      { text: 'مصرف قندهای ساده در وعده شام', icon: 'x' }
    ]
  },
  pms: {
    dos: [
      { text: 'دوش آب گرم قبل از خواب', icon: 'droplet' },
      { text: 'مدیتیشن کوتاه و دور شدن از تنش', icon: 'moon' },
      { text: 'نوشیدن آب و هیدراتاسیون ملایم', icon: 'droplet' }
    ],
    donts: [
      { text: 'مصرف کافئین بعد از ظهر', icon: 'x' },
      { text: 'غذاهای شور و حاوی سدیم بالا', icon: 'x' },
      { text: 'خیره شدن به صفحات نمایش قبل خواب', icon: 'x' }
    ]
  }
}

export const LUTEAL_PREP_ITEMS = [
  { id: 'supplies', label: 'تهیه نوار بهداشتی یا تامپون کافی', icon: 'shield' },
  { id: 'iron', label: 'آماده‌سازی مکمل آهن و ویتامین C', icon: 'droplet' },
  { id: 'painkiller', label: 'همراه داشتن مسکن‌های ضروری', icon: 'activity' },
  { id: 'calendar', label: 'جابه‌جایی یا تعدیل جلسات کاری سنگین', icon: 'calendar' },
  { id: 'sleep', label: 'تنظیم ۲ شب خواب زودهنگام', icon: 'moon' }
]

export const PMS_INTENSITY_LEVELS = [
  { level: 0, label: 'خبری نیست', desc: 'کاملاً عادی و بدون تنش' },
  { level: 1, label: 'خفیف', desc: 'حساسیت اندک یا سنگینی جزئی' },
  { level: 2, label: 'متوسط', desc: 'گرفتگی خفیف و نوسان خلق' },
  { level: 3, label: 'شدید', desc: 'نیاز به مسکن یا استراحت' },
  { level: 4, label: 'خیلی شدید', desc: 'اختلال در امور روزمره' }
]

export const PROTECTION_METHODS = [
  { id: 'condom', label: 'کاندوم', failureRate: '۱۳ از ۱۰۰ در سال', reliability: 'خوب' },
  { id: 'pill', label: 'قرص ضدبارداری', failureRate: '۷ از ۱۰۰ در سال', reliability: 'بسیار بالا' },
  { id: 'iud', label: 'آی‌یو‌دی (IUD)', failureRate: 'کمتر از ۱ از ۱۰۰', reliability: 'عالی' },
  { id: 'temperature', label: 'روش دمایی (FAM)', failureRate: '۲ تا ۲۳ از ۱۰۰', reliability: 'مشروط به ثبت منظم' },
  { id: 'none', label: 'بدون روش محافظتی', failureRate: '۸۵ از ۱۰۰ در سال', reliability: 'بسیار پرخطر' }
]

export const UPCOMING_MILESTONES = [
  { id: 'period_end', title: 'پایان پریود', day: 6, color: '#FF4D6D', icon: 'droplet' },
  { id: 'fertile_start', title: 'شروع پنجره باروری', day: 10, color: '#00B4D8', icon: 'sun' },
  { id: 'ovulation_day', title: 'اوج تخمک‌گذاری', day: 14, color: '#00B4D8', icon: 'sun' },
  { id: 'fertile_end', title: 'پایان دوران باروری', day: 17, color: '#10B981', icon: 'shield' },
  { id: 'pms_start', title: 'شروع فاز PMS', day: 24, color: '#FFB703', icon: 'bolt' },
  { id: 'next_period', title: 'شروع پریود بعدی', day: 29, color: '#FF4D6D', icon: 'rotateCcw' }
]

export const DAY_LOADS = [
  { id: 'easy', label: 'خوبم', color: '#10B981', icon: 'smile' },
  { id: 'normal', label: 'قابل تحمل', color: '#00B4D8', icon: 'sun' },
  { id: 'hard', label: 'سخت', color: '#FFB703', icon: 'frown' },
  { id: 'rough', label: 'خیلی سخت', color: '#FF4D6D', icon: 'frown' }
]

export const RELIEF_CATALOGUE = {
  heat: {
    id: 'heat',
    icon: 'flame',
    title: 'گرمای موضعی روی شکم',
    detail: 'کیسه‌ی آب گرم یا پد گرم، حدود ۴۰ درجه. در مطالعات، اثرش با ایبوپروفن قابل مقایسه بوده.',
    minutes: 20,
    strength: 'شواهد قوی'
  },
  walk: {
    id: 'walk',
    icon: 'walk',
    title: 'پیاده‌روی سبک',
    detail: 'بیست دقیقه راه رفتن، گردش خون لگن را بهتر می‌کند و درد را محسوس کم می‌کند.',
    minutes: 20,
    strength: 'شواهد قوی'
  },
  breath: {
    id: 'breath',
    icon: 'moon',
    title: 'تنفس ۴-۷-۸',
    detail: 'چهار شماره دم، هفت نگه‌داشتن، هشت بازدم. چهار دور کافی است تا ضربان پایین بیاید.',
    minutes: 3,
    strength: 'آرام‌سازی سریع'
  },
  stretch: {
    id: 'stretch',
    icon: 'stretch',
    title: 'کشش کمر و لگن',
    detail: 'حالت کودک و پیچش نشسته؛ روی گرفتگی کمر همان روز اثر می‌گذارد.',
    minutes: 8,
    strength: 'کمک‌کننده'
  },
  hydrate: {
    id: 'hydrate',
    icon: 'drop',
    title: 'آب و نمک کافی',
    detail: 'کم‌آبی سردرد و گرفتگی را بدتر می‌کند؛ دو لیوان آب همین حالا.',
    minutes: 2,
    strength: 'کمک‌کننده'
  },
  sleep: {
    id: 'sleep',
    icon: 'bed',
    title: 'نیم‌ساعت زودتر خوابیدن',
    detail: 'در روزهای سخت، خواب مؤثرترین کاری است که برای فردا می‌شود کرد.',
    minutes: 30,
    strength: 'شواهد قوی'
  },
  rest: {
    id: 'rest',
    icon: 'rest',
    title: 'یک کار را از امروز بردار',
    detail: 'ظرفیت امروز کمتر است. جابه‌جا کردن یک کار، عقب افتادن نیست.',
    minutes: 1,
    strength: 'مراقبت از خود'
  }
}

export function getReliefFor(phaseKey, loadId = 'normal') {
  switch (loadId) {
    case 'easy':
    case 'fine':
      return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.hydrate]
    case 'normal':
    case 'manageable':
      if (phaseKey === 'period') return [RELIEF_CATALOGUE.heat, RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.hydrate]
      if (phaseKey === 'pms') return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.sleep]
      return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.breath]
    case 'hard':
      if (phaseKey === 'period') return [RELIEF_CATALOGUE.heat, RELIEF_CATALOGUE.stretch, RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.sleep]
      if (phaseKey === 'pms') return [RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.sleep, RELIEF_CATALOGUE.rest]
      return [RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.stretch, RELIEF_CATALOGUE.sleep]
    case 'rough':
      return [RELIEF_CATALOGUE.heat, RELIEF_CATALOGUE.rest, RELIEF_CATALOGUE.breath, RELIEF_CATALOGUE.sleep]
    default:
      return [RELIEF_CATALOGUE.walk, RELIEF_CATALOGUE.hydrate]
  }
}

export const SUPPLEMENTS_DATA = {
  iron: {
    id: 'iron',
    name: 'آهن',
    dose: '۱۸ میلی‌گرم',
    when: 'صبح، ناشتا یا با صبحانه',
    why: 'خونریزی هر ماه ذخیره‌ی آهن را کم می‌کند؛ خستگی نیمه‌ی اول چرخه اغلب از همین‌جاست.',
    caution: 'با ویتامین ث بخور. چای، قهوه و لبنیات تا دو ساعت جذبش را به‌شدت کم می‌کنند.',
    icon: 'drop',
    color: '#FF4D6D',
    core: true
  },
  magnesium: {
    id: 'magnesium',
    name: 'منیزیم گلایسینات',
    dose: '۳۰۰ میلی‌گرم',
    when: 'شب، یک ساعت پیش از خواب',
    why: 'روی گرفتگی عضلانی، سردرد و کیفیت خواب اثر مستقیم دارد.',
    caution: 'شکل گلایسینات را انتخاب کن؛ اکسید منیزیم بیشتر ملین است تا مکمل.',
    icon: 'moon',
    color: '#8B5CF6',
    core: true
  },
  omega3: {
    id: 'omega3',
    name: 'امگا-۳',
    dose: '۱۰۰۰ میلی‌گرم',
    when: 'همراه وعده غذایی چرب',
    why: 'پروستاگلاندین‌ها را کم می‌کند — همان چیزی که درد قاعدگی را می‌سازد.',
    icon: 'drop',
    color: '#00B4D8',
    core: true
  },
  ginger: {
    id: 'ginger',
    name: 'عصاره زنجبیل',
    dose: '۲۵۰ میلی‌گرم، ۴ بار',
    when: 'همراه غذا',
    why: 'در مطالعات، برای درد قاعدگی به اندازه‌ی مسکن‌های رایج مؤثر بوده.',
    icon: 'coffee',
    color: '#FFB703',
    core: false
  },
  vitamin_d: {
    id: 'vitamin_d',
    name: 'ویتامین D3',
    dose: '۱۰۰۰ تا ۲۰۰۰ واحد',
    when: 'همراه وعده ناهار یا شام',
    why: 'کمبودش در ایران بسیار شایع است و روی خلق، خواب و شدت PMS اثر می‌گذارد.',
    caution: 'همراه یک وعده‌ی چرب بخور؛ محلول در چربی است.',
    icon: 'sun',
    color: '#FFB703',
    core: true
  },
  zinc: {
    id: 'zinc',
    name: 'روی (زینک)',
    dose: '۱۵ میلی‌گرم',
    when: 'همراه غذا',
    why: 'روی پوست و آکنه‌ی هورمونی این روزها اثر دارد.',
    icon: 'sparkles',
    color: '#00B4D8',
    core: false
  },
  calcium: {
    id: 'calcium',
    name: 'کلسیم',
    dose: '۶۰۰ میلی‌گرم',
    when: 'عصر یا شب',
    why: 'قوی‌ترین شواهد بین مکمل‌های PMS را دارد — نفخ، خلق و درد را کم می‌کند.',
    caution: 'با آهن هم‌زمان نخور؛ سر جذب با هم رقابت می‌کنند.',
    icon: 'shield',
    color: '#10B981',
    core: true
  },
  b6: {
    id: 'b6',
    name: 'ویتامین B6',
    dose: '۵۰ میلی‌گرم',
    when: 'همراه غذا',
    why: 'یکی از معدود مکمل‌هایی است که برای علائم خلقی PMS شواهد خوبی دارد.',
    caution: 'بیش از ۱۰۰ میلی‌گرم در روز طولانی‌مدت نخور.',
    icon: 'bolt',
    color: '#8B5CF6',
    core: true
  },
  primrose: {
    id: 'primrose',
    name: 'روغن گل مغربی',
    dose: '۱۰۰۰ میلی‌گرم',
    when: 'همراه غذا',
    why: 'برای حساسیت و درد سینه در روزهای پیش از پریود.',
    icon: 'flower',
    color: '#FF7F8F',
    core: false
  },
  folate: {
    id: 'folate',
    name: 'فولیک اسید',
    dose: '۴۰۰ میکروگرم',
    when: 'صبح روزانه',
    why: 'باید دست‌کم سه ماه پیش از بارداری شروع شود — اثرش در هفته‌های اولی است که هنوز خبر نداری.',
    icon: 'heart',
    color: '#00B4D8',
    core: true
  },
  iron_prenatal: {
    id: 'iron_prenatal',
    name: 'آهن بارداری',
    dose: '۲۷ میلی‌گرم',
    when: 'صبح با آب پرتقال',
    why: 'حجم خون در بارداری تا نیمی بیشتر می‌شود و نیاز آهن با آن بالا می‌رود.',
    caution: 'با ویتامین ث بخور، جدا از کلسیم و لبنیات.',
    icon: 'drop',
    color: '#FF4D6D',
    core: true
  },
  dha: {
    id: 'dha',
    name: 'DHA جنین',
    dose: '۲۰۰ میلی‌گرم',
    when: 'همراه ناهار',
    why: 'برای رشد مغز و شبکیه‌ی جنین، مخصوصاً در سه‌ماهه‌ی دوم و سوم.',
    icon: 'sparkles',
    color: '#00B4D8',
    core: true
  },
  iodine: {
    id: 'iodine',
    name: 'ید',
    dose: '۱۵۰ میکروگرم',
    when: 'همراه وعده غذایی',
    why: 'برای تیروئید مادر و رشد عصبی جنین لازم است.',
    icon: 'shield',
    color: '#10B981',
    core: false
  }
}

export function getSupplementsFor(phaseKey, mode = 'track') {
  if (mode === 'pregnant') {
    return [
      SUPPLEMENTS_DATA.folate,
      SUPPLEMENTS_DATA.iron_prenatal,
      SUPPLEMENTS_DATA.dha,
      SUPPLEMENTS_DATA.vitamin_d,
      SUPPLEMENTS_DATA.iodine
    ]
  }

  let base = []
  switch (phaseKey) {
    case 'period':
      base = [SUPPLEMENTS_DATA.iron, SUPPLEMENTS_DATA.magnesium, SUPPLEMENTS_DATA.omega3, SUPPLEMENTS_DATA.ginger]
      break
    case 'follicular':
      base = [SUPPLEMENTS_DATA.vitamin_d, SUPPLEMENTS_DATA.iron, SUPPLEMENTS_DATA.omega3]
      break
    case 'ovulation':
      base = [SUPPLEMENTS_DATA.vitamin_d, SUPPLEMENTS_DATA.zinc, SUPPLEMENTS_DATA.omega3]
      break
    case 'luteal':
      base = [SUPPLEMENTS_DATA.magnesium, SUPPLEMENTS_DATA.calcium, SUPPLEMENTS_DATA.b6, SUPPLEMENTS_DATA.vitamin_d]
      break
    case 'pms':
      base = [SUPPLEMENTS_DATA.calcium, SUPPLEMENTS_DATA.b6, SUPPLEMENTS_DATA.magnesium, SUPPLEMENTS_DATA.primrose]
      break
    default:
      base = [SUPPLEMENTS_DATA.vitamin_d, SUPPLEMENTS_DATA.omega3]
  }

  if (mode === 'conceive') {
    return [SUPPLEMENTS_DATA.folate, ...base]
  }
  return base
}

export const RELIEF_ACTIONS = [
  { id: 'heat_pack', label: 'کمپرس یا کیسه آب گرم', icon: 'zap' },
  { id: 'hot_shower', label: 'دوش آب گرم', icon: 'droplet' },
  { id: 'herbal_tea', label: 'دمنوش بابونه یا زنجبیل', icon: 'coffee' },
  { id: 'gentle_walk', label: 'پیاده‌روی بسیار آرام', icon: 'activity' },
  { id: 'breathing', label: 'تنفس ۴-۷-۸ و استراحت', icon: 'moon' }
]

export const SHARE_SCOPES = [
  { id: 'phase', label: 'فاز و روز چرخه', desc: 'مشاهده فاز جاری و روز چرخه', defaultOn: true },
  { id: 'prediction', label: 'پیش‌بینی زمان پریود', desc: 'مشاهده روز شروع پریود بعدی', defaultOn: true },
  { id: 'symptoms', label: 'علائم ثبت‌شده', desc: 'علائم جسمی، خلقی و سطح انرژی', defaultOn: true },
  { id: 'notes', label: 'یادداشت‌های آزاد شخصی', desc: 'متن یادداشت‌های روزانه', defaultOn: false }
]

export const MOCK_COMPANIONS = [
  { id: 'partner', name: 'امیر', relation: 'همسر', scopes: ['phase', 'prediction'], pending: false },
  { id: 'maman', name: 'مامان آذر', relation: 'مادر', avatar: womensAsset('avatar-maman.png'), scopes: ['phase', 'prediction', 'symptoms'], pending: false },
  { id: 'sara', name: 'سارا', relation: 'دوست', scopes: ['phase'], pending: true }
]

export const MOCK_FRIENDS = [
  {
    id: 'niloofar',
    name: 'نیلوفر',
    relation: 'دوست',
    day: 2,
    cycleLength: 28,
    phase: 'period',
    phaseName: 'پریود',
    scopes: ['phase', 'prediction', 'symptoms'],
    symptoms: ['درد شکم', 'خستگی']
  },
  {
    id: 'shima',
    name: 'شیما',
    relation: 'خواهر',
    day: 25,
    cycleLength: 29,
    phase: 'pms',
    phaseName: 'PMS',
    scopes: ['phase', 'prediction'],
    symptoms: []
  },
  {
    id: 'maryam',
    name: 'مریم',
    relation: 'همکار',
    day: 13,
    cycleLength: 28,
    phase: 'ovulation',
    phaseName: 'تخمک‌گذاری',
    scopes: ['phase'],
    symptoms: []
  }
]

export const DEFAULT_CYCLE_LOGS = [
  {
    id: 'log_today',
    date: '۱۵ مرداد',
    day: 2,
    answers: {
      bleeding: ['medium'],
      color: ['light'],
      physical: ['cramps', 'fatigue'],
      mood: ['low'],
      pain: ['3'],
      energy: ['2'],
      meds: ['painkiller', 'iron']
    },
    note: 'صبح دل‌درد داشتم، با مسکن بهتر شد.',
    symptomCount: 9
  },
  {
    id: 'log_3',
    date: '۱۲ شهریور',
    day: 24,
    answers: {
      physical: ['bloating', 'headache'],
      mood: ['irritable'],
      discharge: ['creamy']
    },
    note: 'عصر سردرد گرفتم، احتمالاً کم‌آبی.',
    symptomCount: 4
  },
  {
    id: 'log_2',
    date: '۹ شهریور',
    day: 21,
    answers: {
      physical: ['fatigue'],
      mood: ['low', 'anxious']
    },
    note: '',
    symptomCount: 3
  },
  {
    id: 'log_1',
    date: '۲ شهریور',
    day: 14,
    answers: {
      physical: ['none'],
      mood: ['happy', 'focused'],
      discharge: ['eggwhite']
    },
    note: 'انرژی خیلی خوب بود، رکورد اسکات زدم.',
    symptomCount: 4
  }
]

export const PREGNANCY_WEEKS_BRIEF = {
  12: {
    headline: 'پایان سه ماهه اول؛ تشکیل کامل اندام‌های حیاتی',
    body: 'جنین اکنون حدود ۵ تا ۶ سانتی‌متر است. تپش قلب جنین در سونوگرافی داپلر قابل شنیدن است و تهوع صبحگاهی رو به کاهش می‌گذارد.',
    tracking: 'ضربان استراحت و دمای پوست'
  },
  20: {
    headline: 'نیمه‌ی راه؛ خواب پشت‌به‌پهلو از این هفته راحت‌تر است.',
    body: 'در هفته‌ی بیستم، رحم به اندازه‌ای بزرگ شده که خوابیدن به پشت می‌تواند جریان خون را کم کند. بیشتر افراد از همین هفته با خوابیدن به پهلوی چپ، بیداری‌های شبانه‌ی کمتری ثبت می‌کنند.',
    tracking: 'تعداد بیداری‌های شبانه و مدت خواب عمیق'
  },
  22: {
    headline: 'اختلال خواب این هفته می‌تواند HRV را پایین بیاورد و خستگی را بیشتر کند.',
    body: 'برای بعضی افراد، به‌هم‌خوردن خواب در همین هفته‌ها باعث افت تدریجی HRV و احساس خستگی بیشتر می‌شود. این افت، نشانه‌ی بدتر شدن وضعیت نیست؛ پاسخ طبیعی بدن به کم‌خوابی است. هر وقت برنامه‌ات اجازه داد، استراحت اضافه در طول روز کاملاً بجاست.',
    tracking: 'HRV شبانه و ساعت خواب'
  },
  24: {
    headline: 'ضربان استراحت معمولاً تا اوج خودش در سه‌ماهه‌ی سوم بالا می‌رود.',
    body: 'حجم خون تا این هفته حدود چهل درصد بیشتر از پیش از بارداری است و قلب برای جابه‌جا کردنش تندتر می‌زند. بالا رفتن تدریجی ضربان استراحت انتظار می‌رود؛ آنچه ارزش پیگیری دارد، جهش ناگهانی است نه روند آرام.',
    tracking: 'ضربان استراحت و دمای پوست'
  },
  28: {
    headline: 'سه‌ماهه‌ی سوم شروع شده؛ کوتاه‌تر شدن خواب شایع است.',
    body: 'از این هفته، وزن و فشار روی دیافراگم خواب را تکه‌تکه‌تر می‌کند. چرت کوتاه بعدازظهر بیشتر از خواب زودتر شبانه کمک می‌کند، چون کیفیت خواب اول شب معمولاً حفظ می‌شود.',
    tracking: 'تعداد بیداری‌ها و مجموع خواب شبانه‌روز'
  }
}

export const PREGNANCY_TRIMESTER_BRIEFS = {
  1: {
    headline: 'دمای پوستت از همین هفته‌ها بالا می‌ماند و پایین نمی‌آید.',
    body: 'برخلاف چرخه‌ی معمول که دما پیش از پریود پایین می‌آید، در بارداری بالا می‌ماند. این پایدارترین نشانه‌ای است که پایشگر می‌بیند.',
    tracking: 'دمای پوست و ضربان استراحت'
  },
  2: {
    headline: 'معمولاً پرانرژی‌ترین سه‌ماهه؛ علائم حیاتی آرام‌آرام جابه‌جا می‌شوند.',
    body: 'تهوع معمولاً فروکش کرده و انرژی برمی‌گردد، در حالی که ضربان استراحت و HRV همچنان از خط پایه‌ی پیش از بارداری فاصله می‌گیرند. هر دو انتظار می‌روند.',
    tracking: 'HRV و کیفیت خواب'
  },
  3: {
    headline: 'خواب تکه‌تکه‌تر می‌شود و ضربان استراحت به اوجش می‌رسد.',
    body: 'بدن برای زایمان آماده می‌شود: حجم خون در بیشترین مقدار است، خواب کوتاه‌تر و پرتر از بیداری. استراحت روزانه از این‌جا به بعد بخشی از برنامه است، نه تنبلی.',
    tracking: 'ضربان استراحت و مجموع استراحت شبانه‌روز'
  }
}

export function pregnancyBriefFor(week, trimester = 2) {
  return (
    PREGNANCY_WEEKS_BRIEF[week] ||
    PREGNANCY_TRIMESTER_BRIEFS[trimester] ||
    PREGNANCY_TRIMESTER_BRIEFS[2]
  )
}

export const PREGNANCY_TEMPERATURE = [
  { week: 1, average: null, low: -0.1, high: 0.18 },
  { week: 2, average: null, low: -0.06, high: 0.22 },
  { week: 3, average: 0.04, low: -0.02, high: 0.26 },
  { week: 4, average: 0.12, low: 0.02, high: 0.3 },
  { week: 5, average: 0.21, low: 0.06, high: 0.34 },
  { week: 6, average: 0.28, low: 0.1, high: 0.38 },
  { week: 7, average: 0.34, low: 0.12, high: 0.42 },
  { week: 8, average: 0.38, low: 0.14, high: 0.44 },
  { week: 9, average: 0.41, low: 0.15, high: 0.46 },
  { week: 10, average: 0.43, low: 0.16, high: 0.47 },
  { week: 11, average: 0.42, low: 0.16, high: 0.48 },
  { week: 12, average: 0.4, low: 0.16, high: 0.48 },
  { week: 13, average: null, low: 0.15, high: 0.48 },
  { week: 14, average: null, low: 0.15, high: 0.47 },
  { week: 15, average: 0.36, low: 0.14, high: 0.46 },
  { week: 16, average: 0.35, low: 0.14, high: 0.46 },
  { week: 17, average: 0.34, low: 0.13, high: 0.45 },
  { week: 18, average: 0.33, low: 0.12, high: 0.44 },
  { week: 19, average: 0.33, low: 0.12, high: 0.44 },
  { week: 20, average: 0.32, low: 0.11, high: 0.43 },
  { week: 21, average: 0.3, low: 0.11, high: 0.43 },
  { week: 22, average: 0.31, low: 0.1, high: 0.42 },
  { week: 23, average: null, low: 0.1, high: 0.42 },
  { week: 24, average: null, low: 0.09, high: 0.41 },
  { week: 25, average: null, low: 0.09, high: 0.41 },
  { week: 26, average: null, low: 0.08, high: 0.4 },
  { week: 27, average: null, low: 0.08, high: 0.4 },
  { week: 28, average: null, low: 0.07, high: 0.39 },
  { week: 29, average: null, low: 0.07, high: 0.38 },
  { week: 30, average: null, low: 0.06, high: 0.37 },
  { week: 31, average: null, low: 0.06, high: 0.36 },
  { week: 32, average: null, low: 0.05, high: 0.35 },
  { week: 33, average: null, low: 0.05, high: 0.34 },
  { week: 34, average: null, low: 0.04, high: 0.33 },
  { week: 35, average: null, low: 0.04, high: 0.32 },
  { week: 36, average: null, low: 0.03, high: 0.31 },
  { week: 37, average: null, low: 0.02, high: 0.3 },
  { week: 38, average: null, low: 0.01, high: 0.28 },
  { week: 39, average: null, low: 0.0, high: 0.26 },
  { week: 40, average: null, low: -0.02, high: 0.24 }
]

export function dueDateFor(week, day = 0) {
  const months = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ]
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]
  const anchorDaysOut = (40 - 22) * 7 - 4
  const daysOut = (40 - week) * 7 - day

  let index = 4 // مرداد
  let dayOfMonth = 22 + daysOut - anchorDaysOut
  while (dayOfMonth > lengths[index]) {
    dayOfMonth -= lengths[index]
    index = (index + 1) % 12
  }
  while (dayOfMonth < 1) {
    index = (index + 11) % 12
    dayOfMonth += lengths[index]
  }
  return `${toPersianDigits(dayOfMonth)} ${months[index]} ${toPersianDigits(1405)}`
}

export const CYCLE_RED_FLAGS = [
  {
    id: 'flag_duration',
    icon: 'clock',
    text: 'خونریزی بیشتر از هفت روز، یا چرخه‌ی کوتاه‌تر از ۲۱ و بلندتر از ۳۵ روز'
  },
  {
    id: 'flag_heavy',
    icon: 'droplet',
    text: 'پر شدن یک پد یا تامپون در کمتر از یک ساعت، چند ساعت پیاپی'
  },
  {
    id: 'flag_pain',
    icon: 'alertCircle',
    text: 'دردی که با مسکن معمولی کم نمی‌شود یا مانع کار و مدرسه می‌شود'
  },
  {
    id: 'flag_faint',
    icon: 'zap',
    text: 'غش، سرگیجه‌ی شدید، یا تنگی نفس همراه با خونریزی'
  },
  {
    id: 'flag_amenorrhea',
    icon: 'calendar',
    text: 'نیامدن پریود برای سه چرخه متوالی، بدون بارداری'
  }
]

export const PREGNANCY_TAGS = [
  { id: 'high_energy', label: 'پرانرژی', icon: 'zap' },
  { id: 'fatigue', label: 'خستگی', icon: 'battery' },
  { id: 'nausea', label: 'تهوع', icon: 'frown' },
  { id: 'evening_sun', label: 'آفتاب عصرگاهی', icon: 'sun' },
  { id: 'altitude', label: 'ارتفاع بالا', icon: 'mapPin' },
  { id: 'light_exercise', label: 'ورزش سبک', icon: 'activity' },
  { id: 'dehydration', label: 'کم‌آبی', icon: 'droplet' },
  { id: 'insomnia', label: 'شب‌بیداری', icon: 'moon' },
  { id: 'travel', label: 'سفر', icon: 'navigation' },
  { id: 'warm_room', label: 'اتاق گرم', icon: 'thermometer' }
]

export const ASK_FOR_HELP_MESSAGES = [
  { id: 'dinner', icon: 'coffee', text: 'امروز حالم خوب نیست — امشب شام با تو؟' },
  { id: 'tea', icon: 'coffee', text: 'یه چیز گرم برام درست می‌کنی؟ حالش رو ندارم.' },
  { id: 'rest', icon: 'moon', text: 'امروز باید بیشتر استراحت کنم؛ کارها را عقب می‌اندازم.' },
  { id: 'meds', icon: 'alertCircle', text: 'سر راهت مسکن و کیسه‌ی آب گرم می‌گیری؟' },
  { id: 'quiet', icon: 'heart', text: 'فقط می‌خواستم بدونی امروز روز سختیه. کاری لازم نیست بکنی.' }
]

export const PRENATAL_SUPPLEMENTS = [
  {
    id: 'folate',
    nameFa: 'فولیک اسید (Folate)',
    doseFa: '۴۰۰ میکروگرم',
    whenFa: 'صبح، معده خالی',
    reasonFa: 'نقش حیاتی در تشکیل لوله عصبی جنین در هفته‌های آغازین',
    core: true
  },
  {
    id: 'iron_prenatal',
    nameFa: 'آهن پره‌ناتال (Elemental Iron)',
    doseFa: '۲۷ میلی‌گرم',
    whenFa: 'صبح همراه ویتامین ث',
    reasonFa: 'جبران افزایش ۵۰ درصدی حجم خون مادر و اکسیژن‌رسانی جفتی',
    core: true
  },
  {
    id: 'dha',
    nameFa: 'امگا-۳ و DHA',
    doseFa: '۲۰۰ میلی‌گرم',
    whenFa: 'همراه غذا',
    reasonFa: 'تکامل بافت مغزی و شبکیه چشم جنین در سه‌ماهه دوم و سوم',
    core: true
  },
  {
    id: 'vitamin_d',
    nameFa: 'ویتامین D3',
    doseFa: '۱۰۰۰ تا ۲۰۰۰ واحد',
    whenFa: 'همراه وعده چرب',
    reasonFa: 'کمک به جذب کلسیم و تشکیل استخوان‌های جنین و ایمنی مادر',
    core: true
  },
  {
    id: 'iodine',
    nameFa: 'ید (Iodine)',
    doseFa: '۱۵۰ میکروگرم',
    whenFa: 'همراه غذا',
    reasonFa: 'عملکرد بهینه غده تیروئید مادر و رشد عصبی مغز جنین',
    core: false
  }
]

/**
 * Local storage persistence helper for module configs
 */
const MODULES_STORAGE_KEY = 'biopod_womens_modules_v1'

export function loadWomensModulesConfig() {
  try {
    const raw = localStorage.getItem(MODULES_STORAGE_KEY)
    if (!raw) {
      // Return defaults
      const defaults = {}
      for (const [k, v] of Object.entries(DEFAULT_WOMENS_MODULES)) {
        defaults[k] = v.defaultOn
      }
      return defaults
    }
    return JSON.parse(raw)
  } catch {
    const defaults = {}
    for (const [k, v] of Object.entries(DEFAULT_WOMENS_MODULES)) {
      defaults[k] = v.defaultOn
    }
    return defaults
  }
}

export function saveWomensModulesConfig(config) {
  try {
    localStorage.setItem(MODULES_STORAGE_KEY, JSON.stringify(config))
    return true
  } catch {
    return false
  }
}

/**
 * Local storage persistence helper for women's health logs & user settings
 */
const STORAGE_KEY = 'biopod_womens_health_v1'

export function loadWomensLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveWomensLocalState(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(WOMENS_CYCLE_SYNC_EVENT, { detail: data }))
    }
    return true
  } catch {
    return false
  }
}

export const bbtBaseline = 36.45

export const CYCLE_SIGNALS_DATA = [
  { day: 1, tempDelta: -0.08, restingHr: 62, hrv: 58, sleepHours: 6.4 },
  { day: 2, tempDelta: -0.12, restingHr: 61, hrv: 60, sleepHours: 6.8 },
  { day: 3, tempDelta: -0.15, restingHr: 60, hrv: 62, sleepHours: 7.1 },
  { day: 4, tempDelta: -0.18, restingHr: 59, hrv: 64, sleepHours: 7.3 },
  { day: 5, tempDelta: -0.20, restingHr: 58, hrv: 66, sleepHours: 7.4 },
  { day: 6, tempDelta: -0.22, restingHr: 58, hrv: 68, sleepHours: 7.6 },
  { day: 7, tempDelta: -0.20, restingHr: 57, hrv: 70, sleepHours: 7.5 },
  { day: 8, tempDelta: -0.18, restingHr: 57, hrv: 71, sleepHours: 7.6 },
  { day: 9, tempDelta: -0.16, restingHr: 57, hrv: 72, sleepHours: 7.4 },
  { day: 10, tempDelta: -0.14, restingHr: 58, hrv: 71, sleepHours: 7.3 },
  { day: 11, tempDelta: -0.16, restingHr: 58, hrv: 70, sleepHours: 7.2 },
  { day: 12, tempDelta: -0.20, restingHr: 58, hrv: 69, sleepHours: 7.1 },
  { day: 13, tempDelta: -0.24, restingHr: 59, hrv: 68, sleepHours: 7.0 },
  { day: 14, tempDelta: -0.10, restingHr: 60, hrv: 66, sleepHours: 6.9 },
  // Post-ovulation shift: sustained step up
  { day: 15, tempDelta: 0.18, restingHr: 61, hrv: 63, sleepHours: 6.9 },
  { day: 16, tempDelta: 0.26, restingHr: 61, hrv: 62, sleepHours: 7.0 },
  { day: 17, tempDelta: 0.30, restingHr: 62, hrv: 60, sleepHours: 6.8 },
  { day: 18, tempDelta: 0.32, restingHr: 62, hrv: 59, sleepHours: 6.7 },
  { day: 19, tempDelta: 0.34, restingHr: 63, hrv: 57, sleepHours: 6.6 },
  { day: 20, tempDelta: 0.33, restingHr: 63, hrv: 56, sleepHours: 6.6 },
  { day: 21, tempDelta: 0.35, restingHr: 64, hrv: 55, sleepHours: 6.5 },
  { day: 22, tempDelta: 0.36, restingHr: 64, hrv: 54, sleepHours: 6.4 },
  { day: 23, tempDelta: 0.38, restingHr: 65, hrv: 52, sleepHours: 6.3 },
  { day: 24, tempDelta: 0.40, restingHr: 66, hrv: 50, sleepHours: 6.1 },
  { day: 25, tempDelta: 0.38, restingHr: 66, hrv: 49, sleepHours: 6.0 },
  { day: 26, tempDelta: 0.34, restingHr: 65, hrv: 50, sleepHours: 6.1 },
  { day: 27, tempDelta: 0.24, restingHr: 64, hrv: 52, sleepHours: 6.2 },
  { day: 28, tempDelta: 0.10, restingHr: 63, hrv: 55, sleepHours: 6.3 }
]

export function signalsForDay(day) {
  return CYCLE_SIGNALS_DATA.find((e) => e.day === day) || CYCLE_SIGNALS_DATA[0]
}

export function ovulationReadingFor(today) {
  const upTo = CYCLE_SIGNALS_DATA.filter((e) => e.day <= today)
  if (upTo.length < 7) {
    return {
      state: 'waiting',
      shiftDay: 0,
      sustainedDays: 0,
      coverline: 0,
      rise: 0,
      confidence: 24
    }
  }

  for (let index = 6; index < upTo.length; index++) {
    const previousSix = upTo.slice(index - 6, index).map((e) => e.tempDelta)
    const coverline = Math.max(...previousSix)
    if (upTo[index].tempDelta - coverline < 0.1) continue

    let held = 0
    for (let ahead = index; ahead < upTo.length; ahead++) {
      if (upTo[ahead].tempDelta - coverline >= 0.1) {
        held++
      } else {
        held = 0
        break
      }
    }
    if (held === 0) continue

    const sub = upTo.slice(index).map((e) => e.tempDelta)
    const rise = sub.reduce((a, b) => a + b, 0) / sub.length
    const state = held >= 3 ? 'confirmed' : 'rising'
    const confidence = state === 'confirmed' ? Math.min(96, 78 + held * 4) : 52
    return {
      state,
      shiftDay: upTo[index].day,
      sustainedDays: held,
      coverline,
      rise: rise - coverline,
      confidence
    }
  }

  const allDeltas = upTo.map((e) => e.tempDelta)
  return {
    state: 'waiting',
    shiftDay: 0,
    sustainedDays: 0,
    coverline: Math.max(...allDeltas),
    rise: 0,
    confidence: 24
  }
}

export const FERTILITY_BANDS = {
  low: { id: 'low', label: 'کم‌خطر', color: '#10B981' },
  opening: { id: 'opening', label: 'در حال باز شدن', color: '#FFB703' },
  peak: { id: 'peak', label: 'اوج باروری', color: '#00B4D8' },
  closed: { id: 'closed', label: 'پنجره بسته', color: '#10B981' }
}

export function fertilityBandFor(day, reading) {
  if (reading && reading.state === 'confirmed' && day >= reading.shiftDay + 3) {
    return FERTILITY_BANDS.closed
  }
  if (day >= 12 && day <= 16) return FERTILITY_BANDS.peak
  if (day >= 9 && day < 12) return FERTILITY_BANDS.opening
  return FERTILITY_BANDS.low
}

export const PHASE_TRAINING = {
  period: {
    ceiling: 10,
    target: [4, 8],
    headline: 'سقف پایین، حرکت سبک',
    detail: 'افت آهن و انرژی در روزهای خونریزی واقعی است. حرکت کمک می‌کند، فشار زیاد نه.',
    session: 'پیاده‌روی، یوگای آرام، تحرک سبک'
  },
  follicular: {
    ceiling: 18,
    target: [12, 16],
    headline: 'بالاترین تحمل چرخه',
    detail: 'استروژن رو به بالا یعنی ریکاوری سریع‌تر و تحمل بیشتر فشار. سنگین‌ترین جلسات هفته را همین‌جا بگذار.',
    session: 'قدرتی سنگین، اینتروال، رکوردزنی'
  },
  ovulation: {
    ceiling: 17,
    target: [11, 15],
    headline: 'اوج توان، مراقب مفاصل',
    detail: 'توان انفجاری در بالاترین حد است، اما شلی رباط‌ها هم بیشتر — گرم کردن را کوتاه نکن.',
    session: 'سرعتی، پلایومتریک با گرم‌کردن کامل'
  },
  luteal: {
    ceiling: 13,
    target: [7, 11],
    headline: 'سقف پایین‌تر، ریکاوری بیشتر',
    detail: 'پروژسترون ضربان استراحت را بالا و HRV را پایین می‌برد. همان تمرین، این هفته گران‌تر تمام می‌شود.',
    session: 'استقامتی متوسط، قدرتی با حجم کمتر'
  },
  pms: {
    ceiling: 11,
    target: [5, 9],
    headline: 'کمترین ظرفیت، بیشترین نیاز به خواب',
    detail: 'چند روز آخر چرخه، ظرفیت ریکاوری کف چرخه است. کم کردن حجم در این روزها عقب‌ماندگی نیست، برنامه است.',
    session: 'هوازی سبک، کششی، تنفس'
  }
}

export const PAST_CYCLES = [
  { label: 'مرداد', length: 28, periodDays: 5 },
  { label: 'تیر', length: 29, periodDays: 5 },
  { label: 'خرداد', length: 27, periodDays: 4 },
  { label: 'اردیبهشت', length: 30, periodDays: 6 },
  { label: 'فروردین', length: 28, periodDays: 5 }
]

export function calculateRegularity(past = PAST_CYCLES) {
  if (!past || past.length < 2) return { regularity: 0, label: 'نامنظم', average: 28, shortest: 28, longest: 28 }
  const lengths = past.map((c) => c.length)
  const shortest = Math.min(...lengths)
  const longest = Math.max(...lengths)
  const avgPrecise = lengths.reduce((a, b) => a + b, 0) / lengths.length
  const average = Math.round(avgPrecise)
  const spread =
    lengths.map((len) => Math.abs(len - avgPrecise)).reduce((a, b) => a + b, 0) / lengths.length
  const regularity = Math.max(0, Math.min(1, 1 - spread / 4))
  const label = regularity >= 0.8 ? 'منظم' : regularity >= 0.55 ? 'نسبتاً منظم' : 'نامنظم'
  return { regularity, label, average, shortest, longest }
}

export function calculateReadiness(day) {
  const signal = signalsForDay(day)
  const hrv = signal.hrv
  const values = CYCLE_SIGNALS_DATA.map((e) => e.hrv)
  const lowest = Math.min(...values)
  const highest = Math.max(...values)
  const ratio = highest === lowest ? 0.5 : Math.max(0, Math.min(1, (hrv - lowest) / (highest - lowest)))
  let title = 'ریکاوری'
  let advice = 'پیاده‌روی، یوگا یا کشش — بدن امروز ظرفیت کمتری دارد.'
  if (ratio >= 0.7) {
    title = 'آماده‌ی فشار'
    advice = 'تمرین قدرتی یا اینتروال امروز جواب می‌دهد.'
  } else if (ratio >= 0.4) {
    title = 'متعادل'
    advice = 'تمرین معمولی خوب است؛ از رکوردزنی صرف‌نظر کن.'
  }
  return { ratio, title, advice, hrv }
}

export function upcomingMilestonesFor(day) {
  return UPCOMING_MILESTONES.filter((m) => m.day > day).map((m) => ({
    ...m,
    daysLeft: m.day - day
  }))
}

export const SUPPORT_MESSAGES = [
  { id: 'care', text: 'حواسم بهت هست، هرچی لازم داشتی بگو.', icon: 'heart' },
  { id: 'tea', text: 'یه چای برات بیارم؟', icon: 'coffee' },
  { id: 'light', text: 'امروز رو سبک بگیر، فشار نیار.', icon: 'activity' },
  { id: 'thanks', text: 'مرسی که هستی — روز خوبی داشته باشی!', icon: 'sun' }
]

export const OVULATION_SHIFT_DAY = (() => {
  for (let i = 2; i < CYCLE_SIGNALS_DATA.length; i++) {
    if (CYCLE_SIGNALS_DATA[i].tempDelta - CYCLE_SIGNALS_DATA[i - 1].tempDelta >= 0.2) {
      return CYCLE_SIGNALS_DATA[i].day
    }
  }
  return 15
})()

/**
 * Persian date label for a cycle day, anchoring to a real Health Connect
 * period start ISO when available, or Delband's Mordad/Shahrivar anchor.
 */
export function cyclePersianDate(day, periodStartIso = null) {
  if (periodStartIso) {
    try {
      const base = new Date(`${periodStartIso}T12:00:00`)
      if (!isNaN(base.getTime())) {
        const target = new Date(base.getTime() + Math.max(0, (day || 1) - 1) * 86400000)
        return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long' }).format(target)
      }
    } catch {
      // fall back to deterministic date
    }
  }
  const startDay = 20
  const mordadLength = 31
  const offset = startDay + Math.max(1, day || 1) - 1
  return offset <= mordadLength
    ? `${toPersianDigits(offset)} مرداد`
    : `${toPersianDigits(offset - mordadLength)} شهریور`
}

const ORDINALS_FA = ['', 'اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم']

function ordinalFa(value) {
  return value > 0 && value < ORDINALS_FA.length ? ORDINALS_FA[value] : toPersianDigits(value)
}

function symptomLabelFor(groupId, optionId) {
  const group = SYMPTOM_GROUPS.find((g) => g.id === groupId)
  if (!group) return optionId
  const opt = group.options.find((o) => o.id === optionId)
  return opt ? opt.label : optionId
}

/**
 * Complete Delband summary card state derived from cycle day + self-report logs.
 * Mirrors `cycleCardFor` in `cycle_dataset.dart` + `CycleTodayView` in `cycle_today.dart`
 * (with all AI/assistant tips intentionally omitted).
 */
export function cycleCardFor(day, { cycleLength = 28, periodLength = 5, phase: phaseOverride = null, logs = null } = {}) {
  const safeLen = cycleLength > 0 ? cycleLength : 28
  const safePeriod = periodLength > 0 ? periodLength : 5
  const resolvedPhaseKey =
    phaseOverride === 'menstrual'
      ? 'period'
      : phaseOverride && CYCLE_PHASES[phaseOverride]
      ? phaseOverride
      : calculateCyclePhase(day, safeLen)

  const phaseObj = CYCLE_PHASES[resolvedPhaseKey] || CYCLE_PHASES.period
  const toNextCycle = Math.max(0, Math.min(safeLen, safeLen - day + 1))
  const periodLeft = Math.max(0, Math.min(safePeriod, safePeriod - day + 1))

  // Check if user logged real self-report answers for this day
  const loggedTags = []
  if (Array.isArray(logs)) {
    const todayLogs = logs.filter((l) => l.day === day && l.answers)
    const priority = ['physical', 'mood', 'meds', 'bleeding', 'discharge']
    const groupIcons = {
      bleeding: 'droplet',
      physical: 'bolt',
      mood: 'frown',
      discharge: 'droplet',
      meds: 'heart'
    }
    for (const gId of priority) {
      for (const log of todayLogs) {
        const vals = log.answers?.[gId]
        if (!Array.isArray(vals)) continue
        for (const optId of vals) {
          if (optId === 'none') continue
          const label = symptomLabelFor(gId, optId)
          if (loggedTags.some((t) => t.text === label)) continue
          let asset = null
          if (optId === 'cramps' || optId === 'back') asset = womensAsset('period-bone.svg')
          else if (optId === 'low' || optId === 'irritable') asset = womensAsset('period-slightly-frowning.svg')
          else if (optId === 'painkiller' || optId === 'iron') asset = womensAsset('period-pills.svg')
          loggedTags.push({
            text: label,
            asset,
            icon: groupIcons[gId] || 'activity',
            logged: true
          })
        }
      }
    }
  }

  const baseByPhase = {
    period: {
      title: `روز ${ordinalFa(day)} پریود`,
      ringTitle: 'پریود',
      ringNote: periodLeft <= 1 ? 'روز آخر' : `${toPersianDigits(periodLeft)} روز مانده`,
      tags: [
        { text: 'دل درد . ضعف بدنی', asset: womensAsset('period-bone.svg') },
        { text: 'بی حوصله', asset: womensAsset('period-slightly-frowning.svg') },
        { text: 'ایبوپروفن', asset: womensAsset('period-pills.svg') }
      ]
    },
    follicular: {
      title: `روز ${toPersianDigits(day)} چرخه`,
      ringTitle: 'فولیکولار',
      ringNote: `${toPersianDigits(toNextCycle)} روز تا چرخه‌ی بعدی`,
      tags: [
        { text: 'انرژی رو به بالا', icon: 'bolt' },
        { text: 'تمرین سنگین', icon: 'dumbbell' },
        { text: 'تمرکز بهتر', icon: 'activity' }
      ]
    },
    ovulation: {
      title: 'پنجره‌ی باروری',
      ringTitle: 'تخمک‌گذاری',
      ringNote: `${toPersianDigits(toNextCycle)} روز تا چرخه‌ی بعدی`,
      tags: [
        { text: 'اوج توان', icon: 'flame' },
        { text: 'مراقب رباط‌ها', icon: 'shield' },
        { text: 'ترشح شفاف', icon: 'droplet' }
      ]
    },
    luteal: {
      title: `${toPersianDigits(toNextCycle)} روز تا چرخه‌ی بعدی`,
      ringTitle: 'لوتئال',
      ringNote: `${toPersianDigits(toNextCycle)} روز تا چرخه‌ی بعدی`,
      tags: [
        { text: 'ضربان استراحت بالاتر', icon: 'heart' },
        { text: 'نیاز به ریکاوری', icon: 'moon' },
        { text: 'اشتهای بیشتر', icon: 'utensils' }
      ]
    },
    pms: {
      title: toNextCycle <= 1 ? 'پریود نزدیک است' : `${toPersianDigits(toNextCycle)} روز تا پریود`,
      ringTitle: 'PMS',
      ringNote: toNextCycle <= 1 ? 'فردا پریود' : `${toPersianDigits(toNextCycle)} روز تا پریود`,
      tags: [
        { text: 'نفخ و سنگینی', icon: 'droplet' },
        { text: 'خلق نوسانی', icon: 'frown' },
        { text: 'منیزیم', icon: 'flower' }
      ]
    }
  }

  const chosen = baseByPhase[resolvedPhaseKey] || baseByPhase.period
  return {
    phase: resolvedPhaseKey,
    phaseObj,
    accent: phaseObj.color,
    title: chosen.title,
    ringTitle: chosen.ringTitle,
    ringNote: chosen.ringNote,
    tags: loggedTags.length > 0 ? loggedTags.slice(0, 3) : chosen.tags
  }
}

export function showsPeriodCard(phase) {
  return phase === 'period'
}

export function showsFertileWindowCard(phase) {
  return phase === 'follicular' || phase === 'ovulation'
}

export function showsOvulationCard(phase) {
  return phase === 'ovulation' || phase === 'luteal' || phase === 'pms'
}




