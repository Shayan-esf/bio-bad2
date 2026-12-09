import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { shareAchievementOf } from '@shared/ui/stat-widgets/widget-tiers.js'
import { getPlanAchievement } from './plan-achievements.js'

const setsOfItem = (item) => {
  if (!item) return 0
  if (Array.isArray(item.sets)) return item.sets.length
  if (typeof item.sets === 'number') return item.sets
  if (typeof item.s === 'number') return item.s
  const parsed = parseInt(item.sets, 10)
  return Number.isNaN(parsed) ? 1 : parsed
}

export function planVolumeStats(routines = []) {
  let exTotal = 0
  let setsTotal = 0
  const perRoutine = []
  for (const r of routines) {
    const items = r?.ex || []
    exTotal += items.length
    const sets = items.reduce((acc, item) => acc + setsOfItem(item), 0)
    setsTotal += sets
    perRoutine.push({ name: r?.name || '', sets })
  }
  return {
    routinesCount: routines.length,
    exTotal,
    setsTotal,
    estHours: Math.round(((setsTotal * 2.5) / 60) * 10) / 10,
    perRoutine,
  }
}

/** The program an athlete designed, as a card worth posting. */
export function buildPlanShareCard({ routines = [], isFa = true, coachName = '' } = {}) {
  const stats = planVolumeStats(routines)
  const num = (n) => (isFa ? toPersianDigits(n) : String(n))
  const achievement = getPlanAchievement({ statKey: 'sets', stats, isFa })
  const avgSets = stats.exTotal > 0 ? Math.round((stats.setsTotal / stats.exTotal) * 10) / 10 : 0

  return {
    kind: 'plan',
    scope: 'plan',
    statKey: 'sets',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ برنامه تمرینی' : 'Training program report',
    title: isFa ? 'برنامهٔ تمرینی من' : 'My training program',
    subtitle: coachName ? (isFa ? `طراحی: ${coachName}` : `Coached by ${coachName}`) : '',
    hero: {
      label: isFa ? 'ست‌های کاری در هفته' : 'Working sets per week',
      value: num(stats.setsTotal),
      unit: isFa ? 'ست' : 'sets',
      caption: isFa
        ? `${num(stats.exTotal)} حرکت در ${num(stats.routinesCount)} روز تمرین`
        : `${stats.exTotal} movements across ${stats.routinesCount} training days`,
      trend: stats.setsTotal > 0 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'روز تمرین' : 'Training days', value: num(stats.routinesCount), sub: isFa ? 'در هفته' : 'per week', tone: 'accent' },
      { label: isFa ? 'حرکات' : 'Movements', value: num(stats.exTotal), sub: isFa ? 'حرکت' : 'exercises', tone: 'accent2' },
      { label: isFa ? 'میانگین ست' : 'Sets per lift', value: num(avgSets), sub: isFa ? 'برای هر حرکت' : 'per movement', tone: 'accent3' },
      { label: isFa ? 'زمان تخمینی' : 'Estimated time', value: num(stats.estHours), sub: isFa ? 'ساعت در هفته' : 'hours weekly', tone: 'info' },
    ],
    chart: stats.perRoutine.length > 1
      ? {
        type: 'bars',
        points: stats.perRoutine.map((r, i) => ({ x: i, y: r.sets, label: r.name })),
        caption: isFa ? 'ست‌های هر روز تمرین' : 'Sets per training day',
      }
      : null,
    achievement: shareAchievementOf(achievement),
    basis: achievement.basis,
    quote: isFa
      ? 'برنامهٔ خوب، حدس نیست؛ حجم قابل اندازه‌گیری است.'
      : 'A good program is not a guess — it is measurable volume.',
    hashtags: isFa ? ['#بیوپاد', '#برنامه_تمرینی', '#هایپرتروفی'] : ['#BioPad', '#TrainingProgram', '#Hypertrophy'],
    themeId: 'plasma',
    formatId: 'story',
  }
}

const COLOR_TO_SHARE_THEME = {
  peach: 'sunset',
  purple: 'plasma',
  mint: 'emerald',
  blue: 'ocean',
  amber: 'sunset',
  pink: 'rose',
}

/** A single routine built into a shareable UGC card for ShareCardStudio. */
export function buildRoutineShareCard({
  routine,
  exercises = [],
  workedMuscles = [],
  scheduledDays = [],
  isFa = true,
  athleteName = '',
} = {}) {
  const items = routine?.ex || []
  const setsTotal = items.reduce((acc, item) => acc + setsOfItem(item), 0)
  const estMinutes = Math.round(setsTotal * 2.5)
  const num = (n) => (isFa ? toPersianDigits(n) : String(n))
  const stats = { routinesCount: 1, exTotal: items.length, setsTotal, estHours: Math.round((estMinutes / 60) * 10) / 10 }
  const achievement = getPlanAchievement({ statKey: 'sets', stats, isFa })

  const subtitleParts = []
  if (routine?.group) subtitleParts.push(isFa ? `گروه: ${routine.group}` : `Group: ${routine.group}`)
  if (scheduledDays.length) subtitleParts.push(scheduledDays.join('، '))
  if (athleteName) subtitleParts.push(athleteName)

  const perExercise = items.map((item, idx) => {
    const info = exercises[idx]
    const rawName = info?.name || ''
    const shortName = rawName.length > 16 ? rawName.slice(0, 15) + '…' : rawName
    return {
      x: idx,
      y: setsOfItem(item),
      label: shortName || num(idx + 1),
    }
  })

  return {
    kind: 'plan',
    scope: `routine:${routine?.id || 'custom'}`,
    statKey: 'sets',
    isFa,
    eyebrow: isFa ? 'کارت روتین تمرینی' : 'Workout Routine Card',
    title: routine?.name || (isFa ? 'روتین تمرینی' : 'Workout Routine'),
    subtitle: subtitleParts.join(' · '),
    hero: {
      label: isFa ? 'حجم کل این جلسه' : 'Total session volume',
      value: num(setsTotal),
      unit: isFa ? 'ست' : 'sets',
      caption: isFa
        ? `${num(items.length)} حرکت · حدود ${num(estMinutes)} دقیقه`
        : `${items.length} exercises · ~${estMinutes} min`,
      trend: setsTotal > 0 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'تعداد حرکات' : 'Exercises', value: num(items.length), sub: isFa ? 'حرکت' : 'movements', tone: 'accent' },
      { label: isFa ? 'ست‌های کل' : 'Total sets', value: num(setsTotal), sub: isFa ? 'ست کاری' : 'working sets', tone: 'accent2' },
      { label: isFa ? 'عضلات درگیر' : 'Muscles hit', value: num(workedMuscles.length), sub: isFa ? 'گروه عضلانی' : 'muscle groups', tone: 'accent3' },
      { label: isFa ? 'مدت تخمینی' : 'Est. duration', value: num(estMinutes), sub: isFa ? 'دقیقه' : 'minutes', tone: 'info' },
    ],
    chart: perExercise.length > 1
      ? {
        type: 'bars',
        points: perExercise,
        caption: isFa ? 'تعداد ست به تفکیک حرکت' : 'Sets per exercise',
      }
      : null,
    achievement: shareAchievementOf(achievement),
    basis: workedMuscles.length
      ? (isFa ? `عضلات هدف: ${workedMuscles.slice(0, 4).join('، ')}` : `Targets: ${workedMuscles.slice(0, 4).join(', ')}`)
      : achievement.basis,
    quote: routine?.excludeFromProgression
      ? (isFa ? 'ریکاوری فعال و دی‌لود بخشی از پیشرفت هوشمند است.' : 'Smart deloading is part of long-term progression.')
      : (isFa ? 'برنامهٔ خوب، حدس نیست؛ حجم قابل اندازه‌گیری است.' : 'A good program is not a guess — it is measurable volume.'),
    hashtags: isFa ? ['#بیوپاد', '#روتین_تمرینی', '#بدنسازی'] : ['#BioPad', '#WorkoutRoutine', '#Strength'],
    themeId: COLOR_TO_SHARE_THEME[routine?.color] || 'plasma',
    formatId: 'story',
  }
}