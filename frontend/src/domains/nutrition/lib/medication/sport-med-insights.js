/* Pure Sport-Med Intelligence, Smart Schedule Hints, Side-Effect Log & Doctor Brief helpers.
 * Zero React/DOM dependencies — directly unit-testable.
 */

const SIDE_EFFECTS_STORAGE_KEY = 'opengym_med_side_effects_v1'

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

export const SIDE_EFFECT_TAGS = [
  { id: 'none', labelFa: 'بدون عارضه', tone: 'emerald' },
  { id: 'nausea', labelFa: 'تهوع / معده', tone: 'amber' },
  { id: 'dizziness', labelFa: 'سرگیجه', tone: 'amber' },
  { id: 'palpitation', labelFa: 'تپش قلب', tone: 'rose' },
  { id: 'muscle_pain', labelFa: 'درد عضلانی', tone: 'amber' },
  { id: 'insomnia', labelFa: 'بی‌خوابی', tone: 'amber' },
]

const SPORT_MED_RULES = [
  {
    id: 'beta_blocker',
    re: /(?:پروپرانولول|متوپرولول|آتنولول|بیسوپرولول|کارودیلول|بتا\s*بلاکر|propranolol|metoprolol|atenolol|bisoprolol|carvedilol|beta_blocker)/i,
    titleFa: 'بتابلاکر و ضربان قلب تمرین',
    tipFa: 'این دارو حداکثر ضربان قلب را محدود می‌کند؛ برای سنجش فشار تمرین به جای ضربان قلب از مقیاس تلاش (RPE) استفاده کنید.',
    severity: 'info',
  },
  {
    id: 'nsaid_workout',
    re: /(?:ایبوپروفن|بروفن|ژلوفن|ناپروکسن|دیکلوفناک|مفنامیک|سلکوکسیب|ibuprofen|gelofen|naproxen|diclofenac|mefenamic|celecoxib|\bnsaid\b)/i,
    titleFa: 'احتیاط مسکن پیش از تمرین سنگین',
    tipFa: 'مصرف مسکن‌های ضدالتهاب دقیقاً قبل از تمرین استقامتی یا سنگین می‌تواند فشار کلیوی و گوارشی ایجاد کند؛ آب کافی بنوشید.',
    severity: 'warn',
  },
  {
    id: 'statin_muscle',
    re: /(?:آتورواستاتین|رزواستاتین|سیمواستاتین|atorvastatin|rosuvastatin|simvastatin)/i,
    titleFa: 'استاتین و درد عضلانی',
    tipFa: 'در صورت احساس ضعف یا درد عضلانی غیرعادی (متفاوت از کوفتگی عادی تمرین)، موضوع را به پزشک اطلاع دهید.',
    severity: 'info',
  },
  {
    id: 'glucose_hypo',
    re: /(?:انسولین|متفورمین|گلی\s*بنکلامید|insulin|metformin|glibenclamide|glyburide)/i,
    titleFa: 'کنترل قند خون حین تمرین',
    tipFa: 'برای پیشگیری از افت قند حین تمرین (به‌ویژه با انسولین)، کربوهیدرات سریع‌الجذب همراه داشته باشید و علائم افت قند را جدی بگیرید.',
    severity: 'warn',
  },
  {
    id: 'glp1_hydration',
    re: /(?:تیرزپاتاید|سماگلوتاید|مانجارو|اوزمپیک|tirzepatide|semaglutide|mounjaro|ozempic)/i,
    titleFa: 'پروتئین و آب در دوره GLP-1',
    tipFa: 'برای حفظ توده عضلانی در طول درمان، سهم پروتئین روزانه و آب کافی را در اولویت قرار دهید و وعده سنگین چرب قبل تمرین نخورید.',
    severity: 'info',
  },
  {
    id: 'corticosteroid_muscle',
    re: /(?:پردنیزولون|دگزامتازون|هیدروکورتیزون|بتامتازون|کورتون|prednisolone|dexamethasone|hydrocortisone|corticosteroid)/i,
    titleFa: 'کورتون و ریکاوری عضله/استخوان',
    tipFa: 'مصرف طولانی‌مدت کورتون نیاز بدن به پروتئین، کلسیم و ویتامین D را افزایش می‌دهد و فشار تمرین باید کنترل‌شده باشد.',
    severity: 'warn',
  },
]

const SCHEDULE_RULES = [
  {
    id: 'levothyroxine',
    re: /(?:لووتیروکسین|تیرکسین|levothyroxine)/i,
    slot: 'fasting',
    labelFa: 'ناشتا (۳۰ تا ۶۰ دقیقه قبل صبحانه)',
    offsetMin: 15,
  },
  {
    id: 'ppi',
    re: /(?:امپرازول|پنتوپرازول|اسومپرازول|omeprazole|pantoprazole|esomeprazole)/i,
    slot: 'fasting',
    labelFa: '۳۰ دقیقه قبل از صبحانه',
    offsetMin: 20,
  },
  {
    id: 'b_vitamins',
    re: /(?:ویتامین\s*b|ب[\s-]?کمپلکس|\bb12\b|\bb6\b|b[\s-]?complex)/i,
    slot: 'morning',
    labelFa: 'همراه صبحانه (برای حفظ کیفیت خواب شب)',
    offsetMin: 60,
  },
  {
    id: 'fat_soluble',
    re: /(?:ویتامین\s*[adek]\d?\b|امگا\s*3|امگا\s*۳|روغن\s*ماهی|کوکیوتن|vitamin\s*[adek]\d?\b|omega[\s-]?3|coq10|vitamin_d)/i,
    slot: 'lunch',
    labelFa: 'همراه وعده ناهار (جذب بهتر با چربی سالم)',
    fixedTime: '13:30',
  },
  {
    id: 'iron',
    re: /(?:^iron$|آهن|فروس|فرفولیک|هماتینیک|ferrous|ferfolic)/i,
    slot: 'afternoon',
    labelFa: 'با فاصله ۲ ساعته از چای، قهوه و لبنیات',
    fixedTime: '16:30',
  },
  {
    id: 'magnesium_calcium',
    re: /(?:منیزیم|کلسیم|ملاتونین|magnesium|calcium|melatonin)/i,
    slot: 'evening',
    labelFa: 'عصر یا پیش از خواب (جدا از آهن)',
    beforeSleepMin: 60,
  },
  {
    id: 'statin_night',
    re: /(?:آتورواستاتین|رزواستاتین|سیمواستاتین|atorvastatin|rosuvastatin|simvastatin)/i,
    slot: 'evening',
    labelFa: 'شب (سنتز کلسترول در شب بیشتر است)',
    beforeSleepMin: 45,
  },
]

function parseHHMM(str, fallbackMin) {
  const m = String(str || '').match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return fallbackMin
  return Math.min(23, Number(m[1])) * 60 + Math.min(59, Number(m[2]))
}

function formatHHMM(totalMinutes) {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440
  const h = String(Math.floor(wrapped / 60)).padStart(2, '0')
  const m = String(wrapped % 60).padStart(2, '0')
  return `${h}:${m}`
}

/**
 * Returns deterministic Sport-Med alerts for the given medication names.
 */
export function getSportMedAlerts(medicationNames = []) {
  const names = [...new Set((Array.isArray(medicationNames) ? medicationNames : []).map(n => String(n || '').trim()).filter(Boolean))]
  if (!names.length) return []

  const alerts = []
  const seenIds = new Set()
  for (const name of names) {
    const norm = normalizeText(name)
    for (const rule of SPORT_MED_RULES) {
      if (!seenIds.has(rule.id) && rule.re.test(norm)) {
        seenIds.add(rule.id)
        alerts.push({
          id: rule.id,
          medication: name,
          titleFa: rule.titleFa,
          tipFa: rule.tipFa,
          severity: rule.severity,
        })
      }
    }
  }
  return alerts
}

/**
 * Computes smart daily timing hints based on user's wakeTime and sleepTime.
 */
export function buildSmartScheduleHints(medicationNames = [], wakeTime = '07:30', sleepTime = '23:00') {
  const names = [...new Set((Array.isArray(medicationNames) ? medicationNames : []).map(n => String(n || '').trim()).filter(Boolean))]
  if (!names.length) return []

  const wakeMin = parseHHMM(wakeTime, 7 * 60 + 30)
  const sleepMin = parseHHMM(sleepTime, 23 * 60)
  const hints = []

  for (const name of names) {
    const norm = normalizeText(name)
    for (const rule of SCHEDULE_RULES) {
      if (!rule.re.test(norm)) continue
      const suggestedTime = rule.fixedTime
        ? rule.fixedTime
        : rule.beforeSleepMin != null
          ? formatHHMM(sleepMin - rule.beforeSleepMin)
          : formatHHMM(wakeMin + (rule.offsetMin || 0))
      hints.push({
        id: `${rule.id}:${name}`,
        medication: name,
        suggestedTime,
        labelFa: rule.labelFa,
      })
      break
    }
  }
  return hints
}

export function loadSideEffectsForDate(date) {
  try {
    const raw = JSON.parse(localStorage.getItem(SIDE_EFFECTS_STORAGE_KEY) || '{}')
    return Array.isArray(raw[date]) ? raw[date] : []
  } catch {
    return []
  }
}

export function toggleSideEffectForDate(date, tagId) {
  try {
    const raw = JSON.parse(localStorage.getItem(SIDE_EFFECTS_STORAGE_KEY) || '{}')
    const cur = Array.isArray(raw[date]) ? raw[date] : []
    let next
    if (tagId === 'none') {
      next = cur.includes('none') ? [] : ['none']
    } else {
      const withoutNone = cur.filter(x => x !== 'none')
      next = withoutNone.includes(tagId)
        ? withoutNone.filter(x => x !== tagId)
        : [...withoutNone, tagId]
    }
    raw[date] = next
    // Keep last 45 days only
    const keys = Object.keys(raw).sort()
    if (keys.length > 45) {
      for (const oldKey of keys.slice(0, keys.length - 45)) delete raw[oldKey]
    }
    localStorage.setItem(SIDE_EFFECTS_STORAGE_KEY, JSON.stringify(raw))
    return next
  } catch {
    return []
  }
}

export function buildDoctorBriefText({
  medications = [],
  drugAllergiesSummary = 'ثبت نشده',
  conditionsSummary = 'ثبت نشده',
  sideEffects = [],
  date = '',
}) {
  const medLines = medications.length
    ? medications.map(m => `- ${m.name}${m.time ? ` (${m.time})` : ''}`).join('\n')
    : '- داروی فعالی ثبت نشده'
  const sideLabels = sideEffects
    .map(id => SIDE_EFFECT_TAGS.find(t => t.id === id)?.labelFa)
    .filter(Boolean)
  return [
    `خلاصه دارویی و ایمنی بیوپاد (${date || 'امروز'})`,
    `حساسیت‌های دارویی: ${drugAllergiesSummary}`,
    `شرایط سلامت: ${conditionsSummary}`,
    `داروهای فعلی:\n${medLines}`,
    ...(sideLabels.length ? [`عوارض گزارش‌شده امروز: ${sideLabels.join('، ')}`] : []),
  ].join('\n\n')
}
