import { useEffect, useMemo, useState } from 'react'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { ensureTrainerState, setTrainerExerciseAlias, getTrainerExerciseAlias } from '../../../lib/trainer/trainer.js'
import { createDraft, blankDay, cloneDays } from './ExerciseGifThumb.jsx'

const fa = toPersianDigits

export function useCustomRoutineForm({ isOpen, initialRoutine, starterSplits, onSaveRoutine, onClose }) {
  const [draft, setDraft] = useState(createDraft)
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [searchExQuery, setSearchExQuery] = useState('')
  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false)
  const [error, setError] = useState('')
  const [detailExercise, setDetailExercise] = useState(null)
  const [editingExKey, setEditingExKey] = useState(null)
  const [editingName, setEditingName] = useState('')
  const trainer = useStore(s => s?.S?.trainer)

  const isEdit = Boolean(initialRoutine?.id)

  useEffect(() => {
    if (!isOpen) return
    setDraft(
      initialRoutine
        ? {
            title: initialRoutine.title || '',
            desc: initialRoutine.desc || '',
            category: initialRoutine.category || 'splits',
            days: cloneDays(initialRoutine.days || initialRoutine.workoutDays),
          }
        : createDraft()
    )
    setActiveDayIdx(0)
    setSearchExQuery('')
    setError('')
  }, [isOpen, initialRoutine])

  const days = draft.days
  const currentDay = days[Math.min(activeDayIdx, days.length - 1)]
  const currentDayIdx = days.indexOf(currentDay)
  const totalExercises = days.reduce((sum, day) => sum + day.exercises.length, 0)

  const exerciseSearchResults = useMemo(() => {
    const q = searchExQuery.trim().toLowerCase()
    if (q.length < 2) return []
    return Object.keys(EXIDX)
      .filter(id => {
        const item = EXIDX[id]
        if (!item) return false
        const nameFa = exerciseNameFor(item)?.toLowerCase() || ''
        const nameEn = (item.n || '').toLowerCase()
        return nameFa.includes(q) || nameEn.includes(q)
      })
      .slice(0, 8)
  }, [searchExQuery])

  const patchDay = (index, patch) =>
    setDraft(current => ({
      ...current,
      days: current.days.map((day, i) => (i === index ? { ...day, ...patch } : day)),
    }))

  const patchExercise = (dayIndex, exIndex, patch) =>
    setDraft(current => ({
      ...current,
      days: current.days.map((day, i) =>
        i === dayIndex
          ? { ...day, exercises: day.exercises.map((ex, j) => (j === exIndex ? { ...ex, ...patch } : ex)) }
          : day
      ),
    }))

  const handleAddDay = () => {
    setDraft(current => ({ ...current, days: [...current.days, blankDay(current.days.length + 1)] }))
    setActiveDayIdx(days.length)
    setSearchExQuery('')
  }

  const handleRemoveDay = index => {
    if (days.length <= 1) return
    setDraft(current => ({ ...current, days: current.days.filter((_, i) => i !== index) }))
    setActiveDayIdx(Math.max(0, index - 1))
  }

  const handleMoveDay = dir => {
    const target = currentDayIdx + dir
    if (target < 0 || target >= days.length) return
    setDraft(current => {
      const next = [...current.days]
      ;[next[currentDayIdx], next[target]] = [next[target], next[currentDayIdx]]
      return { ...current, days: next }
    })
    setActiveDayIdx(target)
  }

  const handleDuplicateDay = () => {
    if (!currentDay) return
    const copy = JSON.parse(JSON.stringify(currentDay))
    copy.dayId = `day_${Date.now()}_copy`
    copy.title = `${currentDay.title || `روز ${fa(currentDayIdx + 1)}`} (کپی)`
    setDraft(current => {
      const next = [...current.days]
      next.splice(currentDayIdx + 1, 0, copy)
      return { ...current, days: next }
    })
    setActiveDayIdx(currentDayIdx + 1)
    setSearchExQuery('')
  }

  const handleLoadTemplate = splitId => {
    const split = starterSplits.find(item => item.id === splitId)
    if (!split || !split.days?.length) return
    setDraft(current => ({
      ...current,
      title: current.title.trim() ? current.title : split.title,
      desc: current.desc.trim() ? current.desc : split.desc || '',
      category: 'splits',
      days: cloneDays(split.days),
    }))
    setActiveDayIdx(0)
    setSearchExQuery('')
    setError('')
  }

  const handleAddExercise = exerciseId => {
    const catalogItem = EXIDX[exerciseId]
    if (!catalogItem || !currentDay) return
    const coachAlias = getTrainerExerciseAlias(trainer, exerciseId)
    const exName = coachAlias || exerciseNameFor(catalogItem)
    const newExercise = {
      id: exerciseId,
      name: exName,
      customName: coachAlias || undefined,
      sets: 3,
      reps: '10-12',
      rpe: '8',
      restSec: 60,
      load: '',
      setType: 'normal',
      cue: catalogItem.instructions?.[0] || 'دامنه کامل حرکتی',
    }
    patchDay(currentDayIdx, { exercises: [...currentDay.exercises, newExercise] })
    setSearchExQuery('')
  }

  const handleStartEditExerciseName = (exIndex, currentName) => {
    setEditingExKey(exIndex)
    setEditingName(currentName || '')
  }

  const handleSaveExerciseName = exIndex => {
    const trimmed = (editingName || '').trim()
    if (!trimmed || !currentDay) {
      setEditingExKey(null)
      return
    }
    const next = [...currentDay.exercises]
    const currentEx = next[exIndex]
    if (!currentEx) return
    next[exIndex] = { ...currentEx, name: trimmed, customName: trimmed }
    patchDay(currentDayIdx, { exercises: next })
    setEditingExKey(null)

    useStore.getState().update?.(stateDraft => {
      ensureTrainerState(stateDraft)
      setTrainerExerciseAlias(stateDraft.trainer, currentEx.id, trimmed)
    })
  }

  const handleResetExerciseName = exIndex => {
    if (!currentDay) return
    const next = [...currentDay.exercises]
    const currentEx = next[exIndex]
    if (!currentEx) return
    const catItem = EXIDX[currentEx.id]
    const defaultName = catItem ? exerciseNameFor(catItem) : currentEx.name
    next[exIndex] = { ...currentEx, name: defaultName, customName: undefined }
    patchDay(currentDayIdx, { exercises: next })
    setEditingExKey(null)

    useStore.getState().update?.(stateDraft => {
      ensureTrainerState(stateDraft)
      setTrainerExerciseAlias(stateDraft.trainer, currentEx.id, null)
    })
  }

  const handleRemoveExercise = exIndex => {
    if (!currentDay) return
    patchDay(currentDayIdx, {
      exercises: currentDay.exercises.filter((_, i) => i !== exIndex),
    })
  }

  const handleMoveExercise = (exIndex, dir) => {
    if (!currentDay) return
    const target = exIndex + dir
    if (target < 0 || target >= currentDay.exercises.length) return
    const next = [...currentDay.exercises]
    ;[next[exIndex], next[target]] = [next[target], next[exIndex]]
    patchDay(currentDayIdx, { exercises: next })
  }

  const handleSubmit = event => {
    event.preventDefault()
    const title = draft.title.trim()
    if (!title) {
      setError('نام برنامه را وارد کنید تا در بانک ذخیره شود.')
      return
    }
    if (totalExercises === 0) {
      setError('حداقل یک حرکت به روزهای تمرینی اضافه کنید.')
      return
    }

    onSaveRoutine?.({
      ...(isEdit ? { id: initialRoutine.id } : {}),
      title,
      desc: draft.desc.trim() || 'الگوی تمرینی سفارشی مربی',
      category: draft.category,
      isCustom: true,
      createdAt: new Date().toISOString(),
      days,
    })
    onClose?.()
  }

  return {
    draft, setDraft, activeDayIdx, setActiveDayIdx,
    searchExQuery, setSearchExQuery, isExercisePickerOpen, setIsExercisePickerOpen,
    error, setError, detailExercise, setDetailExercise,
    editingExKey, setEditingExKey, editingName, setEditingName,
    isEdit, days, currentDay, currentDayIdx, totalExercises, exerciseSearchResults,
    patchDay, patchExercise, handleAddDay, handleRemoveDay, handleMoveDay, handleDuplicateDay,
    handleLoadTemplate, handleAddExercise, handleStartEditExerciseName, handleSaveExerciseName,
    handleResetExerciseName, handleRemoveExercise, handleMoveExercise, handleSubmit,
  }
}
