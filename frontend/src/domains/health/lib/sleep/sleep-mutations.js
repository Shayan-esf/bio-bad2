import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function buildSleepReadinessResult({
  hasSleep,
  sleepEntry,
  needInfo,
  baseTrainingScore,
  calculateSleepScore,
  formatDurationFa,
}) {
  if (hasSleep) {
    const sleepEval = calculateSleepScore(sleepEntry, needInfo.needMinutes)
    const sleepScore = sleepEval.score
    const blendedScore = Math.round((sleepScore * 0.50) + (baseTrainingScore * 0.40) + 10)

    if (sleepScore >= 88 && blendedScore >= 88) {
      return {
        score: blendedScore,
        label: 'آمادگی بالا و ریکاوری عصبی کامل',
        pill: 'آماده هایپرتروفی',
        desc: `خواب کافی دیشب (${formatDurationFa(sleepEntry.totalMinutes)}) سیستم عصبی را بازسازی کرده و آمادگی کامل دارید.`,
        tone: '#10B981',
        pillBg: 'var(--status-good-bg)',
        pillFg: 'var(--status-good-text)',
        hasSleep: true,
        sleepScore,
      }
    }

    if (sleepScore < 65 || blendedScore < 72) {
      const deficitMins = Math.max(0, needInfo.needMinutes - sleepEntry.totalMinutes)
      return {
        score: Math.min(68, blendedScore),
        label: 'خستگی عصبی / نیاز به ریکاوری',
        pill: 'مدیریت خستگی و بار',
        desc: `کسری ${formatDurationFa(deficitMins)} خواب دیشب ریکاوری CNS را کاهش داده؛ وزنه‌های امروز را سبک‌تر انتخاب کنید.`,
        tone: '#EF4444',
        pillBg: 'var(--status-high-bg)',
        pillFg: 'var(--status-high-text)',
        hasSleep: true,
        sleepScore,
      }
    }

    return {
      score: blendedScore,
      label: 'آمادگی متعادل برای تمرین',
      pill: 'آمادگی متوسط',
      desc: `خواب دیشب با نمره ${toPersianDigits(sleepScore)}٪ ثبت شده است. تمرکز بر گرم کردن صحیح عضلات توصیه می‌شود.`,
      tone: '#F59E0B',
      pillBg: 'var(--status-medium-bg)',
      pillFg: 'var(--status-medium-text)',
      hasSleep: true,
      sleepScore,
    }
  }

  return {
    score: baseTrainingScore,
    label: baseTrainingScore >= 90 ? 'آمادگی بالا برای تمرین' : 'مدیریت خستگی و ریکاوری',
    pill: 'نیاز به ثبت خواب',
    desc: 'خواب دیشب را در کارت خواب ثبت کنید تا شاخص دقیق آمادگی عصبی کالیبره شود.',
    tone: baseTrainingScore >= 90 ? '#10B981' : '#F59E0B',
    pillBg: 'var(--status-neutral-bg)',
    pillFg: 'var(--status-neutral-text)',
    hasSleep: false,
    sleepScore: null,
  }
}

export function createSleepLoggedState(S, isoDate, entry, calcSleepDurationMinutes) {
  const current = S?.sleep || {}
  const main = entry.mainMinutes || calcSleepDurationMinutes(entry.bedTime, entry.wakeTime)
  const nap = entry.napMinutes || 0
  const total = entry.totalMinutes || (main + nap)

  return {
    ...S,
    sleep: {
      ...current,
      [isoDate]: {
        bedTime: entry.bedTime || '23:30',
        wakeTime: entry.wakeTime || '07:30',
        mainMinutes: main,
        napMinutes: nap,
        totalMinutes: total,
        quality: entry.quality || 'good',
        factors: Array.isArray(entry.factors) ? entry.factors : [],
        notes: entry.notes || '',
        _ts: Date.now(),
      },
    },
  }
}

export function createSleepDeletedState(S, isoDate) {
  const current = { ...(S?.sleep || {}) }
  delete current[isoDate]
  return { ...S, sleep: current }
}
