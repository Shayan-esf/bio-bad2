import { useState, useMemo, useEffect } from 'react'
import { vibrate } from '@app/lib/sound.js'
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

  // Swap exercise with an alternative
  const handleSwap = (listKey, index) => {
    vibrate?.(25)
    toast('حرکت با حرکت جایگزین تعویض شد')
    setPlan(prev => {
      const list = [...prev[listKey]]
      const item = { ...list[index] }
      // Mock toggle between time/reps variation
      if (item.type === 'time') {
        item.timeSec = item.timeSec === 40 ? 30 : 40
      } else {
        item.reps = item.reps === 15 ? 12 : 15
      }
      list[index] = item
      return { ...prev, [listKey]: list }
    })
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