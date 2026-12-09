import { t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { workoutDetailSheet, dayOverrideSheet, logPastWorkoutSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { openRestReasonSheet } from './RestReasonSheet.jsx'

export default function HeroActions({
  isFa,
  isActive,
  isDone,
  hasPlanned,
  isSubstituted,
  isWeekComplete,
  substitution,
  onToday,
  nav,
  selectedIso = todayISO(),
  isSelectedToday = true,
  isSelectedPast = false,
  selectedDoneWorkout = null,
  selectedRoutineIds = [],
  reasonTag = null,
}) {
  const isRest = !isActive && !isDone && !hasPlanned && !isSubstituted && !isWeekComplete

  // The weekly plan is finished: nothing left to start and no "choose another" nudge. A summary
  // of today's own workout (when there is one) stays reachable through the primary button.
  if (isWeekComplete && !isDone) return null

  const handlePrimaryClick = () => {
    if (isSubstituted && substitution?.workout) {
      workoutDetailSheet(substitution.workout)
      return
    }
    if (isRest) {
      openRestReasonSheet(selectedIso)
      return
    }
    if (isSelectedToday) {
      onToday()
      return
    }
    if (isDone && selectedDoneWorkout) {
      workoutDetailSheet(selectedDoneWorkout)
      return
    }
    if (isSelectedPast && hasPlanned) {
      logPastWorkoutSheet({ iso: selectedIso, routineIds: selectedRoutineIds })
      return
    }
    if (hasPlanned && selectedRoutineIds[0] && nav) {
      nav(`/plan/r/${selectedRoutineIds[0]}`)
      return
    }
    dayOverrideSheet(selectedIso)
  }

  const handleSecondaryClick = () => {
    if (isRest && isSelectedToday) {
      onToday()
      return
    }
    dayOverrideSheet(selectedIso)
  }

  const primaryIcon = isActive
    ? 'bolt'
    : isDone
      ? 'trophy'
      : isSubstituted
        ? 'documentText'
        : isRest
          ? 'bed'
          : !isSelectedToday && isSelectedPast && hasPlanned
            ? 'plusCircle'
            : !isSelectedToday && hasPlanned
              ? 'dumbbell'
              : 'play'

  const primaryLabel = isActive
    ? (isFa ? 'ادامه تمرین' : t('Resume workout'))
    : isDone
      ? (isFa ? 'مشاهده خلاصه تمرین' : t('View workout summary'))
      : isSubstituted
        ? (isFa ? 'مشاهده تمرین انجام‌شده' : t('View completed workout'))
        : isRest
          ? (reasonTag
              ? (isFa ? 'تغییر دلیل استراحت' : 'Change rest reason')
              : (isFa ? 'انتخاب دلیل استراحت' : 'Choose rest reason'))
          : !isSelectedToday && isSelectedPast && hasPlanned
            ? (isFa ? 'ثبت دستی این تمرین' : t('Log this workout'))
            : !isSelectedToday && hasPlanned
              ? (isFa ? 'مشاهده جزئیات برنامه' : t('View workout plan'))
              : (isFa ? 'شروع تمرین' : t('Start workout'))

  const showSecondary = !isActive && !isWeekComplete
  const secondaryIcon = isRest ? 'dumbbell' : 'more'
  const secondaryLabel = isRest
    ? (isFa ? 'تنظیم تمرین برای این روز' : t('Choose workout'))
    : (isFa ? 'گزینه‌های بیشتر' : t('More options'))

  const isPrimarySolid = isDone || (!isSubstituted && !(isRest && Boolean(reasonTag)))

  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={handlePrimaryClick}
        className={`flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-0 px-5 text-sm font-black transition-all duration-200 active:scale-[0.98] ${
          isPrimarySolid
            ? 'bg-[var(--primary-action)] text-[var(--on-primary)] shadow-sm hover:opacity-90'
            : 'bg-[var(--surface-2)] text-[var(--label)] shadow-2xs hover:bg-[var(--surface-3)]'
        }`}
      >
        <Icon name={primaryIcon} style={{ fontSize: 16 }} />
        <span className="truncate">{primaryLabel}</span>
      </button>

      {showSecondary && (
        <button
          type="button"
          onClick={handleSecondaryClick}
          aria-label={secondaryLabel}
          title={secondaryLabel}
          className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[var(--surface-2)]/90 text-[var(--label)] transition-all duration-150 hover:bg-[var(--surface-3)] active:scale-95 dark:bg-white/[0.06] dark:hover:bg-white/[0.11]"
        >
          <Icon name={secondaryIcon} style={{ fontSize: 17 }} />
        </button>
      )}
    </div>
  )
}
