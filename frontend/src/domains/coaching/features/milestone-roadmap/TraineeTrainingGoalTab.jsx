import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

export default function TraineeTrainingGoalTab({
  reduce,
  EASE,
  tile,
  pickerField,
  numField,
  TRAINING_PHASES,
  MUSCLE_GROUPS,
  workoutDaysPerWeek,
  setWorkoutDaysPerWeek,
  trainingPhase,
  setTrainingPhase,
  targetRpe,
  setTargetRpe,
  priorityMuscle,
  setPriorityMuscle,
  benchPressTarget,
  setBenchPressTarget,
  squatTarget,
  setSquatTarget,
  deadliftTarget,
  setDeadliftTarget,
}) {
  return (
    <motion.div
      key="training"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
        <div className={tile}>
          <label htmlFor="goal-workout-days" className="text-[10.5px] font-extrabold text-[var(--label-3)]">جلسات تمرین در هفته</label>
          <select
            id="goal-workout-days"
            value={workoutDaysPerWeek}
            onChange={e => setWorkoutDaysPerWeek(Number(e.target.value))}
            className={pickerField}
          >
            <option value="2">۲ جلسه در هفته</option>
            <option value="3">۳ جلسه در هفته</option>
            <option value="4">۴ جلسه در هفته (استاندارد)</option>
            <option value="5">۵ جلسه در هفته (پیشرفته)</option>
            <option value="6">۶ جلسه در هفته (حرفه‌ای)</option>
          </select>
        </div>

        <div className={tile}>
          <label htmlFor="goal-training-phase" className="text-[10.5px] font-extrabold text-[var(--label-3)]">فاز فیزیولوژیک تمرینی</label>
          <select
            id="goal-training-phase"
            value={trainingPhase}
            onChange={e => setTrainingPhase(e.target.value)}
            className={pickerField}
          >
            {TRAINING_PHASES.map(ph => (
              <option key={ph.id} value={ph.id}>{ph.label}</option>
            ))}
          </select>
        </div>

        <div className={tile}>
          <label htmlFor="goal-rpe" className="text-[10.5px] font-extrabold text-[var(--label-3)]">میانگین شدت هدف (RPE)</label>
          <span className="flex items-baseline gap-1">
            <input
              id="goal-rpe"
              type="number"
              step="0.5"
              value={targetRpe}
              onChange={e => setTargetRpe(Number(e.target.value))}
              className={`${numField} px-1.5 text-center`}
            />
            <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">RPE</span>
          </span>
        </div>

        <div className={tile}>
          <label htmlFor="goal-priority-muscle" className="text-[10.5px] font-extrabold text-[var(--label-3)]">عضله با اولویت تمرکز</label>
          <select
            id="goal-priority-muscle"
            value={priorityMuscle}
            onChange={e => setPriorityMuscle(e.target.value)}
            className={pickerField}
          >
            {MUSCLE_GROUPS.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5">
        <span className="flex items-start gap-1.5 text-[11.5px] font-black leading-5 text-[var(--label)]">
          <Icon name="dumbbell" size={14} className="mt-0.5 shrink-0 text-[var(--amber)]" />
          اهداف رکوردی توان بیشینه (Target 1RM Bench / Squat / Deadlift):
        </span>
        <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor="goal-1rm-bench" className="text-[10px] font-bold text-[var(--label-3)]">پرس سینه هالتر (1RM):</label>
            <span className="flex items-baseline gap-1">
              <input
                id="goal-1rm-bench"
                type="number"
                value={benchPressTarget}
                onChange={e => setBenchPressTarget(Number(e.target.value))}
                className={numField}
              />
              <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)]">kg</span>
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor="goal-1rm-squat" className="text-[10px] font-bold text-[var(--label-3)]">اسکوات پا هالتر (1RM):</label>
            <span className="flex items-baseline gap-1">
              <input
                id="goal-1rm-squat"
                type="number"
                value={squatTarget}
                onChange={e => setSquatTarget(Number(e.target.value))}
                className={numField}
              />
              <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)]">kg</span>
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor="goal-1rm-deadlift" className="text-[10px] font-bold text-[var(--label-3)]">ددلیفت کلاسیک (1RM):</label>
            <span className="flex items-baseline gap-1">
              <input
                id="goal-1rm-deadlift"
                type="number"
                value={deadliftTarget}
                onChange={e => setDeadliftTarget(Number(e.target.value))}
                className={numField}
              />
              <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)]">kg</span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
