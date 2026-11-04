import { motion, AnimatePresence } from 'framer-motion'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import ExercisePreviewRow from './ExercisePreviewRow.jsx'

export default function PlannedWorkoutOverview({
  isFa,
  exercises,
  focusMuscles,
  plannedExCount,
  totalPlannedSets,
  estimatedWorkoutMinutes,
  stateTheme,
  routine,
  todayRoutines,
  nav,
  figure,
  expanded,
  setExpanded,
  unit,
}) {
  return (
    <div className="mb-4 flex flex-col">
      {/* 1. Glance Metrics Row: Harmonious 3-Column Grid */}
      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 mb-2.5 shadow-2xs">
        {/* Exercises Count */}
        <div className="flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
            <Icon name="dumbbell" style={{ fontSize: 11 }} className="text-indigo-500" />
            <span>{isFa ? 'حرکات' : t('Exercises')}</span>
          </span>
          <span className="text-[13px] sm:text-sm font-black text-[var(--label)] tabular-nums">
            {isFa ? `${toPersianDigits(plannedExCount)} حرکت` : `${plannedExCount} ex`}
          </span>
        </div>

        {/* Target Sets Count */}
        <div className="flex flex-col items-center justify-center text-center border-x border-black/5 dark:border-white/5">
          <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
            <Icon name="flame" style={{ fontSize: 11 }} className="text-amber-500" />
            <span>{isFa ? 'ست‌های هدف' : t('Sets')}</span>
          </span>
          <span className="text-[13px] sm:text-sm font-black text-[var(--label)] tabular-nums">
            {isFa ? `${toPersianDigits(totalPlannedSets)} ست` : `${totalPlannedSets} sets`}
          </span>
        </div>

        {/* Est Duration */}
        <div className="flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
            <Icon name="clock" style={{ fontSize: 11 }} className="text-blue-500" />
            <span>{isFa ? 'مدت تخمینی' : t('Est. Time')}</span>
          </span>
          <span className="text-[13px] sm:text-sm font-black text-blue-600 dark:text-blue-400 tabular-nums">
            {isFa ? `~${toPersianDigits(estimatedWorkoutMinutes)} دقیقه` : `~${estimatedWorkoutMinutes}m`}
          </span>
        </div>
      </div>

      {/* 2. Target Muscles Strip (hidden on mobile to keep the card calm) */}
      {focusMuscles.length > 0 && (
        <div className="hidden sm:flex items-center gap-1.5 flex-wrap mb-2.5 px-0.5">
          <span className="text-[10.5px] font-bold text-[var(--label-3)] shrink-0">
            {isFa ? 'عضلات هدف:' : t('Target muscles:')}
          </span>
          {focusMuscles.map((muscle, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] sm:text-[10.5px] font-bold text-[var(--label-2)] border border-black/5 dark:border-white/5 shadow-2xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
              <span>{muscle}</span>
            </span>
          ))}
        </div>
      )}

      {/* 3. Interactive Routine Preview Toggle Button */}
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between py-2 px-3 rounded-xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer select-none group"
      >
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Icon name="list" style={{ fontSize: 11 }} />
          </div>
          <span className="group-hover:text-[var(--label)]">
            {expanded
              ? (isFa ? 'بستن لیست حرکات و گیف‌ها' : t('Hide exercises'))
              : (isFa ? 'مشاهده حرکات و گیف‌ها' : t('View exercises & GIFs'))}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-3)] group-hover:text-[var(--label-2)]">
          <span className="tabular-nums font-bold text-blue-600 dark:text-blue-400">
            {isFa ? `${toPersianDigits(exercises.length)} حرکت` : `${exercises.length} ex`}
          </span>
          <Icon name={expanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
        </div>
      </button>

      {/* 4. Expandable Exercises List */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden pt-2.5"
          >
            <div className="flex flex-col gap-2.5">
              {/* Form & Media Guide Instruction */}
              <div className="p-2.5 rounded-xl bg-blue-500/[0.06] border border-blue-500/15 flex items-center gap-2 text-[11px] text-blue-700 dark:text-blue-300">
                <Icon name="info" style={{ fontSize: 13 }} className="shrink-0 text-blue-500" />
                <span>
                  {isFa
                    ? 'برای مشاهده گیف تمام‌صفحه، راهنمای فرم، رکوردها و نحوه اجرا، روی هر حرکت ضربه بزنید.'
                    : t('Tap any exercise to view fullscreen video, form guide, records and technique.')}
                </span>
              </div>

              {/* Detailed Exercise Cards List with Animated GIFs */}
              <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto no-scrollbar pr-0.5">
                {exercises.length > 0 ? (
                  exercises.map((ex, idx) => (
                    <ExercisePreviewRow
                      key={`${ex.id}-${idx}`}
                      ex={ex}
                      index={idx}
                      figure={figure}
                      isFa={isFa}
                      unit={unit}
                    />
                  ))
                ) : (
                  <p className="text-xs text-[var(--label-3)] text-center py-4 m-0">
                    {isFa ? 'حرکتی در این روتین ثبت نشده است.' : t('No exercises found.')}
                  </p>
                )}
              </div>

              {/* C. Routine Footer Actions */}
              {(routine || todayRoutines[0]) && (
                <div className="pt-1 flex items-center justify-between gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => nav('/plan/r/' + (routine?.id || todayRoutines[0]?.id))}
                    className={`text-[11px] font-bold ${stateTheme.accentText} hover:underline cursor-pointer bg-transparent border-0 inline-flex items-center gap-1`}
                  >
                    <Icon name="pencil" style={{ fontSize: 11 }} />
                    <span>{isFa ? 'ویرایش حرکات روتین در بخش برنامه ↗' : t('Edit routine in plan ↗')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="text-[11px] font-semibold text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer bg-transparent border-0"
                  >
                    {isFa ? 'بستن' : t('Close')}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
