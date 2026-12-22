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

export * from './womens-relief-data.js'
export * from './womens-pregnancy-data.js'
export * from './womens-signals.js'
