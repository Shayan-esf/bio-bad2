import { addClass, deleteClass, ensureTrainerState, saveAttendance, updateClass } from '@domains/coaching/lib/trainer/trainer.js'
import { buildWeekPlanFromDays, extendTraineePlan, nutritionSync, punchSessionQuota } from '@domains/coaching/lib/coach-trainees-model.js'
import { saveDietPlan } from '@domains/nutrition/lib/diet/diet-api.js'
import { formatJalaliNumeric, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { DEFAULT_DOSSIER_SUB } from '../components/dossier/dossier-tabs.js'

export function useTraineeActionHandlers(scope) {
  const { selectedTrainee, openDossier, setFollowUpContext, setFollowUpTrainee, setGymClasses, setIsFollowUpModalOpen, setTraineesList, toast } = scope

  const handleOpenTraineeDossier = (traineeId, subTab = DEFAULT_DOSSIER_SUB) => {
      openDossier(traineeId, subTab)
    }

  const handlePunchTraineeSession = (traineeId, e) => {
      e?.stopPropagation()
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== traineeId) return t
          const punched = punchSessionQuota(t)
          if (punched.ended) {
            toast(`جلسات بسته تمرینی «${t.name}» به پایان رسیده و نیازمند تمدید است.`)
            return t
          }
          toast(`۱ جلسه از سهمیه «${t.name}» کسر شد. (مانده: ${toPersianDigits(punched.remaining)} جلسه)`)
          return punched.trainee
        })
      )
    }

  const handleOpenFollowUp = (trainee, context = 'at_risk') => {
      setFollowUpTrainee(trainee)
      setFollowUpContext(context)
      setIsFollowUpModalOpen(true)
    }

  const handleExtendTraineePlan = traineeId => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== traineeId) return t
          toast(`دوره ورزشی «${t.name}» به مدت ۴ هفته و ۱۲ جلسه تمدید شد.`)
          return extendTraineePlan(t)
        })
      )
    }

  const handleAddGymClass = newClass => {
      setGymClasses(prev => [newClass, ...prev])
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        addClass(draft, newClass)
      })
      toast(`کلاس «${newClass.title}» ایجاد و در سیستم ثبت شد.`)
    }

  const handleUpdateGymClass = (classId, patch) => {
      setGymClasses(prev =>
        prev.map(c => (c.id === classId ? { ...c, ...patch } : c))
      )
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        updateClass(draft, classId, patch)
      })
    }

  const handleDeleteGymClass = classId => {
      setGymClasses(prev => prev.filter(c => c.id !== classId))
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        deleteClass(draft, classId)
      })
      toast('کلاس با موفقیت حذف شد.')
    }

  const handleClassSessionComplete = classId => {
      setGymClasses(prev =>
        prev.map(c => {
          if (c.id !== classId) return c
          const nextDone = (c.completedSessions || 0) + 1
          toast(`جلسه کلاس «${c.title}» برگزار شد (${toPersianDigits(nextDone)} از ${toPersianDigits(c.totalPlannedSessions)}).`)
          return { ...c, completedSessions: nextDone }
        })
      )
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        const target = draft.trainer.classes.find(c => c.id === classId)
        if (target) {
          target.completedSessions = (target.completedSessions || 0) + 1
        }
      })
    }

  const handleSaveClassAttendance = (classId, attendanceMap) => {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        saveAttendance(draft, classId, attendanceMap)
      })
      toast('حضور و غیاب جلسه با موفقیت در پایگاه داده ثبت شد.')
    }

  const handleSendPlan = () => {
      if (!selectedTrainee) return
      const days = selectedTrainee.workoutDays || []
      if (!days.length) {
        toast('ابتدا حداقل یک روز تمرینی برای شاگرد طراحی کنید.')
        return
      }

      const plan = buildWeekPlanFromDays(days, selectedTrainee)

      useStore.getState().update(draft => {
        draft.routines = plan.routines
        draft.week = { ...plan.week }
        draft.rotation = plan.rotation
        draft.scheduleMode = 'week'

        if (plan.nutrition) {
          draft.dietPlan = {
            calories: plan.nutrition.targetCalories,
            protein: plan.nutrition.proteinGrams,
            carbs: plan.nutrition.carbsGrams,
            fat: plan.nutrition.fatsGrams,
            waterLiters: plan.nutrition.waterTargetLiters,
          }
          if (!draft.calories) draft.calories = {}
          draft.calories.goals = {
            calories: plan.nutrition.targetCalories,
            protein: plan.nutrition.proteinGrams,
            carbs: plan.nutrition.carbsGrams,
            fat: plan.nutrition.fatsGrams,
          }
        }
      })

      toast(`برنامه تمرینی «${selectedTrainee.name}» با موفقیت همگام‌سازی شد و در صفحه برنامه تمرینات کاربر فعال شد!`)
    }

  const handleUpdateNutrition = (nutrition, dietPlan) => {
      const sync = nutritionSync(selectedTrainee, nutrition, dietPlan)

      setTraineesList(prevList =>
        prevList.map(t => (t.id === selectedTrainee.id ? { ...t, ...sync.traineePatch } : t))
      )
      useStore.getState().update(draft => {
        if (sync.storePatch.dietPlan) {
          draft.dietPlan = sync.storePatch.dietPlan
        }
        if (!draft.calories) draft.calories = {}
        draft.calories.goals = sync.storePatch.caloriesGoals
        if (!draft.nutrition) draft.nutrition = { targets: {}, presets: [], logs: {} }
        draft.nutrition.targets = sync.storePatch.nutritionTargets
        draft.nutrition.prescribedSupplements = sync.supplementList
        draft.nutrition.supplements = sync.supplementList
        draft.nutrition.presets = sync.storePatch.nutritionPresets

        if (!draft.profile) draft.profile = {}
        draft.profile.supplements = sync.supplementIds
        draft.profile.prescribedSupplements = sync.supplementList
        draft.profile._ts = sync.storePatch.ts
      })

      if (dietPlan) {
        const targetUid = selectedTrainee?.userId || selectedTrainee?.id
        const payloadPlan = {
          ...dietPlan,
          supplements: sync.supplementList,
        }
        saveDietPlan(payloadPlan, targetUid).catch(err => {
          console.warn('saveDietPlan error:', err)
        })
      }

      toast(`رژیم غذایی و مکمل‌های «${selectedTrainee.name}» با موفقیت همگام‌سازی شد و در پروفایل و صفحه مکمل‌ها ثبت گردید!`)
    }

  const handleSendDietPlan = async (nutrition, dietPlan) => {
      if (!selectedTrainee) return
      handleUpdateNutrition(nutrition, dietPlan)
      toast(`رژیم غذایی اختصاصی با موفقیت به پروفایل «${selectedTrainee.name}» ارسال شد و برای شاگرد فعال گردید!`)
    }

  const handleLogWeighIn = ({ w, note }) => {
      useStore.getState().update(draft => {
        if (!Array.isArray(draft.bodyweight)) draft.bodyweight = []
        draft.bodyweight.unshift({ d: todayISO(), w, note })
      })
      toast(`توزین جدید (${toPersianDigits(w)} کیلوگرم) با موفقیت در پرونده شاگرد ثبت شد.`)
    }

  const handleLogMeasurement = measurements => {
      useStore.getState().update(draft => {
        if (!Array.isArray(draft.measurements)) draft.measurements = []
        draft.measurements.unshift({ d: todayISO(), ...measurements })
      })
      toast('سایزهای جدید دور عضلات در پروفایل آنتروپومتریک شاگرد ثبت شد.')
    }

  const handleRenewSubscription = () => {
      const expiresAt = Date.now() + 30 * 86400000
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const billing = t.billing || {}
          return {
            ...t,
            billing: {
              ...billing,
              subscriptionStatus: 'active',
              daysRemaining: 30,
              cycleEndDate: formatJalaliNumeric(new Date(expiresAt)),
            },
          }
        })
      )
      useStore.getState().update(draft => {
        if (!draft.subscription) draft.subscription = {}
        draft.subscription.active = true
        draft.subscription.tier = 'premium'
        draft.subscription.expiresAt = expiresAt
      })
      toast(`اشتراک دوره و پکیج «${selectedTrainee.name}» به مدت ۳۰ روز تمدید شد.`)
    }

  const handleIssueInvoice = invoice => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const billing = t.billing || {}
          const receipts = [invoice, ...(billing.receipts || [])]
          return {
            ...t,
            billing: { ...billing, receipts },
          }
        })
      )
      toast(
        invoice.status === 'verified'
          ? `رسید واریز «${invoice.receiptId}» با کد پیگیری ثبت و تایید شد.`
          : `رسید واریز «${invoice.receiptId}» به عنوان «در انتظار بررسی» ثبت شد.`
      )
    }

  const handleUpdateMedicalNotes = ({ injuries, prohibitedExercises, medicalNotes }) => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          return {
            ...t,
            notes: {
              ...(t.notes || {}),
              injuries,
              prohibitedExercises,
              medicalNotes,
            },
          }
        })
      )
      useStore.getState().update(draft => {
        if (!draft.profile) draft.profile = {}
        draft.profile.injuries = injuries
        draft.profile.medicalNotes = medicalNotes
        draft.profile.caveats = prohibitedExercises
      })
      toast('ملاحظات پزشکی و پرهیزهای حرکتی در پرونده سلامت ذخیره شد.')
    }

  const handleAddCoachNote = noteObj => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const notes = t.notes || {}
          const coachLogs = [noteObj, ...(notes.coachLogs || [])]
          return {
            ...t,
            notes: { ...notes, coachLogs },
          }
        })
      )
      useStore.getState().update(draft => {
        if (!draft.dayNotes) draft.dayNotes = {}
        draft.dayNotes[todayISO()] = { tag: 'coach', text: noteObj.text, _ts: Date.now() }
      })
      toast('یادداشت مربی در سوابق شاگرد ذخیره شد.')
    }

  const handleDeleteCoachNote = noteIdx => {
      setTraineesList(prevList =>
        prevList.map(t => {
          if (t.id !== selectedTrainee.id) return t
          const notes = t.notes || {}
          const coachLogs = (notes.coachLogs || []).filter((_, idx) => idx !== noteIdx)
          return {
            ...t,
            notes: { ...notes, coachLogs },
          }
        })
      )
      toast('یادداشت مربی حذف شد.')
    }

  return { handleAddCoachNote, handleAddGymClass, handleClassSessionComplete, handleDeleteCoachNote, handleDeleteGymClass, handleExtendTraineePlan, handleIssueInvoice, handleLogMeasurement, handleLogWeighIn, handleOpenFollowUp, handleOpenTraineeDossier, handlePunchTraineeSession, handleRenewSubscription, handleSaveClassAttendance, handleSendDietPlan, handleSendPlan, handleUpdateGymClass, handleUpdateMedicalNotes, handleUpdateNutrition }
}
