/**
 * Comprehensive Supplement Catalog, Presets & Prescriptions Engine
 * Includes all 69 standard athletic supplements, categories, default dosages,
 * timings, usage instructions, and 1-click stack presets.
 */

import { SUPPLEMENT_CATALOG_MICRONUTRIENTS } from './supplement-catalog-micro.js'
import { SUPPLEMENT_CATALOG_PERFORMANCE } from './supplement-catalog-performance.js'

export const SUPPLEMENT_CATEGORIES = [
  { id: 'all', label: 'همه مکمل‌ها', icon: 'sparkles' },
  { id: 'protein_carbs', label: 'پروتئین و کربوهیدرات', icon: 'dumbbell' },
  { id: 'amino_acids', label: 'آمینواسیدها و ریکاوری', icon: 'activity' },
  { id: 'performance', label: 'انرژی و قبل تمرین', icon: 'bolt' },
  { id: 'vitamins_minerals', label: 'ویتامین و مینرال', icon: 'sun' },
  { id: 'fat_burners', label: 'چربی‌سوز و کات', icon: 'flame' },
  { id: 'health_joints', label: 'مفاصل و سلامت عمومی', icon: 'shield' },
]

export const QUICK_TIMING_PRESETS = [
  'ناشتا صبح با آب',
  'همراه با وعده صبحانه',
  '۳۰ دقیقه قبل از تمرین',
  'حین تمرین ورزشی',
  'بلافاصله بعد از تمرین',
  'همراه با ناهار',
  'همراه با شام',
  '۳۰ دقیقه قبل از خواب',
  'بین وعده‌های غذایی',
  'روزهای غیرتمرینی: صبح',
]

export const QUICK_DOSAGE_PRESETS = [
  '۱ پیمانه (۳۰ گرم)',
  '۲ پیمانه (۶۰ گرم)',
  '۵ گرم (۱ قاشق چای‌خوری)',
  '۱۰ گرم',
  '۱ عدد قرص',
  '۲ عدد کپسول',
  '۱ کپسول ژله‌ای',
  '۱ ویال خوراکی',
  '۳ گرم',
  '۵۰۰ میلی‌گرم',
  '۱۰۰۰ میلی‌گرم',
]

export const QUICK_METHOD_PRESETS = [
  'حل در ۳۰۰ میلی‌لیتر آب خنک',
  'همراه با یک لیوان آب فراوان بعد از غذا',
  'همراه با آبمیوه شیرین یا کربوهیدرات ساده',
  'همراه با یک لیوان شیر کم‌چرب',
  'با معده خالی با حداقل ۲۵۰ میلی‌لیتر آب',
  'همراه با وعده غذایی حاوی چربی‌های سالم',
  'زیرزبانی یا جویدنی',
]

export const SUPPLEMENT_CATALOG = [
  ...SUPPLEMENT_CATALOG_MICRONUTRIENTS,
  ...SUPPLEMENT_CATALOG_PERFORMANCE,
]

export const SUPPLEMENT_STACKS = [
  {
    id: 'hypertrophy_stack',
    name: '🚀 استک حجم خشک و هایپرتروفی',
    desc: 'پروتئین وی + کراتین + مولتی ویتامین + امگا ۳',
    target: 'افزایش حجم عضلانی خالص بدون افزایش چربی',
    supplements: [
      { name: 'پروتئین وی', dosage: '۱ پیمانه (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین', method: 'حل در ۳۰۰ میلی‌لیتر آب خنک' },
      { name: 'کراتین', dosage: '۵ گرم', timing: 'بلافاصله بعد از تمرین', method: 'همراه با آبمیوه یا شیک پروتئین' },
      { name: 'مولتی ویتامین', dosage: '۱ عدد قرص', timing: 'همراه با وعده صبحانه', method: 'همراه با آب بعد از غذا' },
      { name: 'امگا 3', dosage: '۱ عدد کپسول', timing: 'همراه با ناهار', method: 'همراه با وعده غذایی' },
    ],
  },
  {
    id: 'cutting_stack',
    name: '🔥 استک کات و چربی‌سوزی حرفه‌ای',
    desc: 'پروتئین ایزوله + کافئین + ال-کارنیتین + چربی سوز CLA',
    target: 'حفظ توده عضلانی با حداکثر اکسیداسیون چربی',
    supplements: [
      { name: 'پروتئین ایزوله', dosage: '۱ پیمانه (۳۰ گرم)', timing: 'بلافاصله بعد از تمرین', method: 'حل در ۲۵۰ میلی‌لیتر آب خنک' },
      { name: 'ال-کارنیتین', dosage: '۱۰۰۰ میلی‌گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'ویال خوراکی قبل از هوازی' },
      { name: 'کافئین', dosage: '۲۰۰ میلی‌گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'همراه با یک لیوان آب' },
      { name: 'چربی سوز CLA', dosage: '۱۰۰۰ میلی‌گرم', timing: 'همراه با ناهار و شام', method: 'همراه با وعده غذایی' },
    ],
  },
  {
    id: 'recovery_joints_stack',
    name: '🛡️ استک ریکاوری و مفاصل سنگین',
    desc: 'گلوتامین + مکمل BCAA + جوینت ساپورت + منیزیم سیترات',
    target: 'ترمیم بافت مفصلی، رفع کوفتگی DOMS و آرامش سیستم عصبی',
    supplements: [
      { name: 'گلوتامین', dosage: '۵ گرم', timing: 'بلافاصله بعد تمرین', method: 'حل در آب یا شیکر بعد از تمرین' },
      { name: 'مکمل BCAA', dosage: '۷ گرم', timing: 'حین تمرین ورزشی', method: 'حل در شیکر آب سرد و نوشیدن تدریجی' },
      { name: 'جوینت ساپورت', dosage: '۱ عدد قرص', timing: 'همراه با وعده ناهار', method: 'همراه با آب بعد از غذا' },
      { name: 'منیزیم سیترات', dosage: '۳۰۰ میلی‌گرم', timing: 'یک ساعت قبل از خواب', method: 'همراه با آب ولرم' },
    ],
  },
  {
    id: 'pump_power_stack',
    name: '⚡ استک پمپ و عملکرد پیش از تمرین',
    desc: 'پری‌ورکات + سیترولین مالات + بتا آلانین',
    target: 'اتساع عروقی حداکثری، بافر اسید لاکتیک و تمرکز بالا',
    supplements: [
      { name: 'پری‌ورکات', dosage: '۱ اسکوپ', timing: '۲۰ دقیقه قبل از تمرین', method: 'حل در ۲۵۰ میلی‌لیتر آب با شکم سبک' },
      { name: 'سیترولین مالات', dosage: '۶ گرم', timing: '۳۰ دقیقه قبل از تمرین', method: 'حل در آب سرد' },
      { name: 'بتا آلانین', dosage: '۳ گرم', timing: '۲۰ دقیقه قبل تمرین', method: 'همراه با آب' },
    ],
  },
  {
    id: 'wellness_immunity_stack',
    name: '🌿 استک سلامت پایه و سیستم ایمنی',
    desc: 'قرص بکمپلکس + ویتامین D3 + زینک پلاس + ویتامین C',
    target: 'تقویت سیستم ایمنی و بازدهی متابولیک ورزشکار',
    supplements: [
      { name: 'قرص بکمپلکس', dosage: '۱ عدد قرص', timing: 'همراه با وعده صبحانه', method: 'همراه با یک لیوان آب' },
      { name: 'ویتامین D3', dosage: '۲۰۰۰ واحد', timing: 'همراه با وعده ناهار', method: 'همراه با وعده غذایی چرب' },
      { name: 'زینک پلاس', dosage: '۱ کپسول', timing: 'بعد از ناهار', method: 'با معده پر همراه با آب' },
      { name: 'ویتامین C', dosage: '۱۰۰۰ میلی‌گرم', timing: 'صبح ناشتا یا بعد تمرین', method: 'حل در یک لیوان آب خنک' },
    ],
  },
]

/**
 * Filter supplement catalog by search keyword and category
 */
export function filterSupplements(catalog = SUPPLEMENT_CATALOG, query = '', category = 'all') {
  const q = String(query || '').trim().toLowerCase()
  return catalog.filter(item => {
    const matchesCategory = category === 'all' || item.category === category
    if (!matchesCategory) return false
    if (!q) return true
    return (
      item.name.toLowerCase().includes(q) ||
      (item.tag && item.tag.toLowerCase().includes(q)) ||
      (item.defaultTiming && item.defaultTiming.toLowerCase().includes(q))
    )
  })
}

/**
 * Formats a list of prescribed supplements into a clean, ready-to-share WhatsApp text message
 */
export function formatSupplementsForWhatsApp(supplements = [], traineeName = '') {
  if (!supplements || supplements.length === 0) return ''

  const lines = [
    `📋 *نسخه و برنامه مکمل‌های ورزشی اختصاصی*`,
    traineeName ? `👤 ورزشکار: ${traineeName}` : '',
    `📅 تاریخ تنظیم: ${new Date().toLocaleDateString('fa-IR')}`,
    `----------------------------------------`,
  ].filter(Boolean)

  supplements.forEach((sup, idx) => {
    lines.push(`🔹 *${idx + 1}. ${sup.name}*`)
    lines.push(`   ⚖️ مقدار مصرف: ${sup.dosage || 'طبق تجویز'}`)
    lines.push(`   ⏰ زمان مصرف: ${sup.timing || 'مشخص نشده'}`)
    if (sup.method) {
      lines.push(`   💡 نحوه مصرف: ${sup.method}`)
    }
    lines.push('')
  })

  lines.push(`----------------------------------------`)
  lines.push(`⚠️ *نکته مهم:* نوشیدن حداقل ۳ تا ۴ لیتر آب روزانه و مصرف منظم با معده تعیین‌شده الزامی است.`)
  lines.push(`💪 آرزوی موفقیت و بهترین نتایج در دوره!`)

  return lines.join('\n')
}

/**
 * Chronobiological Timing Windows for Athlete Supplementation
 */
export const TIMING_WINDOWS = [
  { id: 'morning_fasted', label: 'صبح و ناشتا', icon: 'sun', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'pre_workout', label: 'قبل از تمرین', icon: 'bolt', color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'intra_workout', label: 'حین تمرین', icon: 'activity', color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { id: 'post_workout', label: 'بعد از تمرین', icon: 'dumbbell', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { id: 'with_meals', label: 'همراه با وعده‌های غذایی', icon: 'apple', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'bedtime', label: 'قبل از خواب', icon: 'moon', color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
  { id: 'general', label: 'سایر زمان‌ها', icon: 'sparkles', color: 'text-neutral-500', bg: 'bg-neutral-500/10' },
]

/**
 * Detects appropriate timing window based on timing text
 */
export function getTimingWindowForSupplement(timingStr = '') {
  const t = String(timingStr || '').toLowerCase()
  if (t.includes('ناشتا') || t.includes('صبح') || t.includes('صبحانه') || t.includes('بیدار')) {
    return 'morning_fasted'
  }
  if (t.includes('قبل از تمرین') || t.includes('قبل تمرین') || t.includes('پیش از تمرین') || t.includes('قبل ورزش')) {
    return 'pre_workout'
  }
  if (t.includes('حین تمرین') || t.includes('در طول تمرین') || t.includes('هنگام تمرین') || t.includes('طول تمرین')) {
    return 'intra_workout'
  }
  if (t.includes('بعد از تمرین') || t.includes('بعد تمرین') || t.includes('پس از تمرین') || t.includes('بلافاصله بعد')) {
    return 'post_workout'
  }
  if (t.includes('خواب') || t.includes('شب') || t.includes('آخر شب')) {
    return 'bedtime'
  }
  if (t.includes('ناهار') || t.includes('شام') || t.includes('غذا') || t.includes('وعده')) {
    return 'with_meals'
  }
  return 'general'
}

/**
 * Groups a list of supplements by timing window
 */
export function groupSupplementsByTimingWindow(supplements = []) {
  const map = {}
  TIMING_WINDOWS.forEach(w => {
    map[w.id] = []
  })

  supplements.forEach(sup => {
    const timing = sup.timing || sup.defaultTiming || ''
    const windowId = getTimingWindowForSupplement(timing)
    if (!map[windowId]) map[windowId] = []
    map[windowId].push(sup)
  })

  return TIMING_WINDOWS.map(w => ({
    ...w,
    items: map[w.id] || [],
  })).filter(g => g.items.length > 0)
}

/**
 * Scientific Conflict & Interaction Analysis
 */
export function detectSupplementInteractions(supplements = []) {
  const warnings = []
  if (!Array.isArray(supplements) || supplements.length === 0) return warnings

  const hasItem = query => {
    const q = query.toLowerCase()
    return supplements.some(s => (s.name || '').toLowerCase().includes(q))
  }

  // 1. Caffeine or Pre-workout close to sleep
  const stimCloseToSleep = supplements.some(s => {
    const name = (s.name || '').toLowerCase()
    const timing = (s.timing || '').toLowerCase()
    const isStim = name.includes('کافئین') || name.includes('پری‌ورکات') || name.includes('ترموژنیک') || name.includes('لیپوسیکس')
    const isNight = timing.includes('خواب') || timing.includes('شب') || timing.includes('عصر')
    return isStim && isNight
  })
  if (stimCloseToSleep) {
    warnings.push({
      id: 'stim_sleep_conflict',
      type: 'warning',
      title: 'تداخل محرک با کیفیت خواب عمیق',
      message: 'نیمه‌عمر کافئین و محرک‌ها ۵ الی ۷ ساعت است. مصرف کافئین یا پری‌ورکات نزدیک به خواب باعث سرکوب ترشح هورمون رشد و اختلال در خواب عمیق می‌شود.',
    })
  }

  // 2. Iron and Calcium conflict
  const hasIron = hasItem('آهن')
  const hasCalcium = hasItem('کلسیم')
  if (hasIron && hasCalcium) {
    warnings.push({
      id: 'calcium_iron_conflict',
      type: 'warning',
      title: 'تداخل رقابتی جذب کلسیم و آهن',
      message: 'کلسیم مانع جذب آهن در پرزهای روده می‌شود. لطفاً بین مصرف مکمل کلسیم و آهن حداقل ۲ تا ۳ ساعت فاصله زمانی قرار دهید.',
    })
  }

  // 3. Creatine Hydration Note
  const hasCreatine = hasItem('کراتین')
  if (hasCreatine) {
    warnings.push({
      id: 'creatine_hydration',
      type: 'tip',
      title: 'راهنمای هیدراتاسیون کراتین',
      message: 'کراتین آب را به درون سلول‌های عضلانی هدایت می‌کند. نوشیدن حداقل ۳ تا ۴ لیتر آب روزانه برای جلوگیری از گرفتگی عضلانی و سلامت کلیه ضروری است.',
    })
  }

  // 4. Fat soluble vitamins without fat
  const fatSolubleItems = supplements.filter(s => {
    const name = (s.name || '').toLowerCase()
    const timing = (s.timing || '').toLowerCase()
    const isFatSoluble = name.includes('ویتامین d') || name.includes('ویتامین d3') || name.includes('ویتامین e') || name.includes('ویتامین k') || name.includes('ویتامین a')
    const isFasting = timing.includes('ناشتا') || timing.includes('شکم خالی')
    return isFatSoluble && isFasting
  })
  if (fatSolubleItems.length > 0) {
    warnings.push({
      id: 'fat_soluble_fasting',
      type: 'warning',
      title: 'کاهش جذب ویتامین‌های محلول در چربی با معده خالی',
      message: 'ویتامین‌های D، E، K و A برای جذب نیازمند چربی رژیمی هستند. توصیه می‌شود به جای ناشتا، همراه با وعده ناهار یا غذای چرب مصرف شوند.',
    })
  }

  return warnings
}

/**
 * Directly synchronizes supplements into profile object
 */
export function syncSupplementsToProfile(profile = {}, supplements = []) {
  const supplementNamesOrIds = (supplements || []).map(s => s.id || s.name)
  return {
    ...profile,
    supplements: supplementNamesOrIds,
    prescribedSupplements: supplements || [],
    _ts: Date.now(),
  }
}

