import React, { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { lastBW } from '@domains/workout/lib/history/history.js'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { todayISO } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  DEFAULT_GOALS,
  generateMilestones,
  buildSyncedGoals,
} from '../lib/goals-model.js'
import { normalize1RMTargets, to1RMTargetsPayload } from '../lib/onerm-model.js'

import GoalSheetHeader from '../components/GoalSheetHeader.jsx'
import GoalNavigationTabs from '../components/GoalNavigationTabs.jsx'
import GoalProximityOverview from '../components/GoalProximityOverview.jsx'
import GoalSheetFooter from '../components/GoalSheetFooter.jsx'

import GoalTypeSelector from '../features/macro/GoalTypeSelector.jsx'
import WeightTargetDialCard from '../features/macro/WeightTargetDialCard.jsx'
import WeeklyPaceSelector from '../features/macro/WeeklyPaceSelector.jsx'
import Strength1RMTargetGrid from '../features/strength/Strength1RMTargetGrid.jsx'
import BodyCompositionTargetCard from '../features/measurements/BodyCompositionTargetCard.jsx'
import DailyHabitsNutritionCard from '../features/habits/DailyHabitsNutritionCard.jsx'
import MilestoneRoadmapTracker from '../features/milestones/MilestoneRoadmapTracker.jsx'

export default function GoalSettingSheet({ close, initialTab = 'macro' }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const currentBw = lastBW(S)
  const curWeight = currentBw ? Number(currentBw.w) : (Number(S?.profile?.weightKg) || 75)
  const initialGoals = S?.goals || DEFAULT_GOALS
  const heightCm = S?.profile?.heightCm || 175
  const gender = S?.profile?.gender || 'male'
  const pMeasurements = S?.profile?.bodyMeasurements || {}

  // Form State: Active Tab
  const [tab, setTab] = useState(initialTab)
  const contentRef = useRef(null)
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [tab])

  // Macro State: Prefill from S.goals OR onboarding / profile questions
  const initialGoalType = initialGoals.type || S?.profile?.goal || (Array.isArray(S?.profile?.goals) && S.profile.goals[0]) || 'fat_loss'
  const [goalType, setGoalType] = useState(initialGoalType)
  const [startWeight, setStartWeight] = useState(
    initialGoals.startWeightKg != null ? initialGoals.startWeightKg : curWeight
  )
  const [targetWeight, setTargetWeight] = useState(
    initialGoals.targetWeightKg != null
      ? initialGoals.targetWeightKg
      : (S?.targetW != null
          ? S.targetW
          : (S?.profile?.targetWeightKg != null
              ? S.profile.targetWeightKg
              : (goalType === 'fat_loss' ? Math.round(curWeight - 5) : Math.round(curWeight + 4))))
  )
  const [weeklyPace, setWeeklyPace] = useState(initialGoals.weeklyPaceKg || 0.5)
  const [targetDate, setTargetDate] = useState(initialGoals.targetDate || '')
  const [trackWeight, setTrackWeight] = useState(() =>
    initialGoals.targetWeightKg != null || S?.targetW != null || S?.profile?.targetWeightKg != null
  )
  const weightRequired = goalType === 'fat_loss' || goalType === 'hypertrophy'
  const useWeightGoal = weightRequired || trackWeight

  // Habits State: Prefill from onboarding questionnaire
  const [workoutDays, setWorkoutDays] = useState(
    initialGoals.habits?.workoutDaysPerWeek != null
      ? initialGoals.habits.workoutDaysPerWeek
      : (S?.profile?.workoutDaysPerWeek != null ? Number(S.profile.workoutDaysPerWeek) : 4)
  )
  const [waterMl, setWaterMl] = useState(initialGoals.habits?.dailyWaterMl || Math.round(curWeight * 35))
  const [calories, setCalories] = useState(
    initialGoals.habits?.dailyCalories || S?.nutrition?.targets?.calories || 2200
  )
  const [sleepHours, setSleepHours] = useState(initialGoals.habits?.dailySleepHours || 8)
  const [targetBedTime, setTargetBedTime] = useState(initialGoals.recovery?.targetBedTime || '23:30')
  const [targetWakeTime, setTargetWakeTime] = useState(initialGoals.recovery?.targetWakeTime || '07:30')
  const [maxCaffeineMg, setMaxCaffeineMg] = useState(initialGoals.recovery?.maxCaffeineMg ?? 300)
  const [caffeineCutoffHoursBeforeSleep, setCaffeineCutoffHoursBeforeSleep] = useState(initialGoals.recovery?.caffeineCutoffHoursBeforeSleep ?? 8)
  const [customHabits, setCustomHabits] = useState(() =>
    initialGoals.habits?.custom?.length ? initialGoals.habits.custom : (initialGoals.customHabits || [])
  )
  const [activityGoals, setActivityGoals] = useState(() => ({
    ...DEFAULT_GOALS.activity,
    ...(initialGoals.activity || {}),
  }))

  // 1RM Performance Targets — the whole list is editable (add / remove / rename by adding)
  const [strengthTargets, setStrengthTargets] = useState(() =>
    normalize1RMTargets(initialGoals.performance?.target1RM)
  )

  // Measurements & BFP Targets: Prefill from profile bodyMeasurements
  const [targetBfp, setTargetBfp] = useState(initialGoals.measurements?.targetBfp || '')
  const [targetWaist, setTargetWaist] = useState(initialGoals.measurements?.targets?.waist || pMeasurements.waist || '')
  const [targetAbdomen, setTargetAbdomen] = useState(initialGoals.measurements?.targets?.abdomen || pMeasurements.abdomen || '')
  const [targetHips, setTargetHips] = useState(initialGoals.measurements?.targets?.hips || pMeasurements.hips || '')
  const [targetArm, setTargetArm] = useState(initialGoals.measurements?.targets?.upperArmRight || pMeasurements.upperArmRight || pMeasurements.armRight || '')
  const [targetChest, setTargetChest] = useState(initialGoals.measurements?.targets?.chest || pMeasurements.chest || '')
  const [targetThigh, setTargetThigh] = useState(initialGoals.measurements?.targets?.thighRight || pMeasurements.thighRight || '')

  // Nutrition & Protein Per Kg
  const [proteinPerKg, setProteinPerKg] = useState(initialGoals.nutrition?.proteinPerKg || 2.0)

  // Derived calculations
  const weightDelta = useWeightGoal ? Math.round(Math.abs(Number(targetWeight) - Number(startWeight)) * 10) / 10 : 0
  const isLoss = Number(startWeight) > Number(targetWeight)
  const estimatedWeeks = weeklyPace > 0 && weightDelta > 0 ? Math.ceil(weightDelta / weeklyPace) : 0
  const deadlineWeeks = targetDate
    ? Math.max(0, Math.ceil((new Date(`${targetDate}T12:00:00`).getTime() - new Date().getTime()) / (7 * 24 * 60 * 60 * 1000)))
    : 0
  const requiredWeeklyPace = deadlineWeeks > 0 && weightDelta > 0 ? weightDelta / deadlineWeeks : 0

  const previewMilestones = useMemo(() =>
    useWeightGoal ? generateMilestones(startWeight, targetWeight, goalType) : [],
  [startWeight, targetWeight, goalType, useWeightGoal])

  const handleSave = () => {
    const tgt = Number(targetWeight)
    const strt = Number(startWeight)

    if (useWeightGoal && (!Number.isFinite(tgt) || tgt <= 25 || tgt >= 300 || !Number.isFinite(strt) || strt <= 25 || strt >= 300)) {
      toast('لطفاً یک وزن هدف معتبر وارد کنید')
      return
    }

    const activityLimits = { steps: [1000, 50000], activeMinutes: [5, 300], distance: [0.5, 50], calories: [50, 3000] }
    const normalizedActivity = Object.fromEntries(Object.entries(activityLimits).map(([key]) => [key, Number(activityGoals[key])]))
    if (Object.entries(activityLimits).some(([key, [min, max]]) => !Number.isFinite(normalizedActivity[key]) || normalizedActivity[key] < min || normalizedActivity[key] > max)) {
      setTab('habits')
      toast('مقدار هدف‌های حرکت روزانه را در بازهٔ مجاز وارد کن')
      return
    }

    const newGoals = {
      type: goalType,
      startWeightKg: strt,
      targetWeightKg: useWeightGoal ? tgt : null,
      weeklyPaceKg: weeklyPace,
      targetDate: useWeightGoal ? targetDate || null : null,
      habits: {
        ...(initialGoals.habits || {}),
        workoutDaysPerWeek: Number(workoutDays),
        dailyWaterMl: Number(waterMl),
        dailyCalories: Number(calories),
        dailySleepHours: Number(sleepHours),
        dailyProteinG: Math.round(curWeight * Number(proteinPerKg)),
        custom: customHabits,
      },
      customHabits,
      activity: normalizedActivity,
      performance: {
        target1RM: to1RMTargetsPayload(strengthTargets),
      },
      measurements: {
        targetBfp: targetBfp ? Number(targetBfp) : null,
        targets: {
          waist: targetWaist ? Number(targetWaist) : null,
          abdomen: targetAbdomen ? Number(targetAbdomen) : null,
          hips: targetHips ? Number(targetHips) : null,
          chest: targetChest ? Number(targetChest) : null,
          upperArmRight: targetArm ? Number(targetArm) : null,
          thighRight: targetThigh ? Number(targetThigh) : null,
        },
      },
      nutrition: {
        proteinPerKg: Number(proteinPerKg),
      },
      recovery: {
        ...(initialGoals.recovery || {}),
        targetSleepMinutes: Math.round(Number(sleepHours) * 60),
        targetBedTime,
        targetWakeTime,
        maxCaffeineMg: Math.min(800, Math.max(0, Number(maxCaffeineMg) || 0)),
        caffeineCutoffHoursBeforeSleep: Number(caffeineCutoffHoursBeforeSleep) || 8,
      },
      milestones: previewMilestones,
    }

    update(state => {
      const mergedGoals = buildSyncedGoals(state, newGoals)
      state.goals = mergedGoals
      state.targetW = useWeightGoal ? tgt : null
      if (state.profile) {
        state.profile.targetWeightKg = useWeightGoal ? tgt : null
        state.profile.goal = goalType
        if (!state.profile.goals?.includes(goalType)) {
          state.profile.goals = [goalType, ...(state.profile.goals || [])]
        }
        state.profile.workoutDaysPerWeek = Number(workoutDays)
      }
      if (!state.nutrition) state.nutrition = {}
      if (!state.nutrition.targets) state.nutrition.targets = {}
      state.nutrition.targets.calories = Number(calories)
      state.nutrition.targets.proteinGrams = Math.round(curWeight * Number(proteinPerKg))
      state.nutrition.targets.proteinPerKg = Number(proteinPerKg)
      state.nutrition.targets.configured = true
    })

    toast('اهداف جامع بیوپاد با موفقیت ذخیره و همگام‌سازی شدند')
    close?.()
  }

  const renderTabContent = () => {
    switch (tab) {
      case 'macro':
        return (
          <div className="space-y-4">
            <GoalTypeSelector goalType={goalType} onSelectGoalType={setGoalType} />
            {!weightRequired && (
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-blue-500/15 bg-blue-500/[0.05] p-3.5">
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[var(--label)]">هدف وزن هم می‌خواهم</span>
                  <span className="mt-0.5 block text-xs text-[var(--label-3)]">برای این هدف، وزن و زمان رسیدن به آن اختیاری است.</span>
                </span>
                <input type="checkbox" checked={trackWeight} onChange={event => setTrackWeight(event.target.checked)} className="size-5 shrink-0 accent-blue-600" />
              </label>
            )}
            {useWeightGoal && <WeightTargetDialCard
              startWeight={startWeight} targetWeight={targetWeight}
              onStartWeightChange={setStartWeight} onTargetWeightChange={setTargetWeight}
              heightCm={heightCm} gender={gender}
            />}
            {useWeightGoal && <WeeklyPaceSelector
              weeklyPace={weeklyPace} onSelectPace={setWeeklyPace}
              startWeight={startWeight} targetWeight={targetWeight} isLoss={isLoss}
            />}
            {useWeightGoal && <div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.04] p-3.5">
              <div className="mb-2 text-xs font-bold text-[var(--label)]">{'\u062a\u0627\u0631\u06cc\u062e \u062f\u0644\u062e\u0648\u0627\u0647 \u0628\u0631\u0627\u06cc \u0631\u0633\u06cc\u062f\u0646 \u0628\u0647 \u0647\u062f\u0641'}</div>
              <PersianDateField
                value={targetDate}
                onChange={event => setTargetDate(event.target.value)}
                clearable
                min={todayISO()}
                aria-label={'\u062a\u0627\u0631\u06cc\u062e \u0647\u062f\u0641'}
                className="min-h-10 rounded-xl bg-[var(--surface)] px-3 text-xs font-bold text-blue-700 dark:text-blue-300"
              />
              <p className="mb-0 mt-2 text-[10px] leading-relaxed text-[var(--label-3)]">
                {'\u0627\u06af\u0631 \u062a\u0627\u0631\u06cc\u062e\u06cc \u0646\u062f\u0627\u0631\u06cc\u060c \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc \u0627\u06cc\u0646 \u0645\u0648\u0631\u062f \u0631\u0627 \u062e\u0627\u0644\u06cc \u0628\u06af\u0630\u0627\u0631\u06cc; \u0631\u0648\u0646\u062f \u067e\u06cc\u0634\u200c\u0628\u06cc\u0646\u06cc \u0628\u0631 \u067e\u0627\u06cc\u0647 \u0631\u06cc\u062a\u0645 \u0647\u0641\u062a\u06af\u06cc \u0645\u062d\u0627\u0633\u0628\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f.'}
              </p>
              {targetDate && deadlineWeeks > 0 && requiredWeeklyPace > weeklyPace && (
                <p className={`mb-0 mt-2 rounded-xl px-2.5 py-2 text-[10px] leading-relaxed ${requiredWeeklyPace > 0.75 ? 'bg-blue-600/10 text-blue-900 dark:text-blue-100' : 'bg-blue-500/10 text-blue-800 dark:text-blue-200'}`} role="status">
                  {requiredWeeklyPace > 0.75
                    ? `${'\u0627\u06cc\u0646 \u0645\u0647\u0644\u062a \u0628\u0647 \u0631\u06cc\u062a\u0645 \u0648\u0632\u0646\u06cc \u0628\u06cc\u0634 \u0627\u0632 \u06f0\u066b\u06f7\u06f5'} ${'\u06a9\u06cc\u0644\u0648\u06af\u0631\u0645 \u062f\u0631 \u0647\u0641\u062a\u0647 \u0646\u06cc\u0627\u0632 \u062f\u0627\u0631\u062f. \u0628\u0631\u0627\u06cc \u0627\u0645\u0646\u06cc\u062a\u060c \u0645\u0647\u0644\u062a \u0628\u06cc\u0634\u062a\u0631\u06cc \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646.'}`
                    : `${'\u0628\u0631\u0627\u06cc \u0631\u0633\u06cc\u062f\u0646 \u0628\u0647 \u062a\u0627\u0631\u06cc\u062e \u0647\u062f\u0641\u060c \u0631\u06cc\u062a\u0645 \u0644\u0627\u0632\u0645'}: ${toPersianDigits(requiredWeeklyPace.toFixed(2))} ${'\u06a9\u06cc\u0644\u0648\u06af\u0631\u0645 \u062f\u0631 \u0647\u0641\u062a\u0647'} ${'\u0627\u0633\u062a.'}`}
                </p>
              )}
            </div>}
          </div>
        )
      case 'strength':
        return (
          <Strength1RMTargetGrid
            currentWeight={curWeight} gender={gender}
            targets={strengthTargets} onChangeTargets={setStrengthTargets}
          />
        )
      case 'measurements':
        return (
          <BodyCompositionTargetCard
            targetBfp={targetBfp} targetWaist={targetWaist} targetArm={targetArm}
            targetChest={targetChest} targetThigh={targetThigh} targetAbdomen={targetAbdomen} targetHips={targetHips}
            onTargetBfpChange={setTargetBfp} onTargetWaistChange={setTargetWaist}
            onTargetArmChange={setTargetArm} onTargetChestChange={setTargetChest}
            onTargetThighChange={setTargetThigh} onTargetAbdomenChange={setTargetAbdomen}
            onTargetHipsChange={setTargetHips} heightCm={heightCm} gender={gender}
          />
        )
      case 'habits':
        return (
          <DailyHabitsNutritionCard
            currentWeight={curWeight} workoutDays={workoutDays} proteinPerKg={proteinPerKg}
            customHabits={customHabits} onCustomHabitsChange={setCustomHabits}
            activityGoals={activityGoals} onActivityGoalsChange={setActivityGoals}
            waterMl={waterMl} calories={calories} sleepHours={sleepHours}
            targetBedTime={targetBedTime} targetWakeTime={targetWakeTime}
            maxCaffeineMg={maxCaffeineMg} caffeineCutoffHoursBeforeSleep={caffeineCutoffHoursBeforeSleep}
            onWorkoutDaysChange={setWorkoutDays} onProteinPerKgChange={setProteinPerKg}
            onWaterMlChange={setWaterMl} onCaloriesChange={setCalories} onSleepHoursChange={setSleepHours}
            onTargetBedTimeChange={setTargetBedTime} onTargetWakeTimeChange={setTargetWakeTime}
            onMaxCaffeineMgChange={setMaxCaffeineMg} onCaffeineCutoffChange={setCaffeineCutoffHoursBeforeSleep}
          />
        )
      case 'milestones':
        return <MilestoneRoadmapTracker milestones={previewMilestones} />
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col max-h-[min(90dvh,calc(100dvh-var(--sat,0px)-var(--sab,0px)-48px))] overflow-hidden -mx-[18px] -mt-2 -mb-[calc(20px+var(--sab))]" dir="rtl">
      {/* 1. Header */}
      <GoalSheetHeader currentWeight={curWeight} close={close} />

      {/* 2. Navigation Tabs */}
      <GoalNavigationTabs activeTab={tab} onSelectTab={setTab} />

      {/* 3. Tab Body Content */}
      <div ref={contentRef} className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="mb-4 rounded-2xl border border-blue-500/15 bg-gradient-to-l from-blue-500/[0.10] to-transparent p-3.5">
              <div className="flex items-center gap-2 text-sm font-black text-[var(--label)]">
                <Icon name={{ macro: 'target', habits: 'calendar', strength: 'bolt', measurements: 'ruler', milestones: 'flag' }[tab]} size={16} className="text-blue-600 dark:text-blue-400" />
                {{ macro: 'مسیر اصلی', habits: 'تعهدهای روزانه', strength: 'هدف‌های قدرتی', measurements: 'ترکیب و اندازه‌های بدن', milestones: 'نقاط مسیر' }[tab]}
              </div>
              <p className="mb-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">
                {{ macro: 'اول هدف اصلی را انتخاب کن؛ وزن فقط برای کاهش و افزایش وزن ضروری است.', habits: 'تعداد جلسات و هدف‌های تغذیه، آب و ریکاوری را مطابق برنامهٔ خودت تعیین کن.', strength: 'برای هر حرکت دلخواه رکورد یک تکرار هدف را ثبت کن.', measurements: 'هر اندازه‌ای که برایت مهم است وارد کن؛ بقیه اختیاری‌اند.', milestones: 'مراحل رسیدن به وزن هدف از عدد شروع و هدف ساخته می‌شوند.' }[tab]}
              </p>
            </div>
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 border-t border-black/5 pt-4 dark:border-white/10">
          <GoalProximityOverview onSelectTab={setTab} />
        </div>
      </div>

      {/* 4. Footer Actions */}
      <GoalSheetFooter
        weightDelta={weightDelta}
        estimatedWeeks={estimatedWeeks}
        isLoss={isLoss}
        hasWeightGoal={useWeightGoal}
        onSave={handleSave}
        onCancel={close}
      />
    </div>
  )
}
