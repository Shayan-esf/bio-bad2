import { t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { workoutDetailSheet, dayOverrideSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function HeroActions({ isFa, isActive, isDone, hasPlanned, isSubstituted, isWeekComplete, substitution, onToday, nav }) {
  const isRest = !isActive && !isDone && !hasPlanned && !isSubstituted && !isWeekComplete

  // The weekly plan is finished: nothing left to start and no "choose another" nudge. A summary
  // of today's own workout (when there is one) stays reachable through the primary button.
  if (isWeekComplete && !isDone) return null

  return (
    <>
      {/* Primary CTA Button - Strictly follows the theme color tokens */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (isSubstituted && substitution?.workout) {
              workoutDetailSheet(substitution.workout)
            } else {
              onToday()
            }
          }}
          className={`w-full h-12 px-4 rounded-xl font-black text-sm active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-xs ${
            isDone || isSubstituted
              ? 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 text-[var(--label)]'
              : 'bg-[var(--primary-action)] text-[var(--on-primary)] hover:opacity-90 shadow-sm border-0'
          }`}
        >
          <Icon
            name={isActive ? 'bolt' : isDone ? 'trophy' : isSubstituted ? 'documentText' : hasPlanned ? 'play' : 'dumbbell'}
            style={{ fontSize: 16 }}
          />
          <span>
            {isActive
              ? (isFa ? 'ادامه تمرین' : t('Resume workout'))
              : isDone
                ? (isFa ? 'مشاهده خلاصه تمرین' : t('View workout summary'))
                : isSubstituted
                  ? (isFa ? 'مشاهده تمرین انجام‌شده' : t('View completed workout'))
                  : hasPlanned
                    ? (isFa ? 'شروع تمرین' : t('Start workout'))
                    : (isFa ? 'انتخاب روتین و شروع تمرین' : t('Choose routine & start workout'))}
          </span>
        </button>
      </div>

      {/* Door to choose different workout when session is not running, not a rest day and the
          week still has sessions outstanding */}
      {!isActive && !isRest && !isWeekComplete && (
        <div className="mt-2.5 text-center">
          <button
            type="button"
            onClick={() => dayOverrideSheet(todayISO())}
            className="text-xs font-semibold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer py-1 px-2.5 rounded-lg hover:bg-[var(--surface-2)]"
          >
            {t('Choose a different workout')}
          </button>
        </div>
      )}
    </>
  )
}
