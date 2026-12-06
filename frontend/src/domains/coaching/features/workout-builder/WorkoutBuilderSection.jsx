import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useUI } from '@store/ui/useUI.js'
import { oneRepMaxSheet } from '@domains/workout/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { PERIODIZATION_PHASES } from './constants/periodization.js'
import PeriodizationHeaderCard from './components/PeriodizationHeaderCard.jsx'
import ExerciseBuilderRow from './components/ExerciseBuilderRow.jsx'
import OneRmLoadSheet from './components/OneRmLoadSheet.jsx'
import BiomechanicCautionSheet from './components/BiomechanicCautionSheet.jsx'
import SendPlanReviewSheet from './components/SendPlanReviewSheet.jsx'
import CopyPlanToTraineeSheet from './components/CopyPlanToTraineeSheet.jsx'
import {
  detectContraindication,
  estimateOneRmBase,
} from './lib/workout-builder-helpers.js'

export { PERIODIZATION_PHASES }

const CAUTION_CUE = 'ملاحظه مربی: با وزنه سبک و تمرکز بر قوس ایمن اجرا شود'

export default function WorkoutBuilderSection({
  selectedTrainee,
  otherTrainees = [],
  isPlanUnsaved = false,
  activeDayIdx,
  setActiveDayIdx,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
  onAddWorkoutDay,
  onDuplicateWorkoutDay,
  onCopyPlanToTrainees,
  onRemoveWorkoutDay,
  onOpenAddExerciseModal,
  onUpdateExerciseField,
  onRemoveExercise,
  onUpdatePlanField,
  onOpenMuscleAnalytics,
}) {
  const openSheet = useUI(s => s.openSheet)
  const reduce = useReducedMotion()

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

  const planExercises = workoutDays.flatMap(day => day.exercises || [])
  const planExerciseCount = planExercises.length
  const planSetCount = planExercises.reduce((sum, ex) => sum + (Number(ex.sets) || 0), 0)
  const planCautionCount = planExercises.filter(ex =>
    detectContraindication(ex.name, selectedTrainee?.notes)
  ).length
  const activePhase = PERIODIZATION_PHASES[selectedPhaseKey] || PERIODIZATION_PHASES.hypertrophy

  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'
  const dayChipClass = active =>
    `inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-black transition-colors ${focusRing} ${
      active
        ? 'border-[var(--amber)] bg-[var(--surface)] text-[var(--label)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] active:bg-[var(--surface-3)]'
    }`
  const rowVariants = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 8 },
    show: i => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : 0.22,
        delay: reduce ? 0 : Math.min(i, 6) * 0.035,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
    exit: { opacity: 0, y: -4, transition: { duration: reduce ? 0 : 0.16 } },
  }

  const openCopyToTrainee = () =>
    openSheet(
      close => (
        <CopyPlanToTraineeSheet
          sourceTraineeName={selectedTrainee?.name}
          dayCount={workoutDays.length}
          trainees={otherTrainees}
          onCopy={onCopyPlanToTrainees}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

  const openSendReview = () =>
    openSheet(
      close => (
        <SendPlanReviewSheet
          traineeName={selectedTrainee?.name}
          phase={activePhase}
          currentWeek={currentWeek}
          totalWeeks={totalWeeks}
          days={workoutDays}
          exerciseCount={planExerciseCount}
          setCount={planSetCount}
          cautionCount={planCautionCount}
          planName={(selectedTrainee?.currentPlanName || '').trim()}
          split={selectedTrainee?.split || ''}
          onConfirm={() => {
            onSendPlan?.()
            close()
          }}
          close={close}
        />
      ),
      { kind: 'sheet' }
    )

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
        onCopyPlanToTrainee={
          onCopyPlanToTrainees && otherTrainees.length > 0 && workoutDays.length > 0
            ? openCopyToTrainee
            : undefined
        }
        isPlanUnsaved={isPlanUnsaved}
        onOpenCalculator={() => oneRepMaxSheet({ exerciseName: currentDay?.exercises?.[0]?.name || '' })}
        onSendPlan={openSendReview}
        planCautionCount={planCautionCount}
      />

      <DossierCard
        icon="dumbbell"
        tone="amber"
        delay={0.04}
        title={currentDay ? currentDay.title : 'ساختار برنامه تمرینی'}
        subtitle={
          currentDay
            ? `عضلات هدف: ${currentDay.targetMuscles}`
            : 'جلسات، حرکات، ست و تکرار برنامه را بسازید و برای شاگرد ارسال کنید.'
        }
        status={
          currentDay && workoutDays.length > 1 ? (
            <StatusPill>
              جلسه {toPersianDigits(activeIdx + 1)} از {toPersianDigits(workoutDays.length)}
            </StatusPill>
          ) : null
        }
        actions={
          currentDay ? (
            <div className="flex w-full items-center gap-2 min-[480px]:w-auto">
              <motion.button
                type="button"
                onClick={onOpenAddExerciseModal}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-3.5 text-[12.5px] font-black text-[#20160a] shadow-[0_10px_24px_-18px_rgba(0,0,0,0.6)] transition-[filter] active:brightness-95 min-[480px]:flex-none ${focusRing}`}
              >
                <Icon name="plus" size={13} />
                <span>افزودن حرکت</span>
              </motion.button>

              {onDuplicateWorkoutDay && (
                <motion.button
                  type="button"
                  onClick={() => onDuplicateWorkoutDay(activeIdx)}
                  whileTap={reduce ? undefined : { scale: 0.94 }}
                  className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11.5px] font-black text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:bg-[var(--surface-3)] ${focusRing}`}
                  title="کپی این روز تمرینی"
                  aria-label={`کپی جلسه ${currentDay.title}`}
                >
                  <Icon name="copy" size={14} />
                  <span className="hidden min-[420px]:inline">کپی این روز</span>
                </motion.button>
              )}

              {workoutDays.length > 1 && (
                <motion.button
                  type="button"
                  onClick={() => onRemoveWorkoutDay(activeIdx)}
                  whileTap={reduce ? undefined : { scale: 0.92 }}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-transparent text-[var(--label-3)] active:bg-[var(--surface-2)] ${focusRing}`}
                  title="حذف این جلسه"
                  aria-label={`حذف جلسه ${currentDay.title}`}
                >
                  <Icon name="trash" size={15} />
                </motion.button>
              )}
            </div>
          ) : null
        }
      >
        {/* Days navigation */}
        {workoutDays.length > 0 && (
          <div className="border-b border-[var(--sep)] pb-2.5">
            <div className="dossier-rail" role="group" aria-label="جلسه‌های این برنامه">
              {workoutDays.map((day, idx) => (
                <motion.button
                  key={day.dayId || idx}
                  type="button"
                  onClick={() => setActiveDayIdx(idx)}
                  aria-current={activeIdx === idx ? 'page' : undefined}
                  whileTap={reduce ? undefined : { scale: 0.95 }}
                  animate={reduce ? undefined : { scale: activeIdx === idx ? 1.03 : 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className={dayChipClass(activeIdx === idx)}
                  style={
                    activeIdx === idx
                      ? {
                          background: 'color-mix(in srgb, var(--amber) 14%, var(--surface))',
                          borderColor: 'color-mix(in srgb, var(--amber) 50%, var(--sep))',
                        }
                      : undefined
                  }
                >
                  <span>{day.title}</span>
                  <span
                    className={`grid h-4 min-w-4 place-items-center rounded-md px-1 text-[10px] font-black ${
                      activeIdx === idx
                        ? 'bg-[var(--amber)] text-[#20160a]'
                        : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                    }`}
                  >
                    {toPersianDigits((day.exercises || []).length)}
                  </span>
                </motion.button>
              ))}

              <motion.button
                type="button"
                onClick={onAddWorkoutDay}
                whileTap={reduce ? undefined : { scale: 0.95 }}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-[var(--sep)] bg-transparent px-3 text-[12px] font-black text-[var(--label-2)] active:bg-[var(--surface-2)] ${focusRing}`}
              >
                <Icon name="plus" size={13} />
                <span>جلسه جدید</span>
              </motion.button>
            </div>
          </div>
        )}

        {currentDay ? (
          <motion.div
            key={currentDay.dayId || activeIdx}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-w-0 flex-col gap-3"
          >
            {exercises.length > 0 ? (
              <div className="flex flex-col gap-2 min-[768px]:gap-0">
                <AnimatePresence initial={false}>
                  {exercises.map((ex, idx) => {
                    const catEx = EXIDX[ex.id]
                    return (
                      <motion.div
                        key={ex.id}
                        custom={idx}
                        variants={rowVariants}
                        initial="hidden"
                        animate="show"
                        exit="exit"
                      >
                        <ExerciseBuilderRow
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
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reduce ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-3.5 py-5 text-center text-[11.5px] font-bold leading-7 text-[var(--label-3)]"
              >
                حرکتی برای این جلسه ثبت نشده است. با «افزودن حرکت» از کاتالوگ حرکات انتخاب کنید.
              </motion.div>
            )}

            <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={exercises.length}
                    initial={reduce ? false : { y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduce ? undefined : { y: -8, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.18 }}
                  >
                    {toPersianDigits(exercises.length)}
                  </motion.span>
                </AnimatePresence>
                حرکت
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1">
                مجموع {toPersianDigits(totalSets)} ست
              </span>
              {cautionCount > 0 && (
                <motion.span
                  initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--amber)] bg-[var(--amber)]/10 px-2 py-1 text-[var(--amber)]"
                >
                  <Icon name="alertTriangle" size={11} />
                  {toPersianDigits(cautionCount)} ملاحظه بیومکانیک
                </motion.span>
              )}
            </div>

            {onOpenMuscleAnalytics && (
              <motion.button
                type="button"
                onClick={onOpenMuscleAnalytics}
                whileTap={reduce ? undefined : { scale: 0.99 }}
                className={`dossier-strip min-h-11 px-3 ${focusRing}`}
                title="بار حجم تمرین روی عضلات را در بخش آنالیز ببینید"
              >
                <Icon name="chartLine" size={14} className="shrink-0 text-[var(--label-3)]" />
                <span>آنالیز و بالانس عضلانی این برنامه</span>
                <Icon name="chevronLeft" size={14} className="ms-auto shrink-0 text-[var(--label-3)]" />
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-7 text-center"
          >
            <motion.span
              aria-hidden="true"
              initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={
                reduce ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 18, delay: 0.08 }
              }
              className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--amber)]/12 text-[var(--amber)]"
            >
              <Icon name="dumbbell" size={22} />
            </motion.span>
            <h4 className="m-0 text-[13.5px] font-black text-[var(--label)]">
              هنوز جلسه‌ای برای این شاگرد طراحی نشده است
            </h4>
            <p className="m-0 max-w-[320px] text-[11.5px] font-semibold leading-7 text-[var(--label-3)]">
              یک جلسه جدید بسازید یا از الگوهای استاندارد (PPL، بالاتنه/پایین‌تنه) شروع کنید.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <motion.button
                type="button"
                onClick={onAddWorkoutDay}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-3.5 text-[12.5px] font-black text-[#20160a] ${focusRing}`}
              >
                <Icon name="plus" size={13} />
                <span>ایجاد اولین جلسه</span>
              </motion.button>
              <Button variant="tinted" icon="sparkles" onClick={onOpenTemplateModal}>
                الگوهای آماده
              </Button>
            </div>
          </motion.div>
        )}
      </DossierCard>
    </div>
  )
}
