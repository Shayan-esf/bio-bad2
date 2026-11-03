import { useState, useMemo } from 'react'
import { getRoutineBankCatalog } from '@domains/workout/lib/trial-plan.js'
import { analyzePlanData } from './plan-analysis.js'

export function usePlanComparisonModel({ trainee, allTrainees = [] }) {
  const [compareMode, setCompareMode] = useState('history') // 'history' | 'template' | 'trainee'
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState(0)
  const [selectedTemplateId, setSelectedTemplateId] = useState('ppl')
  const [selectedTraineeBId, setSelectedTraineeBId] = useState(
    allTrainees.find(t => t.id !== trainee?.id)?.id || ''
  )
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'workouts' | 'nutrition'

  const routineBank = useMemo(() => {
    try {
      return getRoutineBankCatalog()
    } catch {
      return []
    }
  }, [])

  // Side A: Current Active Plan of the target trainee
  const planA = useMemo(() => {
    if (!trainee) return null
    return {
      currentPlanName: trainee.currentPlanName || 'برنامه فعال شاگرد',
      workoutDays: trainee.workoutDays || [],
      nutrition: trainee.nutrition || null,
      versionLabel: 'نسخه فعال جاری (Live)',
    }
  }, [trainee])

  // Side B: Comparison target based on compareMode
  const planB = useMemo(() => {
    if (compareMode === 'history') {
      const history = trainee?.planHistory || []
      if (!history.length) return null
      const item = history[selectedHistoryIdx] || history[0]
      return {
        currentPlanName: item.planName || `نسخه ${item.version || 1}`,
        workoutDays: item.workoutDays || [],
        nutrition: item.nutrition || null,
        versionLabel: `نسخه ${item.version || 1} (ثبت: ${new Date(item.savedAt || Date.now()).toLocaleDateString('fa-IR')})`,
        changeNotes: item.changeNotes,
        savedBy: item.savedBy,
      }
    }

    if (compareMode === 'template') {
      const tmpl = routineBank.find(r => r.id === selectedTemplateId) || routineBank[0]
      if (!tmpl) return null
      return {
        currentPlanName: tmpl.nameFa || tmpl.name || 'الگوی بانک برنامه',
        workoutDays: (tmpl.routines || []).map((r, i) => ({
          dayId: `d_tmpl_${i}`,
          title: r.nameFa || r.name || `روز ${i + 1}`,
          targetMuscles: r.targetMuscles || 'عضلات هدف',
          exercises: (r.exercises || []).map(e => ({
            id: e.id || `ex_${Math.random()}`,
            name: e.nameFa || e.name || 'حرکت تمرینی',
            sets: e.sets || 3,
            reps: e.reps || '10-12',
            rpe: e.rpe || '8',
            load: e.load || '',
            cue: e.cue || '',
          })),
        })),
        nutrition: null,
        versionLabel: `الگوی استاندارد کاتالوگ: ${tmpl.nameFa || tmpl.name}`,
      }
    }

    if (compareMode === 'trainee') {
      const trB = allTrainees.find(t => t.id === selectedTraineeBId)
      if (!trB) return null
      return {
        currentPlanName: trB.currentPlanName || `برنامه ${trB.name}`,
        workoutDays: trB.workoutDays || [],
        nutrition: trB.nutrition || null,
        versionLabel: `شاگرد: ${trB.name} (${trB.goal || 'هدف'})`,
      }
    }

    return null
  }, [compareMode, trainee, selectedHistoryIdx, selectedTemplateId, selectedTraineeBId, allTrainees, routineBank])

  const statsA = useMemo(() => analyzePlanData(planA, trainee?.biometrics?.weightKg || 75), [planA, trainee])
  const statsB = useMemo(() => analyzePlanData(planB, trainee?.biometrics?.weightKg || 75), [planB, trainee])

  return {
    compareMode, setCompareMode,
    selectedHistoryIdx, setSelectedHistoryIdx,
    selectedTemplateId, setSelectedTemplateId,
    selectedTraineeBId, setSelectedTraineeBId,
    activeTab, setActiveTab,
    routineBank,
    planA, planB, statsA, statsB,
  }
}