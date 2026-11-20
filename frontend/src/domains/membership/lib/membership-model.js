import { todayISO, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { getSampleGym } from './sample-gym.js'

export const DEFAULT_MEMBERSHIP = {
  gymName: 'باشگاه اکسیژن پرو',
  planName: 'اشتراک ۱۲ جلسه‌ای ماهانه',
  tier: 'gold', // 'gold' | 'silver' | 'vip' | 'standard'
  memberId: 'BP-8842',
  memberName: '',
  startDate: '2026-10-01',
  endDate: '2026-11-01',
  totalSessions: 12,
  feeAmount: 2000000,
  feePaid: true,
  feePaidDate: '2026-10-01',
  lockerNumber: '۴۲',
  cardCode: 'BP-MEMBER-8842',
  codeFmt: 'qrcode',
  notes: 'پکیج همراه با حوله و سونا',
  coachNote: 'ورزشکار عزیز، پیش از شروع تمرینات ۱۰ دقیقه گرم کردن هوازی سبک انجام شود و در حرکات اسکوات و پرس سنگین استفاده از کمربند الزامی است.',
  coachName: 'مربی شایان',
  coachNoteDate: '۱۴۰۵/۰۱/۲۰',
  coachNoteTag: 'نکته تمرینی سالن',
  history: [
    {
      id: 'pay-1',
      date: '2026-10-01',
      title: 'ثبت‌نام دوره جدید (۱۲ جلسه)',
      amount: 1800000,
      sessions: 12,
      plan: 'اشتراک ۱۲ جلسه‌ای ماهانه',
      status: 'paid',
    },
  ],
}

/**
 * The demo pass mirrors the gym an admin marked as the sample (Admin → باشگاه‌های همکار);
 * with none chosen it keeps the shipped copy so a fresh install still shows a full card.
 */
export function demoMembership() {
  const gym = getSampleGym()
  if (!gym) return DEFAULT_MEMBERSHIP
  const fee = Number(gym.membershipFeeMonthly)
  return {
    ...DEFAULT_MEMBERSHIP,
    gymId: gym.id,
    gymName: gym.name || DEFAULT_MEMBERSHIP.gymName,
    city: gym.city || '',
    district: gym.district || '',
    address: gym.address || '',
    phone: gym.phone || '',
    feeAmount: Number.isFinite(fee) ? fee : DEFAULT_MEMBERSHIP.feeAmount,
    coverImage: gym.coverImage || '',
    logoUrl: gym.logoUrl || '',
  }
}

/**
 * Checks if user has an active, valid gym membership registered.
 */
export function hasMembership(S) {
  if (!S?.gymMembership) return false
  if (S.gymMembership.isActive === false) return false
  if (!S.gymMembership.gymName && !S.gymMembership.planName) return false
  return true
}

/**
 * Returns current gym membership from store or sensible defaults.
 * @param {object} S Store state
 * @param {boolean} fallback If false, returns null when user has no membership registered
 */
export function membershipOf(S, fallback = true) {
  const custom = S?.gymMembership
  const exists = hasMembership(S)
  if (!exists && !fallback) return null

  const firstCard = S?.gymCards?.[0]

  if (!exists && fallback) {
    const demo = demoMembership()
    return {
      ...demo,
      cardCode: firstCard?.value || demo.cardCode,
      codeFmt: firstCard?.fmt || demo.codeFmt,
      isDefaultDemo: true,
      issuedBy: 'demo',
    }
  }

  return {
    ...DEFAULT_MEMBERSHIP,
    ...(custom || {}),
    cardCode: custom?.cardCode || firstCard?.value || DEFAULT_MEMBERSHIP.cardCode,
    codeFmt: custom?.codeFmt || firstCard?.fmt || DEFAULT_MEMBERSHIP.codeFmt,
    isDefaultDemo: false,
    issuedBy: custom?.issuedBy || 'self',
  }
}

/**
 * Returns all logged workouts falling inside the membership period [startDate, endDate].
 * When options.allowPastToToday is true, workouts up to todayISO() are counted even if endDate is past,
 * ensuring completed workouts auto-deduct from remaining session allowance.
 */
export function getAttendedWorkouts(S, startDate, endDate, options = {}) {
  if (!startDate) return []
  const today = todayISO()
  const end = options.allowPastToToday && endDate && endDate < today ? today : (endDate || today)
  return (S?.workouts || [])
    .filter(w => w?.d && w.d >= startDate && w.d <= end)
    .sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0))
}

/**
 * Computes live attendance metrics, remaining sessions, days left, and expiration alerts.
 */
export function calculateMembershipStats(S, rawMembership = null, today = todayISO(), fallback = true) {
  const membership = rawMembership ? { ...DEFAULT_MEMBERSHIP, ...rawMembership } : membershipOf(S, fallback)
  if (!membership) {
    return {
      hasMembership: false,
      isDefaultDemo: false,
      membership: null,
      attendedWorkouts: [],
      attendedCount: 0,
      totalSessions: 0,
      isUnlimited: false,
      remainingSessions: 0,
      daysRemaining: 0,
      totalDays: 0,
      daysPassed: 0,
      sessionProgressPct: 0,
      expectedSessions: 0,
      missedCount: 0,
      attendanceRate: 0,
      isExpired: false,
      isExpiringSoon: false,
      status: 'none',
    }
  }

  const attendedWorkouts = getAttendedWorkouts(S, membership.startDate, membership.endDate, {
    allowPastToToday: true,
  })
  const attendedCount = attendedWorkouts.length
  const totalSessions = Number(membership.totalSessions) || 0
  const isUnlimited = totalSessions <= 0

  const remainingSessions = isUnlimited ? null : Math.max(0, totalSessions - attendedCount)

  const startMs = new Date(membership.startDate + 'T12:00:00').getTime()
  const endMs = new Date(membership.endDate + 'T12:00:00').getTime()
  const todayMs = new Date(today + 'T12:00:00').getTime()

  const daysRemaining = Math.max(0, Math.ceil((endMs - todayMs) / (1000 * 60 * 60 * 24)))
  const totalDays = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)))
  const daysPassed = Math.max(0, Math.ceil((todayMs - startMs) / (1000 * 60 * 60 * 24)))

  const sessionProgressPct = isUnlimited
    ? 100
    : Math.min(100, Math.round((attendedCount / totalSessions) * 100))

  const isExpired = today > membership.endDate || (!isUnlimited && remainingSessions === 0)
  const isExpiringSoon = !isExpired && (daysRemaining <= 5 || (!isUnlimited && remainingSessions <= 2))

  const status = isExpired ? 'expired' : isExpiringSoon ? 'expiring' : 'active'

  // Expected sessions to date based on calendar progression
  const expectedSessions = isUnlimited
    ? attendedCount
    : Math.min(totalSessions, Math.round((Math.min(daysPassed, totalDays) / totalDays) * totalSessions))

  const missedCount = isUnlimited ? 0 : Math.max(0, expectedSessions - attendedCount)
  const attendanceRate = expectedSessions > 0
    ? Math.min(100, Math.round((attendedCount / expectedSessions) * 100))
    : 100

  return {
    hasMembership: true,
    isDefaultDemo: Boolean(membership.isDefaultDemo),
    membership,
    attendedWorkouts,
    attendedCount,
    totalSessions,
    isUnlimited,
    remainingSessions,
    daysRemaining,
    totalDays,
    daysPassed,
    sessionProgressPct,
    expectedSessions,
    missedCount,
    attendanceRate,
    isExpired,
    isExpiringSoon,
    status,
  }
}

/**
 * Breakdown of workouts across weekly intervals within the membership period.
 * Attaches the workouts list to each week object for granular history drilldown.
 */
export function generateWeeklyAttendance(S, startDate, endDate) {
  const start = new Date((startDate || todayISO()) + 'T12:00:00')
  const weeks = []
  const PERSIAN_ORDINALS = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم']

  for (let i = 0; i < 4; i++) {
    const wStart = new Date(start)
    wStart.setDate(start.getDate() + i * 7)
    const wEnd = new Date(wStart)
    wEnd.setDate(wStart.getDate() + 6)

    const wStartIso = wStart.toISOString().slice(0, 10)
    const wEndIso = wEnd.toISOString().slice(0, 10)

    const weekWorkouts = (S?.workouts || [])
      .filter(w => w?.d && w.d >= wStartIso && w.d <= wEndIso)
      .sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0))

    weeks.push({
      weekIndex: i + 1,
      label: `هفته ${toPersianDigits(i + 1)}`,
      ordinalLabel: `هفته ${PERSIAN_ORDINALS[i] || toPersianDigits(i + 1)}`,
      shortRange: `${formatPersianDateShort(wStartIso)} - ${formatPersianDateShort(wEndIso)}`,
      startDate: wStartIso,
      endDate: wEndIso,
      count: weekWorkouts.length,
      goal: 3,
      workouts: weekWorkouts,
    })
  }

  return weeks
}

/**
 * Formats a currency amount in Tomans with Persian digits: e.g. "۱٬۸۰۰٬۰۰۰ تومان"
 */
export function formatCurrencyToman(amount, isFa = true) {
  const num = Number(amount) || 0
  const formatted = fmtNum(num)
  if (!isFa) return `${formatted} Tomans`
  return `${toPersianDigits(formatted).replace(/,/g, '٬')} تومان`
}

/**
 * Computes all-time membership tenure, total gym workouts, lifetime investment,
 * and activity duration across all subscription periods.
 */
export function calculateAllTimeMembershipStats(S, rawMembership = null, today = todayISO()) {
  const membership = rawMembership ? { ...DEFAULT_MEMBERSHIP, ...rawMembership } : membershipOf(S)
  const history = Array.isArray(membership.history) ? membership.history : []

  // Collect all known dates to identify initial joining date
  const candidateDates = [membership.startDate]
  history.forEach(h => {
    if (h.date) candidateDates.push(h.date)
    if (h.startDate) candidateDates.push(h.startDate)
  })
  const sortedDates = candidateDates.filter(Boolean).sort()
  const firstJoinDate = sortedDates[0] || membership.startDate || today

  const startMs = new Date(firstJoinDate + 'T12:00:00').getTime()
  const todayMs = new Date(today + 'T12:00:00').getTime()
  const tenureDays = Math.max(1, Math.ceil((todayMs - startMs) / (1000 * 60 * 60 * 24)))
  const tenureMonths = Math.max(1, Math.floor(tenureDays / 30))

  // Workouts count
  const allWorkouts = (S?.workouts || []).filter(w => w?.d && w.d >= firstJoinDate && w.d <= today)
  const allTimeWorkoutsCount = allWorkouts.length

  // Distinct active calendar months
  const distinctMonths = new Set(allWorkouts.map(w => w.d.slice(0, 7)))

  // Total fees invested
  const historySum = history.reduce((sum, h) => sum + (Number(h.amount) || 0), 0)
  const totalInvestedFee = historySum > 0 ? historySum : (Number(membership.feeAmount) || 0)

  // Monthly average
  const monthlyAvgWorkouts = tenureMonths > 0 ? +(allTimeWorkoutsCount / tenureMonths).toFixed(1) : allTimeWorkoutsCount

  return {
    firstJoinDate,
    tenureDays,
    tenureMonths,
    allTimeWorkoutsCount,
    distinctMonthsCount: distinctMonths.size,
    totalInvestedFee,
    totalRenewalsCount: Math.max(1, history.length),
    monthlyAvgWorkouts,
  }
}

/**
 * Computes activity & loyalty badges celebrating tenure beyond 1 month, consistency,
 * and total sessions attended.
 */
export function calculateMembershipBadges(S, stats, allTimeStats) {
  const { tenureDays, allTimeWorkoutsCount, distinctMonthsCount } = allTimeStats
  const { attendanceRate } = stats

  const badges = [
    {
      id: 'tenure_30',
      titleFa: 'ورزشکار وفادار (۱ ماهه)',
      titleEn: '1-Month Loyal Member',
      descFa: 'بیش از ۳۰ روز حضور و تعهد مستمر به تمرین',
      descEn: 'Over 30 days of commitment to fitness',
      icon: 'trophy',
      tone: 'purple',
      target: 30,
      current: tenureDays,
      isUnlocked: tenureDays >= 30,
    },
    {
      id: 'habit_beyond_month',
      titleFa: 'استمرار فراتر از ۱ ماه',
      titleEn: 'Beyond-1-Month Habit',
      descFa: 'تثبیت عادت ورزشی در ماه‌های متوالی',
      descEn: 'Consistent workout habit across multiple months',
      icon: 'flame',
      tone: 'orange',
      target: 2,
      current: distinctMonthsCount,
      isUnlocked: distinctMonthsCount >= 2 || tenureDays >= 45,
    },
    {
      id: 'tenure_90',
      titleFa: 'جنگجوی فصل (۳ ماهه)',
      titleEn: 'Quarterly Warrior',
      descFa: 'بیش از ۹۰ روز حضور پایدار در باشگاه',
      descEn: 'Over 90 days of sustained gym attendance',
      icon: 'crown',
      tone: 'gold',
      target: 90,
      current: tenureDays,
      isUnlocked: tenureDays >= 90,
    },
    {
      id: 'sessions_10',
      titleFa: '۱۰ جلسه قدرتمند',
      titleEn: '10-Session Club',
      descFa: 'ثبت ۱۰ جلسه تمرینی در سوابق باشگاه',
      descEn: 'Completed 10 gym sessions',
      icon: 'dumbbell',
      tone: 'mint',
      target: 10,
      current: allTimeWorkoutsCount,
      isUnlocked: allTimeWorkoutsCount >= 10,
    },
    {
      id: 'sessions_25',
      titleFa: 'پولادین نقره‌ای (۲۵ جلسه)',
      titleEn: 'Silver Beast (25)',
      descFa: 'رسیدن به مرز ۲۵ جلسه تمرین باکیفیت',
      descEn: 'Reached 25 logged gym workouts',
      icon: 'shield',
      tone: 'blue',
      target: 25,
      current: allTimeWorkoutsCount,
      isUnlocked: allTimeWorkoutsCount >= 25,
    },
    {
      id: 'iron_consistency',
      titleFa: 'انضباط آهنین',
      titleEn: 'Iron Discipline',
      descFa: 'نرخ حضور بالای ۸۵٪ بدون غیبت در دوره',
      descEn: 'Over 85% attendance rate in current cycle',
      icon: 'sparkles',
      tone: 'purple',
      target: 85,
      current: attendanceRate,
      isUnlocked: attendanceRate >= 85,
    },
  ]

  const unlockedCount = badges.filter(b => b.isUnlocked).length

  return {
    badges,
    unlockedCount,
    totalCount: badges.length,
  }
}

