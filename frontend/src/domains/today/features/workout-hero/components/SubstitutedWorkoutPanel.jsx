import { t } from '@shared/lib/i18n/i18n.js'
import { workoutDetailSheet, dayOverrideSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function SubstitutedWorkoutPanel({
  isFa,
  substitution,
  todayName,
  todayIso,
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
          <h4 className="text-sm font-black text-purple-900 dark:text-purple-200 m-0 leading-snug">
            {isFa ? 'این جلسه قبلاً انجام شده است' : t('Session already completed')}
          </h4>
          <p className="text-xs text-[var(--label-2)] mt-1 leading-relaxed m-0 font-medium">
            {isFa
              ? `جایگزین این جلسه (${routineTitle}) را در ${dateLabel} رفتی و الان پیشنهاد می‌کنم استراحت کنی.`
              : t('You already completed this session ({0}) on {1}. We recommend resting today.', routineTitle, dateLabel)}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-purple-500/15 flex-wrap">
        {substitution?.workout && (
          <button
            type="button"
            onClick={() => workoutDetailSheet(substitution.workout)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black text-white bg-purple-600 hover:bg-purple-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
          >
            <Icon name="documentText" style={{ fontSize: 13 }} />
            <span>{isFa ? 'مشاهده تمرین انجام‌شده' : t('View completed workout')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => dayOverrideSheet(todayIso)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-purple-500/25 transition-all cursor-pointer active:scale-95"
        >
          <Icon name="pencil" style={{ fontSize: 12 }} />
          <span>{isFa ? 'انتخاب تمرین دیگر' : t('Choose another workout')}</span>
        </button>
      </div>
    </div>
  )
}
