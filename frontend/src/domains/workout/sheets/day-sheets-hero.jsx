import { fmtDate, fmtDur, exCount } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { logPastWorkoutSheet, workoutDetailSheet } from '@app/sheets.jsx'
import { figureOf } from '@domains/exercises/lib/exercises.js'
import { ExercisePreviewRow } from '@domains/today/index.js'

export default function DayOverrideHero({
  st,
  iso,
  isFa,
  isToday,
  isLogged,
  missed,
  isRestDay,
  pastUnlogged,
  changed,
  stateMeta,
  weeklyDefaultLabel,
  activePlanLabel,
  dayWorkouts,
  lastLogged,
  lastLoggedDurMs,
  lastLoggedExCount,
  effIds,
  totalPlannedExercises,
  isExercisesExpanded,
  setExercisesExpanded,
  exercises,
  fmtCount,
  logIt,
  close,
}) {
  return (
    <div
      className={`relative overflow-hidden mb-3.5 rounded-3xl bg-white/85 dark:bg-white/[0.04] border ${stateMeta.heroBorder} p-4 shadow-xs`}
      style={{ backgroundImage: stateMeta.glowStyle }}
    >
      <div className="flex items-center gap-3">
        <CardIcon name={stateMeta.icon} tone={stateMeta.iconTone} size="md" />
        <div className="min-w-0 grow">
          <div className="flex items-center justify-between gap-2">
            <h3 className="!text-[17px] !font-extrabold tracking-tight text-[var(--label)] !m-0 !leading-tight truncate">
              {fmtDate(iso, true)}
            </h3>
            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold leading-none ${stateMeta.badgeClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${stateMeta.dotClass}`} aria-hidden="true" />
              {stateMeta.badge}
            </span>
          </div>
          <div className="muted small !text-xs text-[var(--label-2)] mt-1 flex items-center flex-wrap gap-1.5 leading-normal">
            <span>
              {t('Weekly plan:')}{' '}
              <strong className="font-bold text-[var(--label)]">{weeklyDefaultLabel}</strong>
            </span>
            {changed && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                · {t('changed for this day')}
              </span>
            )}
          </div>
        </div>
      </div>

      {isLogged && lastLogged && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="min-w-0 mb-3">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {dayWorkouts.length > 1
                ? (isFa ? `${fmtCount(dayWorkouts.length)} جلسه ثبت‌شده در این روز` : `${dayWorkouts.length} workouts logged`)
                : t("Logged workout")}
            </div>
            <div className="text-[14.5px] font-extrabold text-[var(--label)] mt-0.5 leading-snug">
              {lastLogged.name || t("Workout session")}
            </div>
            {(lastLoggedDurMs >= 60000 || lastLoggedExCount > 0) && (
              <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-[var(--label-2)] tabular-nums">
                {lastLoggedDurMs >= 60000 && (
                  <span className="inline-flex items-center gap-1">
                    <Icon name="clock" style={{ fontSize: 12 }} aria-hidden="true" />
                    {fmtDur(lastLoggedDurMs)}
                  </span>
                )}
                {lastLoggedExCount > 0 && <span>· {exCount(lastLoggedExCount)}</span>}
              </div>
            )}
          </div>
          <div className="flex">
            <Button
              variant="primary"
              onClick={() => { close(); workoutDetailSheet(lastLogged) }}
              className="w-full whitespace-nowrap !min-h-[40px] !py-2 !px-3 !text-xs !rounded-xl"
            >
              {t("View report")}
            </Button>
          </div>
        </div>
      )}

      {!isLogged && missed && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="mb-2.5">
            <div className="text-sm font-extrabold text-[var(--label)] truncate">{activePlanLabel}</div>
            <p className="m-0 mt-1 text-xs font-medium text-rose-700/90 dark:text-rose-300/90 leading-relaxed">
              {isFa
                ? 'این جلسه هنوز ثبت نشده؛ اگر انجامش داده‌اید ثبت کنید یا به استراحت تغییر دهید.'
                : 'This planned session has not been logged yet.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" onClick={logIt} className="flex-1 whitespace-nowrap shadow-xs !min-h-[40px] !py-2 !text-xs !rounded-xl">
              {t("Log this workout")}
            </Button>
            {effIds[0] && (
              <Button
                variant="tinted"
                onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
                className="flex-1 whitespace-nowrap !min-h-[40px] !py-2 !text-xs !rounded-xl"
              >
                {t("Edit routine exercises")}
              </Button>
            )}
          </div>
        </div>
      )}

      {!isLogged && !missed && effIds.length > 0 && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <button
            type="button"
            aria-expanded={isExercisesExpanded}
            onClick={() => setExercisesExpanded(open => !open)}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-black/[0.05] dark:border-white/[0.07] bg-white/75 dark:bg-white/[0.04] px-3 py-2 text-start transition-colors hover:bg-white dark:hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <span className="w-8 h-8 rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center flex-none">
              <Icon name="list" size={16} aria-hidden="true" />
            </span>
            <span className="grow min-w-0">
              <span className="block text-xs font-extrabold text-[var(--label)] truncate">
                {isToday
                  ? (isFa ? `حرکات تمرین امروز (${fmtCount(totalPlannedExercises)})` : `Today’s exercises (${totalPlannedExercises})`)
                  : (isFa ? `حرکات برنامه (${fmtCount(totalPlannedExercises)})` : `Planned exercises (${totalPlannedExercises})`)}
              </span>
              <span className="block text-[11px] font-medium text-[var(--label-2)] truncate mt-0.5">
                {activePlanLabel}
              </span>
            </span>
            <Icon name={isExercisesExpanded ? 'chevronUp' : 'chevronDown'} size={16} className="text-[var(--label-3)] shrink-0" aria-hidden="true" />
          </button>
          {isExercisesExpanded && (
            <div className="mt-2.5 flex flex-col gap-2">
              {exercises.map((ex, index) => (
                <ExercisePreviewRow
                  key={`${ex.id}-${index}`}
                  ex={ex}
                  index={index}
                  figure={figureOf(st)}
                  isFa={isFa}
                  unit={st?.unit}
                />
              ))}
              {!exercises.length && (
                <p className="m-0 px-2 py-2 text-xs text-[var(--label-2)]">
                  {t("No exercises found.")}
                </p>
              )}
              <Button
                variant="tinted"
                icon="pencil"
                onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
                className="!w-auto !min-h-[36px] !py-1.5 !px-3 !text-xs !rounded-xl self-start"
              >
                {t("Edit routine exercises")}
              </Button>
            </div>
          )}
        </div>
      )}

      {isRestDay && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <p className="m-0 text-xs font-semibold text-amber-800 dark:text-amber-200 leading-relaxed">
            {changed
              ? (isFa
                  ? 'این روز به‌صورت موقت روی استراحت قرار گرفته است؛ هر زمان خواستید می‌توانید به برنامهٔ هفتگی برگردید.'
                  : 'This day is temporarily set to rest. You can restore the weekly plan anytime.')
              : isToday
                ? (isFa
                    ? 'امروز روز استراحت و ریکاوری عضلات است؛ در صورت تمایل می‌توانید از لیست زیر برنامه انتخاب کنید.'
                    : 'Today is a scheduled rest day. Pick a routine below if you decide to train.')
                : (isFa
                    ? 'این روز طبق برنامه روی استراحت تنظیم شده است. برای برنامه‌ریزی، یک روتین انتخاب کنید.'
                    : 'This day is set to rest. Pick a routine below to schedule one.')}
          </p>
          {pastUnlogged && (
            <Button
              variant="tinted"
              icon="plusCircle"
              onClick={() => { close(); logPastWorkoutSheet({ iso, routineIds: [] }) }}
              className="w-full mt-2.5 !min-h-[40px] !py-2 !text-xs !rounded-xl"
            >
              {t("Log a workout on this day")}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
