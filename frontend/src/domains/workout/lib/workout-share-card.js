import { setsDone, workoutVolume, workoutDuration, workoutDay } from './history/history.js'
import { estimateWorkoutBurnLocal } from './mets-burn.js'
import { loadOfWorkouts, MUSCLE_NAME } from '../../exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate, fmtDur, fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { shareAchievementOf, buildWidgetAchievement } from '@shared/ui/stat-widgets/widget-tiers.js'

export const WORKOUT_SESSION_LADDER = [
  { id: 'w-session', tier: 'iron', min: 0, epithetFa: 'جلسه ثبت شد', epithetEn: 'Session Logged' },
  { id: 'w-solid', tier: 'bronze', min: 6, epithetFa: 'تمرین موثر و باکیفیت', epithetEn: 'Effective Session' },
  { id: 'w-intense', tier: 'silver', min: 14, epithetFa: 'فشار و استقامت بالا', epithetEn: 'High Intensity' },
  { id: 'w-heavy', tier: 'gold', min: 20, epithetFa: 'جلسه سنگین و رکوردشکن', epithetEn: 'Heavy PR Session' },
  { id: 'w-master', tier: 'diamond', min: 28, epithetFa: 'اوج توان و استقامت بدنی', epithetEn: 'Peak Performance' },
]

/**
 * Builds a comprehensive, high-aesthetic UGC share card for a workout session.
 * Integrates with ShareCardStudio and renders with the official BioPad branding.
 */
export function buildWorkoutReportShareCard(w, { st = {}, isFa = true, nameOf = (e) => e?.name || e?.id || '' } = {}) {
  if (!w) return null

  const unit = st.unit || 'kg'
  const num = (n) => (isFa ? toPersianDigits(n) : String(n))

  const totalSets = setsDone(w)
  const volume = workoutVolume(w, unit)
  const durMs = w.end && w.start && w.end > w.start ? w.end - w.start : workoutDuration(w) || 0
  const durText = durMs > 0 ? fmtDur(durMs) : isFa ? 'تمرین تکمیل‌شده' : 'Completed'
  const prsCount = (w.prs || []).length
  const burn = estimateWorkoutBurnLocal(w, st)
  const burnKcal = burn?.grossKcal || 0
  const burnCaptionPart = burnKcal > 0
    ? (isFa ? ` · ${num(fmtNum(burnKcal))} کیلوکالری` : ` · ${fmtNum(burnKcal)} kcal`)
    : ''

  // Top muscles targeted in this session
  const loadMap = loadOfWorkouts([w])
  const topMuscles = Object.entries(loadMap || {})
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([slug]) => (isFa ? MUSCLE_NAME[slug] || slug : slug))

  // Chart data: volume progression across exercises
  const exercisePoints = (w.entries || [])
    .map((e, idx) => {
      const vol = (e.sets || [])
        .filter((s) => s && s.done && s.phase !== 'warmup')
        .reduce((sum, s) => sum + (Number(s.w) || 0) * (Number(s.r) || 0), 0)
      return {
        x: idx,
        y: vol,
        label: nameOf(e) || (isFa ? `حرکت ${toPersianDigits(idx + 1)}` : `Ex ${idx + 1}`),
      }
    })
    .filter((p) => p.y > 0)

  const chart =
    exercisePoints.length >= 2
      ? {
          type: 'area',
          points: exercisePoints,
          unit,
          caption: isFa ? 'توزیع بار تمرینی در حرکات' : 'Volume load per exercise',
        }
      : null

  // Achievement calculation
  const achievementRaw = buildWidgetAchievement({
    statKey: 'workout_sets',
    value: totalSets,
    unitFa: 'ست کاری',
    unitEn: 'work sets',
    stages: WORKOUT_SESSION_LADDER,
    isFa,
  })
  const achievement = shareAchievementOf(achievementRaw)

  // Motivational quote based on session intensity
  let quote = isFa
    ? 'هر ست تمرینی، یک گام محکم برای ساختن نسخهٔ قوی‌تر و آماده‌تر توست.'
    : 'Every single set is a solid step toward building a stronger version of you.'
  if (prsCount > 0) {
    quote = isFa
      ? 'قدرت واقعی زمانی متولد می‌شود که از مرز رکوردهای قبلی‌ات عبور کنی.'
      : 'Real strength is born the moment you push past your previous limits.'
  } else if (totalSets >= 18) {
    quote = isFa
      ? 'انضباط یعنی پایبندی به برنامه، دقیقاً در سخت‌ترین ست‌های تمرین.'
      : 'Discipline is sticking to the plan, especially through the toughest sets.'
  }

  // Hero metric: Volume if > 0, otherwise duration
  const hasVolume = volume > 0
  const hero = hasVolume
    ? {
        label: isFa ? 'حجم کل جابه‌جا شده' : 'Total Volume',
        value: num(fmtNum(volume)),
        unit,
        caption: isFa
          ? `${num(totalSets)} ست کاری · ${durText}${burnCaptionPart}`
          : `${totalSets} work sets · ${durText}${burnCaptionPart}`,
        trend: prsCount > 0 ? 'up' : 'flat',
      }
    : {
        label: isFa ? 'مدت زمان جلسه' : 'Workout Duration',
        value: durText,
        unit: '',
        caption: isFa
          ? `${num(totalSets)} ست تمرینی تکمیل شد${burnCaptionPart}`
          : `${totalSets} completed sets${burnCaptionPart}`,
        trend: 'flat',
      }

  const routineName = w.name || (isFa ? 'جلسه تمرینی هوشمند' : 'Smart Workout Session')
  const dateFormatted = fmtDate(w.d || workoutDay(w) || new Date(), true)

  return {
    kind: 'workout',
    scope: 'workout',
    statKey: 'workout_sets',
    isFa,
    eyebrow: isFa ? 'گزارش جلسه تمرینی بیوپاد' : 'BioPad Workout Report',
    title: routineName,
    subtitle: dateFormatted,
    hero,
    metrics: [
      burnKcal > 0
        ? {
            label: isFa ? 'کالری سوزانده‌شده' : 'Calories Burned',
            value: isFa ? `${num(fmtNum(burnKcal))} کالری` : `${fmtNum(burnKcal)} kcal`,
            sub: isFa
              ? `${num(burn.effectiveAvgMet)} MET · ${durText}`
              : `${burn.effectiveAvgMet} MET · ${durText}`,
            tone: 'warn',
          }
        : { label: isFa ? 'مدت تمرین' : 'Duration', value: durText, tone: 'accent' },
      {
        label: isFa ? 'ست‌های کاری' : 'Work Sets',
        value: num(totalSets),
        sub: isFa ? 'ست انجام‌شده' : 'completed sets',
        tone: 'success',
      },
      prsCount > 0
        ? {
            label: isFa ? 'رکوردهای جدید' : 'Personal Bests',
            value: num(prsCount),
            sub: isFa ? 'رکورد ثبت شد 🏆' : 'PRs hit 🏆',
            tone: 'accent',
          }
        : {
            label: isFa ? 'مدت تمرین' : 'Duration',
            value: durText,
            sub: burn?.activeWorkMin > 0
              ? (isFa ? `${num(Math.round(burn.activeWorkMin))} دقیقه فعال` : `${Math.round(burn.activeWorkMin)}m active`)
              : (isFa ? 'تداوم تمرین' : 'Consistency'),
            tone: 'accent2',
          },
      {
        label: isFa ? 'عضلات هدف' : 'Target Muscles',
        value: topMuscles[0] || (isFa ? 'تمام بدن' : 'Full Body'),
        sub: topMuscles.slice(1, 3).join(' · ') || (isFa ? 'تمرکز اصلی' : 'Main focus'),
        tone: 'info',
      },
    ],
    chart,
    achievement,
    quote,
    basis: isFa
      ? `${routineName} · پایش هوشمند با بیوپاد (BioPad)`
      : `${routineName} · Logged with BioPad Smart Tracking`,
    note: String(w.note || '').slice(0, 240),
    stamp: prsCount > 0 ? '⚡' : totalSets >= 18 ? '🔥' : '💪',
    hashtags: isFa
      ? ['#بیوپاد', '#تمرین_هوشمند', '#فیتنس', '#BioPad', '#Workout']
      : ['#BioPad', '#SmartFitness', '#WorkoutLog', '#FitnessGoals'],
    handle: '@biopad.app',
    footer: isFa ? 'ثبت‌شده در بیوپاد · پایش هوشمند عملکرد' : 'Logged in BioPad · Smart Performance Tracking',
    themeId: 'performance',
    formatId: 'story',
  }
}
