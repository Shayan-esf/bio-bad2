import { useState, useEffect, useMemo } from 'react'
import { baseLang, getLang, t, exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { EXIDX, figureOf } from '../../../exercises/lib/exercises.js'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { useStore } from '@store/core/useStore.js'
import { beep, chime } from '@app/lib/sound.js'

export function useStretchRunner({ routine, initialAutoStart = false }) {
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const figure = useMemo(() => figureOf(S), [S?.exFigure, S?.body])

  // Map raw routine exercises to official catalog definitions from EXIDX
  const catalogExercises = useMemo(() => {
    return (routine.exercises || []).map(item => {
      const def = EXIDX[item.exerciseId]
      const name = def ? exerciseNameFor(def) : (item.name || item.exerciseId)
      const target = def?.tg ? t(def.tg) : (def?.bp ? t(def.bp) : 'عضلات هدف')
      return {
        ...item,
        def,
        name,
        target,
        bodyPart: def?.bp ? t(def.bp) : null,
      }
    })
  }, [routine.exercises])

  const [mode, setMode] = useState(initialAutoStart ? 'runner' : 'overview')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(catalogExercises[0]?.durationSec || 45)
  const [isRunning, setIsRunning] = useState(initialAutoStart)
  const [soundEnabled, setSoundEnabled] = useState(true)

  const currentEx = catalogExercises[currentIndex] || catalogExercises[0]
  const totalDurationSec = currentEx?.durationSec || 45
  const progressRatio = totalDurationSec > 0 ? (totalDurationSec - secondsLeft) / totalDurationSec : 0

  // Hide floating dock / navigation while stretch modal is active
  useEffect(() => {
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [])

  // Interval timer for runner mode
  useEffect(() => {
    if (mode !== 'runner' || !isRunning) return

    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          if (soundEnabled) chime(true)

          if (currentIndex < catalogExercises.length - 1) {
            const nextIdx = currentIndex + 1
            setCurrentIndex(nextIdx)
            return catalogExercises[nextIdx]?.durationSec || 45
          } else {
            setMode('completed')
            return 0
          }
        }

        // 3-2-1 beep countdown
        if (prev <= 4 && prev > 1 && soundEnabled) {
          beep(true, 700, 0.08)
        }

        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [mode, isRunning, currentIndex, catalogExercises, soundEnabled])

  const handleStartRunner = (startIdx = 0) => {
    setCurrentIndex(startIdx)
    setSecondsLeft(catalogExercises[startIdx]?.durationSec || 45)
    setIsRunning(true)
    setMode('runner')
  }

  const handleNext = () => {
    if (currentIndex < catalogExercises.length - 1) {
      const nextIdx = currentIndex + 1
      setCurrentIndex(nextIdx)
      setSecondsLeft(catalogExercises[nextIdx]?.durationSec || 45)
      setIsRunning(true)
    } else {
      setMode('completed')
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1
      setCurrentIndex(prevIdx)
      setSecondsLeft(catalogExercises[prevIdx]?.durationSec || 45)
      setIsRunning(true)
    }
  }

  const handleOpenDetail = (e, def) => {
    e.stopPropagation()
    if (def) {
      exerciseDetailSheet(def)
    }
  }

  return {
    isFa, figure, catalogExercises,
    mode, setMode, currentIndex, secondsLeft, isRunning, setIsRunning, soundEnabled, setSoundEnabled,
    currentEx, progressRatio,
    handleStartRunner, handleNext, handlePrev, handleOpenDetail,
  }
}