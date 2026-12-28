import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// Intermittent fasting: the one place that decides whether the feature is on, how a start
// clock time becomes an instant, and what the fast/eating windows look like right now.
// Everything is epoch-based: a 20:00 + 16h fast ends at noon the next day, and the label
// next to that clock time must say «فردا» rather than rely on a 24h difference.

export const FASTING_ADDON_ID = 'fasting_protocol'
export const STALE_HOURS = 26
export const FASTING_HISTORY_LIMIT = 90

// A picked "started at" time a few minutes ahead of now is the current minute ticking over,
// not a fast that began yesterday; only a real future time is moved back a day.
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000

export const FASTING_PROTOCOLS = [
  { id: '14_10', fastHours: 14, eatHours: 10, durationDays: 30, labelFa: '۱۴:۱۰', shortFa: '۱۴:۱۰', descFa: '۱۴ ساعت ناشتایی • ۱۰ ساعت تغذیه · ۳۰ روزه' },
  { id: '12_12', fastHours: 12, eatHours: 12, durationDays: 30, labelFa: '۱۲:۱۲', shortFa: '۱۲:۱۲', descFa: '۱۲ ساعت ناشتایی • ۱۲ ساعت تغذیه · ۳۰ روزه' },
  { id: '16_8_no_dinner', fastHours: 16, eatHours: 8, durationDays: 30, labelFa: '۱۶:۸ بدون شام', shortFa: '۱۶:۸', descFa: '۱۶ ساعت ناشتایی • ۸ ساعت تغذیه · ۳۰ روزه' },
  { id: '16_8_no_breakfast', fastHours: 16, eatHours: 8, durationDays: 30, labelFa: '۱۶:۸ بدون صبحانه', shortFa: '۱۶:۸', descFa: '۱۶ ساعت ناشتایی • ۸ ساعت تغذیه · ۳۰ روزه' },
  { id: '5_2', fastHours: 24, eatHours: 0, durationDays: 30, labelFa: '۵:۲', shortFa: '۵:۲', descFa: '۵ روز عادی • ۲ روز فست · ۳۰ روزه' },
  { id: '6_1', fastHours: 24, eatHours: 0, durationDays: 30, labelFa: '۶:۱', shortFa: '۶:۱', descFa: '۶ روز عادی • ۱ روز فست · ۳۰ روزه' },
  { id: 'roze', fastHours: 15, eatHours: 9, durationDays: 30, labelFa: 'روزه‌داری', shortFa: 'روزه', descFa: 'از سحر تا افطار · ۳۰ روزه' },
]

const LEGACY_FASTING_PROTOCOLS = [
  { id: '16_8', fastHours: 16, eatHours: 8, durationDays: 30, labelFa: '۱۶:۸ استاندارد', shortFa: '۱۶:۸', descFa: '۱۶ ساعت ناشتایی • ۸ ساعت تغذیه' },
  { id: '18_6', fastHours: 18, eatHours: 6, durationDays: 30, labelFa: '۱۸:۶ پیشرفته', shortFa: '۱۸:۶', descFa: '۱۸ ساعت ناشتایی • ۶ ساعت تغذیه' },
  { id: '20_4', fastHours: 20, eatHours: 4, durationDays: 30, labelFa: '۲۰:۴ جنگجو', shortFa: '۲۰:۴', descFa: '۲۰ ساعت ناشتایی • ۴ ساعت تغذیه' },
]

export const ALL_FASTING_PROTOCOLS = [...FASTING_PROTOCOLS, ...LEGACY_FASTING_PROTOCOLS]

export const DEFAULT_FASTING_STATE = {
  protocol: '16_8_no_breakfast',
  isFasting: true,
  startTime: null,
  reminder: false,
  history: [],
  plan: {},
}

export function protocolById(id) {
  return ALL_FASTING_PROTOCOLS.find(p => p.id === id) || FASTING_PROTOCOLS[3]
}

// The first version of the card wrote an ad-hoc { protocol, isFasting, startTime } blob, and
// loadState replaces the default wholesale — so every reader normalizes, not just the loader.
export function normalizeFasting(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const protocol = ALL_FASTING_PROTOCOLS.some(p => p.id === src.protocol)
    ? src.protocol
    : DEFAULT_FASTING_STATE.protocol
  const at = Number(src.startTime)
  return {
    protocol,
    isFasting: src.isFasting !== false,
    startTime: Number.isFinite(at) && at > 0 ? at : null,
    reminder: src.reminder === true,
    history: Array.isArray(src.history) ? src.history : [],
    plan: Object.fromEntries(Object.entries(src.plan || {}).filter(([day, session]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(day)
      && /^([01]\d|2[0-3]):[0-5]\d$/.test(session?.time || '')
      && Number.isFinite(new Date(day + 'T' + session.time).getTime())
      && ALL_FASTING_PROTOCOLS.some(item => item.id === session.protocol)
    )),
  }
}

// The pre-addon gate: choosing «فستینگ» as the diet style used to be the only way in, and
// those profiles must keep the card without touching the marketplace.
export function isDietStyleFasting(user, S) {
  return [
    user?.dietaryStyle,
    user?.dietStyle,
    S?.profile?.dietaryStyle,
    S?.profile?.dietStyle,
    S?.dietPlan?.dietaryStyle,
    S?.dietPlan?.style,
  ].some(style => style === 'fasting')
}

// The addon map is read raw on purpose: addonStatusOf() maps "unset" to 'removed' once the
// registry entry is enabled:false, which would cut the legacy dietary-style users off.
export function fastingEnabled(S, user = null) {
  const explicit = S?.addons?.[FASTING_ADDON_ID]
  if (explicit === 'active') return true
  if (explicit === 'disabled' || explicit === 'removed' || explicit === 'activating') return false
  return isDietStyleFasting(user, S)
}

export function parseHHmm(str) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(str || '').trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function hhmmOf(ms) {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// "I started at 20:00" → the instant of 20:00 today, or yesterday when that time has not
// arrived yet. Local Date construction keeps DST days honest.
export function startTimeForTodayAt(minutes, nowMs = Date.now()) {
  const total = Number.isFinite(minutes) ? minutes : 0
  const hours = Math.floor(total / 60) % 24
  const mins = Math.max(0, Math.min(59, Math.round(total % 60)))
  const now = new Date(nowMs)
  const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, mins, 0, 0).getTime()
  if (at > nowMs + FUTURE_TOLERANCE_MS) return at - 86400000
  return Math.min(at, nowMs)
}

export function fastingWindow(state, nowMs = Date.now()) {
  const f = normalizeFasting(state)
  const protocol = protocolById(f.protocol)
  const idle = {
    protocol,
    phase: null,
    status: 'idle',
    startMs: null,
    endMs: null,
    eatEndMs: null,
    targetMs: 0,
    targetHours: 0,
    elapsedMs: 0,
    remainingMs: 0,
    overtimeMs: 0,
    pct: 0,
    goalReached: false,
    isStale: false,
  }
  if (!f.startTime) return idle

  const phase = f.isFasting ? 'fast' : 'eat'
  const targetHours = f.isFasting ? protocol.fastHours : protocol.eatHours
  const targetMs = targetHours * 3600000
  const elapsedMs = Math.max(0, nowMs - f.startTime)
  const remainingMs = Math.max(0, targetMs - elapsedMs)
  const goalReached = elapsedMs >= targetMs
  const isStale = elapsedMs > STALE_HOURS * 3600000
  const endMs = f.startTime + targetMs
  const eatEndMs = phase === 'fast' ? endMs + protocol.eatHours * 3600000 : endMs
  const status = isStale
    ? 'stale'
    : phase === 'fast'
      ? (goalReached ? 'goal' : 'fasting')
      : (goalReached ? 'eatingOver' : 'eating')
  return {
    protocol,
    phase,
    status,
    startMs: f.startTime,
    endMs,
    eatEndMs,
    targetMs,
    targetHours,
    elapsedMs,
    remainingMs,
    overtimeMs: Math.max(0, elapsedMs - targetMs),
    pct: goalReached ? 100 : Math.min(99, Math.round((elapsedMs / targetMs) * 100)),
    goalReached,
    isStale,
  }
}

export function fmtHMS(ms, isFa = true) {
  const total = Math.max(0, Math.floor(Number(ms) / 1000) || 0)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const str = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  return isFa ? toPersianDigits(str) : str
}

export function fmtHM(ms, isFa = true) {
  const total = Math.max(0, Math.floor(Number(ms) / 60000) || 0)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const str = `${hours}:${String(minutes).padStart(2, '0')}`
  return isFa ? toPersianDigits(str) : str
}

// Clock time with the calendar distance from `now`: «۱۲:۰۰ فردا». Calendar days are compared
// through UTC midnights so a 23-hour DST day can never shift the label.
export function formatClock(ms, { isFa = true, nowMs = Date.now() } = {}) {
  const at = Number(ms)
  if (!Number.isFinite(at)) return { time: '', dayOffset: 0, dayLabel: '', text: '' }
  const d = new Date(at)
  const base = new Date(nowMs)
  const dayOffset = Math.round(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) -
      Date.UTC(base.getFullYear(), base.getMonth(), base.getDate())) / 86400000
  )
  const time = isFa ? toPersianDigits(hhmmOf(at)) : hhmmOf(at)
  let dayLabel = ''
  if (dayOffset === 1) dayLabel = t("Tomorrow")
  else if (dayOffset === -1) dayLabel = t("Yesterday")
  else if (dayOffset !== 0) {
    dayLabel = isFa
      ? `${toPersianDigits(Math.abs(dayOffset))} روز ${dayOffset > 0 ? 'بعد' : 'پیش'}`
      : `${Math.abs(dayOffset)} days ${dayOffset > 0 ? 'later' : 'ago'}`
  }
  return { time, dayOffset, dayLabel, text: dayLabel ? `${time} ${dayLabel}` : time }
}

export const AUTOPHAGY_PHASES = [
  {
    phase: 1,
    minHours: 0,
    untilHours: 4,
    titleFa: 'هضم و تثبیت قند',
    titleEn: 'Digestion & Glucose Normalization',
    descFa: 'سطح انسولین و قند خون در حال تثبیت هستند.',
    descEn: 'Blood sugar and insulin stabilizing.',
    color: 'text-blue-500',
    badgeBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    icon: 'sparkles',
  },
  {
    phase: 2,
    minHours: 4,
    untilHours: 8,
    titleFa: 'افت انسولین و استراحت کبد',
    titleEn: 'Insulin Drop & Liver Rest',
    descFa: 'مصرف ذخایر گلیکوژن کبد و افت انسولین.',
    descEn: 'Insulin drops; liver glycogen utilized.',
    color: 'text-amber-500',
    badgeBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    icon: 'shield',
  },
  {
    phase: 3,
    minHours: 8,
    untilHours: 12,
    titleFa: 'آغاز چربی‌سوزی کتوژنیک',
    titleEn: 'Fat Mobilization',
    descFa: 'تغییر سوخت بدن به بافت چربی و اکسیداسیون چربی.',
    descEn: 'Body shifts toward active fat burning.',
    color: 'text-orange-500',
    badgeBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    icon: 'flame',
  },
  {
    phase: 4,
    minHours: 12,
    untilHours: 16,
    titleFa: 'اوج چربی‌سوزی و شروع اتوفاژی',
    titleEn: 'Peak Fat Burning & Autophagy',
    descFa: 'اتوفاژی سلولی فعال شده و میتوکندری‌ها پاکسازی می‌شوند.',
    descEn: 'Cellular cleanup and peak fat oxidation.',
    color: 'text-emerald-500',
    badgeBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    icon: 'bolt',
  },
  {
    phase: 5,
    minHours: 16,
    untilHours: Infinity,
    titleFa: 'اتوفاژی عمیق و ترمیم سلولی',
    titleEn: 'Deep Autophagy & Immune Renewal',
    descFa: 'ترمیم DNA سلولی، کاهش التهاب و بازسازی ایمنی.',
    descEn: 'Deep cellular cleansing and renewal.',
    color: 'text-purple-500',
    badgeBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    icon: 'star',
  },
]

export function getAutophagyPhase(elapsedHours) {
  const hours = Number(elapsedHours)
  const h = Number.isFinite(hours) ? hours : 0
  return AUTOPHAGY_PHASES.find(p => h < p.untilHours) || AUTOPHAGY_PHASES[AUTOPHAGY_PHASES.length - 1]
}
