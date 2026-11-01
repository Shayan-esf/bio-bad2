import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const WEEKDAYS = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه']

export const GENDERS = {
  men: {
    label: 'آقایان',
    hint: 'سانس اختصاصی آقایان',
    icon: 'person',
    card: 'border-blue-500/25 bg-blue-500/[0.05]',
    chip: 'bg-blue-500/12 text-blue-600 dark:text-blue-300',
    dot: 'bg-blue-500',
  },
  women: {
    label: 'بانوان',
    hint: 'سانس اختصاصی بانوان',
    icon: 'personCircle',
    card: 'border-rose-500/25 bg-rose-500/[0.05]',
    chip: 'bg-rose-500/12 text-rose-600 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
  mixed: {
    label: 'مشترک',
    hint: 'سانس مشترک آقایان و بانوان',
    icon: 'users',
    card: 'border-emerald-500/25 bg-emerald-500/[0.05]',
    chip: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
}

const GENDER_KEYS = new Set(Object.keys(GENDERS))

export function stripDigits(value) {
  return String(value || '')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
}

const CLOCK_RE = /^\d{1,2}:\d{2}$/

function normalizeClock(raw) {
  const value = stripDigits(raw).trim()
  return CLOCK_RE.test(value) ? value.padStart(5, '0') : ''
}

function legacyTitleGender(title) {
  if (/بانوان|خانم|زنان/.test(title)) return 'women'
  if (/آقایان|مردان|اقایان/.test(title)) return 'men'
  return null
}

// Sessions used to be display strings (`title`, `time`). The profile still has to render those
// records, so both shapes collapse into one object here rather than leaving half the gyms unreadable.
export function normalizeSession(session, index = 0) {
  const raw = typeof session === 'string' ? { title: session } : (session || {})
  const title = stripDigits(raw.title || '')
  const gender = GENDER_KEYS.has(raw.gender) ? raw.gender : legacyTitleGender(title) || 'mixed'

  let label = raw.label || ''
  if (!label) {
    const paren = raw.title?.match(/\(([^)]+)\)/)
    label = paren ? paren[1].trim() : ''
  }

  const parts = stripDigits(raw.time || '').split(/[–—]|الی|·/).map(part => part.trim()).filter(Boolean)
  const start = normalizeClock(raw.start || parts[0])
  const end = normalizeClock(raw.end || parts[1])

  return {
    id: raw.id || `session-${index}`,
    gender,
    label: label.trim(),
    start,
    end,
    days: Array.isArray(raw.days)
      ? [...new Set(raw.days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
      : [],
    note: String(raw.note || '').trim(),
  }
}

export function normalizeSessions(list) {
  return Array.isArray(list) ? list.filter(Boolean).map(normalizeSession) : []
}

export function groupSessions(sessions) {
  return ['men', 'women', 'mixed']
    .map(gender => ({
      gender,
      meta: GENDERS[gender],
      sessions: sessions.filter(session => session.gender === gender),
    }))
    .filter(group => group.sessions.length > 0)
}

export function formatClock(value) {
  return value ? toPersianDigits(value) : ''
}

export function describeDays(days) {
  const sorted = [...new Set(days || [])].sort((a, b) => a - b)
  if (sorted.length === 0 || sorted.length === 7) return ''
  const consecutive = sorted.every((day, i) => i === 0 || day === sorted[i - 1] + 1)
  if (consecutive && sorted.length > 2) return `${WEEKDAYS[sorted[0]]} تا ${WEEKDAYS[sorted[sorted.length - 1]]}`
  return sorted.map(day => WEEKDAYS[day]).join('، ')
}

export function periodIcon(session) {
  const hour = Number(String(session.start || '').split(':')[0])
  if (!Number.isFinite(hour)) return 'clock'
  if (hour < 11) return 'sunrise'
  if (hour < 17) return 'sun'
  return 'moon'
}
