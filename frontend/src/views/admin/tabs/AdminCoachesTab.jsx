import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { getGhostCoach, setGhostCoach, clearGhostCoach } from '@domains/coaching/lib/trainer/trainer.js'
import { AddEditCoachSheet } from './AddEditCoachSheet.jsx'
import CoachesListPanel from './CoachesListPanel.jsx'
import CoachProfileRequestsPanel from './CoachProfileRequestsPanel.jsx'
import CoachStudentRequestsPanel from './CoachStudentRequestsPanel.jsx'

export default function AdminCoachesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const nav = useNavigate()

  // Ghost Mode state
  const [activeGhost, setActiveGhost] = useState(() => getGhostCoach())

  useEffect(() => {
    const onGhostChange = () => setActiveGhost(getGhostCoach())
    window.addEventListener('ghost-coach-change', onGhostChange)
    return () => window.removeEventListener('ghost-coach-change', onGhostChange)
  }, [])

  const handleToggleGhostMode = (coach) => {
    if (activeGhost?.id === coach.id) {
      clearGhostCoach()
      setActiveGhost(null)
      toast(`حالت گوست برای «${coach.name}» غیرفعال شد.`)
    } else {
      setGhostCoach(coach)
      setActiveGhost(coach)
      toast(`حالت گوست فعال شد. در حال هدایت به پنل مربیگری «${coach.name}»...`)
      setTimeout(() => nav('/coach/trainees'), 350)
    }
  }

  // Sub-tabs: 'coaches' | 'requests'
  const [activeSubTab, setActiveSubTab] = useState('coaches')

  // Coaches state
  const [coaches, setCoaches] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Student requests state
  const [requests, setRequests] = useState([])
  const [loadingRequests, setLoadingRequests] = useState(false)
  const [requestFilter, setRequestFilter] = useState('pending') // 'all' | 'pending' | 'approved' | 'rejected'
  const [processingRequestId, setProcessingRequestId] = useState(null)
  const [rejectModalReq, setRejectModalReq] = useState(null)
  const [rejectReason, setRejectReason] = useState('تکمیل ظرفیت فعلی مربی')

  // Profile update requests state (Coach edit & tuition review workflow)
  const [profileRequests, setProfileRequests] = useState([])
  const [loadingProfileRequests, setLoadingProfileRequests] = useState(false)
  const [profileRequestFilter, setProfileRequestFilter] = useState('pending') // 'all' | 'pending' | 'approved' | 'rejected'
  const [processingProfileReqId, setProcessingProfileReqId] = useState(null)
  const [rejectProfileModalReq, setRejectProfileModalReq] = useState(null)
  const [profileRejectNote, setProfileRejectNote] = useState('نیاز به اصلاح مدارک، تصاویر یا اطلاعات ارسالی')

  const loadCoaches = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/coaches')
      if (res?.coaches) setCoaches(res.coaches)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری لیست مربیان')
    } finally {
      setLoading(false)
    }
  }

  const loadRequests = async () => {
    try {
      setLoadingRequests(true)
      const res = await api('/api/admin/coach-requests')
      if (res?.requests) setRequests(res.requests)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری درخواست‌های مربیگری')
    } finally {
      setLoadingRequests(false)
    }
  }

  const loadProfileRequests = async () => {
    try {
      setLoadingProfileRequests(true)
      const res = await api('/api/admin/coach-profile-requests')
      if (res?.requests) setProfileRequests(res.requests)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری درخواست‌های ویرایش مربیان')
    } finally {
      setLoadingProfileRequests(false)
    }
  }

  useEffect(() => {
    loadCoaches()
    loadRequests()
    loadProfileRequests()
  }, [])

  // Handle Profile Update Request Action (Approve / Reject)
  const handleProfileRequestAction = async (requestId, action, customNote = null) => {
    try {
      setProcessingProfileReqId(requestId)
      const res = await api('/api/admin/coach-profile-requests/action', {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          action,
          note: customNote || (action === 'approve' ? 'تغییرات با موفقیت بررسی و در پروفایل عمومی منتشر شد.' : 'درخواست ویرایش تایید نشد.'),
        }),
      })
      if (res?.ok) {
        toast(action === 'approve' ? 'تغییرات پروفایل مربی تایید و منتشر شد.' : 'درخواست ویرایش مربی رد شد.')
        setRejectProfileModalReq(null)
        await loadProfileRequests()
        await loadCoaches()
      }
    } catch (err) {
      toast(err.message || 'خطا در بررسی درخواست ویرایش مربی')
    } finally {
      setProcessingProfileReqId(null)
    }
  }

  // Toggle Dedicated Sheet display
  const toggleDedicatedSheet = async (coach) => {
    const nextVal = coach.showInDedicatedSheet === false ? true : false
    try {
      await api('/api/admin/coaches/toggle-sheet', {
        method: 'POST',
        body: JSON.stringify({ id: coach.id, showInDedicatedSheet: nextVal }),
      })
      toast(nextVal ? `«${coach.name}» در صفحه مربیان اختصاصی قرار گرفت.` : `«${coach.name}» از صفحه مربیان اختصاصی مخفی شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت نمایش')
    }
  }

  // Toggle Coach Status
  const toggleVerifyCoach = async (id) => {
    const coach = coaches.find(c => c.id === id)
    if (!coach) return
    const nextStatus = coach.status === 'verified' ? 'suspended' : 'verified'
    try {
      await api('/api/admin/coaches/status', {
        method: 'POST',
        body: JSON.stringify({ id, status: nextStatus }),
      })
      toast(nextStatus === 'verified' ? `مربی «${coach.name}» تایید و فعال شد.` : `دسترسی مربی «${coach.name}» معلق شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت مربی')
    }
  }

  // Delete Coach
  const deleteCoach = async (id, name) => {
    if (!confirm(`آیا از حذف مربی «${name}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/coaches/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast(`مربی «${name}» با موفقیت حذف شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در حذف مربی')
    }
  }

  // Handle Request Action (Approve / Reject)
  const handleRequestAction = async (requestId, action, customNote = null) => {
    try {
      setProcessingRequestId(requestId)
      const res = await api('/api/admin/coach-requests/action', {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          action,
          note: customNote || (action === 'approve' ? 'درخواست مربیگری تایید شد و دوره فعال گردید.' : 'درخواست به دلیل تکمیل ظرفیت تایید نشد.'),
        }),
      })
      if (res?.ok) {
        toast(action === 'approve' ? 'شاگرد با موفقیت تایید و به مربی متصل شد.' : 'درخواست شاگرد رد شد و علت ارسال گردید.')
        setRejectModalReq(null)
        await loadRequests()
        await loadCoaches()
      }
    } catch (err) {
      toast(err.message || 'خطا در پردازش درخواست')
    } finally {
      setProcessingRequestId(null)
    }
  }

  // Open Add / Edit Modal
  const openCoachModal = (coach = null) => {
    openSheet(close => <AddEditCoachSheet coach={coach} close={close} onSaved={loadCoaches} />)
  }

  const filteredCoaches = coaches.filter(c => {
    if (search.trim()) {
      const q = search.toLowerCase()
      const match = c.name?.toLowerCase().includes(q) || c.specialty?.toLowerCase().includes(q) || c.phone?.includes(q)
      if (!match) return false
    }
    if (statusFilter !== 'all' && c.status !== statusFilter) return false
    return true
  })

  const pendingRequestsCount = requests.filter(r => r.status === 'pending').length
  const pendingProfileRequestsCount = profileRequests.filter(r => r.status === 'pending').length

  const filteredRequests = requests.filter(r => {
    if (requestFilter !== 'all' && r.status !== requestFilter) return false
    return true
  })

  const filteredProfileRequests = profileRequests.filter(r => {
    if (profileRequestFilter !== 'all' && r.status !== profileRequestFilter) return false
    return true
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Sub-Tab Switcher */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 14,
          padding: 6,
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={() => setActiveSubTab('coaches')}
          style={{
            flex: 1,
            minWidth: 160,
            padding: '10px 14px',
            borderRadius: 10,
            border: 0,
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: 13,
            background: activeSubTab === 'coaches' ? 'var(--acc)' : 'transparent',
            color: activeSubTab === 'coaches' ? 'var(--on-acc)' : 'var(--label-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.15s ease',
          }}
        >
          <Icon name="dumbbell" size={16} />
          <span>لیست مربیان</span>
          <span style={{ fontSize: 11, opacity: 0.9 }}>({toPersianDigits(coaches.length)})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('profile-updates')}
          style={{
            flex: 1,
            minWidth: 180,
            padding: '10px 14px',
            borderRadius: 10,
            border: 0,
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: 13,
            background: activeSubTab === 'profile-updates' ? 'var(--acc)' : 'transparent',
            color: activeSubTab === 'profile-updates' ? 'var(--on-acc)' : 'var(--label-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.15s ease',
          }}
        >
          <Icon name="pencil" size={16} />
          <span>درخواست‌های ویرایش پروفایل</span>
          {pendingProfileRequestsCount > 0 && (
            <span
              style={{
                background: '#F59E0B',
                color: '#1c1917',
                fontSize: 10.5,
                fontWeight: 900,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              {toPersianDigits(pendingProfileRequestsCount)} جدید
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('requests')}
          style={{
            flex: 1,
            minWidth: 160,
            padding: '10px 14px',
            borderRadius: 10,
            border: 0,
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: 13,
            background: activeSubTab === 'requests' ? 'var(--acc)' : 'transparent',
            color: activeSubTab === 'requests' ? 'var(--on-acc)' : 'var(--label-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.15s ease',
          }}
        >
          <Icon name="personCircle" size={16} />
          <span>درخواست‌های شاگردان</span>
          {pendingRequestsCount > 0 && (
            <span
              style={{
                background: '#EF4444',
                color: '#fff',
                fontSize: 10.5,
                fontWeight: 900,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              {toPersianDigits(pendingRequestsCount)} جدید
            </span>
          )}
        </button>
      </div>

      {/* 2. Sub-Tab 1: Coaches List */}
      {activeSubTab === 'coaches' && (
        <CoachesListPanel
          activeGhost={activeGhost}
          setActiveGhost={setActiveGhost}
          coaches={coaches}
          filteredCoaches={filteredCoaches}
          loading={loading}
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          handleToggleGhostMode={handleToggleGhostMode}
          toggleDedicatedSheet={toggleDedicatedSheet}
          toggleVerifyCoach={toggleVerifyCoach}
          deleteCoach={deleteCoach}
          openCoachModal={openCoachModal}
          setActiveSubTab={setActiveSubTab}
        />
      )}

      {/* 2. Sub-Tab: Coach Profile Update Requests (Review & Approval Flow) */}
      {activeSubTab === 'profile-updates' && (
        <CoachProfileRequestsPanel
          profileRequests={profileRequests}
          filteredProfileRequests={filteredProfileRequests}
          loadingProfileRequests={loadingProfileRequests}
          profileRequestFilter={profileRequestFilter}
          setProfileRequestFilter={setProfileRequestFilter}
          processingProfileReqId={processingProfileReqId}
          handleProfileRequestAction={handleProfileRequestAction}
        />
      )}
      {/* 3. Sub-Tab 2: Student Requests (Requests & Approvals) */}
      {activeSubTab === 'requests' && (
        <CoachStudentRequestsPanel
          requests={requests}
          filteredRequests={filteredRequests}
          loadingRequests={loadingRequests}
          requestFilter={requestFilter}
          setRequestFilter={setRequestFilter}
          processingRequestId={processingRequestId}
          handleRequestAction={handleRequestAction}
        />
      )}

      {/* Rejection Reason Modal */}
      {rejectModalReq && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              background: 'var(--surface-card, var(--surface))',
              borderRadius: 20,
              border: '1px solid var(--sep)',
              padding: 20,
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              direction: 'rtl',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                ثبت علت رد درخواست شاگرد
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalReq(null)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  border: 0,
                  background: 'var(--surface-2)',
                  color: 'var(--label-2)',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>
              کاربر: <strong style={{ color: 'var(--label)' }}>{rejectModalReq.userName}</strong> — مربی: <strong style={{ color: 'var(--label)' }}>{rejectModalReq.coachName}</strong>
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
              انتخاب علت متداول:
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {[
                'تکمیل ظرفیت فعلی مربی',
                'عدم تطابق اهداف با تخصص مربی',
                'نیاز به مشاوره حضوری یا آزمایش پزشکی',
                'عدم هماهنگی ساعات و سانس‌های تمرینی',
              ].map(reason => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectReason(reason)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 600,
                    border: '1px solid var(--sep)',
                    cursor: 'pointer',
                    background: rejectReason === reason ? 'var(--acc)' : 'var(--surface-2)',
                    color: rejectReason === reason ? 'var(--on-acc)' : 'var(--label-2)',
                  }}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                متن نهایی ارسال‌شده به شاگرد:
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontSize: 12,
                  resize: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                disabled={processingRequestId === rejectModalReq.id}
                onClick={() => handleRequestAction(rejectModalReq.id, 'reject', rejectReason)}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 10,
                  border: 0,
                  background: 'var(--red)',
                  color: '#fff',
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  opacity: processingRequestId === rejectModalReq.id ? 0.5 : 1,
                }}
              >
                تایید رد درخواست
              </button>
              <button
                type="button"
                onClick={() => setRejectModalReq(null)}
                style={{
                  padding: '10px 16px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Update Rejection Reason Modal */}
      {rejectProfileModalReq && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              background: 'var(--surface-card, var(--surface))',
              borderRadius: 20,
              border: '1px solid var(--sep)',
              padding: 20,
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              direction: 'rtl',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                ثبت علت رد ویرایش پروفایل مربی
              </h3>
              <button
                type="button"
                onClick={() => setRejectProfileModalReq(null)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  border: 0,
                  background: 'var(--surface-2)',
                  color: 'var(--label-2)',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>
              مربی: <strong style={{ color: 'var(--label)' }}>{rejectProfileModalReq.coachName}</strong>
            </div>

            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
              انتخاب علت متداول:
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {[
                'نیاز به بارگذاری مدارک و احکام رسمی معتبر',
                'کیفیت یا نسبت ابعاد تصویر پرتره مناسب نیست',
                'عدم شفافیت در جزییات پکیج‌های شهریه',
                'اطلاعات تماس یا شبکه‌های اجتماعی نامعتبر است',
              ].map(reason => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setProfileRejectNote(reason)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 600,
                    border: '1px solid var(--sep)',
                    cursor: 'pointer',
                    background: profileRejectNote === reason ? 'var(--acc)' : 'var(--surface-2)',
                    color: profileRejectNote === reason ? 'var(--on-acc)' : 'var(--label-2)',
                  }}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                متن نهایی ارسال‌شده به مربی:
              </label>
              <textarea
                rows={3}
                value={profileRejectNote}
                onChange={e => setProfileRejectNote(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontSize: 12,
                  resize: 'none',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                disabled={processingProfileReqId === rejectProfileModalReq.id}
                onClick={() => handleProfileRequestAction(rejectProfileModalReq.id, 'reject', profileRejectNote)}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 10,
                  border: 0,
                  background: 'var(--red)',
                  color: '#fff',
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  opacity: processingProfileReqId === rejectProfileModalReq.id ? 0.5 : 1,
                }}
              >
                تایید رد درخواست ویرایش
              </button>
              <button
                type="button"
                onClick={() => setRejectProfileModalReq(null)}
                style={{
                  padding: '10px 16px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


