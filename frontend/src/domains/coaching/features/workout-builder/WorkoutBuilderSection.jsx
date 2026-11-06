import { useEffect } from 'react'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import PeriodizationHeaderCard from './components/PeriodizationHeaderCard.jsx'
import ExerciseBuilderRow from './components/ExerciseBuilderRow.jsx'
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
    <div className="dossier-section-wrap text-start font-sans">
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

      <div className="coach-card wb-day">
        {/* Days navigation */}
        <div className="wb-days">
          <div className="dossier-rail" role="group" aria-label="جلسه‌های این برنامه">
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
            <div className="wb-day__head">
              <div className="wb-day__titles">
                <h3 className="wb-day__title">{currentDay.title}</h3>
                <p className="wb-day__sub">عضلات هدف: {currentDay.targetMuscles}</p>
              </div>

              <div className="wb-day__actions">
                <button type="button" onClick={onOpenAddExerciseModal} className="wb-add">
                  <Icon name="plus" size={13} />
                  <span>افزودن حرکت</span>
                </button>

                {workoutDays.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveWorkoutDay(activeIdx)}
                    className="wb-icon-btn"
                    title="حذف این جلسه"
                    aria-label={`حذف جلسه ${currentDay.title}`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                )}
              </div>
            </div>

            
            {exercises.length > 0 ? (
              <div className="wb-exercise-list">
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
              <div className="wb-empty-row">
                حرکتی برای این جلسه ثبت نشده است. با «افزودن حرکت» از کاتالوگ حرکات انتخاب کنید.
              </div>
            )}

            <div className="wb-meta">
              <span className="wb-chip">{toPersianDigits(exercises.length)} حرکت</span>
              <span className="wb-chip">مجموع {toPersianDigits(totalSets)} ست</span>
              {cautionCount > 0 && (
                <span className="wb-chip is-amber">
                  {toPersianDigits(cautionCount)} ملاحظه بیومکانیک
                </span>
              )}
            </div>

            {onOpenMuscleAnalytics && (
              <button
                type="button"
                onClick={onOpenMuscleAnalytics}
                className="dossier-strip"
                title="بار حجم تمرین روی عضلات را در بخش آنالیز ببینید"
              >
                <Icon name="chartLine" size={14} className="shrink-0 text-[var(--label-3)]" />
                <span>آنالیز و بالانس عضلانی این برنامه</span>
                <Icon name="chevronLeft" size={14} className="ms-auto shrink-0 text-[var(--label-3)]" />
              </button>
            )}
          </div>
        ) : (
          <div className="wb-empty">
            <span className="wb-empty__icon" aria-hidden="true">
              <Icon name="dumbbell" size={22} />
            </span>
            <h4 className="wb-empty__title">هنوز جلسه‌ای برای این شاگرد طراحی نشده است</h4>
            <p className="wb-empty__text">
              یک جلسه جدید بسازید یا از الگوهای استاندارد (PPL، بالاتنه/پایین‌تنه) شروع کنید.
            </p>
            <div className="wb-empty__actions">
              <button type="button" onClick={onAddWorkoutDay} className="wb-add">
                <Icon name="plus" size={13} />
                <span>ایجاد اولین جلسه</span>
              </button>
              <Button variant="tinted" icon="sparkles" onClick={onOpenTemplateModal}>
                الگوهای آماده
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
