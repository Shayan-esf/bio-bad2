import { t } from '@shared/lib/i18n/i18n-core.js'
import { SATURDAY, isoOf, weekDayOffset, weekStartOf } from '@shared/lib/i18n/format.js'
import { getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { summarizeWorkoutHeatmap, workoutDay } from '@domains/workout/lib/history/history.js'

/**
 * 12-tier Streak Milestone progression modeled after the Milestones trophy ladder.
 * Each tier defines a distinct geometric silhouette, 3D metallic palette, and threshold.
 */
export const STARTER_MILESTONE = {
  id: 'starter',
  days: 0,
  shape: 'pentagon',
  titleFa: 'آغاز مسیر',
  titleEn: 'Getting Started',
  subtitleFa: 'اولین شعلهٔ پیوستگی',
  subtitleEn: 'Ignite your streak',
  accent: '#F59E0B',
  rimLight: '#E2E8F0',
  rimMid: '#94A3B8',
  rimDark: '#475569',
  faceTop: '#334155',
  faceMid: '#1E293B',
  faceBottom: '#0F172A',
  flameLight: '#FDE68A',
  flameMain: '#F59E0B',
  flameDeep: '#EA580C',
  glow: 'rgba(245, 158, 11, 0.24)',
  cardBorder: 'rgba(245, 158, 11, 0.28)',
}

export const STREAK_MILESTONES = [
  {
    id: 'first_step',
    days: 3,
    shape: 'pentagon',
    titleFa: 'گام اول',
    titleEn: 'First Step',
    accent: '#D97706',
    rimLight: '#F1F5F9',
    rimMid: '#CBD5E1',
    rimDark: '#64748B',
    faceTop: '#475569',
    faceMid: '#334155',
    faceBottom: '#1E293B',
    flameLight: '#FED7AA',
    flameMain: '#F59E0B',
    flameDeep: '#B45309',
    glow: 'rgba(203, 213, 225, 0.26)',
    cardBorder: 'rgba(148, 163, 184, 0.35)',
  },
  {
    id: 'streak_7',
    days: 7,
    shape: 'pentagon',
    titleFa: 'استمرار ۷تایی',
    titleEn: '7-Streak',
    accent: '#818CF8',
    rimLight: '#E0E7FF',
    rimMid: '#818CF8',
    rimDark: '#4338CA',
    faceTop: '#4F46E5',
    faceMid: '#3730A3',
    faceBottom: '#1E1B4B',
    flameLight: '#E0E7FF',
    flameMain: '#A5B4FC',
    flameDeep: '#6366F1',
    glow: 'rgba(129, 140, 248, 0.30)',
    cardBorder: 'rgba(129, 140, 248, 0.35)',
  },
  {
    id: 'habit_forming',
    days: 14,
    shape: 'pentagon',
    titleFa: 'شکل‌گیری عادت',
    titleEn: 'Habit Forming',
    accent: '#A855F7',
    rimLight: '#F3E8FF',
    rimMid: '#C084FC',
    rimDark: '#7E22CE',
    faceTop: '#9333EA',
    faceMid: '#6B21A8',
    faceBottom: '#3B0764',
    flameLight: '#F5D0FE',
    flameMain: '#D946EF',
    flameDeep: '#9333EA',
    glow: 'rgba(168, 85, 247, 0.32)',
    cardBorder: 'rgba(168, 85, 247, 0.36)',
  },
  {
    id: 'rhythm_built',
    days: 21,
    shape: 'circle',
    titleFa: 'ریتم پایدار',
    titleEn: 'Rhythm Built',
    accent: '#6366F1',
    rimLight: '#C7D2FE',
    rimMid: '#6366F1',
    rimDark: '#3730A3',
    faceTop: '#4338CA',
    faceMid: '#312E81',
    faceBottom: '#1E1B4B',
    flameLight: '#DBEAFE',
    flameMain: '#93C5FD',
    flameDeep: '#3B82F6',
    glow: 'rgba(99, 102, 241, 0.32)',
    cardBorder: 'rgba(99, 102, 241, 0.36)',
  },
  {
    id: 'monthly_master',
    days: 30,
    shape: 'circle',
    titleFa: 'استاد ماهانه',
    titleEn: 'Monthly Master',
    accent: '#0EA5E9',
    rimLight: '#BAE6FD',
    rimMid: '#38BDF8',
    rimDark: '#0369A1',
    faceTop: '#0284C7',
    faceMid: '#0369A1',
    faceBottom: '#0C4A6E',
    flameLight: '#E0F2FE',
    flameMain: '#7DD3FC',
    flameDeep: '#0284C7',
    glow: 'rgba(14, 165, 233, 0.34)',
    cardBorder: 'rgba(56, 189, 248, 0.38)',
  },
  {
    id: 'steady_streak',
    days: 60,
    shape: 'circle',
    titleFa: 'استمرار آهنین',
    titleEn: 'Steady Streak',
    accent: '#14B8A6',
    rimLight: '#99F6E4',
    rimMid: '#2DD4BF',
    rimDark: '#0F766E',
    faceTop: '#0D9488',
    faceMid: '#0F766E',
    faceBottom: '#134E4A',
    flameLight: '#CCFBF1',
    flameMain: '#5EEAD4',
    flameDeep: '#0D9488',
    glow: 'rgba(20, 184, 166, 0.34)',
    cardBorder: 'rgba(45, 212, 191, 0.38)',
  },
  {
    id: 'advanced',
    days: 75,
    shape: 'hexagon',
    titleFa: 'سطح پیشرفته',
    titleEn: 'Advanced',
    accent: '#10B981',
    rimLight: '#FDE68A',
    rimMid: '#D4AF37',
    rimDark: '#926F1E',
    faceTop: '#34D399',
    faceMid: '#15803D',
    faceBottom: '#064E3B',
    flameLight: '#D1FAE5',
    flameMain: '#6EE7B7',
    flameDeep: '#10B981',
    glow: 'rgba(16, 185, 129, 0.38)',
    cardBorder: 'rgba(52, 211, 153, 0.42)',
  },
  {
    id: 'century_streak',
    days: 100,
    shape: 'hexagon',
    titleFa: 'صدگانهٔ طلایی',
    titleEn: '100-Streak',
    accent: '#F43F5E',
    rimLight: '#FEF08A',
    rimMid: '#EAB308',
    rimDark: '#A16207',
    faceTop: '#FB7185',
    faceMid: '#E11D48',
    faceBottom: '#881337',
    flameLight: '#FFE4E6',
    flameMain: '#FDA4AF',
    flameDeep: '#E11D48',
    glow: 'rgba(244, 63, 94, 0.36)',
    cardBorder: 'rgba(251, 113, 133, 0.40)',
  },
  {
    id: 'half_year_hero',
    days: 180,
    shape: 'hexagon',
    titleFa: 'قهرمان نیم‌سال',
    titleEn: 'Half-Year Hero',
    accent: '#F97316',
    rimLight: '#FEF3C7',
    rimMid: '#F59E0B',
    rimDark: '#B45309',
    faceTop: '#FB923C',
    faceMid: '#EA580C',
    faceBottom: '#7C2D12',
    flameLight: '#FFEDD5',
    flameMain: '#FDBA74',
    flameDeep: '#EA580C',
    glow: 'rgba(249, 115, 22, 0.36)',
    cardBorder: 'rgba(251, 146, 60, 0.42)',
  },
  {
    id: 'yearly_legend',
    days: 365,
    shape: 'hexagram',
    titleFa: 'اسطورهٔ سالانه',
    titleEn: 'Yearly Legend',
    accent: '#EAB308',
    rimLight: '#FEF9C3',
    rimMid: '#FACC15',
    rimDark: '#A16207',
    faceTop: '#F59E0B',
    faceMid: '#B45309',
    faceBottom: '#451A03',
    flameLight: '#FEF9C3',
    flameMain: '#FDE047',
    flameDeep: '#CA8A04',
    glow: 'rgba(234, 179, 8, 0.38)',
    cardBorder: 'rgba(250, 204, 21, 0.44)',
  },
  {
    id: 'glory_badge',
    days: 500,
    shape: 'hexagram',
    titleFa: 'نشان افتخار',
    titleEn: 'Glory Badge',
    accent: '#EC4899',
    rimLight: '#FCE7F3',
    rimMid: '#F472B6',
    rimDark: '#9D174D',
    faceTop: '#EC4899',
    faceMid: '#BE185D',
    faceBottom: '#500724',
    flameLight: '#FCE7F3',
    flameMain: '#F9A8D4',
    flameDeep: '#DB2777',
    glow: 'rgba(236, 72, 153, 0.38)',
    cardBorder: 'rgba(244, 114, 182, 0.44)',
  },
  {
    id: 'hall_of_fame',
    days: 1000,
    shape: 'rosette',
    titleFa: 'تالار مشاهیر',
    titleEn: 'Hall of Fame',
    accent: '#F59E0B',
    rimLight: '#FFFBEB',
    rimMid: '#FBBF24',
    rimDark: '#92400E',
    faceTop: '#334155',
    faceMid: '#1E293B',
    faceBottom: '#020617',
    flameLight: '#FEF08A',
    flameMain: '#FBBF24',
    flameDeep: '#D97706',
    glow: 'rgba(251, 191, 36, 0.42)',
    cardBorder: 'rgba(251, 191, 36, 0.48)',
  },
]

export function streakBadgeAssetUrl(tierId) {
  if (STREAK_MILESTONES.some(tier => tier.id === tierId)) {
    return `/streak-badges/medallions/${tierId}.webp`
  }
  return '/streak-badges/biopad-flame.webp'
}

export function buildStreakShareCalendar(S, { today, isFa, metric, frozenDays }) {
  const cols = 52
  const rows = 7
  const weekStart = isFa ? SATURDAY : weekStartOf(S)
  const currentWeekOffset = weekDayOffset(today.getDay(), weekStart)
  const todayKey = isoOf(today)
  const { days, level } = summarizeWorkoutHeatmap(S?.workouts, metric)
  const monthLabels = []
  const englishMonth = new Intl.DateTimeFormat('en', { month: 'short' })
  const cells = Array.from({ length: cols * rows }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - currentWeekOffset - (cols - 1) * rows + index)
    const key = isoOf(date)
    if (key > todayKey) return null
    const persianDate = isFa ? getPersianDate(date) : null
    const month = persianDate?.month ?? date.getMonth() + 1
    const dayOfMonth = persianDate?.day ?? date.getDate()
    if (dayOfMonth === 1 && month % 2 === 1) {
      monthLabels.push({ week: Math.floor(index / rows), label: persianDate?.monthName || englishMonth.format(date) })
    }
    const day = days.get(key)
    return !day && key < todayKey && frozenDays?.has(key) ? 5 : level(day)
  })
  const metricLabel = metric === 'vol'
    ? (t("Training volume"))
    : (t("Training time"))

  return {
    type: 'heatmap',
    calendar: true,
    cols,
    rows,
    cells,
    monthLabels,
    caption: isFa
      ? `تقویم پیوستگی · ۵۲ هفته · ${metricLabel}`
      : `Consistency calendar · 52 weeks · ${metricLabel}`,
  }
}

/**
 * Resolves the active tier, next milestone target, and progress given a streak count.
 */
export function getStreakMilestoneState(streakCount = 0) {
  const count = Math.max(0, Math.floor(Number(streakCount) || 0))
  const earnedTiers = STREAK_MILESTONES.filter(m => count >= m.days)
  const currentTier = earnedTiers.length > 0 ? earnedTiers[earnedTiers.length - 1] : STARTER_MILESTONE
  const nextTier = STREAK_MILESTONES.find(m => count < m.days) || null
  const isMaxed = !nextTier
  const prevThreshold = currentTier.days || 0
  const nextThreshold = nextTier ? nextTier.days : currentTier.days
  const progressToNext = isMaxed
    ? 1
    : Math.max(0, Math.min(1, count / Math.max(1, nextThreshold)))
  const remainingToNext = nextTier ? Math.max(0, nextTier.days - count) : 0

  return {
    count,
    currentTier,
    nextTier,
    prevThreshold,
    earnedTiers,
    unlockedCount: earnedTiers.length,
    totalCount: STREAK_MILESTONES.length,
    progressToNext,
    remainingToNext,
    isMaxed,
  }
}

/**
 * Computes yearly session total and all-time best session continuity run from workouts.
 */
export function computeStreakExtraMetrics(S, { isFa = true, today = new Date() } = {}) {
  const todayDate = today instanceof Date ? today : new Date(today)
  const todayIso = isoOf(todayDate)
  const targetYear = isFa ? getPersianDate(todayDate).year : todayDate.getFullYear()

  const workouts = Array.isArray(S?.workouts) ? S.workouts : []
  const validDays = new Set()
  let doneThisYear = 0

  for (const w of workouts) {
    const d = workoutDay(w)
    if (!d || d > todayIso) continue
    validDays.add(d)
    const dt = new Date(`${d}T12:00:00`)
    const y = isFa ? getPersianDate(dt).year : dt.getFullYear()
    if (y === targetYear) doneThisYear += 1
  }

  // Best continuous session chain (within 3-day cadence window)
  const sorted = [...validDays].sort()
  let bestSessionRun = sorted.length > 0 ? 1 : 0
  let curRun = bestSessionRun
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T12:00:00`)
    const cur = new Date(`${sorted[i]}T12:00:00`)
    const diff = Math.round((cur - prev) / 86400000)
    if (diff >= 1 && diff <= 3) {
      curRun += 1
      if (curRun > bestSessionRun) bestSessionRun = curRun
    } else if (diff > 3) {
      curRun = 1
    }
  }

  return {
    doneThisYear,
    totalActiveDays: validDays.size,
    bestSessionRun,
    targetYear,
  }
}
