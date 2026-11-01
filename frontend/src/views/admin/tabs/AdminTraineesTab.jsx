import React, { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import {
  ensureTrainerState,
  updateTrainee,
  updateTraineePlanWithHistory,
} from '@domains/coaching/lib/trainer/trainer.js'
import { TRAINEES } from '@data/coaching/trainer-defaults.js'

// Subcomponents
import AdminTraineesHeader from './trainees/AdminTraineesHeader.jsx'
import AdminTraineesKpiBar from './trainees/AdminTraineesKpiBar.jsx'
import AdminTraineesFilters from './trainees/AdminTraineesFilters.jsx'
import AdminTraineesTable from './trainees/AdminTraineesTable.jsx'
import AdminPlanComparisonModal from './trainees/AdminPlanComparisonModal.jsx'
import AdminPlanEditorModal from './trainees/AdminPlanEditorModal.jsx'
import AdminTraineeDossierModal from './trainees/AdminTraineeDossierModal.jsx'

// Pure derivations / data transforms
import { filterTrainees, sessionQuotaOf } from './trainees/traineeListFilters.js'
import {
  applyExtendedPlanToTrainee,
  applyPunchedSessionToTrainee,
  applyReassignedCoachToTrainee,
  applySavedPlanToTrainee,
  extendTraineeInDraft,
  punchSessionInDraft,
  reassignCoachInDraft,
} from './trainees/traineePlanMutations.js'

export default function AdminTraineesTab() {
  const toast = useUI(s => s.toast)
  const [trainees, setTrainees] = useState([])
  const [coaches, setCoaches] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // all | needs_renewal | active | expired | pending_checkin | at_risk
  const [coachFilter, setCoachFilter] = useState('all')
  const [tierFilter, setTierFilter] = useState('all') // all | private | semi_private

  // Modals
  const [comparisonTrainee, setComparisonTrainee] = useState(null)
  const [editorTrainee, setEditorTrainee] = useState(null)
  const [dossierTrainee, setDossierTrainee] = useState(null)

  // 1. Load Trainees and Coaches
  const loadData = async () => {
    try {
      setLoading(true)
      const [coachesRes, traineesRes] = await Promise.allSettled([
        api('/api/admin/coaches'),
        api('/api/admin/trainees'),
      ])

      if (coachesRes.status === 'fulfilled' && coachesRes.value?.coaches) {
        setCoaches(coachesRes.value.coaches)
      }

      let loadedTrainees = []
      if (traineesRes.status === 'fulfilled' && Array.isArray(traineesRes.value?.trainees) && traineesRes.value.trainees.length > 0) {
        loadedTrainees = traineesRes.value.trainees
      } else {
        // Fallback to store or defaults
        const storeTrainees = useStore.getState().S?.trainer?.trainees
        if (Array.isArray(storeTrainees) && storeTrainees.length > 0) {
          loadedTrainees = storeTrainees
        } else {
          loadedTrainees = TRAINEES
        }
      }

      setTrainees(loadedTrainees)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری اطلاعات شاگردان')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 2. Filtered Trainees
  const filteredTrainees = useMemo(() => {
    return filterTrainees(trainees, { search, statusFilter, coachFilter, tierFilter })
  }, [trainees, search, statusFilter, coachFilter, tierFilter])

  // 3. Handlers
  const handleSavePlan = async (traineeId, newPlanData, changeNotes) => {
    try {
      // API call
      await api('/api/admin/trainees/update-plan', {
        method: 'POST',
        body: JSON.stringify({
          traineeId,
          planName: newPlanData.currentPlanName,
          split: newPlanData.split,
          daysPerWeek: newPlanData.daysPerWeek,
          workoutDays: newPlanData.workoutDays,
          nutrition: newPlanData.nutrition,
          periodizationPhase: newPlanData.periodizationPhase,
          planExpiryDays: newPlanData.planExpiryDays,
          changeNotes,
        }),
      }).catch(() => {})

      // Update local state
      setTrainees(prev =>
        prev.map(t => applySavedPlanToTrainee(t, traineeId, newPlanData, changeNotes))
      )

      // Update store
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        updateTraineePlanWithHistory(draft, traineeId, newPlanData, { changeNotes, updatedBy: 'مدیریت سیستم' })
      })

      toast('برنامه با موفقیت به‌روزرسانی و به شاگرد ابلاغ شد ✅')
    } catch (e) {
      toast(e.message || 'خطا در ثبت برنامه')
    }
  }

  const handleExtendPlan = async (traineeId) => {
    try {
      await api('/api/admin/trainees/extend', {
        method: 'POST',
        body: JSON.stringify({ traineeId, days: 28, sessions: 12 }),
      }).catch(() => {})

      setTrainees(prev => prev.map(t => applyExtendedPlanToTrainee(t, traineeId)))

      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        extendTraineeInDraft(draft, traineeId)
      })

      toast('دوره ورزشی به مدت ۴ هفته و ۱۲ جلسه تمدید شد ✅')
    } catch (e) {
      toast(e.message || 'خطا در تمدید دوره')
    }
  }

  const handlePunchSession = (traineeId) => {
    setTrainees(prev =>
      prev.map(t => {
        if (t.id !== traineeId) return t
        if (sessionQuotaOf(t).remainingSessions <= 0) {
          toast('سهمیه جلسات این شاگرد به اتمام رسیده است')
          return t
        }
        const updated = applyPunchedSessionToTrainee(t)
        toast(`۱ جلسه ثبت حضور شد (مانده: ${toPersianDigits(updated.sessionQuota.remainingSessions)} جلسه)`)
        return updated
      })
    )

    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      punchSessionInDraft(draft, traineeId)
    })
  }

  const handleReassignCoach = async (traineeId, coachId, coachName) => {
    try {
      await api('/api/admin/trainees/reassign-coach', {
        method: 'POST',
        body: JSON.stringify({ traineeId, coachId, coachName }),
      }).catch(() => {})

      setTrainees(prev => prev.map(t => applyReassignedCoachToTrainee(t, traineeId, coachId, coachName)))

      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        reassignCoachInDraft(draft, traineeId, coachId, coachName)
      })

      toast(`مربی شاگرد با موفقیت به «${coachName}» تغییر یافت ✅`)
    } catch (e) {
      toast(e.message || 'خطا در انتساب مربی')
    }
  }

  const handleApplyComparedPlan = (traineeId, comparedPlan) => {
    handleSavePlan(
      traineeId,
      {
        currentPlanName: comparedPlan.currentPlanName || 'برنامه انتخابی از مقایسه',
        workoutDays: comparedPlan.workoutDays || [],
        nutrition: comparedPlan.nutrition || null,
        split: comparedPlan.currentPlanName || 'اسپلیت جدید',
        daysPerWeek: (comparedPlan.workoutDays || []).length || 3,
        planExpiryDays: 28,
      },
      `اعمال مستقیم از موتور مقایسه (${comparedPlan.versionLabel || 'نسخه الگو'})`
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, direction: 'rtl' }}>
      {/* 1. Header & Title Banner */}
      <AdminTraineesHeader loading={loading} onRefresh={loadData} />

      {/* 2. Interactive KPI Stats Ribbon */}
      <AdminTraineesKpiBar
        trainees={trainees}
        activeFilter={statusFilter}
        onSelectFilter={setStatusFilter}
      />

      {/* 3. Filters & Search Bar */}
      <AdminTraineesFilters
        search={search}
        onSearchChange={setSearch}
        coachFilter={coachFilter}
        onCoachFilterChange={setCoachFilter}
        coaches={coaches}
        tierFilter={tierFilter}
        onTierFilterChange={setTierFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      {/* 4. Trainees & Programs Master Table */}
      <AdminTraineesTable
        trainees={filteredTrainees}
        onEdit={setEditorTrainee}
        onCompare={setComparisonTrainee}
        onOpenDossier={setDossierTrainee}
        onExtend={handleExtendPlan}
      />

      {/* 5. Modals */}
      {comparisonTrainee && (
        <AdminPlanComparisonModal
          trainee={comparisonTrainee}
          allTrainees={trainees}
          onClose={() => setComparisonTrainee(null)}
          onApplyPlanToTrainee={handleApplyComparedPlan}
        />
      )}

      {editorTrainee && (
        <AdminPlanEditorModal
          trainee={editorTrainee}
          onClose={() => setEditorTrainee(null)}
          onSave={handleSavePlan}
        />
      )}

      {dossierTrainee && (
        <AdminTraineeDossierModal
          trainee={dossierTrainee}
          coaches={coaches}
          onClose={() => setDossierTrainee(null)}
          onOpenPlanEditor={t => setEditorTrainee(t)}
          onOpenComparison={t => setComparisonTrainee(t)}
          onExtendPlan={handleExtendPlan}
          onPunchSession={handlePunchSession}
          onReassignCoach={handleReassignCoach}
        />
      )}
    </div>
  )
}
