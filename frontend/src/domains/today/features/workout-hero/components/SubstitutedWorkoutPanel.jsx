import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function SubstitutedWorkoutPanel({
  isFa,
  substitution,
  todayName,
}) {
  const routineTitle = todayName || substitution?.routineName || (isFa ? 'این جلسه' : t('This routine'))
  const dateLabel = substitution?.substitutedDateLabel || substitution?.substitutedIso || ''

  return (
    <div className="mb-4 p-4 rounded-xl bg-purple-500/[0.08] dark:bg-purple-500/[0.12] border border-purple-500/25 flex flex-col gap-3 text-start">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
          <Icon name="sparkles" style={{ fontSize: 17 }} />
        </span>
        <div className="min-w-0">
          <p className="text-xs text-[var(--label-2)] leading-relaxed m-0 font-medium">
            {isFa
              ? `جایگزین این جلسه (${routineTitle}) را در ${dateLabel} رفتی؛ امروز استراحت کن.`
              : t('You already completed this session ({0}) on {1}. Rest today.', routineTitle, dateLabel)}
          </p>
        </div>
      </div>
    </div>
  )
}
