import { useState, useMemo, useEffect } from 'react'
import { vibrate } from '@app/lib/sound.js'
import { exercisePicker } from '@app/sheets.jsx'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import {
  generateChallengeDayPlan,
  calculateChallengeDayStats,
} from '../../../challenges/lib/challenge-day-generator.js'

export function useChallengeDayPlan({ challenge, dayNum, toast }) {
  const [selectedDay, setSelectedDay] = useState(dayNum)

  // Initial generated plan state
  const [plan, setPlan] = useState(() => generateChallengeDayPlan(challenge, dayNum))
  const [intensity, setIntensity] = useState('normal') // 'lighter' | 'normal' | 'harder'
  const [warmupEnabled, setWarmupEnabled] = useState(() => !plan.isRestDay)
  const [cooldownEnabled, setCooldownEnabled] = useState(true)
  const [isEditMode, setIsEditMode] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  // Hide navigation tab bar while challenge detail page is open
  useEffect(() => {
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [])

  // Switch day plan
  const handleDaySelect = (d) => {
    vibrate?.(20)
    setSelectedDay(d)
    const newPlan = generateChallengeDayPlan(challenge, d, intensity)
    setPlan(newPlan)
    setWarmupEnabled(!newPlan.isRestDay)
  }

  // Change workout intensity dynamically (updates exercises, reps, sets, and stats)
  const handleIntensityChange = (nextIntensity) => {
    vibrate?.(25)
    setIntensity(nextIntensity)
    const newPlan = generateChallengeDayPlan(challenge, selectedDay, nextIntensity)
    setPlan(newPlan)
    setWarmupEnabled(!newPlan.isRestDay)
    toast(
      nextIntensity === 'lighter'
        ? 'برنامه سبک‌تر شد (کاهش دور و تکرارها)'
        : nextIntensity === 'harder'
          ? 'برنامه سنگین‌تر شد (افزایش دور و تکرارها)'
          : 'برنامه به حجم استاندارد تنظیم شد'
    )
  }

  // Calculate live stats
  const stats = useMemo(() => {
    return calculateChallengeDayStats({
      warmupEnabled,
      cooldownEnabled,
      intensity,
      roundsCount: plan.roundsCount,
      layout: plan.layout,
      restBetweenExercises: plan.restBetweenExercises,
      restBetweenRounds: plan.restBetweenRounds,
      warmupExercises: plan.warmupExercises,
      mainExercises: plan.mainExercises,
      cooldownExercises: plan.cooldownExercises,
    })
  }, [warmupEnabled, cooldownEnabled, intensity, plan])

  // Move exercise up/down in main list
  const moveExercise = (listKey, index, direction) => {
    vibrate?.(20)
    setPlan(prev => {
      const list = [...prev[listKey]]
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= list.length) return prev
      const [moved] = list.splice(index, 1)
      list.splice(targetIndex, 0, moved)
      return { ...prev, [listKey]: list }
    })
  }

  // Choose a real catalogue exercise to replace the current movement.
  const handleSwap = (listKey, index) => {
    const current = plan[listKey]?.[index]
    if (!current) return

    const picker = exercisePicker(ex => {
      vibrate?.(25)
      setPlan(prev => {
        const list = [...(prev[listKey] || [])]
        const item = list[index]
        if (!item) return prev
        list[index] = {
          ...item,
          exId: String(ex.id),
          name: exerciseNameText(ex) || ex.name || item.name,
        }
        return { ...prev, [listKey]: list }
      })
      picker.close()
      toast('تمرین جایگزین شد')
    }, { title: 'تعویض حرکت', like: current.exId })
  }

  return {
    selectedDay,
    plan,
    intensity,
    warmupEnabled,
    setWarmupEnabled,
    cooldownEnabled,
    setCooldownEnabled,
    isEditMode,
    setIsEditMode,
    settingsOpen,
    setSettingsOpen,
    stats,
    handleDaySelect,
    handleIntensityChange,
    moveExercise,
    handleSwap,
  }
}
