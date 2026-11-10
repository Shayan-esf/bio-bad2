import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { lastBW } from '@domains/workout/lib/history/history.js'
import {
  DEFAULT_GOALS,
  generateMilestones,
  buildSyncedGoals,
} from '../lib/goals-model.js'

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

  // 1RM Performance Targets
  const [bench1RM, setBench1RM] = useState(initialGoals.performance?.target1RM?.bench_press?.targetKg || '')
  const [squat1RM, setSquat1RM] = useState(initialGoals.performance?.target1RM?.squat?.targetKg || '')
  const [deadlift1RM, setDeadlift1RM] = useState(initialGoals.performance?.target1RM?.deadlift?.targetKg || '')
  const [ohp1RM, setOhp1RM] = useState(initialGoals.performance?.target1RM?.overhead_press?.targetKg || '')

  // Measurements & BFP Targets: Prefill from profile bodyMeasurements
  const [targetBfp, setTargetBfp] = useState(initialGoals.measurements?.targetBfp || '')
  const [targetWaist, setTargetWaist] = useState(initialGoals.measurements?.targets?.waist || pMeasurements.waist || '')
  const [targetArm, setTargetArm] = useState(initialGoals.measurements?.targets?.upperArmRight || pMeasurements.upperArmRight || pMeasurements.armRight || '')
  const [targetChest, setTargetChest] = useState(initialGoals.measurements?.targets?.chest || pMeasurements.chest || '')
  const [targetThigh, setTargetThigh] = useState(initialGoals.measurements?.targets?.thighRight || pMeasurements.thighRight || '')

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
      state.targetW = tgt
      if (state.profile) {
        state.profile.targetWeightKg = tgt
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
            <WeightTargetDialCard
              startWeight={startWeight} targetWeight={targetWeight}
              onStartWeightChange={setStartWeight} onTargetWeightChange={setTargetWeight}
              heightCm={heightCm} gender={gender}
            />
            <WeeklyPaceSelector
              weeklyPace={weeklyPace} onSelectPace={setWeeklyPace}
              startWeight={startWeight} targetWeight={targetWeight} isLoss={isLoss}
            />
          </div>
        )
      case 'strength':
        return (
          <Strength1RMTargetGrid
            currentWeight={curWeight} gender={gender}
            bench1RM={bench1RM} squat1RM={squat1RM} deadlift1RM={deadlift1RM} ohp1RM={ohp1RM}
            onBenchChange={setBench1RM} onSquatChange={setSquat1RM}
            onDeadliftChange={setDeadlift1RM} onOhpChange={setOhp1RM}
          />
        )
      case 'measurements':
        return (
          <BodyCompositionTargetCard
            targetBfp={targetBfp} targetWaist={targetWaist} targetArm={targetArm}
            targetChest={targetChest} targetThigh={targetThigh}
            onTargetBfpChange={setTargetBfp} onTargetWaistChange={setTargetWaist}
            onTargetArmChange={setTargetArm} onTargetChestChange={setTargetChest}
            onTargetThighChange={setTargetThigh} heightCm={heightCm} gender={gender}
          />
        )
      case 'habits':
        return (
          <DailyHabitsNutritionCard
            currentWeight={curWeight} workoutDays={workoutDays} proteinPerKg={proteinPerKg}
            waterMl={waterMl} calories={calories} sleepHours={sleepHours}
            onWorkoutDaysChange={setWorkoutDays} onProteinPerKgChange={setProteinPerKg}
            onWaterMlChange={setWaterMl} onCaloriesChange={setCalories} onSleepHoursChange={setSleepHours}
          />
        )
      case 'milestones':
        return <MilestoneRoadmapTracker milestones={previewMilestones} />
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col max-h-[82vh] overflow-hidden -mx-[18px] -mt-2 -mb-[calc(20px+var(--sab))]" dir="rtl">
      {/* 1. Header */}
      <GoalSheetHeader currentWeight={curWeight} close={close} />

      {/* 2. Navigation Tabs */}
      <GoalNavigationTabs activeTab={tab} onSelectTab={setTab} />

      {/* 3. Tab Body Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {/* Goal Proximity Summary */}
        <GoalProximityOverview onSelectTab={setTab} />

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 4. Footer Actions */}
      <GoalSheetFooter
        weightDelta={weightDelta}
        estimatedWeeks={estimatedWeeks}
        isLoss={isLoss}
        onSave={handleSave}
        onCancel={close}
      />
    </div>
  )
}
