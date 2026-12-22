/* Womens Health local storage config, BBT/ovulation signals, regularity, and daily brief. */
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  CYCLE_PHASES,
  SYMPTOM_GROUPS,
  DEFAULT_WOMENS_MODULES,
  WOMENS_CYCLE_SYNC_EVENT,
  UPCOMING_MILESTONES,
  calculateCyclePhase,
  womensAsset,
} from './womens-model.js'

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





