import { t } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import '@shared/ui/card-header.css'
import { getRestReasonMeta } from './RestReasonSheet.jsx'

import { parseRoutineTitle } from '../lib/parse-routine-title.js'

export default function HeroHeader({
  isFa,
  isActive,
  isDone,
  hasPlanned,
  isSubstituted,
  isWeekComplete,
  todayName,
  isSelectedToday = true,
  isSelectedPast = false,
  isSelectedFrozen = false,
  isOffRoutineDone = false,
  substitutedForDayLabel = '',
  isOverridden = false,
  reasonTag = null,
  iconName = null,
  tone = 'blue',
}) {
  const reason = getRestReasonMeta(reasonTag)
  const { sessionLabel, title: cleanTitle } = parseRoutineTitle(todayName, isFa)

  const heading = isWeekComplete
    ? (t("All sessions this week completed"))
    : reason && !isDone && !isActive && !isSubstituted
      ? (isFa ? `استراحت · ${reason.fa}` : `Rest · ${reason.en}`)
      : cleanTitle || (
          isDone
            ? (isFa
                ? (isSelectedToday ? 'تمرین امروز انجام شد' : 'تمرین تکمیل‌شده')
                : (isSelectedToday ? t("Today's Workout") : t('Completed workout')))
            : isSubstituted
              ? (t("Substituted Session"))
              : (t("Rest day"))
        )

  const eyebrow = isWeekComplete
    ? (t("Week complete"))
    : isActive
      ? (t("In progress"))
      : isDone
        ? (isOffRoutineDone
            ? (isFa
                ? (substitutedForDayLabel ? `جایگزین ${substitutedForDayLabel}` : 'جایگزین')
                : (substitutedForDayLabel ? `For ${substitutedForDayLabel}` : 'Off-routine'))
            : (t("Completed")))
        : isSubstituted
          ? (t("Substituted"))
          : reason
            ? (t("Excused rest"))
            : isSelectedFrozen && hasPlanned
              ? (t("Frozen"))
              : isSelectedPast && hasPlanned
                ? (t("Missed"))
                : hasPlanned
                  ? (isOverridden
                      ? (t("Rescheduled"))
                      : (sessionLabel || (isFa ? (isSelectedToday ? 'برنامهٔ امروز' : 'برنامهٔ تمرین') : (isSelectedToday ? "TODAY'S ROUTINE" : 'PLANNED ROUTINE'))))
                  : null

  const headerTone = tone === 'emerald' ? 'mint' : tone

  return (
    <div className="mb-3 text-start">
      <div className="card-header-core !mb-0 !justify-start" data-tone={headerTone}>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {!hasPlanned && !isActive && !isDone && !isSubstituted && !isWeekComplete && (
            <span className="card-header-squircle" aria-hidden="true">
              <IllustratedIcon
                name={
                  reason?.icon
                    ? reason.icon
                    : !iconName || iconName === 'calendar'
                      ? 'dumbbell'
                      : iconName === 'batteryCharging' && headerTone === 'slate'
                        ? 'restBatterySlate'
                        : iconName
                }
                size={28}
                className="card-header-glyph"
              />
            </span>
          )}
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <span className={`workout-hero-eyebrow ${!isFa ? 'uppercase' : ''}`}>
                {eyebrow}
              </span>
            )}
            <h3 title={todayName || undefined} className="workout-hero-title min-w-0">
              {heading}
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}
