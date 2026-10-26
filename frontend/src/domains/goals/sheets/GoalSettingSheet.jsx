import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import { lastBW } from '../../../lib/history/history.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../lib/i18n/format.js'
import {
  DEFAULT_GOALS,
  GOAL_TYPES,
  WEEKLY_PACE_OPTIONS,
  generateMilestones,
  buildSyncedGoals,
} from '../../../lib/goals/goals-model.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function GoalSettingSheet({ close }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const currentBw = lastBW(S)
  const curWeight = currentBw ? Number(currentBw.w) : 75
  const initialGoals = S?.goals || DEFAULT_GOALS

  // Form State: Tabs
  const [tab, setTab] = useState('macro') // 'macro' | 'habits' | 'strength' | 'measurements' | 'milestones'
  const [goalType, setGoalType] = useState(initialGoals.type || 'fat_loss')
  const [startWeight, setStartWeight] = useState(
    initialGoals.startWeightKg != null ? initialGoals.startWeightKg : curWeight
  )
  const [targetWeight, setTargetWeight] = useState(
    initialGoals.targetWeightKg != null
      ? initialGoals.targetWeightKg
      : (S?.targetW ? S.targetW : (goalType === 'fat_loss' ? Math.round(curWeight - 5) : Math.round(curWeight + 4)))
  )
  const [weeklyPace, setWeeklyPace] = useState(initialGoals.weeklyPaceKg || 0.5)

  // Habits State
  const [workoutDays, setWorkoutDays] = useState(initialGoals.habits?.workoutDaysPerWeek || 4)
  const [waterMl, setWaterMl] = useState(initialGoals.habits?.dailyWaterMl || Math.round(curWeight * 35))
  const [calories, setCalories] = useState(
    initialGoals.habits?.dailyCalories || S?.nutrition?.targets?.calories || 2200
  )
  const [sleepHours, setSleepHours] = useState(initialGoals.habits?.dailySleepHours || 8)

  // Performance / 1RM Targets
  const [bench1RM, setBench1RM] = useState(initialGoals.performance?.target1RM?.bench_press?.targetKg || '')
  const [squat1RM, setSquat1RM] = useState(initialGoals.performance?.target1RM?.squat?.targetKg || '')
  const [deadlift1RM, setDeadlift1RM] = useState(initialGoals.performance?.target1RM?.deadlift?.targetKg || '')
  const [ohp1RM, setOhp1RM] = useState(initialGoals.performance?.target1RM?.overhead_press?.targetKg || '')

  // Measurements & BFP Targets
  const [targetBfp, setTargetBfp] = useState(initialGoals.measurements?.targetBfp || '')
  const [targetWaist, setTargetWaist] = useState(initialGoals.measurements?.targets?.waist || '')
  const [targetArm, setTargetArm] = useState(initialGoals.measurements?.targets?.upperArmRight || '')
  const [targetChest, setTargetChest] = useState(initialGoals.measurements?.targets?.chest || '')
  const [targetThigh, setTargetThigh] = useState(initialGoals.measurements?.targets?.thighRight || '')

  // Nutrition & Protein Per Kg
  const [proteinPerKg, setProteinPerKg] = useState(initialGoals.nutrition?.proteinPerKg || 2.0)

  // Derived calculations
  const weightDelta = Math.round(Math.abs(Number(targetWeight) - Number(startWeight)) * 10) / 10
  const isLoss = Number(startWeight) > Number(targetWeight)
  const estimatedWeeks = weeklyPace > 0 && weightDelta > 0 ? Math.ceil(weightDelta / weeklyPace) : 0

  const previewMilestones = useMemo(() => {
    return generateMilestones(startWeight, targetWeight, goalType)
  }, [startWeight, targetWeight, goalType])

  const handleSave = () => {
    const tgt = Number(targetWeight)
    const strt = Number(startWeight)

    if (!tgt || tgt <= 25 || tgt >= 300) {
      toast('لطفاً یک وزن هدف معتبر وارد کنید')
      return
    }

    const newGoals = {
      type: goalType,
      startWeightKg: strt,
      targetWeightKg: tgt,
      weeklyPaceKg: weeklyPace,
      habits: {
        workoutDaysPerWeek: Number(workoutDays),
        dailyWaterMl: Number(waterMl),
        dailyCalories: Number(calories),
        dailySleepHours: Number(sleepHours),
        dailyProteinG: Math.round(curWeight * Number(proteinPerKg)),
      },
      performance: {
        target1RM: {
          bench_press: { labelFa: 'پرس سینه هالتر', targetKg: bench1RM ? Number(bench1RM) : null, exerciseId: '0025' },
          squat: { labelFa: 'اسکوات پا', targetKg: squat1RM ? Number(squat1RM) : null, exerciseId: '0043' },
          deadlift: { labelFa: 'ددلیفت رومانیایی/کلاسیک', targetKg: deadlift1RM ? Number(deadlift1RM) : null, exerciseId: '0032' },
          overhead_press: { labelFa: 'پرس سرشانه هالتر', targetKg: ohp1RM ? Number(ohp1RM) : null, exerciseId: '0041' },
        },
      },
      measurements: {
        targetBfp: targetBfp ? Number(targetBfp) : null,
        targets: {
          waist: targetWaist ? Number(targetWaist) : null,
          chest: targetChest ? Number(targetChest) : null,
          upperArmRight: targetArm ? Number(targetArm) : null,
          thighRight: targetThigh ? Number(targetThigh) : null,
        },
      },
      nutrition: {
        proteinPerKg: Number(proteinPerKg),
      },
      milestones: previewMilestones,
    }

    update(state => {
      const mergedGoals = buildSyncedGoals(state, newGoals)
      state.goals = mergedGoals
      // Sync legacy target weight and profile keys
      state.targetW = tgt
      if (state.profile) {
        state.profile.targetWeightKg = tgt
        state.profile.goal = goalType
      }
      if (state.nutrition?.targets) {
        state.nutrition.targets.calories = Number(calories)
        state.nutrition.targets.proteinGrams = Math.round(curWeight * Number(proteinPerKg))
      }
    })

    toast(`اهداف جامع بیوپاد با موفقیت ذخیره و همگام‌سازی شدند`)
    close?.()
  }

  return (
    <div className="flex flex-col max-h-[85vh] overflow-hidden -mx-4 -mb-4 sm:-mx-6 sm:-mb-6" dir="rtl">
      {/* 1. Header */}
      <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 bg-[var(--surface-sunken)]/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Icon name="trophy" size={20} />
          </div>
          <div>
            <h2 className="text-base font-black text-[var(--label)] leading-tight">
              تنظیم هوشمند اهداف بیوپاد
            </h2>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium">
              هدف کلان، رکوردهای قدرتی، ابعاد بدن، درشت‌مغذی‌ها و عادات روزانه
            </p>
          </div>
        </div>

        <button
          onClick={close}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <Icon name="x" size={18} />
        </button>
      </div>

      {/* 2. Navigation Tabs (5 Tabs) */}
      <div className="flex items-center gap-1 px-3 sm:px-6 pt-2.5 pb-2 border-b border-black/5 dark:border-white/5 bg-[var(--surface)] overflow-x-auto no-scrollbar">
        {[
          { id: 'macro', label: 'هدف نهایی', icon: 'scale' },
          { id: 'strength', label: 'رکوردهای ۱RM', icon: 'bolt' },
          { id: 'measurements', label: 'سایز و چربی', icon: 'ruler' },
          { id: 'habits', label: 'عادات و تغذیه', icon: 'sparkles' },
          { id: 'milestones', label: 'ایستگاه‌ها', icon: 'trophy' },
        ].map(t => {
          const active = tab === t.id
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`py-1.5 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap transition-all shrink-0 ${
                active
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs'
                  : 'text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon name={t.icon} size={13} />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* 3. Tab Body Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        <AnimatePresence mode="wait">
          {/* TAB 1: MACRO & BODYWEIGHT */}
          {tab === 'macro' && (
            <motion.div
              key="macro"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              {/* Goal Type Picker */}
              <div>
                <label className="text-xs font-black text-[var(--label-2)] mb-2 block">
                  جهت‌گیری استراتژیک (North Star)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {GOAL_TYPES.map(g => {
                    const sel = goalType === g.id
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoalType(g.id)}
                        className={`text-right p-2.5 rounded-2xl border transition-all flex items-start gap-2.5 ${
                          sel
                            ? 'bg-amber-500/10 border-amber-500/40 text-[var(--label)] shadow-xs'
                            : 'bg-[var(--surface)] border-black/5 dark:border-white/5 hover:border-black/15 text-[var(--label-2)]'
                        }`}
                      >
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                          style={{ backgroundColor: `${g.color}18`, color: g.color }}
                        >
                          <Icon name={g.icon} size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-black text-[var(--label)] leading-snug">
                            {g.labelFa}
                          </div>
                          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 leading-tight">
                            {g.descFa}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Weight Inputs */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5">
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-2)] mb-1 block">
                    وزن شروع (مبنا)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.1"
                      value={startWeight}
                      onChange={e => setStartWeight(e.target.value)}
                      className="w-full text-sm font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[var(--label)] text-center tabular-nums"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">ک‌گ</span>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[var(--label-2)] mb-1 block">
                    وزن هدف نهایی
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.1"
                      value={targetWeight}
                      onChange={e => setTargetWeight(e.target.value)}
                      className="w-full text-sm font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-amber-500/40 text-amber-600 dark:text-amber-400 text-center tabular-nums shadow-xs"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">ک‌گ</span>
                  </div>
                </div>
              </div>

              {/* Weekly Pace */}
              <div>
                <label className="text-xs font-black text-[var(--label-2)] mb-1.5 block">
                  سرعت و شیب تغییرات هفتگی
                </label>
                <div className="space-y-1.5">
                  {WEEKLY_PACE_OPTIONS.map(p => {
                    const sel = weeklyPace === p.value
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setWeeklyPace(p.value)}
                        className={`w-full text-right p-2.5 rounded-xl border transition-all flex items-center justify-between ${
                          sel
                            ? 'bg-amber-500/10 border-amber-500/40 text-[var(--label)] shadow-xs'
                            : 'bg-[var(--surface)] border-black/5 dark:border-white/5 hover:border-black/10 text-[var(--label-2)]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-black text-[var(--label)]">{p.labelFa}</div>
                          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">{p.descFa}</div>
                        </div>
                        {sel && (
                          <div className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                            <Icon name="check" size={11} />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Forecast Banner */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 flex items-center gap-3">
                <CardIcon name="sparkles" tone="blue" size="sm" />
                <div className="text-xs text-[var(--label)] leading-relaxed">
                  فاصله تا مقصد: <strong className="font-black text-blue-600 dark:text-blue-400">{toPersianDigits(weightDelta)} کیلوگرم</strong>{' '}
                  ({isLoss ? 'کاهش چربی' : 'افزایش حجم'}). با سرعت انتخابی، زمان تخمینی حدود{' '}
                  <strong className="font-black text-blue-600 dark:text-blue-400">{toPersianDigits(estimatedWeeks)} هفته</strong> خواهد بود.
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: STRENGTH & 1RM PERFORMANCE */}
          {tab === 'strength' && (
            <motion.div
              key="strength"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="text-xs text-[var(--label-2)] leading-relaxed">
                تارگت رکوردهای تک‌تکرار بیشینه (۱RM) برای حرکات مادر به منظور اعمال دقیق اضافه بار پیشرونده:
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Bench Press */}
                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <CardIcon name="dumbbell" tone="blue" size="xs" />
                    <span className="text-xs font-black text-[var(--label)]">پرس سینه هالتر</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="مثلاً ۱۰۰"
                      value={bench1RM}
                      onChange={e => setBench1RM(e.target.value)}
                      className="w-full text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">ک‌گ</span>
                  </div>
                </div>

                {/* Squat */}
                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <CardIcon name="figureStrength" tone="gold" size="xs" />
                    <span className="text-xs font-black text-[var(--label)]">اسکوات پا</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="مثلاً ۱۲۰"
                      value={squat1RM}
                      onChange={e => setSquat1RM(e.target.value)}
                      className="w-full text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">ک‌گ</span>
                  </div>
                </div>

                {/* Deadlift */}
                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <CardIcon name="bolt" tone="amber" size="xs" />
                    <span className="text-xs font-black text-[var(--label)]">ددلیفت</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="مثلاً ۱۴۰"
                      value={deadlift1RM}
                      onChange={e => setDeadlift1RM(e.target.value)}
                      className="w-full text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">ک‌گ</span>
                  </div>
                </div>

                {/* Overhead Press */}
                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <CardIcon name="shield" tone="mint" size="xs" />
                    <span className="text-xs font-black text-[var(--label)]">پرس سرشانه</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      placeholder="مثلاً ۶۰"
                      value={ohp1RM}
                      onChange={e => setOhp1RM(e.target.value)}
                      className="w-full text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">ک‌گ</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: MEASUREMENTS & BFP */}
          {tab === 'measurements' && (
            <motion.div
              key="measurements"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="text-xs text-[var(--label-2)] leading-relaxed">
                سایز و ترکیب بدنی هدف را برای مقایسه با ابعاد اندازه‌گیری‌شده تنظیم کنید:
              </div>

              {/* Target Body Fat % */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-[var(--label)]">درصد چربی هدف (Target BFP)</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">درصد چربی ایده‌آل متناسب با هدف کات یا فیتنس</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="0.5"
                    placeholder="مثلاً ۱۲"
                    value={targetBfp}
                    onChange={e => setTargetBfp(e.target.value)}
                    className="w-20 text-xs font-black px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)]"
                  />
                  <span className="text-xs text-[var(--label-2)] font-bold">٪</span>
                </div>
              </div>

              {/* Circumference Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="text-xs font-black text-[var(--label)] mb-1.5">دور کمر هدف</div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="مثلاً ۷۸"
                      value={targetWaist}
                      onChange={e => setTargetWaist(e.target.value)}
                      className="w-full text-xs font-bold px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">cm</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="text-xs font-black text-[var(--label)] mb-1.5">دور بازوی هدف</div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="مثلاً ۴۰"
                      value={targetArm}
                      onChange={e => setTargetArm(e.target.value)}
                      className="w-full text-xs font-bold px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">cm</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="text-xs font-black text-[var(--label)] mb-1.5">دور سینه هدف</div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="مثلاً ۱۰۵"
                      value={targetChest}
                      onChange={e => setTargetChest(e.target.value)}
                      className="w-full text-xs font-bold px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">cm</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5">
                  <div className="text-xs font-black text-[var(--label)] mb-1.5">دور ران هدف</div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="مثلاً ۶۰"
                      value={targetThigh}
                      onChange={e => setTargetThigh(e.target.value)}
                      className="w-full text-xs font-bold px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center"
                    />
                    <span className="text-xs text-[var(--label-2)] font-bold">cm</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: HABITS & NUTRITION */}
          {tab === 'habits' && (
            <motion.div
              key="habits"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-3.5"
            >
              <div className="text-xs text-[var(--label-2)] leading-relaxed">
                عادات روزانه و مقادیر مصرف درشت‌مغذی‌ها برای دستیابی پایدار به هدف:
              </div>

              {/* Workout Days */}
              <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-[var(--label)]">جلسات تمرین در هفته</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">تعداد جلسات با وزنه یا بدنسازی</div>
                </div>
                <div className="flex items-center gap-1">
                  {[2, 3, 4, 5, 6].map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setWorkoutDays(d)}
                      className={`w-7 h-7 rounded-xl text-xs font-black transition-all ${
                        workoutDays === d
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {toPersianDigits(d)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Protein Ratio per kg */}
              <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-[var(--label)]">هدف پروتئین روزانه</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                    معادل {toPersianDigits(Math.round(curWeight * proteinPerKg))} گرم در روز ({proteinPerKg}g/kg)
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {[1.6, 1.8, 2.0, 2.2].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProteinPerKg(p)}
                      className={`px-2 py-1 rounded-xl text-xs font-bold transition-all ${
                        proteinPerKg === p
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Daily Water */}
              <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-[var(--label)]">هدف آب روزانه</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">محاسبه علمی ۳۵ میلی‌لیتر بر کیلوگرم</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="100"
                    value={waterMl}
                    onChange={e => setWaterMl(e.target.value)}
                    className="w-20 text-xs font-black px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)]"
                  />
                  <span className="text-xs text-[var(--label-2)] font-bold">ml</span>
                </div>
              </div>

              {/* Daily Calories */}
              <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-[var(--label)]">سقف کالری مصرفی</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">کالری متناسب با هدف چربی‌سوزی یا حجم</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="50"
                    value={calories}
                    onChange={e => setCalories(e.target.value)}
                    className="w-20 text-xs font-black px-2 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)]"
                  />
                  <span className="text-xs text-[var(--label-2)] font-bold">kcal</span>
                </div>
              </div>

              {/* Sleep Hours */}
              <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-[var(--label)]">خواب و ریکاوری شبانه</div>
                  <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">ترشح هورمون رشد و بازسازی عضلانی</div>
                </div>
                <div className="flex items-center gap-1">
                  {[6, 7, 8, 9].map(h => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setSleepHours(h)}
                      className={`w-7 h-7 rounded-xl text-xs font-black transition-all ${
                        sleepHours === h
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {toPersianDigits(h)}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: MILESTONES */}
          {tab === 'milestones' && (
            <motion.div
              key="milestones"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-3"
            >
              <div className="text-xs text-[var(--label-2)] leading-relaxed">
                مسیر رسیدن به هدف به ۴ ایستگاه قابل لمس تقسیم شده است:
              </div>

              <div className="space-y-2">
                {previewMilestones.map(ms => (
                  <div
                    key={ms.id}
                    className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xs">
                        {toPersianDigits(ms.step)}
                      </div>
                      <div>
                        <div className="text-xs font-black text-[var(--label)]">{ms.labelFa}</div>
                        <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                          تارگت وزنی این ایستگاه:
                        </div>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-1" dir="ltr">
                      <span className="text-sm font-black text-amber-600 dark:text-amber-400 tabular-nums">
                        {toPersianDigits(fmtNum(ms.targetKg))}
                      </span>
                      <span className="text-[10px] text-[var(--label-2)] font-bold">kg</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Footer Actions */}
      <div className="p-4 sm:p-5 border-t border-black/5 dark:border-white/5 bg-[var(--surface-sunken)]/50 backdrop-blur-md flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={close}
          className="px-4 py-2 rounded-2xl text-xs font-bold text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          انصراف
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:from-amber-600 hover:to-orange-600 transition-all active:scale-98 flex items-center gap-1.5"
        >
          <Icon name="check" size={15} />
          <span>ذخیره و همگام‌سازی اهداف</span>
        </button>
      </div>
    </div>
  )
}
