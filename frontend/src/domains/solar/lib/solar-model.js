import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SOLAR_PACKAGES } from '@domains/addons/lib/addons/addons-solar.js'

export { SOLAR_PACKAGES }

export const SOLAR_DEFAULT_PACKAGE = 'steady'
export const SOLAR_SPF_THRESHOLD = 15
export const SOLAR_SKIN_MIN = 1
export const SOLAR_SKIN_MAX = 5

// Skin condition after each session, from dull to glowing. It is a self-rating, so the trend is
// only meaningful as a comparison against the user's own first entry, never as an absolute grade.
export const SOLAR_SKIN_TONES = [
  { value: 1, labelFa: 'کدر', labelEn: 'Dull', color: '#94A3B8' },
  { value: 2, labelFa: 'متوسط', labelEn: 'Average', color: '#FCD34D' },
  { value: 3, labelFa: 'یکدست', labelEn: 'Even', color: '#FBBF24' },
  { value: 4, labelFa: 'شفاف', labelEn: 'Clear', color: '#F59E0B' },
  { value: 5, labelFa: 'درخشان', labelEn: 'Glowing', color: '#D97706' },
]

export const SOLAR_MINUTE_OPTIONS = [6, 8, 10, 12, 15, 20]
export const SOLAR_UV_OPTIONS = [0, 3, 5, 7, 9]
export const SOLAR_SPF_OPTIONS = [0, 15, 30, 50]
export const SOLAR_AREA_OPTIONS = [
  { id: 'face', labelFa: 'چهره', labelEn: 'Face' },
  { id: 'body', labelFa: 'بدن', labelEn: 'Body' },
  { id: 'legs', labelFa: 'پاها', labelEn: 'Legs' },
]
export const SOLAR_REMINDER_DEFAULT = { on: false, time: '18:00' }

export const SOLAR_DEFAULT = {
  packageId: SOLAR_DEFAULT_PACKAGE,
  visits: [],
  reminder: { ...SOLAR_REMINDER_DEFAULT },
}

function normalizeTime(value, fallback = SOLAR_REMINDER_DEFAULT.time) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback
}

export function solarReminderOf(S) {
  const raw = S?.solar?.reminder
  const res = {
    on: Boolean(raw?.on),
    time: normalizeTime(raw?.time),
  }
  if (raw?.leadTime != null) res.leadTime = Number(raw.leadTime)
  if (raw?.intervalDays != null) res.intervalDays = Number(raw.intervalDays)
  return res
}

export function solarOf(S) {
  const raw = S?.solar
  if (!raw || typeof raw !== 'object') return SOLAR_DEFAULT
  return {
    packageId: raw.packageId || SOLAR_DEFAULT_PACKAGE,
    visits: Array.isArray(raw.visits) ? raw.visits.filter(v => v && v.d) : [],
    reminder: solarReminderOf(S),
  }
}

export function solarSkinToneOf(value) {
  const id = Number(value) || 0
  return SOLAR_SKIN_TONES.find(tone => tone.value === id) || null
}

export function solarRecommendedMinutes(uv, spf) {
  let base = spf >= 30 ? 15 : spf >= SOLAR_SPF_THRESHOLD ? 10 : 6
  if (uv >= 8) base -= 4
  else if (uv >= 6) base -= 2
  return Math.max(4, base)
}

export function solarPackageOf(S) {
  const { packageId } = solarOf(S)
  return SOLAR_PACKAGES.find(p => p.id === packageId) || SOLAR_PACKAGES[1]
}

const atNoon = iso => new Date(iso + 'T12:00:00')
const shift = (iso, days) => {
  const d = atNoon(iso)
  d.setDate(d.getDate() + days)
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

const sum = list => list.reduce((total, value) => total + (Number(value) || 0), 0)

export function solarStats(S, today = todayISO()) {
  const visits = [...solarOf(S).visits].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))
  const weekStart = shift(today, -6)
  const monthKey = today.slice(0, 7)
  const week = visits.filter(v => v.d >= weekStart && v.d <= today)
  const month = visits.filter(v => v.d.slice(0, 7) === monthKey)
  const protectedVisits = month.filter(v => (Number(v.spf) || 0) >= SOLAR_SPF_THRESHOLD)

  let streakWeeks = 0
  for (let w = 0; w < 12; w++) {
    const end = shift(today, -7 * w)
    const start = shift(end, -6)
    if (visits.some(v => v.d >= start && v.d <= end)) streakWeeks++
    else break
  }

  const pkg = solarPackageOf(S)

  return {
    weekVisits: week.length,
    perWeek: pkg.perWeek,
    weekMinutes: sum(week.map(v => v.minutes)),
    monthVisits: month.length,
    monthMinutes: sum(month.map(v => v.minutes)),
    totalVisits: visits.length,
    avgUv: month.length ? Math.round((sum(month.map(v => v.uv)) / month.length) * 10) / 10 : 0,
    protectedPct: month.length ? Math.round((protectedVisits.length / month.length) * 100) : 0,
    streakWeeks,
    lastVisit: visits[0] || null,
    package: pkg,
    usedInPackage: month.length,
    remaining: Math.max(0, pkg.sessions - month.length),
    usedPercent: Math.min(100, Math.round((month.length / pkg.sessions) * 100)),
  }
}

// Progress for a package the trainee did not pick in the store (a coach-approved request): the
// sessions used this month against the package the coach sold, without adopting it first.
export function solarPackageProgress(S, pkg, today = todayISO()) {
  const monthKey = today.slice(0, 7)
  const used = solarOf(S).visits.filter(v => v.d.slice(0, 7) === monthKey).length
  const sessions = Math.max(0, Number(pkg?.sessions) || 0)
  return {
    used,
    sessions,
    remaining: Math.max(0, sessions - used),
    percent: sessions ? Math.min(100, Math.round((used / sessions) * 100)) : 0,
  }
}

export function solarWeekDots(S, today = todayISO()) {
  const done = new Set(solarOf(S).visits.map(v => v.d))
  const dots = []
  for (let i = 6; i >= 0; i--) {
    const d = shift(today, -i)
    dots.push({ d, day: Number(d.slice(8)), done: done.has(d), today: i === 0 })
  }
  return dots
}

// The skin self-rating trend: first vs latest rated session, plus the last few points for a
// compact sparkline. Visits without a rating are ignored, never counted as zero.
export function solarSkinProgress(S) {
  const points = [...solarOf(S).visits]
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0))
    .map(v => ({ d: v.d, value: Math.round(Number(v.skin) || 0) }))
    .filter(p => p.value >= SOLAR_SKIN_MIN && p.value <= SOLAR_SKIN_MAX)

  if (!points.length) {
    return { hasData: false, points: [], first: null, latest: null, delta: 0, improved: false, sessions: 0 }
  }

  const first = points[0]
  const latest = points[points.length - 1]
  return {
    hasData: true,
    points: points.slice(-12),
    first: { ...first, tone: solarSkinToneOf(first.value) },
    latest: { ...latest, tone: solarSkinToneOf(latest.value) },
    delta: latest.value - first.value,
    improved: latest.value > first.value,
    sessions: points.length,
  }
}

// What the week still expects: a session due today (quota not met yet), already done today, or
// the weekly quota completed. The reminder and the card both read this one state.
export function solarNextSession(S, today = todayISO()) {
  const stats = solarStats(S, today)
  const doneToday = solarOf(S).visits.some(v => v.d === today)
  if (doneToday) return { status: 'done', weekVisits: stats.weekVisits, perWeek: stats.perWeek, remaining: 0 }
  if (stats.weekVisits < stats.perWeek) {
    return {
      status: 'due',
      weekVisits: stats.weekVisits,
      perWeek: stats.perWeek,
      remaining: stats.perWeek - stats.weekVisits,
    }
  }
  return { status: 'weekDone', weekVisits: stats.weekVisits, perWeek: stats.perWeek, remaining: 0 }
}

export function solarNextTiming(S, today = todayISO(), appointment = null) {
  if (appointment && appointment.date && appointment.startTime) {
    const timeFa = toPersianDigits(appointment.startTime)
    const deviceFa = appointment.deviceName ? ` (${appointment.deviceName})` : ''
    return {
      hasAppointment: true,
      appointment,
      canLogToday: appointment.date === today,
      earliestDate: appointment.date,
      timingLabelFa: `نوبت رزرو شده: ${fmtDate(appointment.date, true)} · ساعت ${timeFa}${deviceFa}`,
      timingLabelEn: `Booked session: ${fmtDate(appointment.date, false)} at ${appointment.startTime}${appointment.deviceName ? ` (${appointment.deviceName})` : ''}`,
    }
  }

  const visits = solarOf(S).visits
  const latestVisit = [...visits].sort((a, b) => (a.d < b.d ? 1 : -1))[0]
  if (!latestVisit) {
    return {
      hasAppointment: false,
      appointment: null,
      canLogToday: true,
      earliestDate: today,
      timingLabelFa: 'پوست آماده است؛ نوبت بعدی امروز',
      timingLabelEn: 'Skin is ready; next session available today',
    }
  }

  const diffMs = atNoon(today) - atNoon(latestVisit.d)
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    const earliest = shift(today, 2)
    return {
      hasAppointment: false,
      appointment: null,
      canLogToday: false,
      earliestDate: earliest,
      timingLabelFa: 'استراحت ۴۸ ساعته پوست؛ نوبت مجاز بعدی از پس‌فردا',
      timingLabelEn: '48h skin recovery; next session allowed from 2 days later',
    }
  }

  if (diffDays === 1) {
    const earliest = shift(today, 1)
    return {
      hasAppointment: false,
      appointment: null,
      canLogToday: false,
      earliestDate: earliest,
      timingLabelFa: 'رعایت استراحت پوست؛ نوبت مجاز بعدی از فردا',
      timingLabelEn: 'Skin recovery; next session allowed tomorrow',
    }
  }

  return {
    hasAppointment: false,
    appointment: null,
    canLogToday: true,
    earliestDate: today,
    timingLabelFa: 'پوست آماده است؛ نوبت بعدی امروز',
    timingLabelEn: 'Skin is ready; next session available today',
  }
}

// One in-app reminder event for the notification centre. It only fires for an active add-on,
// an enabled reminder, an unmet weekly quota, no visit logged today, and after the chosen hour.
export function solarSessionReminder(
  S,
  { today = todayISO(), currentHour = new Date().getHours(), isFa = true, active = true } = {}
) {
  if (!active) return null
  const reminder = solarReminderOf(S)
  if (!reminder.on) return null
  const next = solarNextSession(S, today)
  if (next.status !== 'due') return null
  const hour = Number(reminder.time.slice(0, 2))
  if (!Number.isFinite(hour) || currentHour < hour) return null

  const week = `${toPersianDigits(next.weekVisits)} از ${toPersianDigits(next.perWeek)}`
  return {
    id: 'solar_session_reminder',
    category: 'health',
    priority: 3,
    tone: 'amber',
    icon: 'sun',
    titleFa: 'یادآوری جلسه سولار',
    titleEn: 'Solar session reminder',
    descFa: isFa
      ? `این هفته ${week} جلسه ثبت شده و ${toPersianDigits(next.remaining)} جلسه مانده؛ جلسه امروز و وضعیت رنگ پوستت را ثبت کن.`
      : `${next.weekVisits} of ${next.perWeek} sessions logged this week; ${next.remaining} left. Log today’s session and your skin check-in.`,
    descEn: `${next.weekVisits} of ${next.perWeek} sessions logged this week; ${next.remaining} left. Log today’s session and your skin check-in.`,
    actionLabelFa: 'ثبت جلسه سولار',
    actionLabelEn: 'Log solar session',
    route: '/solar',
    actionType: 'route',
  }
}

export function logSolarVisit(update, visit, { toast, isFa = true } = {}) {
  const minutes = Math.max(1, Number(visit?.minutes) || 0)
  const skin = Math.round(Number(visit?.skin) || 0)
  const record = {
    id: 'sv_' + Date.now().toString(36),
    d: visit?.d || todayISO(),
    minutes,
    uv: Number(visit?.uv) || 0,
    spf: Number(visit?.spf) || 0,
    areas: Array.isArray(visit?.areas) ? visit.areas : [],
    skin: skin >= SOLAR_SKIN_MIN && skin <= SOLAR_SKIN_MAX ? skin : 0,
  }
  update(draft => {
    const current = solarOf(draft)
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT }
    draft.solar.packageId = current.packageId
    draft.solar.visits = [record, ...current.visits].slice(0, 180)
    if (draft.solar.lotion && Number(draft.solar.lotion.remaining) > 0) {
      draft.solar.lotion.remaining = Math.max(0, Number(draft.solar.lotion.remaining) - 1)
    }
  }, false)
  toast?.(
    isFa
      ? `جلسه سولار (${toPersianDigits(minutes)} دقیقه) ثبت شد`
      : `Solarium session logged (${minutes} min)`
  )
  return record
}

export function setSolarPackage(update, packageId, { toast, isFa = true } = {}) {
  const pkg = SOLAR_PACKAGES.find(p => p.id === packageId)
  if (!pkg) return false
  update(draft => {
    const current = solarOf(draft)
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT }
    draft.solar.packageId = pkg.id
    draft.solar.visits = current.visits
  }, false)
  toast?.(isFa ? `پکیج «${pkg.label}» ثبت شد` : `${pkg.label} selected`)
  return true
}

export function removeSolarVisit(update, visitId, { toast, isFa = true } = {}) {
  let removed = false
  update(draft => {
    const current = solarOf(draft)
    const visits = current.visits.filter(v => v.id !== visitId)
    if (visits.length === current.visits.length) return
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT }
    draft.solar.packageId = current.packageId
    draft.solar.visits = visits
    removed = true
  }, false)
  if (removed) toast?.(isFa ? 'جلسه سولار حذف شد' : 'Solar session removed')
  return removed
}

export function setSolarReminder(update, patch, { toast, isFa = true } = {}) {
  let next = null
  update(draft => {
    const current = solarOf(draft)
    const reminder = {
      on: patch?.on == null ? current.reminder.on : Boolean(patch.on),
      time: normalizeTime(patch?.time, current.reminder.time),
    }
    const leadTime = patch?.leadTime != null ? Number(patch.leadTime) : current.reminder.leadTime
    if (leadTime != null) reminder.leadTime = leadTime

    const intervalDays = patch?.intervalDays != null ? Number(patch.intervalDays) : current.reminder.intervalDays
    if (intervalDays != null) reminder.intervalDays = intervalDays
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT, reminder: { ...SOLAR_REMINDER_DEFAULT } }
    draft.solar.packageId = current.packageId
    draft.solar.visits = current.visits
    draft.solar.reminder = reminder
    next = reminder
  }, false)
  if (next && toast) {
    toast(
      next.on
        ? (isFa ? `یادآور جلسه سولار برای ساعت ${toPersianDigits(next.time)} روشن شد` : `Solar reminder set for ${next.time}`)
        : (isFa ? 'یادآور جلسه سولار خاموش شد' : 'Solar reminder turned off')
    )
  }
  return next
}

/**
 * The coach writes a solar programme in the coach panel; it reaches the trainee through the
 * check-in document. Until the add-on is activated this is the only place the programme appears.
 */
export function solarCoachNotice(program, { active = false, isFa = true } = {}) {
  if (!program || active) return null
  const sessions = Number(program.sessionsPerWeek) || 0
  const minutes = Number(program.minutesPerSession) || 0
  const spf = Number(program.lotionSpf) || 0
  const coach = program.coachName || ''

  const descFa = [
    coach ? `مربی ${coach}` : 'مربی',
    'برای تو برنامه سولار نوشته است:',
    sessions ? `${toPersianDigits(sessions)} جلسه در هفته` : 'جلسات هفتگی',
    minutes ? `هر جلسه ${toPersianDigits(minutes)} دقیقه` : '',
    spf ? `با لوسیون SPF ${toPersianDigits(spf)}` : '',
    'برای دیدن و ثبت جلسه‌ها افزودنی را فعال کن.',
  ]
    .filter(Boolean)
    .join(' ')

  const descEn = [
    coach ? `Your coach ${coach}` : 'Your coach',
    'wrote a solar programme for you:',
    sessions ? `${sessions} sessions/week` : 'weekly sessions',
    minutes ? `${minutes} min each` : '',
    spf ? `with SPF ${spf} lotion` : '',
    'Activate the add-on to view and log them.',
  ]
    .filter(Boolean)
    .join(' ')

  return {
    id: 'solar_coach_program',
    category: 'health',
    priority: 3,
    tone: 'blue',
    icon: 'sun',
    titleFa: 'برنامه سولار و لوسیون مربی',
    titleEn: 'Coach Solar Programme',
    descFa,
    descEn,
    actionLabelFa: 'فعال‌سازی سولار و لوسیون',
    actionLabelEn: 'Activate Solar Add-on',
    route: '/addons/solar_lotion',
  }
}

export function solarDemoState(today = todayISO()) {
  return {
    solar: {
      packageId: 'steady',
      visits: [
        { id: 'demo1', d: shift(today, -1), minutes: 12, uv: 5, spf: 30, areas: ['body'] },
        { id: 'demo2', d: shift(today, -4), minutes: 15, uv: 7, spf: 50, areas: ['body', 'face'] },
      ],
    },
  }
}

export const FITZPATRICK_TYPES = [
  { type: 1, maxMin: 6, labelFa: 'تایپ ۱: پوست بسیار سفید / حساس', labelEn: 'Type 1: Very fair / sensitive', descFa: 'همیشه می‌سوزد، برنزه نمی‌شود' },
  { type: 2, maxMin: 8, labelFa: 'تایپ ۲: پوست روشن', labelEn: 'Type 2: Fair', descFa: 'معمولاً می‌سوزد، به سختی برنزه می‌شود' },
  { type: 3, maxMin: 12, labelFa: 'تایپ ۳: گندمی روشن', labelEn: 'Type 3: Light medium', descFa: 'گاهی می‌سوزد، به تدریج برنزه می‌شود' },
  { type: 4, maxMin: 15, labelFa: 'تایپ ۴: گندمی تیره / سبزه', labelEn: 'Type 4: Olive / Medium dark', descFa: 'به ندرت می‌سوزد، سریع برنزه می‌شود' },
  { type: 5, maxMin: 18, labelFa: 'تایپ ۵: سبزه تیره / قهوه‌ای', labelEn: 'Type 5: Dark brown', descFa: 'به ندرت می‌سوزد، برنزه تیره' },
  { type: 6, maxMin: 20, labelFa: 'تایپ ۶: تیره / بسیار مقاوم', labelEn: 'Type 6: Deeply pigmented', descFa: 'هرگز نمی‌سوزد' },
]

export const PHOTOSENSITIVE_MEDS = [
  'راکوتان (ایزوترتینوئین)',
  'داکسی‌سایکلین / آنتی‌بیوتیک‌های تتراسایکلین',
  'کوتریموکسازول',
  'ناپروکسن و ضدالتهاب‌های غیراستروئیدی',
  'رتینوئیدهای موضعی و لایه‌بردارها',
]

export function solarMaxSafeMinutes({ fitzpatrickType = 3, hasPhotosensitiveMed = false, uv = 5 } = {}) {
  if (hasPhotosensitiveMed) {
    return {
      safe: false,
      maxMinutes: 0,
      warningFa: 'منع مصرف: به دلیل مصرف داروهای حساس به نور (نظیر راکوتان/آنتی‌بیوتیک)، استفاده از دستگاه سولار ممنوع است و ریسک سوختگی شدید دارد.',
      warningEn: 'Contraindicated: Photosensitive medication detected. Solarium exposure is not safe.',
    }
  }

  const match = FITZPATRICK_TYPES.find(t => t.type === Number(fitzpatrickType)) || FITZPATRICK_TYPES[2]
  let limit = match.maxMin
  if (uv >= 8) limit = Math.max(4, limit - 4)
  else if (uv >= 6) limit = Math.max(4, limit - 2)

  return {
    safe: true,
    maxMinutes: limit,
    typeInfo: match,
    warningFa: null,
    warningEn: null,
  }
}

export function saveSolarSkinProfile(update, profile, { toast, isFa = true } = {}) {
  update(draft => {
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT }
    draft.solar.skinProfile = {
      fitzpatrickType: Number(profile?.fitzpatrickType) || 3,
      hasPhotosensitiveMed: Boolean(profile?.hasPhotosensitiveMed),
      medNote: String(profile?.medNote || ''),
      updatedAt: new Date().toISOString(),
    }
  }, false)
  toast?.(isFa ? 'پروفایل پوستی و سقف ایمن ذخیره شد' : 'Skin safety profile saved')
  return true
}

export function solarSkinProfileOf(S) {
  return S?.solar?.skinProfile || {
    fitzpatrickType: 3,
    hasPhotosensitiveMed: false,
    medNote: '',
  }
}

export function solarPostRecoveryStatus({
  sessionDate,
  sessionTime,
  nowISO = new Date().toISOString(),
  showerDelayHours = 3,
} = {}) {
  if (!sessionDate) {
    return {
      active: false,
      showerReady: true,
      remainingMinutes: 0,
      waterReminderFa: '',
      lotionReminderFa: '',
    }
  }

  const sessionEnd = new Date(`${sessionDate}T${sessionTime || '12:00'}:00`)
  const now = new Date(nowISO)
  const diffMs = now - sessionEnd
  const diffMin = Math.floor(diffMs / (1000 * 60))
  const totalMin = showerDelayHours * 60
  const remaining = Math.max(0, totalMin - diffMin)

  return {
    active: remaining > 0,
    showerReady: remaining === 0,
    remainingMinutes: remaining,
    elapsedMinutes: Math.max(0, diffMin),
    waterReminderFa: 'نوشیدن حداقل ۵۰۰ میلی‌لیتر آب الکترولیت‌دار برای هیدراتاسیون ملانوسیت‌ها',
    waterReminderEn: 'Drink at least 500ml water to hydrate melanocytes',
    lotionReminderFa: 'استفاده از لوسیون آبرسان فاقد عطر (After-Sun) جهت تثبیت پیگمنت‌ها',
    lotionReminderEn: 'Apply fragrance-free after-sun lotion to lock in colour',
  }
}

export const LOTION_TYPES = [
  { id: 'accelerator', labelFa: 'تسریع‌کننده (پایه‌ساز)', labelEn: 'Accelerator (Base tan)' },
  { id: 'bronzer', labelFa: 'برنزه‌کننده (حاوی کارامل/DHA)', labelEn: 'Bronzer (Caramel/DHA)' },
  { id: 'tingle', labelFa: 'تینگل (گرمایشی اکسیژن‌رسان)', labelEn: 'Tingle (Hot/Oxygen)' },
  { id: 'aftersun', labelFa: 'افترسان (تثبیت و آبرسان)', labelEn: 'After-Sun (Hydrate)' },
]

export function solarLotionOf(S) {
  const raw = S?.solar?.lotion
  if (!raw || typeof raw !== 'object') {
    return {
      type: 'bronzer',
      format: 'sachets',
      total: 5,
      remaining: 5,
      name: '',
    }
  }
  return {
    type: raw.type || 'bronzer',
    format: raw.format || 'sachets',
    total: Math.max(0, Number(raw.total) || 5),
    remaining: Math.max(0, Number(raw.remaining) || 0),
    name: String(raw.name || ''),
  }
}

export function setSolarLotion(update, patch, { toast, isFa = true } = {}) {
  let next = null
  update(draft => {
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT }
    const current = solarLotionOf(draft)
    next = {
      type: patch?.type || current.type,
      format: patch?.format || current.format,
      total: patch?.total != null ? Math.max(0, Number(patch.total)) : current.total,
      remaining: patch?.remaining != null ? Math.max(0, Number(patch.remaining)) : current.remaining,
      name: patch?.name != null ? String(patch.name) : current.name,
    }
    draft.solar.lotion = next
  }, false)
  toast?.(isFa ? 'اطلاعات لوسیون ذخیره شد' : 'Lotion tracker saved')
  return next
}

export function solarPhotoLogsOf(S) {
  const list = S?.solar?.photoLogs
  return Array.isArray(list) ? list.filter(p => p && p.id) : []
}

export function addSolarPhotoLog(update, log, { toast, isFa = true } = {}) {
  const item = {
    id: 'sph_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    d: log?.d || todayISO(),
    photoUrl: log?.photoUrl || '',
    toneRating: Number(log?.toneRating) || 3,
    note: String(log?.note || '').trim(),
    createdAt: new Date().toISOString(),
  }
  update(draft => {
    if (!draft.solar) draft.solar = { ...SOLAR_DEFAULT }
    const current = Array.isArray(draft.solar.photoLogs) ? draft.solar.photoLogs : []
    draft.solar.photoLogs = [item, ...current]
  }, false)
  toast?.(isFa ? 'تصویر پیشرفت ثبت شد' : 'Photo logged')
  return item
}

export function removeSolarPhotoLog(update, id, { toast, isFa = true } = {}) {
  let ok = false
  update(draft => {
    if (!draft.solar || !Array.isArray(draft.solar.photoLogs)) return
    const prevLen = draft.solar.photoLogs.length
    draft.solar.photoLogs = draft.solar.photoLogs.filter(p => p.id !== id)
    ok = draft.solar.photoLogs.length < prevLen
  }, false)
  if (ok) toast?.(isFa ? 'تصویر حذف شد' : 'Photo removed')
  return ok
}
