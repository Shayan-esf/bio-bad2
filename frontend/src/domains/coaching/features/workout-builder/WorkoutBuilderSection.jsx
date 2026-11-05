import { useEffect } from 'react'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import PeriodizationHeaderCard from './components/PeriodizationHeaderCard.jsx'
import ExerciseBuilderRow, {
  BUILDER_GRID,
  BUILDER_GRID_LABELS,
} from './components/ExerciseBuilderRow.jsx'
import OneRmLoadSheet from './components/OneRmLoadSheet.jsx'
import BiomechanicCautionSheet from './components/BiomechanicCautionSheet.jsx'
import {
  detectContraindication,
  estimateOneRmBase,
} from './lib/workout-builder-helpers.js'

export { PERIODIZATION_PHASES } from './constants/periodization.js'

const CAUTION_CUE = 'ملاحظه مربی: با وزنه سبک و تمرکز بر قوس ایمن اجرا شود'

export default function WorkoutBuilderSection({
  selectedTrainee,
  activeDayIdx,
  setActiveDayIdx,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
  onAddWorkoutDay,
  onRemoveWorkoutDay,
  onOpenAddExerciseModal,
  onUpdateExerciseField,
  onRemoveExercise,
  onUpdatePlanField,
  onOpenMuscleAnalytics,
}) {
  const openSheet = useUI(s => s.openSheet)

  const workoutDays = selectedTrainee?.workoutDays || []
  const activeIdx = workoutDays[activeDayIdx] ? activeDayIdx : 0
  const currentDay = workoutDays[activeIdx]

  // Edits always write to the day the hook thinks is open (plan-actions.js reads
  // activeDayIdx), so an out-of-range index — after the last day was removed, say —
  // has to be corrected before the first row is rendered.
  useEffect(() => {
    if (workoutDays.length > 0 && !workoutDays[activeDayIdx]) setActiveDayIdx(0)
  }, [workoutDays, activeDayIdx, setActiveDayIdx])

  const selectedPhaseKey = selectedTrainee?.periodizationPhase || 'hypertrophy'
  const currentWeek = Number(selectedTrainee?.planWeek) || 4
  const totalWeeks = Number(selectedTrainee?.planTotalWeeks) || 6
  const isDeloadRecommended = currentWeek >= 5 && selectedPhaseKey !== 'deload'

  const openLoadCalculator = calc =>
    openSheet(close => (
      <OneRmLoadSheet
        calc={calc}
        close={close}
        onApply={(pct, kg) => onUpdateExerciseField(calc.exId, 'load', `${kg}kg (${pct}% 1RM)`)}
      />
    ), { kind: 'sheet' })

  const openCaution = caution =>
    openSheet(close => (
      <BiomechanicCautionSheet
        caution={caution}
        traineeNotes={selectedTrainee?.notes}
        close={close}
        onAddCue={() => onUpdateExerciseField(caution.exId, 'cue', CAUTION_CUE)}
      />
    ), { kind: 'sheet' })

  const handleToggleSuperset = ex => {
    const groupKey = 'A'
    if (ex.supersetGroup === groupKey) {
      onUpdateExerciseField(ex.id, 'supersetGroup', null)
      onUpdateExerciseField(ex.id, 'supersetOrder', null)
      onUpdateExerciseField(ex.id, 'setType', 'normal')
      return
    }
    onUpdateExerciseField(ex.id, 'supersetGroup', groupKey)
    onUpdateExerciseField(ex.id, 'supersetOrder', ex.supersetOrder || '1')
    onUpdateExerciseField(ex.id, 'setType', 'superset')
    if (!ex.interExerciseRestSec) onUpdateExerciseField(ex.id, 'interExerciseRestSec', 10)
    if (!ex.interRoundRestSec) onUpdateExerciseField(ex.id, 'interRoundRestSec', 90)
  }

  const handleApplySetScheme = (exId, scheme) => {
    onUpdateExerciseField(exId, 'sets', scheme.sets)
    onUpdateExerciseField(exId, 'reps', scheme.reps)
    onUpdateExerciseField(exId, 'setScheme', scheme.display)
  }

  const exercises = currentDay?.exercises || []
  const totalSets = exercises.reduce((sum, ex) => sum + (Number(ex.sets) || 0), 0)
  const cautionCount = exercises.filter(ex => detectContraindication(ex.name, selectedTrainee?.notes)).length

  return (
    <div className="space-y-4 text-start font-sans">
      <PeriodizationHeaderCard
        selectedTrainee={selectedTrainee}
        selectedPhaseKey={selectedPhaseKey}
        onSelectPhase={key => onUpdatePlanField?.('periodizationPhase', key)}
        currentWeek={currentWeek}
        totalWeeks={totalWeeks}
        onChangeWeek={week =>
          onUpdatePlanField?.('planWeek', Math.min(Math.max(1, week), totalWeeks))
        }
        onChangeTotalWeeks={weeks =>
          onUpdatePlanField?.('planTotalWeeks', Math.min(Math.max(1, weeks), 12))
        }
        onPlanFieldChange={(field, value) => onUpdatePlanField?.(field, value)}
        isDeloadRecommended={isDeloadRecommended}
        onOpenTemplateModal={onOpenTemplateModal}
        onSaveTemplate={onSaveTemplate}
        onSendPlan={onSendPlan}
      />

      <div className="space-y-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-xs sm:p-5">
        {/* Days navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sep)] pb-3">
          <div className="dossier-nav" role="group" aria-label="جلسه‌های این برنامه">
            {workoutDays.map((day, idx) => (
              <button
                key={day.dayId || idx}
                type="button"
                onClick={() => setActiveDayIdx(idx)}
                aria-current={activeIdx === idx ? 'page' : undefined}
                className={`dossier-chip${activeIdx === idx ? ' is-active' : ''}`}
              >
                <span>{day.title}</span>
                <span className="text-[10px] font-black text-[var(--label-3)]">
                  {toPersianDigits((day.exercises || []).length)}
                </span>
              </button>
            ))}

            <button type="button" onClick={onAddWorkoutDay} className="dossier-chip">
              <Icon name="plus" size={13} />
              <span>جلسه جدید</span>
            </button>
          </div>
        </div>

        {currentDay ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-extrabold text-[var(--label)]">{currentDay.title}</h3>
                <p className="m-0 mt-0.5 text-xs text-[var(--label-3)]">
                  عضلات هدف: {currentDay.targetMuscles}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold text-[var(--label-2)]">
                  <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1">
                    {toPersianDigits(exercises.length)} حرکت
                  </span>
                  <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1">
                    مجموع {toPersianDigits(totalSets)} ست
                  </span>
                  {cautionCount > 0 && (
                    <span className="rounded-lg border border-[color-mix(in_oklab,var(--amber)_28%,transparent)] bg-[color-mix(in_oklab,var(--amber)_10%,transparent)] px-2 py-1 text-[var(--amber)]">
                      {toPersianDigits(cautionCount)} ملاحظه بیومکانیک
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAddExerciseModal}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-amber-500"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن حرکت</span>
                </button>

                {workoutDays.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveWorkoutDay(activeIdx)}
                    className="cursor-pointer rounded-xl border border-[var(--sep)] p-2 text-[var(--label-3)] transition-colors hover:text-rose-500"
                    title="حذف این جلسه"
                    aria-label={`حذف جلسه ${currentDay.title}`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Column labels — desktop only; the mobile cells carry their own labels */}
            <div
              className={`${BUILDER_GRID} hidden rounded-xl bg-[var(--surface-2)] px-2 py-2 text-[10.5px] font-bold text-[var(--label-3)] md:grid`}
            >
              {BUILDER_GRID_LABELS.map((label, i) => (
                <div key={i} className={i === 0 ? 'text-start' : 'text-center'}>
                  {label}
                </div>
              ))}
            </div>

            {exercises.length > 0 ? (
              <div className="space-y-2 md:space-y-0">
                {exercises.map(ex => {
                  const catEx = EXIDX[ex.id]
                  return (
                    <ExerciseBuilderRow
                      key={ex.id}
                      ex={ex}
                      catEx={catEx}
                      contraindication={detectContraindication(ex.name, selectedTrainee?.notes)}
                      isSuperset={!!ex.supersetGroup || ex.setType === 'superset'}
                      baseOneRm={estimateOneRmBase(ex.name)}
                      onUpdateField={onUpdateExerciseField}
                      onApplySetScheme={handleApplySetScheme}
                      onToggleSuperset={handleToggleSuperset}
                      onRemove={onRemoveExercise}
                      onOpenLoadCalculator={openLoadCalculator}
                      onOpenCaution={openCaution}
                    />
                  )
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 p-6 text-center text-xs text-[var(--label-3)]">
                حرکتی برای این جلسه ثبت نشده است. با «افزودن حرکت» از کاتالوگ حرکات انتخاب کنید.
              </div>
            )}

            {onOpenMuscleAnalytics && (
              <button
                type="button"
                onClick={onOpenMuscleAnalytics}
                className="dossier-strip"
                title="بار حجم تمرین روی عضلات را در بخش آنالیز ببینید"
              >
                <Icon name="activity" size={14} className="shrink-0 text-[var(--label-3)]" />
                <span>آنالیز و بالانس عضلانی این برنامه</span>
                <Icon name="chevronLeft" size={14} className="ms-auto shrink-0 text-[var(--label-3)]" />
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[color-mix(in_oklab,var(--amber)_12%,transparent)] text-[var(--amber)]">
              <Icon name="dumbbell" size={22} />
            </div>
            <h4 className="m-0 text-sm font-extrabold text-[var(--label)]">
              هنوز جلسه‌ای برای این شاگرد طراحی نشده است
            </h4>
            <p className="mx-auto max-w-sm text-xs text-[var(--label-3)]">
              یک جلسه جدید بسازید یا از الگوهای استاندارد (PPL، بالاتنه/پایین‌تنه) شروع کنید.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={onAddWorkoutDay}
                className="dossier-cta cursor-pointer"
              >
                <Icon name="plus" size={13} />
                <span>ایجاد اولین جلسه</span>
              </button>
              <button
                type="button"
                onClick={onOpenTemplateModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 py-1.5 text-xs font-bold text-[var(--label)]"
              >
                <Icon name="sparkles" size={13} className="text-[var(--amber)]" />
                <span>الگوهای آماده</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
