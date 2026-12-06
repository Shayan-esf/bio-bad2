import { buildDaysFromRoutineBank, goalsSync, makeTrainee, normalizeSupplements } from '@domains/coaching/lib/coach-trainees-model.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { exercisePicker } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'

export function usePlanCompositionHandlers(scope) {
  const { activeDayIdx, ghostCoach, saveCoachBankItem, selectedTrainee, setActiveDayIdx, setIsRoutineBankModalOpen, setTraineesList, markPlanDraft, toast, user, isPro, freeTraineeCap, traineesList, setActiveMainTab } = scope

  const handleOpenAddExercise = () => {
      exercisePicker(pickedEx => {
        if (!pickedEx) return
        const exId = pickedEx.id
        const exName = exerciseNameFor(pickedEx) || pickedEx.n || pickedEx.name || 'حرکت ورزشی'

        setTraineesList(prevList =>
          prevList.map(t => {
            if (t.id !== selectedTrainee.id) return t
            const days = [...(t.workoutDays || [])]
            if (!days[activeDayIdx]) return t
            const exercises = [...(days[activeDayIdx].exercises || [])]
            exercises.push({
              id: exId,
              name: exName,
              sets: 3,
              reps: '10-12',
              rpe: '8',
              restSec: 90,
              load: '',
              cue: '',
              setType: 'normal',
            })
            days[activeDayIdx] = { ...days[activeDayIdx], exercises }
            return { ...t, workoutDays: days }
          })
        )
        markPlanDraft?.(selectedTrainee.id)
        toast(`حرکت «${exName}» از کاتالوگ به جلسه اضافه شد.`)
      }, { title: 'انتخاب حرکت از کاتالوگ بیوپاد' })
    }

  const handleOpenTemplateModal = () => {
      setIsRoutineBankModalOpen(true)
    }

  const handleSaveTemplateToBank = () => {
      if (!selectedTrainee) return
      const days = (selectedTrainee.workoutDays || []).map(day => ({ ...day }))
      if (!days.length) {
        toast('ابتدا یک جلسه تمرینی بسازید، بعد آن را در بانک ذخیره کنید.')
        return
      }
      const title =
        selectedTrainee.currentPlanName || selectedTrainee.split || `الگوی ${selectedTrainee.name}`
      saveCoachBankItem({
        kind: 'workout',
        title,
        subtitle: `برنامه شاگرد ${selectedTrainee.name}`,
        source: 'trainee_plan',
        payload: { days, split: title },
      })
      toast(`الگوی «${title}» در بانک برنامه تمرینی شما ذخیره شد.`)
    }

  const handleSelectStarterTemplate = tpl => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          return {
            ...t,
            split: tpl.title.split('(')[0].trim(),
            workoutDays: structuredClone(tpl.days),
          }
        })
      )
      setActiveDayIdx(0)
      markPlanDraft?.(selectedTrainee.id)
      toast(`الگوی «${tpl.title}» روی برنامه شاگرد اعمال شد.`)
    }

  const handleSelectCoachBankRoutine = record => {
      const days = record.payload?.days
      if (!Array.isArray(days) || !days.length) {
        toast('این الگو جلسه‌ای ندارد و قابل اعمال نیست.')
        return
      }
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          return {
            ...t,
            split: record.payload?.split || record.title,
            workoutDays: structuredClone(days),
          }
        })
      )
      setActiveDayIdx(0)
      markPlanDraft?.(selectedTrainee.id)
      toast(`الگوی «${record.title}» از بانک شما روی برنامه شاگرد اعمال شد.`)
    }

  const handleSelectRoutineBankPlan = item => {
      const importedDays = buildDaysFromRoutineBank(item)

      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          return {
            ...t,
            split: item.planTitleFa,
            currentPlanName: item.planTitleFa,
            workoutDays: importedDays,
          }
        })
      )
      setActiveDayIdx(0)
      markPlanDraft?.(selectedTrainee.id)
      toast(`برنامه «${item.planTitleFa}» از بانک روتین‌ها با موفقیت درون‌ریزی شد!`)
    }

  const handleUpdateExerciseField = (exId, field, val) => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const days = [...(t.workoutDays || [])]
          if (!days[activeDayIdx]) return t
          const exercises = days[activeDayIdx].exercises.map(e =>
            e.id === exId ? { ...e, [field]: val } : e
          )
          days[activeDayIdx] = { ...days[activeDayIdx], exercises }
          return { ...t, workoutDays: days }
        })
      )
      markPlanDraft?.(selectedTrainee.id)
    }

  const handleUpdatePlanField = (field, val) => {
    if (!selectedTrainee) return
    const next =
      field === 'daysPerWeek' || field === 'planWeek' || field === 'planTotalWeeks'
        ? Number(val) || 0
        : val
    setTraineesList(prevList =>
      prevList.map(t => (t.id === selectedTrainee.id ? { ...t, [field]: next } : t))
    )
    markPlanDraft?.(selectedTrainee.id)
  }

  const handleRemoveExercise = exId => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const days = [...(t.workoutDays || [])]
          if (!days[activeDayIdx]) return t
          const exercises = days[activeDayIdx].exercises.filter(e => e.id !== exId)
          days[activeDayIdx] = { ...days[activeDayIdx], exercises }
          return { ...t, workoutDays: days }
        })
      )
      markPlanDraft?.(selectedTrainee.id)
      toast('حرکت حذف شد.')
    }

  const handleAddWorkoutDay = () => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const days = [...(t.workoutDays || [])]
          const newDayIdx = days.length + 1
          days.push({
            dayId: `d_${Date.now()}`,
            title: `روز ${toPersianDigits(newDayIdx)}: جلسه تکمیلی`,
            targetMuscles: 'تمرین کل بدن / مهارتی',
            exercises: [],
          })
          return { ...t, workoutDays: days }
        })
      )
      setActiveDayIdx((selectedTrainee.workoutDays || []).length)
      markPlanDraft?.(selectedTrainee.id)
      toast('روز تمرینی جدید افزوده شد.')
    }

  const handleDuplicateWorkoutDay = dayIdx => {
      if (!selectedTrainee) return
      const currentDays = selectedTrainee.workoutDays || []
      const sourceDay = currentDays[dayIdx]
      if (!sourceDay) return
      const cloned = structuredClone(sourceDay)
      cloned.dayId = `d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      cloned.title = `${sourceDay.title} (کپی)`
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const days = [...(t.workoutDays || [])]
          days.splice(dayIdx + 1, 0, cloned)
          return { ...t, workoutDays: days }
        })
      )
      setActiveDayIdx(dayIdx + 1)
      markPlanDraft?.(selectedTrainee.id)
      toast(`جلسه «${sourceDay.title}» کپی شد.`)
    }

  const handleCopyPlanToTrainees = targetTraineeIds => {
      if (!selectedTrainee) return
      const sourceDays = selectedTrainee.workoutDays || []
      if (!sourceDays.length) {
        toast('برنامه این شاگرد هنوز جلسه‌ای برای کپی کردن ندارد.')
        return
      }
      const idSet = new Set((targetTraineeIds || []).filter(id => id && id !== selectedTrainee.id))
      if (idSet.size === 0) return
      const snapshots = new Map()
      const targetNames = []
      setTraineesList(prevList =>
        prevList.map(t => {
          if (!idSet.has(t.id)) return t
          snapshots.set(t.id, t)
          targetNames.push(t.name)
          return {
            ...t,
            split: selectedTrainee.split || t.split,
            currentPlanName: selectedTrainee.currentPlanName || t.currentPlanName,
            periodizationPhase: selectedTrainee.periodizationPhase || t.periodizationPhase,
            planWeek: selectedTrainee.planWeek ?? t.planWeek,
            planTotalWeeks: selectedTrainee.planTotalWeeks ?? t.planTotalWeeks,
            workoutDays: structuredClone(sourceDays),
          }
        })
      )
      if (snapshots.size === 0) return
      snapshots.forEach((_, id) => markPlanDraft?.(id))
      const label =
        snapshots.size === 1
          ? `برنامه تمرینی روی پرونده «${targetNames[0]}» کپی شد.`
          : `برنامه تمرینی برای ${toPersianDigits(snapshots.size)} شاگرد کپی شد.`
      toast(label, {
        action: 'بازگشت',
        onAction: () => {
          setTraineesList(prevList => prevList.map(t => snapshots.get(t.id) || t))
          toast('کپی برنامه لغو شد.')
        },
      })
    }

  const handleBulkApplyWorkoutTemplate = (traineeIds, workoutDays, splitTitle) => {
      const idSet = new Set(traineeIds || [])
      if (idSet.size === 0 || !Array.isArray(workoutDays) || !workoutDays.length) return
      const snapshots = new Map()
      setTraineesList(prevList =>
        prevList.map(t => {
          if (!idSet.has(t.id)) return t
          snapshots.set(t.id, t)
          return {
            ...t,
            split: splitTitle || t.split,
            currentPlanName: splitTitle || t.currentPlanName,
            workoutDays: structuredClone(workoutDays),
          }
        })
      )
      if (snapshots.size === 0) return
      snapshots.forEach((_, id) => markPlanDraft?.(id))
      toast(`الگوی «${splitTitle || 'تمرینی'}» برای ${toPersianDigits(snapshots.size)} شاگرد اعمال شد.`, {
        action: 'بازگشت',
        onAction: () => {
          setTraineesList(prevList => prevList.map(t => snapshots.get(t.id) || t))
          toast('انتساب گروهی الگو لغو شد.')
        },
      })
    }

  const handleRemoveWorkoutDay = dayIdx => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const days = (t.workoutDays || []).filter((_, idx) => idx !== dayIdx)
          return { ...t, workoutDays: days }
        })
      )
      setActiveDayIdx(0)
      markPlanDraft?.(selectedTrainee.id)
      toast('جلسه تمرینی حذف شد.')
    }

  const handleApplyWorkoutPlanToTrainee = (traineeId, workoutDays, splitTitle) => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== traineeId) return t
          return {
            ...t,
            split: splitTitle || t.split,
            workoutDays: structuredClone(workoutDays),
          }
        })
      )
    }

  const handleApplyDietPlanToTrainee = (traineeId, dietData) => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== traineeId) return t
          const current = t.nutrition || {}
          return {
            ...t,
            nutrition: {
              ...current,
              targetCalories: dietData.targetCalories || current.targetCalories,
              proteinGrams: dietData.proteinGrams || current.proteinGrams,
              carbsGrams: dietData.carbsGrams || current.carbsGrams,
              fatsGrams: dietData.fatsGrams || current.fatsGrams,
              planTitle: dietData.title || current.planTitle,
            },
          }
        })
      )
    }

  const handleApplySupplementsToTrainee = (traineeId, supplements) => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== traineeId) return t
          const normalizedSupplements = normalizeSupplements(supplements)
          return {
            ...t,
            nutrition: {
              ...t.nutrition,
              supplements: normalizedSupplements,
            },
          }
        })
      )
    }

  const handleSaveComprehensiveGoals = (roadmap) => {
      if (!selectedTrainee) return
      const coachLabel = ghostCoach?.name || user?.name || 'مربی رسمی بیوپاد'
      const recordedWeightKg =
        Number(selectedTrainee.biometrics?.weightKg) || Number(selectedTrainee.weightKg) || null
      const sync = goalsSync(selectedTrainee, roadmap, coachLabel, recordedWeightKg)

      // 1. Update Coach Local Trainees List
      setTraineesList(prev =>
        prev.map(t => (t.id === selectedTrainee.id ? { ...t, ...sync.traineePatch } : t))
      )

      // 2. Direct Sync into Global App Store for Trainee Active Session
      useStore.getState().update(draft => {
        if (!draft.goals) draft.goals = {}
        const currentBw = draft.profile?.weight || draft.profile?.weightKg || recordedWeightKg || null
        const gg = roadmap.targetWeight
          ? goalsSync(selectedTrainee, roadmap, coachLabel, currentBw)
          : sync
        const prevGoals = draft.goals
        draft.goals = {
          ...prevGoals,
          ...gg.goalsDelta,
          type: roadmap.goalType || prevGoals.type || 'fat_loss',
          habits: { ...(prevGoals.habits || {}), ...gg.goalsDelta.habits },
          measurements: { ...(prevGoals.measurements || {}), ...gg.goalsDelta.measurements },
          performance: { ...(prevGoals.performance || {}), ...gg.goalsDelta.performance },
        }

        if (!draft.profile) draft.profile = {}
        draft.profile.targetWeight = roadmap.targetWeight
        draft.profile.targetWeightKg = roadmap.targetWeight
        draft.profile.targetBodyFat = roadmap.targetBfp
        draft.targetW = roadmap.targetWeight

        if (roadmap.nutrition?.waterTargetLiters) {
          draft.profile.dailyWaterMl = Math.round(roadmap.nutrition.waterTargetLiters * 1000)
        }

        if (gg.caloriesGoals) {
          if (!draft.calories) draft.calories = {}
          draft.calories.goals = gg.caloriesGoals
        }
        if (gg.nutritionMerge) {
          draft.nutrition = {
            ...(draft.nutrition || {}),
            ...gg.nutritionMerge,
          }
        }
      })

      toast(`اهداف جامع شاگرد «${selectedTrainee.name}» در تمام ابعاد (وزن، کالری، تمرین، خواب) ثبت و با پروفایل او همگام‌سازی شد!`)
    }

  const handleAddTrainee = form => {
      if (!form.name.trim()) return
      const cap = typeof freeTraineeCap === 'number' ? freeTraineeCap : Infinity
      if (!isPro && (traineesList?.length || 0) >= cap) {
        toast(`سقف ${toPersianDigits(cap)} شاگرد رایگان پر شده است؛ برای افزودن شاگرد بیشتر اشتراک PRO را فعال کنید.`)
        setActiveMainTab?.('packages')
        return
      }
      const newTrainee = makeTrainee(form)
      setTraineesList(prev => [newTrainee, ...prev])
      toast(`شاگرد «${form.name}» ثبت شد.`)
    }

  return {
    handleAddTrainee,
    handleAddWorkoutDay,
    handleApplyDietPlanToTrainee,
    handleApplySupplementsToTrainee,
    handleApplyWorkoutPlanToTrainee,
    handleBulkApplyWorkoutTemplate,
    handleCopyPlanToTrainees,
    handleDuplicateWorkoutDay,
    handleOpenAddExercise,
    handleOpenTemplateModal,
    handleRemoveExercise,
    handleRemoveWorkoutDay,
    handleSaveComprehensiveGoals,
    handleSaveTemplateToBank,
    handleSelectCoachBankRoutine,
    handleSelectRoutineBankPlan,
    handleSelectStarterTemplate,
    handleUpdateExerciseField,
    handleUpdatePlanField,
  }
}
