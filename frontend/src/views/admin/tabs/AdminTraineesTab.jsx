import React, { useState, useEffect, useMemo } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { useStore } from '../../../store/core/useStore.js'
import { api } from '../../../lib/api/api.js'
import {
  ensureTrainerState,
  updateTrainee,
  updateTraineePlanWithHistory,
} from '../../../lib/trainer/trainer.js'
import { TRAINEES } from '../../../lib/trainer/trainer-defaults.js'

// Subcomponents
import AdminTraineesKpiBar from './trainees/AdminTraineesKpiBar.jsx'
import AdminPlanComparisonModal from './trainees/AdminPlanComparisonModal.jsx'
import AdminPlanEditorModal from './trainees/AdminPlanEditorModal.jsx'
import AdminTraineeDossierModal from './trainees/AdminTraineeDossierModal.jsx'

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
    return trainees.filter(t => {
      // Search
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        const matchName = (t.name || '').toLowerCase().includes(q)
        const matchPhone = (t.phone || '').includes(q)
        const matchPlan = (t.currentPlanName || '').toLowerCase().includes(q)
        const matchGoal = (t.goal || '').toLowerCase().includes(q)
        if (!matchName && !matchPhone && !matchPlan && !matchGoal) return false
      }

      // Status
      if (statusFilter === 'needs_renewal') {
        const isExpiring = t.planExpiryDays != null && t.planExpiryDays <= 7
        if (t.planStatus !== 'needs_renewal' && !isExpiring) return false
      } else if (statusFilter === 'active') {
        if (t.planStatus !== 'active') return false
      } else if (statusFilter === 'expired') {
        if (t.planStatus !== 'expired' && (t.planExpiryDays != null && t.planExpiryDays > 0)) return false
      } else if (statusFilter === 'pending_checkin') {
        if (!t.hasPendingCheckin) return false
      } else if (statusFilter === 'at_risk') {
        const isAtRisk = t.churnRiskLevel === 'critical' || t.churnRiskLevel === 'moderate' || (t.daysSinceLastSession && t.daysSinceLastSession >= 7)
        if (!isAtRisk) return false
      }

      // Coach
      if (coachFilter !== 'all') {
        if (coachFilter === 'independent') {
          if (t.coachId) return false
        } else if (t.coachId !== coachFilter) {
          return false
        }
      }

      // Tier
      if (tierFilter !== 'all' && t.membershipTier !== tierFilter) {
        return false
      }

      return true
    })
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
        prev.map(t => {
          if (t.id !== traineeId) return t
          const history = Array.isArray(t.planHistory) ? [...t.planHistory] : []
          history.unshift({
            version: history.length + 1,
            savedAt: new Date().toISOString(),
            savedBy: 'مدیریت سیستم',
            planName: t.currentPlanName || 'نسخه پیشین',
            split: t.split,
            workoutDays: t.workoutDays || [],
            nutrition: t.nutrition || null,
            changeNotes,
          })

          return {
            ...t,
            ...newPlanData,
            planStatus: 'active',
            planHistory: history,
            lastUpdated: new Date().toISOString(),
          }
        })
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

      setTrainees(prev =>
        prev.map(t => {
          if (t.id !== traineeId) return t
          const q = t.sessionQuota || { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 }
          return {
            ...t,
            planStatus: 'active',
            planExpiryDays: (t.planExpiryDays || 0) + 28,
            churnRiskLevel: 'low',
            sessionQuota: {
              ...q,
              totalPackageSessions: q.totalPackageSessions + 12,
              remainingSessions: q.remainingSessions + 12,
            },
          }
        })
      )

      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        const tr = draft.trainer.trainees.find(t => t.id === traineeId)
        if (tr) {
          tr.planStatus = 'active'
          tr.planExpiryDays = (tr.planExpiryDays || 0) + 28
          tr.churnRiskLevel = 'low'
          if (!tr.sessionQuota) tr.sessionQuota = { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 }
          tr.sessionQuota.totalPackageSessions += 12
          tr.sessionQuota.remainingSessions += 12
        }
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
        const q = t.sessionQuota || { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 }
        if (q.remainingSessions <= 0) {
          toast('سهمیه جلسات این شاگرد به اتمام رسیده است')
          return t
        }
        const updatedQuota = {
          ...q,
          completedSessions: q.completedSessions + 1,
          remainingSessions: Math.max(0, q.remainingSessions - 1),
          attendedInGymCount: (q.attendedInGymCount || 0) + 1,
        }
        toast(`۱ جلسه ثبت حضور شد (مانده: ${toPersianDigits(updatedQuota.remainingSessions)} جلسه)`)
        return { ...t, sessionQuota: updatedQuota, daysSinceLastSession: 0, churnRiskLevel: 'low' }
      })
    )

    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      const tr = draft.trainer.trainees.find(t => t.id === traineeId)
      if (tr && tr.sessionQuota) {
        tr.sessionQuota.completedSessions += 1
        tr.sessionQuota.remainingSessions = Math.max(0, tr.sessionQuota.remainingSessions - 1)
        tr.sessionQuota.attendedInGymCount = (tr.sessionQuota.attendedInGymCount || 0) + 1
        tr.daysSinceLastSession = 0
        tr.churnRiskLevel = 'low'
      }
    })
  }

  const handleReassignCoach = async (traineeId, coachId, coachName) => {
    try {
      await api('/api/admin/trainees/reassign-coach', {
        method: 'POST',
        body: JSON.stringify({ traineeId, coachId, coachName }),
      }).catch(() => {})

      setTrainees(prev =>
        prev.map(t => (t.id === traineeId ? { ...t, coachId, coachName } : t))
      )

      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        const tr = draft.trainer.trainees.find(t => t.id === traineeId)
        if (tr) {
          tr.coachId = coachId
          tr.coachName = coachName
        }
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
      <div
        style={{
          padding: '18px 22px',
          borderRadius: 16,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #0284c7, #6366f1)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)',
            }}
          >
            <Icon name="clipboard" size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: 'var(--label)' }}>
              مدیریت و پایش برنامه‌های شاگردان (Trainees & Programs Hub)
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--label-2)' }}>
              پیگیری پیشرفت دوره‌ها، هشدار انقضای برنامه، مقایسه نسخه‌ها و به‌روزرسانی مستقیم روتین‌ها
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn"
          onClick={loadData}
          disabled={loading}
          style={{ fontSize: 12, padding: '7px 14px', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Icon name="reset" size={14} />
          <span>{loading ? 'در حال دریافت...' : 'تازه‌سازی اطلاعات'}</span>
        </button>
      </div>

      {/* 2. Interactive KPI Stats Ribbon */}
      <AdminTraineesKpiBar
        trainees={trainees}
        activeFilter={statusFilter}
        onSelectFilter={setStatusFilter}
      />

      {/* 3. Filters & Search Bar */}
      <div
        style={{
          padding: '14px 18px',
          borderRadius: 14,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: 12,
          alignItems: 'center',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی نام شاگرد، تلفن، نام برنامه، هدف..."
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              fontSize: 12,
              color: 'var(--label)',
              outline: 'none',
            }}
          />
          <div style={{ position: 'absolute', top: '50%', left: 10, transform: 'translateY(-50%)', color: 'var(--label-3)' }}>
            <Icon name="search" size={15} />
          </div>
        </div>

        {/* Coach Filter */}
        <div>
          <select
            value={coachFilter}
            onChange={e => setCoachFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--label)',
            }}
          >
            <option value="all">تمام مربیان</option>
            <option value="independent">شاگردان بدون مربی</option>
            {coaches.map(c => (
              <option key={c.id} value={c.id}>
                مربی: {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Tier Filter */}
        <div>
          <select
            value={tierFilter}
            onChange={e => setTierFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--label)',
            }}
          >
            <option value="all">همه سطوح عضویت</option>
            <option value="private">شاگرد خصوصی VIP</option>
            <option value="semi_private">شاگرد نیمه‌خصوصی</option>
          </select>
        </div>

        {/* Status Filter Dropdown */}
        <div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--label)',
            }}
          >
            <option value="all">همه وضعیت‌های برنامه</option>
            <option value="needs_renewal">نیازمند به‌روزرسانی (≤۷ روز)</option>
            <option value="active">برنامه فعال و معتبر</option>
            <option value="expired">دوره منقضی شده</option>
            <option value="pending_checkin">ارزیابی معلق</option>
            <option value="at_risk">در خطر ریزش / غیبت بالا</option>
          </select>
        </div>
      </div>

      {/* 4. Trainees & Programs Master Table */}
      <div
        style={{
          borderRadius: 16,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)', color: 'var(--label-2)', fontWeight: 700 }}>
                <th style={{ padding: '12px 16px' }}>ورزشکار / شاگرد</th>
                <th style={{ padding: '12px 14px' }}>مربی مسئول</th>
                <th style={{ padding: '12px 14px' }}>برنامه فعال و پیشرفت دوره</th>
                <th style={{ padding: '12px 14px' }}>نرخ پایبندی و ارزیابی</th>
                <th style={{ padding: '12px 14px' }}>سهمیه جلسات و فعالیت</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>عملیات برنامه</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrainees.length > 0 ? (
                filteredTrainees.map(t => {
                  const quota = t.sessionQuota || { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 }
                  const isExpiring = t.planExpiryDays != null && t.planExpiryDays <= 7
                  const isExpired = t.planExpiryDays != null && t.planExpiryDays <= 0

                  return (
                    <tr
                      key={t.id}
                      style={{
                        borderBottom: '1px solid var(--sep)',
                        transition: 'background 0.15s ease',
                      }}
                    >
                      {/* Trainee Info */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 10,
                              background: 'linear-gradient(135deg, var(--surface-3), var(--surface-2))',
                              border: '1px solid var(--sep)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: 13,
                              color: 'var(--label)',
                            }}
                          >
                            {t.initials || (t.name || 'شا').slice(0, 2)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>
                              {t.name}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                              <span style={{ fontSize: 10, color: 'var(--label-3)' }}>
                                {t.phone || 'بدون شماره'}
                              </span>
                              <span
                                style={{
                                  fontSize: 9,
                                  fontWeight: 700,
                                  padding: '1px 5px',
                                  borderRadius: 4,
                                  background: t.membershipTier === 'private' ? 'rgba(139,92,246,0.12)' : 'rgba(2,132,199,0.12)',
                                  color: t.membershipTier === 'private' ? '#8b5cf6' : '#0284c7',
                                }}
                              >
                                {t.membershipTier === 'private' ? 'خصوصی VIP' : 'نیمه‌خصوصی'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Coach */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--label)' }}>
                          {t.coachName || 'فاقد مربی'}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                          {t.goal || 'تناسب اندام'}
                        </div>
                      </td>

                      {/* Active Plan & Expiry Progress */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--label)' }}>
                          {t.currentPlanName || 'برنامه بدنسازی'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                          <span style={{ fontSize: 11, color: 'var(--label-2)' }}>
                            {t.split || 'اسپلیت تمرینی'}
                          </span>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: 5,
                              background: isExpired ? '#ef444420' : isExpiring ? '#f59e0b20' : '#10b98120',
                              color: isExpired ? '#ef4444' : isExpiring ? '#f59e0b' : '#10b981',
                            }}
                          >
                            {isExpired ? 'منقضی شده' : `${toPersianDigits(t.planExpiryDays || 0)} روز تا تمدید`}
                          </span>
                        </div>
                      </td>

                      {/* Compliance & Check-in */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <div style={{ width: 60, height: 6, borderRadius: 3, background: 'var(--surface-3)', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${Math.min(100, t.complianceRate || 85)}%`,
                                height: '100%',
                                background: (t.complianceRate || 85) >= 80 ? '#10b981' : '#f59e0b',
                                borderRadius: 3,
                              }}
                            />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--label)' }}>
                            {toPersianDigits(t.complianceRate || 85)}٪
                          </span>
                        </div>
                        {t.hasPendingCheckin && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Icon name="clipboard" size={11} />
                            <span>دارای ارزیابی معلق</span>
                          </span>
                        )}
                      </td>

                      {/* Session Quota & Activity */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontSize: 11, color: 'var(--label)' }}>
                          سهمیه:{' '}
                          <strong>
                            {toPersianDigits(quota.completedSessions)} از {toPersianDigits(quota.totalPackageSessions)} جلسه
                          </strong>
                        </div>
                        <div style={{ fontSize: 10, color: (t.daysSinceLastSession || 0) >= 7 ? '#ef4444' : 'var(--label-3)', marginTop: 2 }}>
                          آخرین تمرین: {t.daysSinceLastSession != null ? `${toPersianDigits(t.daysSinceLastSession)} روز پیش` : '–'}
                          {t.churnRiskLevel === 'critical' && ' (ریسک ریزش!)'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn primary"
                            onClick={() => setEditorTrainee(t)}
                            title="ویرایش و به‌روزرسانی برنامه"
                            style={{ fontSize: 11, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <Icon name="edit" size={13} />
                            <span>به‌روزرسانی برنامه</span>
                          </button>

                          <button
                            type="button"
                            className="btn"
                            onClick={() => setComparisonTrainee(t)}
                            title="مقایسه هوشمند با نسخه‌های قبل یا الگو"
                            style={{ fontSize: 11, padding: '5px 9px', display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <Icon name="chart" size={13} />
                            <span>مقایسه</span>
                          </button>

                          <button
                            type="button"
                            className="btn"
                            onClick={() => setDossierTrainee(t)}
                            title="مشاهده پرونده کامل، بیومتریک و پیگیری"
                            style={{ fontSize: 11, padding: '5px 9px', display: 'flex', alignItems: 'center', gap: 4 }}
                          >
                            <Icon name="user" size={13} />
                            <span>پرونده</span>
                          </button>

                          <button
                            type="button"
                            className="btn"
                            onClick={() => handleExtendPlan(t.id)}
                            title="تمدید سریع دوره (+۴ هفته)"
                            style={{ fontSize: 11, padding: '5px 8px', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)' }}
                          >
                            + تمدید
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>
                    هیچ شاگردی مطابق با فیلترهای انتخابی یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
