/* Pure snapshot building for the Telegram bot's mirror in Supabase.
 *
 * Everything here takes data in and returns a plain object: no filesystem, no network, no clock it
 * does not receive. That is what lets api/test/telegram-sync.test.js assert the exact payload
 * without booting the server, and it is why this file has no imports at all.
 *
 * The two rules the payload obeys:
 *   1. Ship answers, not questions. "Today's routine" is resolved by api/queue.js's
 *      effectiveRoutineId before this code sees it, and class days are resolved into ISO dates.
 *      The bot never has to know about dayPlan, queue pins, or either weekday convention.
 *   2. Summary only. A routine name, a count, an end date. Sets and reps stay in the app, behind
 *      the "view on site" button — the bot is a report, not a second training log.
 */

/** The next `count` ISO dates from `fromIso`, inclusive. Local copy so this file imports nothing. */
function isoDays(fromIso, count) {
  const base = Date.parse(fromIso + 'T00:00:00Z')
  if (!Number.isFinite(base)) return []
  const out = []
  for (let i = 0; i < count; i++) out.push(new Date(base + i * 86400000).toISOString().slice(0, 10))
  return out
}

/**
 * The Persian week index the gym's `daysIdx` uses: 0 = Saturday. An ISO date's JS weekday is
 * 0 = Sunday, so these are NOT the same number — api/modules/gym/routes.js seeds a class with
 * `days: ['شنبه','دوشنبه','چهارشنبه'], daysIdx: [0,2,4]`.
 */
const persianWeekday = iso => (new Date(iso + 'T12:00:00Z').getUTCDay() + 1) % 7

/**
 * One day's session, as the bot should say it. `routineId` null means a rest day, which is a real
 * answer and not missing data.
 *
 * @param {{ routines?: Array<{id: string, name?: string, emoji?: string}> }|null} state
 * @param {string|null} routineId  the answer from api/queue.js effectiveRoutineId
 */
export function daySummary(state, routineId, iso) {
  if (!routineId) return { iso, routineId: null, name: '', emoji: '', rest: true }
  const routine = (state?.routines || []).find(r => r?.id === routineId)
  if (!routine) return { iso, routineId: null, name: '', emoji: '', rest: true }
  return {
    iso,
    routineId: routine.id,
    // The routine name is the coach's own text, numbers and all — never reformatted here.
    name: String(routine.name || '').slice(0, 120),
    emoji: String(routine.emoji || '').slice(0, 8),
    rest: false
  }
}

/**
 * The snapshot for one athlete.
 *
 * @param {object} input
 * @param {string} input.uid
 * @param {object|null} input.state        the athlete's state document
 * @param {object|null} input.membership   the stored membership pass
 * @param {Array} input.gyms               db.gyms, for the pass's gym and its classes
 * @param {string} input.iso               today, on the athlete's own clock
 * @param {(state: object, iso: string) => string|null} input.effectiveRoutineId
 */
export function buildSnapshot({ uid, state, membership, gyms = [], iso, effectiveRoutineId, coach }) {
  const todayId = state ? safeCall(() => effectiveRoutineId(state, iso)) : null
  const week = state
    ? isoDays(iso, 7).map(day => daySummary(state, safeCall(() => effectiveRoutineId(state, day)), day))
    : []
  const today = week[0] || daySummary(state, todayId, iso)

  return {
    uid,
    today_iso: iso,
    today_routine_id: today.routineId,
    today_routine_name: today.name,
    today_routine_emoji: today.emoji,
    today_is_rest: today.rest,
    week_ahead: week,
    membership: summarizeMembership(state, membership, iso),
    classes: gymClasses(gyms, membership, iso),
    // The coach this athlete belongs to, when the app knows one. Both a name (shown to the athlete)
    // and a uid (what the coach surface joins on) travel, because either can be missing.
    coach: coach ? { uid: str(coach.userId, 60) || null, name: str(coach.name, 80) || null } : null,
    // Activity signals the coach's dashboard ranks trainees by. Cheap to compute here, impossible
    // for the bot to derive without the whole workout log.
    last_workout: lastWorkoutIso(state),
    workouts_7d: workoutsInWindow(state, iso, 7)
  }
}

/** The most recent dated workout, or null. */
export function lastWorkoutIso(state) {
  const dated = (state?.workouts || [])
    .map(w => (typeof w?.d === 'string' ? w.d.slice(0, 10) : ''))
    .filter(Boolean)
  return dated.length ? dated.sort()[dated.length - 1] : null
}

/** How many finished workouts fall in the `days` before `iso`, inclusive of the boundary day. */
export function workoutsInWindow(state, iso, days) {
  const out = (state?.workouts || []).filter(w => {
    const d = typeof w?.d === 'string' ? w.d.slice(0, 10) : ''
    if (!d) return false
    const diff = daysBetween(d, iso)
    return diff !== null && diff >= 0 && diff < days
  })
  return out.length
}

/**
 * The membership summary the bot shows. Mirrors frontend/src/domains/membership/lib/
 * membership-model.js#calculateMembershipStats: attendance is the count of finished workouts dated
 * inside the pass, and the remaining sessions are what is left of the pass's total.
 *
 * Returns null when there is no pass at all, which the bot renders as "no membership" rather than
 * as a card full of zeros.
 */
export function summarizeMembership(state, membership, today = null) {
  if (!membership || typeof membership !== 'object') return null
  const total = Number(membership.totalSessions) || 0
  const isUnlimited = total <= 0
  const attended = attendedCount(state, membership.startDate, membership.endDate, today)
  const remaining = isUnlimited ? null : Math.max(0, total - attended)
  const endDate = normalizeIsoDate(membership.endDate)
  const daysRemaining = endDate && today ? daysBetween(today, endDate) : null
  const isExpired = Boolean(endDate && today && today > endDate) || (!isUnlimited && remaining === 0)
  const isExpiringSoon = !isExpired && (
    (daysRemaining !== null && daysRemaining <= 5) || (!isUnlimited && remaining <= 2)
  )

  return {
    gymName: str(membership.gymName, 120),
    planName: str(membership.planName, 120),
    tier: str(membership.tier, 40),
    coachName: str(membership.coachName, 80),
    startDate: normalizeIsoDate(membership.startDate),
    endDate,
    totalSessions: total,
    attendedCount: attended,
    remainingSessions: remaining,
    isUnlimited,
    daysRemaining,
    isExpired,
    isExpiringSoon,
    gymId: str(membership.gymId, 80)
  }
}

/** Finished workouts dated inside the pass. The frontend's own rule, copied rather than guessed. */
function attendedCount(state, startDate, endDate, today) {
  const start = normalizeIsoDate(startDate)
  if (!start) return 0
  const end = normalizeIsoDate(endDate) || today
  return (state?.workouts || []).filter(w => {
    const d = typeof w?.d === 'string' ? w.d.slice(0, 10) : ''
    return d && d >= start && (!end || d <= end)
  }).length
}

/**
 * The classes of the athlete's gym, with their meeting days resolved to real dates.
 *
 * `gyms` is the whole db.gyms array; the athlete's gym is the pass's `gymId` when it names one.
 * With no gymId every gym's classes are returned — the bot filters by the athlete's `gym_id` at
 * read time anyway, and returning nothing would be a worse answer than returning everything.
 */
export function gymClasses(gyms, membership, iso, horizon = 14) {
  const gymId = membership?.gymId
  const selected = gymId ? (gyms || []).filter(g => g?.id === gymId) : (gyms || [])
  const out = []
  for (const gym of selected) {
    for (const c of gym?.classes || []) {
      if (!c || c.status === 'inactive') continue
      const days = Array.isArray(c.daysIdx)
        ? c.daysIdx.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6)
        : []
      if (!days.length) continue
      // The stored time may carry Persian digits ('۱۸:۳۰'); the mirror keeps the parseable form.
      const start = toLatinDigits(String(c.startTime || c.startHhmm || c.start_hhmm || '')).trim()
      const hhmm = /^\d{1,2}:\d{2}$/.test(start) ? pad(start) : ''
      const schedule = []
      for (const date of isoDays(iso, horizon)) {
        if (!days.includes(persianWeekday(date))) continue
        schedule.push({ iso: date, ...(hhmm ? { startIso: `${date}T${hhmm}:00+03:30` } : {}) })
      }
      if (!schedule.length) continue
      out.push({
        id: `${gym.id}:${c.id || c.title}`,
        gym_id: gym.id,
        title: str(c.title, 120),
        coach_name: str(c.coachName, 80),
        room: str(c.room, 80),
        start_hhmm: hhmm,
        schedule,
        status: 'active'
      })
    }
  }
  return out
}

/**
 * The athlete's own roster row for the mirror. `phone` must already be normalized by the caller
 * (api/password.js normalizePhone) — the bot's lookup key is exactly this string.
 *
 * `coach_uid` is the coach's own app account, which is what makes the coach surface work: the bot
 * finds a trainees list by joining on it, so a coach who has never registered an account has no
 * uid and simply gets no dashboard (their trainees still see them by name on the membership card).
 */
export function athleteRow({ uid, user, membership, gymName, coach }) {
  return {
    uid,
    phone: str(user?.phone, 20),
    name: str(user?.name, 80),
    gym_id: str(membership?.gymId, 80) || null,
    gym_name: str(gymName || membership?.gymName, 120) || null,
    coach_name: str(coach?.name || membership?.coachName, 80) || null,
    coach_uid: str(coach?.userId, 60) || null
  }
}

/**
 * One row of a coach's trainees list. Summary only, like the athlete snapshot: the coach's Telegram
 * report says who is at risk and who has not done their check-in, not what their sets were.
 *
 * @param {object} input
 * @param {object} input.user      the trainee's app user record (id, name, phone)
 * @param {object|null} input.state  the trainee's state document
 * @param {object|null} input.membership  their pass
 * @param {string} input.iso       today, on the coach's clock
 * @param {string} [input.coachId] the coach's `db.coaches[]` id
 * @param {string} [input.planName]
 */
export function traineeRow({ user, state, membership, iso, coachId, planName }) {
  const stats = summarizeMembership(state, membership, iso)
  const workouts = Array.isArray(state?.workouts) ? state.workouts : []
  const dated = workouts
    .map(w => (typeof w?.d === 'string' ? w.d.slice(0, 10) : ''))
    .filter(Boolean)
    .sort()
  const last = dated[dated.length - 1] || null
  const sinceDays = last ? daysBetween(last, iso) : null
  const last7 = dated.filter(d => {
    const diff = daysBetween(d, iso)
    return diff !== null && diff >= 0 && diff < 7
  }).length

  return {
    uid: str(user?.id, 60),
    name: str(user?.name, 80),
    phone: str(user?.phone, 20),
    coach_uid: str(user?.coachId, 60) || null,
    coach_id: str(coachId, 40) || null,
    plan_name: str(planName, 120) || null,
    membership: stats,
    last_workout: last,
    days_since_workout: sinceDays,
    workouts_7d: last7,
    // The churn signal the coach's dashboard leads with. Two thresholds rather than one because
    // "has not trained in a week" and "has stopped training" call for different conversations.
    churn_risk: sinceDays === null ? 'unknown' : sinceDays >= 14 ? 'high' : sinceDays >= 7 ? 'medium' : 'low'
  }
}

/* ---------------------------------------------------------------- helpers ------------- */

function safeCall(fn) {
  try { return fn() || null } catch { return null }
}

function str(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

/** `YYYY-MM-DD` or null. A pass stored with a Jalali date fails here and is reported as absent. */
function normalizeIsoDate(value) {
  const s = typeof value === 'string' ? value.slice(0, 10) : ''
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null
}

function daysBetween(fromIso, toIso) {
  const from = Date.parse(fromIso + 'T00:00:00Z')
  const to = Date.parse(toIso + 'T00:00:00Z')
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null
  return Math.round((to - from) / 86400000)
}

/** `9:5` → `09:05`, so a hand-typed class time still makes a valid ISO stamp. */
function pad(hhmm) {
  const [h, m] = String(hhmm).split(':')
  return `${String(h).padStart(2, '0')}:${String(m || '0').padStart(2, '0')}`
}

function toLatinDigits(value) {
  const persian = '۰۱۲۳۴۵۶۷۸۹'
  const arabic = '٠١٢٣٤٥٦٧٨٩'
  let s = String(value ?? '')
  for (let i = 0; i < 10; i++) {
    s = s.replaceAll(persian[i], String(i)).replaceAll(arabic[i], String(i))
  }
  return s
}
