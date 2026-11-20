/* Solar suite: the pure maths behind the coach's solarium business and week scheduler.
   Nothing here touches the store, the clock or a request, so the metrics and the slot
   arithmetic can be exercised on their own — the routes in management.js stay thin. */

export const SOLAR_PACKAGE_SEED = {
  starter: { label: 'پکیج ۴ جلسه', priceToman: 390000, sessions: 4, perWeek: 1 },
  steady: { label: 'پکیج ۸ جلسه', priceToman: 690000, sessions: 8, perWeek: 2 },
  pro: { label: 'پکیج ۱۲ جلسه', priceToman: 940000, sessions: 12, perWeek: 3 },
}

export const SOLAR_DEFAULT_SETTINGS = {
  openHour: 9,
  closeHour: 22,
  slotMinutes: 20,
  // Closed weekdays as JS getDay() numbers (0 Sunday … 6 Saturday). The Persian week runs
  // Saturday→Friday, so the order below is what the picker shows, not the array's meaning.
  closedWeekdays: [],
}

export const SOLAR_WEEKDAYS = [
  { day: 6, labelFa: 'شنبه', labelEn: 'Sat' },
  { day: 0, labelFa: 'یکشنبه', labelEn: 'Sun' },
  { day: 1, labelFa: 'دوشنبه', labelEn: 'Mon' },
  { day: 2, labelFa: 'سهشنبه', labelEn: 'Tue' },
  { day: 3, labelFa: 'چهارشنبه', labelEn: 'Wed' },
  { day: 4, labelFa: 'پنجشنبه', labelEn: 'Thu' },
  { day: 5, labelFa: 'جمعه', labelEn: 'Fri' },
]

const SHORT_LABELS = SOLAR_WEEKDAYS.reduce((acc, item) => ({ ...acc, [item.day]: item.labelFa }), {})

export const SOLAR_ACTIVE_STATUSES = ['booked', 'completed']

export function minuteLabelFa(total) {
  const fa = '۰۱۲۳۴۵۶۷۸۹'
  return String(total == null ? '' : total).replace(/\d/g, d => fa[Number(d)])
}

export function minutesOf(value) {
  const [h, m] = String(value || '').split(':').map(Number)
  const hours = Number.isFinite(h) ? h : 0
  const mins = Number.isFinite(m) ? m : 0
  return hours * 60 + mins
}

export function hhmm(total) {
  const t = ((Math.round(Number(total) || 0) % 1440) + 1440) % 1440
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
}

export function shiftISO(iso, days) {
  const d = new Date((iso || new Date().toISOString().slice(0, 10)) + 'T12:00:00')
  d.setDate(d.getDate() + Number(days || 0))
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export function weekdayOf(iso) {
  return new Date(iso + 'T12:00:00').getDay()
}

export function weekdayLabelFa(iso) {
  return SHORT_LABELS[weekdayOf(iso)] || ''
}

// Inclusive range, capped so a stray from/to cannot ask the server for years of days at once.
export function dateRangeISO(from, to, cap = 62) {
  const list = []
  let cursor = from
  if (!from || !to || from > to) return list
  for (let i = 0; i < cap && cursor <= to; i++) {
    list.push(cursor)
    cursor = shiftISO(cursor, 1)
  }
  return list
}

export function overlaps(aStart, aEnd, bStart, bEnd) {
  return Math.max(aStart, bStart) < Math.min(aEnd, bEnd)
}

function clampHour(value, fallback) {
  const n = Math.round(Number(value))
  return Number.isFinite(n) && n >= 0 && n <= 24 ? n : fallback
}

function clampSlot(value) {
  const n = Math.round(Number(value))
  return [10, 15, 20, 30, 60].includes(n) ? n : SOLAR_DEFAULT_SETTINGS.slotMinutes
}

export function normalizeSolarSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {}
  const openHour = clampHour(s.openHour, SOLAR_DEFAULT_SETTINGS.openHour)
  const closeHour = clampHour(s.closeHour, SOLAR_DEFAULT_SETTINGS.closeHour)
  const closed = Array.isArray(s.closedWeekdays)
    ? [...new Set(s.closedWeekdays.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))]
    : []
  return {
    openHour,
    closeHour: closeHour > openHour ? closeHour : Math.min(24, openHour + 1),
    slotMinutes: clampSlot(s.slotMinutes),
    closedWeekdays: closed.sort((a, b) => a - b),
  }
}

export function closedOnDate(settings, iso) {
  return settings.closedWeekdays.includes(weekdayOf(iso))
}

export function appointmentMinutes(apt) {
  return Math.max(0, Number(apt?.durationMinutes) || 0)
}

export function isActiveAppointment(apt) {
  return SOLAR_ACTIVE_STATUSES.includes(apt?.status)
}

// Everything one column of the week strip needs: what is booked, what is still open, and how full
// the room is once closed weekdays and maintenance blocks are taken out of the picture.
export function solarDaySummary({ date, appointments = [], blocks = [], settings, deviceCount = 1 }) {
  const dayAppointments = appointments.filter(a => a.date === date)
  const active = dayAppointments.filter(isActiveAppointment)
  const booked = active.filter(a => a.status === 'booked')
  const completed = active.filter(a => a.status === 'completed')
  const cancelled = dayAppointments.filter(a => a.status === 'cancelled')
  const dayBlocks = blocks.filter(b => b.date === date)
  const open = !closedOnDate(settings, date)
  const bookedMinutes = active.reduce((total, a) => total + appointmentMinutes(a), 0)
  const capacity = open ? Math.max(0, settings.closeHour - settings.openHour) * 60 * Math.max(1, deviceCount) : 0
  return {
    date,
    weekday: weekdayLabelFa(date),
    open,
    booked: booked.length,
    completed: completed.length,
    cancelled: cancelled.length,
    blocks: dayBlocks.length,
    total: active.length,
    bookedMinutes,
    capacity,
    occupancyPct: capacity ? Math.min(100, Math.round((bookedMinutes / capacity) * 100)) : 0,
  }
}

export function solarSchedule({ from, to, appointments = [], blocks = [], settings, deviceCount = 1 }) {
  return dateRangeISO(from, to).map(date =>
    solarDaySummary({ date, appointments, blocks, settings, deviceCount })
  )
}

export function expandSeries({ startDate, weeks = 2, everyWeeks = 1, skipDates = [] }) {
  const step = Math.max(1, Number(everyWeeks) || 1) * 7
  const count = Math.max(1, Math.min(26, Number(weeks) || 1))
  const skip = new Set(Array.isArray(skipDates) ? skipDates : [])
  const dates = []
  for (let i = 0; i < count; i++) {
    const date = shiftISO(startDate, i * step)
    if (!skip.has(date)) dates.push(date)
  }
  return dates
}

const monthBounds = month => {
  const key = /^\d{4}-\d{2}$/.test(month || '') ? month : new Date().toISOString().slice(0, 7)
  return { key, start: key + '-01', end: key + '-31' }
}

const inMonth = (iso, key) => typeof iso === 'string' && iso.slice(0, 7) === key

// The business side of the desk: money booked through sales, sessions actually delivered, how much
// of the open room was filled, and who the top spenders are. All derived, nothing invented.
export function solarBusinessMetrics({
  month,
  appointments = [],
  sales = [],
  trainees = [],
  settings = SOLAR_DEFAULT_SETTINGS,
  today = new Date().toISOString().slice(0, 10),
  deviceCount = 1,
} = {}) {
  const { key } = monthBounds(month)
  const monthSales = sales.filter(s => inMonth(s.date, key))
  const monthAppointments = appointments.filter(a => inMonth(a.date, key))
  const completed = monthAppointments.filter(a => a.status === 'completed')
  const booked = monthAppointments.filter(a => a.status === 'booked')
  const cancelled = monthAppointments.filter(a => a.status === 'cancelled')

  const revenue = monthSales.reduce((total, s) => total + (Number(s.price) || 0), 0)
  const delivered = completed.length + booked.length
  const decided = delivered + cancelled.length

  const byPackage = {}
  for (const sale of monthSales) {
    const id = sale.packageId || 'other'
    if (!byPackage[id]) {
      byPackage[id] = { packageId: id, label: sale.packageLabel || SOLAR_PACKAGE_SEED[id]?.label || id, count: 0, revenue: 0 }
    }
    byPackage[id].count += 1
    byPackage[id].revenue += Number(sale.price) || 0
  }

  const perTrainee = {}
  for (const sale of monthSales) {
    const id = sale.traineeId || 'unknown'
    if (!perTrainee[id]) {
      perTrainee[id] = { traineeId: id, name: sale.traineeName || 'شاگرد', revenue: 0, packages: 0, sessions: 0 }
    }
    perTrainee[id].revenue += Number(sale.price) || 0
    perTrainee[id].packages += 1
  }
  for (const apt of [...completed, ...booked]) {
    if (perTrainee[apt.traineeId]) perTrainee[apt.traineeId].sessions += 1
  }
  const topTrainees = Object.values(perTrainee)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  const days = dateRangeISO(monthBounds(key).start, monthBounds(key).end, 31)
  const openDays = days.filter(d => !closedOnDate(settings, d)).length
  const openMinutes = openDays * Math.max(0, settings.closeHour - settings.openHour) * 60 * Math.max(1, deviceCount)
  const deliveredMinutes = [...completed, ...booked].reduce((total, a) => total + appointmentMinutes(a), 0)

  // Client health for the desk: who is running out of sessions and who has gone quiet.
  const clientHealth = trainees.map(t => {
    const quota = t.sessionQuota || {}
    const remaining = Number(quota.remainingSessions)
    const lastDate = t.lastSolarDate || null
    const quietDays = lastDate ? Math.round((new Date(today) - new Date(lastDate)) / 86400000) : null
    return {
      traineeId: t.id,
      name: t.name,
      remaining: Number.isFinite(remaining) ? remaining : null,
      lastDate,
      quietDays,
      lapsed: quietDays != null && quietDays > 21,
      lowOnSessions: Number.isFinite(remaining) && remaining <= 1,
    }
  })

  return {
    month: key,
    revenue,
    packagesSold: monthSales.length,
    sessionsCompleted: completed.length,
    sessionsBooked: booked.length,
    sessionsCancelled: cancelled.length,
    avgPerSession: completed.length ? Math.round(revenue / completed.length) : 0,
    occupancyPct: openMinutes ? Math.min(100, Math.round((deliveredMinutes / openMinutes) * 100)) : 0,
    cancelRatePct: decided ? Math.round((cancelled.length / decided) * 100) : 0,
    byPackage: Object.values(byPackage).sort((a, b) => b.revenue - a.revenue),
    topTrainees,
    clientHealth,
  }
}
