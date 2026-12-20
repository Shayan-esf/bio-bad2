import { isWarmupRow } from '../../../workout/lib/workout-model.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

/**
 * Recommend workout volume and intensity auto-regulation based on biological readiness.
 *
 * @param {object} readiness Calculated readiness from calculateComprehensiveReadiness
 * @param {object} activeWorkout Optional active workout object
 * @returns {object} Autoregulation advisory
 */
export function recommendWorkoutAutoregulation(readiness, activeWorkout = null) {
  if (!readiness || readiness.batteryState === 'baseline' || readiness.batteryState === 'active' || readiness.score == null || !readiness.recorded || (readiness.coverage != null && readiness.coverage < 70)) {
    return {
      level: 'baseline',
      score: readiness?.score ?? null,
      title: t('Baseline Readiness'),
      titleFa: 'آمادگی پایه',
      desc: t('No morning recovery check-in logged yet. Log your readiness in Today to personalize training load.'),
      descFa: 'هنوز داده ریکاوری صبحگاهی ثبت نشده است. برای شخصی‌سازی بار تمرین، وضعیت خود را ثبت کنید.',
      action: 'log_checkin',
      actionLabel: t('Log Readiness'),
      actionLabelFa: 'ثبت آمادگی',
      canReduceVolume: false,
      tone: 'slate',
    }
  }

  const score = Math.max(0, Math.min(100, Math.round(readiness.score || 0)))

  if (score < 50 || readiness.batteryState === 'suppressed') {
    return {
      level: 'suppressed',
      score,
      title: t('Suppressed Recovery • Deload Recommended'),
      titleFa: 'شارژ ضعیف • کاهش حجم پیشنهادی',
      desc: t('Estimated readiness is low ({0}). Recommend dropping 1 set per exercise or capping RPE to prevent overtraining.', fmtNum(score)),
      descFa: `خستگی سیستم عصبی مرکزی بالا است (${score}٪). پیشنهاد می‌شود ۱ ست از هر حرکت کاهش یابد تا از تمرین‌زدگی جلوگیری شود.`,
      action: 'reduce_volume',
      actionLabel: t('Apply Volume Deload (-25%)'),
      actionLabelFa: 'اعمال سبک‌سازی حجم (کاهش ۱ ست)',
      canReduceVolume: true,
      reductionRatio: 0.25,
      tone: 'rose',
    }
  }

  if (score >= 85 || readiness.batteryState === 'optimal') {
    return {
      level: 'optimal',
      score,
      title: t('Favorable estimated recovery • Ready for PRs'),
      titleFa: 'اوج توان بیولوژیک • آماده رکوردشکنی',
      desc: t('Estimated recovery is favorable ({0}). Check muscle fatigue, symptoms and actual performance before changing load.', fmtNum(score)),
      descFa: `باتری ریکاوری در اوج است (${score}٪). روزی عالی برای ست‌های سنگین و ثبت رکوردهای جدید.`,
      action: 'peak_ready',
      actionLabel: t('Primed for Heavy Sets'),
      actionLabelFa: 'آماده برای ست‌های سنگین',
      canReduceVolume: false,
      tone: 'emerald',
    }
  }

  return {
    level: 'moderate',
    score,
    title: t('Moderate Recovery • Standard Progression'),
    titleFa: 'شارژ متوسط • پیشرفت استاندارد',
    desc: t('Central nervous system and muscles are at maintenance levels ({0}%). Follow standard plan and maintain planned RPE.', fmtNum(score)),
    descFa: `سیستم عصبی و عضلات در سطح تعادل هستند (${score}٪). برنامه عادی را دنبال کرده و ست‌ها را کنترل‌شده اجرا کنید.`,
    action: 'standard',
    actionLabel: t('Proceed with Planned Load'),
    actionLabelFa: 'ادامه با بار برنامه‌ریزی‌شده',
    canReduceVolume: false,
    tone: 'amber',
  }
}

/**
 * Safely reduce workout volume by pruning 1 unfinished working set per exercise,
 * preserving at least 2 working sets and never touching completed sets.
 *
 * @param {object} activeWorkout Active workout object (S.active)
 * @returns {object} Updated active workout
 */
export function applyVolumeReduction(activeWorkout) {
  if (!activeWorkout || !Array.isArray(activeWorkout.entries)) {
    return activeWorkout
  }

  const updatedEntries = activeWorkout.entries.map(entry => {
    if (!Array.isArray(entry.sets) || entry.sets.length <= 2) {
      return entry
    }

    const sets = [...entry.sets]
    const workSets = sets.filter(s => !isWarmupRow(s))

    // Don't reduce if working sets are already 2 or fewer
    if (workSets.length <= 2) {
      return entry
    }

    // Find the last unfinished working set from the end
    let removeIdx = -1
    for (let i = sets.length - 1; i >= 0; i--) {
      const s = sets[i]
      if (!s.done && !isWarmupRow(s)) {
        removeIdx = i
        break
      }
    }

    if (removeIdx !== -1) {
      sets.splice(removeIdx, 1)
      return {
        ...entry,
        sets,
      }
    }

    return entry
  })

  return {
    ...activeWorkout,
    entries: updatedEntries,
  }
}
