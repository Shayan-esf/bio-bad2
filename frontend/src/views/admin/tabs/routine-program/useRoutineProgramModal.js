import { useState, useMemo } from 'react'
import { allExercises } from '@domains/exercises/lib/exercises.js'
import { api } from '@shared/api/api.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

export function useRoutineProgramModal({ program, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const st = useStore(s => s.S)
  const catalogue = useMemo(() => allExercises(st), [st])

  const [name, setName] = useState(program?.name || '')
  const [nameFa, setNameFa] = useState(program?.nameFa || '')
  const [description, setDescription] = useState(program?.description || '')
  const [difficulty, setDifficulty] = useState(program?.difficulty || 'intermediate')
  const [daysPerWeek, setDaysPerWeek] = useState(program?.daysPerWeek || 3)
  // Published packs are the public bank; unpublished ones are the admin's private drafts.
  const [published, setPublished] = useState(program ? program.published !== false : true)
  const [routines, setRoutines] = useState(() => {
    // Stored plans carry their movements in `ex`; the builder edits `exercises`.
    if (Array.isArray(program?.routines) && program.routines.length > 0) {
      return JSON.parse(JSON.stringify(program.routines)).map(r => ({
        ...r,
        exercises: r.exercises || r.ex || [],
      }))
    }
    return [
      {
        id: 'r_1',
        name: 'جلسه اول: سینه و جلو بازو',
        emoji: 'dumbbell',
        exercises: [
          { id: '0025', name: 'پرس سینه هالتر', sets: 4, reps: 8, rest: 90 },
          { id: '0047', name: 'پرس بالاسینه دمبل', sets: 3, reps: 10, rest: 60 },
          { id: '0241', name: 'جلو بازو هالتر ایستاده', sets: 3, reps: 10, rest: 60 },
        ],
      },
    ]
  })
  const [saving, setSaving] = useState(false)
  const [exSearch, setExSearch] = useState('')
  const [activeDayIdx, setActiveDayIdx] = useState(0)

  // Filtered exercises for adding to active day
  const filteredExercises = useMemo(() => {
    if (!exSearch.trim()) return []
    const q = exSearch.trim().toLowerCase()
    return catalogue
      .filter(e => {
        const n = (e.n || '').toLowerCase()
        const fa = (e.nameFa || e.fa || '').toLowerCase()
        return n.includes(q) || fa.includes(q)
      })
      .slice(0, 8)
  }, [exSearch, catalogue])

  const handleAddDay = () => {
    const nextIdx = routines.length + 1
    setRoutines(prev => [
      ...prev,
      {
        id: `r_${Date.now()}_${nextIdx}`,
        name: `جلسه ${nextIdx}`,
        emoji: 'dumbbell',
        exercises: [],
      },
    ])
    setActiveDayIdx(routines.length)
  }

  const handleRemoveDay = idx => {
    if (routines.length <= 1) {
      toast('برنامه باید حداقل یک روز تمرینی داشته باشد')
      return
    }
    setRoutines(prev => prev.filter((_, i) => i !== idx))
    setActiveDayIdx(prev => Math.max(0, prev - 1))
  }

  const handleDayNameChange = (idx, newName) => {
    setRoutines(prev => prev.map((r, i) => (i === idx ? { ...r, name: newName } : r)))
  }

  const handleAddExerciseToDay = ex => {
    const day = routines[activeDayIdx]
    if (!day) return
    const newExItem = {
      id: ex.id,
      name: exerciseNameFor(ex, false),
      sets: 3,
      reps: 10,
      rest: ex.rest || 60,
    }
    setRoutines(prev =>
      prev.map((r, i) =>
        i === activeDayIdx ? { ...r, exercises: [...(r.exercises || []), newExItem] } : r
      )
    )
    setExSearch('')
    toast(`«${newExItem.name}» به روز تمرینی اضافه شد`)
  }

  const handleRemoveExercise = (dayIdx, exIdx) => {
    setRoutines(prev =>
      prev.map((r, i) =>
        i === dayIdx ? { ...r, exercises: r.exercises.filter((_, idx) => idx !== exIdx) } : r
      )
    )
  }

  const handleExerciseParamChange = (dayIdx, exIdx, field, val) => {
    setRoutines(prev =>
      prev.map((r, i) => {
        if (i !== dayIdx) return r
        const updated = [...r.exercises]
        const finalVal = field === 'sets' ? (val === '' ? '' : Math.max(1, Number(val) || 1)) : val
        updated[exIdx] = { ...updated[exIdx], [field]: finalVal }
        return { ...r, exercises: updated }
      })
    )
  }

  const handleApplySetScheme = (dayIdx, exIdx, { sets, reps, display }) => {
    setRoutines(prev =>
      prev.map((r, i) => {
        if (i !== dayIdx) return r
        const updated = [...r.exercises]
        updated[exIdx] = {
          ...updated[exIdx],
          sets,
          reps,
          setScheme: display,
        }
        return { ...r, exercises: updated }
      })
    )
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!name.trim()) {
      toast('لطفاً نام انگلیسی برنامه را وارد کنید')
      return
    }
    if (!nameFa.trim()) {
      toast('لطفاً نام فارسی برنامه را وارد کنید')
      return
    }

    try {
      setSaving(true)
      const payload = {
        id: program?.id || undefined,
        name: name.trim(),
        nameFa: nameFa.trim(),
        description: description.trim() || undefined,
        difficulty,
        daysPerWeek: Number(daysPerWeek),
        routines,
        published,
        active: true,
      }

      await api('/api/admin/system-routines', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      toast(program ? 'برنامه تمرینی با موفقیت ویرایش شد' : 'برنامه تمرینی رسمی با موفقیت ثبت شد')
      onSaved()
      onClose()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره برنامه تمرینی')
    } finally {
      setSaving(false)
    }
  }

  return {
    name,
    setName,
    nameFa,
    setNameFa,
    description,
    setDescription,
    difficulty,
    setDifficulty,
    daysPerWeek,
    setDaysPerWeek,
    published,
    setPublished,
    routines,
    saving,
    exSearch,
    setExSearch,
    activeDayIdx,
    setActiveDayIdx,
    filteredExercises,
    handleAddDay,
    handleRemoveDay,
    handleDayNameChange,
    handleAddExerciseToDay,
    handleRemoveExercise,
    handleExerciseParamChange,
    handleApplySetScheme,
    handleSubmit,
  }
}