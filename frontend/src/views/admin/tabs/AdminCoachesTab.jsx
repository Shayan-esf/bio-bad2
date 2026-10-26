import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'
import { getGhostCoach, setGhostCoach, clearGhostCoach } from '../../../lib/trainer/trainer.js'

function formatToman(num) {
  if (!num) return '۰'
  return toPersianDigits(Number(num).toLocaleString('en-US'))
}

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

  useEffect(() => {
    loadCoaches()
    loadRequests()
  }, [])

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

  const filteredRequests = requests.filter(r => {
    if (requestFilter !== 'all' && r.status !== requestFilter) return false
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
        }}
      >
        <button
          onClick={() => setActiveSubTab('coaches')}
          style={{
            flex: 1,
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
          <span>مدیریت مربیان و نمایش در اپلیکیشن</span>
          <span style={{ fontSize: 11, opacity: 0.9 }}>({toPersianDigits(coaches.length)})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('requests')}
          style={{
            flex: 1,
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
          <span>درخواست‌های عضویت شاگردان</span>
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
        <>
          {/* Active Ghost Mode Notification Banner */}
          {activeGhost && (
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.14) 0%, rgba(99, 102, 241, 0.1) 100%)',
                border: '1.5px solid rgba(139, 92, 246, 0.35)',
                borderRadius: 16,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                boxShadow: '0 4px 14px rgba(139, 92, 246, 0.08)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #7C3AED, #6366F1)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    boxShadow: '0 2px 8px rgba(124, 58, 237, 0.3)',
                    flexShrink: 0,
                  }}
                >
                  👁
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)' }}>
                      حالت گوست فعال است: استاد «{activeGhost.name}»
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 900,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: '#8B5CF625',
                        color: '#7C3AED',
                        border: '1px solid #8B5CF640',
                      }}
                    >
                      Ghost Mode Active
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--label-2)', marginTop: 2 }}>
                    تخصص: {activeGhost.specialty || 'مربی رسمی'} · {toPersianDigits(activeGhost.activeTrainees || 0)} شاگرد فعال · شناسه: {activeGhost.id}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => nav('/coach/trainees')}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #7C3AED, #6366F1)',
                    color: '#fff',
                    fontSize: 12.5,
                    fontWeight: 800,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(124, 58, 237, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon name="personCircle" size={14} />
                  <span>ورود به پنل شاگردان مربی</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearGhostCoach()
                    setActiveGhost(null)
                    toast('حالت گوست غیرفعال شد.')
                  }}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    color: 'var(--label-2)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    border: '1px solid var(--sep)',
                    cursor: 'pointer',
                  }}
                >
                  خروج از گوست
                </button>
              </div>
            </div>
          )}

          {/* Quick Stats Ribbon */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
            }}
          >
            <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل مربیان ثبت‌شده</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(coaches.length)} مربی
              </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>نمایش در صفحه اختصاصی اپ</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--green)', marginTop: 4 }}>
                {toPersianDigits(coaches.filter(c => c.showInDedicatedSheet !== false).length)} فعال
              </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--label-3)' }}>شاگردان تحت پوشش</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
                {toPersianDigits(coaches.reduce((acc, c) => acc + (c.activeTrainees || 0), 0))} شاگرد
              </div>
            </div>
          </div>

          {/* Filter and Search Bar */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              borderRadius: 14,
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 220 }}>
              <Icon name="magnifier" size={16} style={{ color: 'var(--label-3)' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="جستجوی مربی (نام، شماره، تخصص)..."
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 0,
                  outline: 'none',
                  fontSize: 13,
                  color: 'var(--label)',
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'همه مربیان' },
                { id: 'verified', label: 'تاییدشده' },
                { id: 'suspended', label: 'معلق' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9,
                    fontSize: 12,
                    fontWeight: 600,
                    border: 0,
                    cursor: 'pointer',
                    background: statusFilter === f.id ? 'var(--surface-3)' : 'transparent',
                    color: statusFilter === f.id ? 'var(--label)' : 'var(--label-3)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {f.label}
                </button>
              ))}

              <button
                onClick={() => openCoachModal(null)}
                className="btn"
                style={{
                  background: 'var(--acc)',
                  color: 'var(--on-acc)',
                  padding: '6px 14px',
                  borderRadius: 10,
                  fontSize: 12.5,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                <Icon name="plus" size={14} />
                <span>ثبت مربی جدید</span>
              </button>
            </div>
          </div>

          {/* Coaches List Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>درحال بارگذاری مربیان...</div>
            ) : filteredCoaches.length === 0 ? (
              <div className="adm-empty">هیچ مربی با این مشخصات یافت نشد.</div>
            ) : (
              filteredCoaches.map(c => {
                const isVerified = c.status === 'verified'
                const isShownInSheet = c.showInDedicatedSheet !== false

                return (
                  <div
                    key={c.id}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--sep)',
                      borderRadius: 16,
                      padding: '16px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      boxShadow: 'var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))',
                    }}
                  >
                    {/* Top Row: Avatar, Info & Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260 }}>
                        {/* Large Avatar / Photo Thumbnail */}
                        <div
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 14,
                            overflow: 'hidden',
                            background: 'var(--surface-2)',
                            border: '1px solid var(--sep)',
                            flexShrink: 0,
                          }}
                        >
                          {c.photoUrl ? (
                            <img
                              src={c.photoUrl}
                              alt={c.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--label-3)' }}>
                              <Icon name="personCircle" size={32} />
                            </div>
                          )}
                        </div>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>{c.name}</span>

                            {/* Show in Sheet Badge */}
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: isShownInSheet
                                  ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                                  : 'color-mix(in srgb, var(--label-3) 14%, transparent)',
                                color: isShownInSheet ? 'var(--green)' : 'var(--label-3)',
                              }}
                            >
                              {isShownInSheet ? '✓ نمایش در اپلیکیشن' : 'مخفی در اپلیکیشن'}
                            </span>

                            <span style={{ fontSize: 11.5, color: '#F59E0B', fontWeight: 800 }}>★ {c.rating || '۴.۹'}</span>
                          </div>

                          <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 3 }}>
                            {c.specialty}
                          </div>

                          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                            {c.bio?.slice(0, 90)}...
                          </div>
                        </div>
                      </div>

                      {/* Controls Row */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {/* Ghost Mode Impersonate Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleGhostMode(c)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                            border: '1px solid rgba(139, 92, 246, 0.4)',
                            background: activeGhost?.id === c.id
                              ? 'linear-gradient(135deg, #7C3AED, #6366F1)'
                              : 'rgba(139, 92, 246, 0.12)',
                            color: activeGhost?.id === c.id ? '#ffffff' : '#7C3AED',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            boxShadow: activeGhost?.id === c.id ? '0 2px 6px rgba(124, 58, 237, 0.3)' : 'none',
                            transition: 'all 0.15s ease',
                          }}
                          title={`مشاهده پنل مربیگری ${c.name} در حالت گوست`}
                        >
                          <span>👁</span>
                          <span>{activeGhost?.id === c.id ? 'خروج از گوست' : 'مشاهده پنل (گوست)'}</span>
                        </button>

                        {/* Dedicated Sheet Switch Button */}
                        <button
                          onClick={() => toggleDedicatedSheet(c)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid var(--sep)',
                            background: isShownInSheet ? 'color-mix(in srgb, var(--green) 12%, transparent)' : 'var(--surface-2)',
                            color: isShownInSheet ? 'var(--green)' : 'var(--label-3)',
                          }}
                          title="تنظیم نمایش مربی در صفحه مربیان اختصاصی اپ"
                        >
                          {isShownInSheet ? 'عدم نمایش در شیت' : 'نمایش در شیت اختصاصی'}
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => openCoachModal(c)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid var(--sep)',
                            background: 'var(--surface-2)',
                            color: 'var(--label)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Icon name="pencil" size={13} />
                          <span>ویرایش</span>
                        </button>

                        {/* Suspend / Verify Button */}
                        <button
                          onClick={() => toggleVerifyCoach(c.id)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid var(--sep)',
                            background: isVerified ? 'var(--surface-2)' : 'var(--acc)',
                            color: isVerified ? 'var(--label-2)' : 'var(--on-acc)',
                          }}
                        >
                          {isVerified ? 'تعلیق' : 'تایید مربی'}
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => deleteCoach(c.id, c.name)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid color-mix(in srgb, var(--red) 30%, transparent)',
                            background: 'color-mix(in srgb, var(--red) 10%, transparent)',
                            color: 'var(--red)',
                          }}
                          title="حذف مربی"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Middle Telemetry & Pricing Row */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: 10,
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        fontSize: 12,
                      }}
                    >
                      <div>
                        <span style={{ color: 'var(--label-3)' }}>نرخ هر جلسه: </span>
                        <strong style={{ color: 'var(--label)' }}>
                          {formatToman(c.sessionPrice || 350000)} تومان
                        </strong>
                      </div>

                      <div>
                        <span style={{ color: 'var(--label-3)' }}>پکیج ماهانه تمرین+تغذیه: </span>
                        <strong style={{ color: 'var(--label)' }}>
                          {formatToman(c.monthlyPackagePrice || 1200000)} تومان
                        </strong>
                      </div>

                      <div>
                        <span style={{ color: 'var(--label-3)' }}>شاگردان: </span>
                        <strong style={{ color: 'var(--label)' }}>
                          {toPersianDigits(c.activeTrainees || 0)} / {toPersianDigits(c.maxCapacity || 25)}
                        </strong>
                      </div>

                      <div>
                        <span style={{ color: 'var(--label-3)' }}>شماره تماس: </span>
                        <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>
                          {c.phone || '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </>
      )}

      {/* 3. Sub-Tab 2: Student Requests (Requests & Approvals) */}
      {activeSubTab === 'requests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Requests Status Filter */}
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              borderRadius: 14,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
              فیلتر وضعیت درخواست‌ها:
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'pending', label: `در انتظار بررسی (${requests.filter(r => r.status === 'pending').length})` },
                { id: 'approved', label: 'تاییدشده' },
                { id: 'rejected', label: 'ردشده' },
                { id: 'all', label: 'همه درخواست‌ها' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setRequestFilter(f.id)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9,
                    fontSize: 12,
                    fontWeight: 700,
                    border: 0,
                    cursor: 'pointer',
                    background: requestFilter === f.id ? 'var(--acc)' : 'var(--surface-2)',
                    color: requestFilter === f.id ? 'var(--on-acc)' : 'var(--label-2)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Requests List */}
          {loadingRequests ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>در حال بارگذاری درخواست‌ها...</div>
          ) : filteredRequests.length === 0 ? (
            <div className="adm-empty">هیچ درخواستی در این بخش یافت نشد.</div>
          ) : (
            filteredRequests.map(req => {
              const isPending = req.status === 'pending'
              const isApproved = req.status === 'approved'
              const isRejected = req.status === 'rejected'
              const isProcessing = processingRequestId === req.id

              return (
                <div
                  key={req.id}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--sep)',
                    borderRadius: 16,
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    boxShadow: 'var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))',
                  }}
                >
                  {/* Header Row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                          {req.userName || 'کاربر بیو پاد'}
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: isPending
                              ? 'color-mix(in srgb, var(--yellow) 16%, transparent)'
                              : isApproved
                              ? 'color-mix(in srgb, var(--green) 16%, transparent)'
                              : 'color-mix(in srgb, var(--red) 16%, transparent)',
                            color: isPending ? 'var(--yellow)' : isApproved ? 'var(--green)' : 'var(--red)',
                          }}
                        >
                          {isPending ? '⏳ در انتظار بررسی' : isApproved ? '✓ تایید شده و فعال' : '✕ رد شده'}
                        </span>
                      </div>

                      <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
                        درخواست مربیگری از: <strong style={{ color: 'var(--label)' }}>{req.coachName}</strong>
                      </div>
                    </div>

                    {/* Action buttons if pending */}
                    {isPending ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          disabled={isProcessing}
                          onClick={() => handleRequestAction(req.id, 'approve')}
                          style={{
                            padding: '7px 16px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: 'pointer',
                            border: 'none',
                            background: 'var(--green)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            opacity: isProcessing ? 0.5 : 1,
                          }}
                        >
                          <Icon name="check" size={14} />
                          <span>تایید و افزودن به شاگردان</span>
                        </button>

                        <button
                          disabled={isProcessing}
                          onClick={() => {
                            setRejectModalReq(req)
                            setRejectReason('تکمیل ظرفیت فعلی مربی')
                          }}
                          style={{
                            padding: '7px 14px',
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: '1px solid color-mix(in srgb, var(--red) 30%, transparent)',
                            background: 'color-mix(in srgb, var(--red) 10%, transparent)',
                            color: 'var(--red)',
                            opacity: isProcessing ? 0.5 : 1,
                          }}
                        >
                          رد درخواست
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
                        {req.reviewedAt ? `بررسی شده در: ${req.reviewedAt.slice(0, 10)}` : ''}
                      </div>
                    )}
                  </div>

                  {/* Details Card */}
                  <div
                    style={{
                      background: 'var(--surface-2)',
                      borderRadius: 12,
                      padding: '10px 14px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: 8,
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <span style={{ color: 'var(--label-3)' }}>پکیج انتخابی: </span>
                      <strong style={{ color: 'var(--label)' }}>{req.packageTitle || 'پکیج ماهانه'}</strong>
                    </div>

                    <div>
                      <span style={{ color: 'var(--label-3)' }}>مبلغ دوره: </span>
                      <strong style={{ color: 'var(--label)' }}>{formatToman(req.price)} تومان</strong>
                    </div>

                    <div>
                      <span style={{ color: 'var(--label-3)' }}>شماره تماس: </span>
                      <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>
                        {req.userPhone || '—'}
                      </span>
                    </div>

                    <div>
                      <span style={{ color: 'var(--label-3)' }}>تاریخ ثبت: </span>
                      <span style={{ color: 'var(--label)' }}>
                        {req.createdAt ? toPersianDigits(req.createdAt.slice(0, 10)) : '—'}
                      </span>
                    </div>
                  </div>

                  {/* Goals & Notes */}
                  {req.goal && (
                    <div style={{ fontSize: 12, color: 'var(--label-2)' }}>
                      <strong style={{ color: 'var(--label)' }}>هدف ورزشی کاربر: </strong>
                      <span>{req.goal}</span>
                    </div>
                  )}

                  {req.note && (
                    <div style={{ fontSize: 11.5, color: 'var(--label-3)', background: 'var(--surface-2)', padding: '6px 10px', borderRadius: 8 }}>
                      توضیحات و آسیب‌دیدگی: {req.note}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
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
    </div>
  )
}

function AddEditCoachSheet({ coach = null, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const isEditing = Boolean(coach?.id)

  const [name, setName] = useState(coach?.name || '')
  const [specialty, setSpecialty] = useState(coach?.specialty || '')
  const [photoUrl, setPhotoUrl] = useState(coach?.photoUrl || coach?.avatarUrl || '')
  const [bio, setBio] = useState(coach?.bio || '')
  const [sessionPrice, setSessionPrice] = useState(coach?.sessionPrice ? String(coach.sessionPrice) : '350000')
  const [monthlyPackagePrice, setMonthlyPackagePrice] = useState(coach?.monthlyPackagePrice ? String(coach.monthlyPackagePrice) : '1200000')
  const [vipPackagePrice, setVipPackagePrice] = useState(coach?.vipPackagePrice ? String(coach.vipPackagePrice) : '2400000')
  const [phone, setPhone] = useState(coach?.phone || '')
  const [email, setEmail] = useState(coach?.email || '')
  const [commissionPct, setCommissionPct] = useState(coach?.commissionPct ? String(coach.commissionPct) : '15')
  const [maxCapacity, setMaxCapacity] = useState(coach?.maxCapacity ? String(coach.maxCapacity) : '20')
  const [showInDedicatedSheet, setShowInDedicatedSheet] = useState(coach?.showInDedicatedSheet !== false)
  const [category, setCategory] = useState(coach?.category || 'crossfit')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast('نام مربی الزامی است.')
    try {
      setSubmitting(true)
      await api('/api/admin/coaches/save', {
        method: 'POST',
        body: JSON.stringify({
          id: coach?.id,
          name: name.trim(),
          specialty: specialty.trim() || 'بدنسازی و فیتنس',
          photoUrl: photoUrl.trim(),
          bio: bio.trim(),
          sessionPrice: Number(sessionPrice) || 350000,
          monthlyPackagePrice: Number(monthlyPackagePrice) || 1200000,
          vipPackagePrice: Number(vipPackagePrice) || 2400000,
          phone: phone.trim(),
          email: email.trim(),
          commissionPct: Number(commissionPct) || 15,
          maxCapacity: Number(maxCapacity) || 20,
          showInDedicatedSheet,
          category,
        }),
      })
      toast(isEditing ? 'اطلاعات مربی بروزرسانی شد.' : 'مربی جدید با موفقیت ثبت شد.')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت مربی')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '8px 4px', direction: 'rtl', maxHeight: '85vh', overflowY: 'auto' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 800 }}>
        {isEditing ? `ویرایش مربی: ${coach.name}` : 'ثبت مربی جدید در سیستم بیوپاد'}
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Photo URL & Live Preview */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            آدرس عکس پرتره مربی (Photo / Avatar URL)
          </label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              type="url"
              className="input"
              value={photoUrl}
              onChange={e => setPhotoUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                direction: 'ltr',
              }}
            />
            {photoUrl && (
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid var(--sep)',
                  flexShrink: 0,
                }}
              >
                <img
                  src={photoUrl}
                  alt="preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => { e.target.style.display = 'none' }}
                />
              </div>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            عکس باکیفیت و ترجیحاً عمودی ورزشی برای نمایش بزرگ و جذاب روی کارت مربی.
          </div>
        </div>

        {/* Name */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            نام و نام خانوادگی مربی
          </label>
          <input
            type="text"
            className="input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثال: استاد علی امینی"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            required
          />
        </div>

        {/* Specialty & Category */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              تخصص و حوزه‌های تمرینی
            </label>
            <input
              type="text"
              className="input"
              value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              placeholder="مثال: هایپرتروفی، فانکشنال، کراس‌فیت"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              دسته‌بندی
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="crossfit">کراس‌فیت و هایپرتروفی</option>
              <option value="corrective">اصلاحی و پیلاتس</option>
              <option value="bodybuilding">فیزیک و بادی‌بیلدینگ</option>
            </select>
          </div>
        </div>

        {/* Bio */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            بیوگرافی و افتخارات رسمی فدراسیون
          </label>
          <textarea
            rows={2}
            className="input"
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder="سوابق قهرمانی، مدارک فدراسیون بین‌المللی و تجربیات هدایت ورزشکاران..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
          />
        </div>

        {/* Pricing Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              نرخ هر جلسه خصوصی (تومان)
            </label>
            <input
              type="number"
              className="input"
              value={sessionPrice}
              onChange={e => setSessionPrice(e.target.value)}
              placeholder="350000"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              پکیج ماهانه تمرین+تغذیه (تومان)
            </label>
            <input
              type="number"
              className="input"
              value={monthlyPackagePrice}
              onChange={e => setMonthlyPackagePrice(e.target.value)}
              placeholder="1200000"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              پکیج VIP تمام‌عیار (تومان)
            </label>
            <input
              type="number"
              className="input"
              value={vipPackagePrice}
              onChange={e => setVipPackagePrice(e.target.value)}
              placeholder="2400000"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
        </div>

        {/* Contact Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>شماره تماس</label>
            <input
              type="text"
              className="input"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="۰۹۱۲..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>ایمیل</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="coach@example.com"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>
        </div>

        {/* Capacity & Platform Commission */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>حداکثر ظرفیت شاگردان</label>
            <input
              type="number"
              className="input"
              value={maxCapacity}
              onChange={e => setMaxCapacity(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>درصد کارمزد پلتفرم</label>
            <select
              value={commissionPct}
              onChange={e => setCommissionPct(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="10">۱۰ درصد</option>
              <option value="15">۱۵ درصد</option>
              <option value="20">۲۰ درصد</option>
              <option value="25">۲۵ درصد</option>
            </select>
          </div>
        </div>

        {/* Show in Dedicated Sheet Switch */}
        <div
          style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 12,
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
              نمایش در صفحه «مربیان اختصاصی بیوپاد»
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
              اگر فعال باشد، کارت مربی در شیت تنظیمات و صفحه انتخاب مربی برای تمام کاربران به نمایش درمی‌آید.
            </div>
          </div>
          <input
            type="checkbox"
            checked={showInDedicatedSheet}
            onChange={e => setShowInDedicatedSheet(e.target.checked)}
            style={{ width: 20, height: 20, cursor: 'pointer', accentColor: 'var(--acc)' }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button
            type="submit"
            className="btn primary"
            disabled={submitting}
            style={{ flex: 1, padding: 12, borderRadius: 10, fontWeight: 800, cursor: 'pointer' }}
          >
            {submitting ? 'درحال ثبت...' : (isEditing ? 'ذخیره تغییرات مربی' : 'ثبت مربی جدید')}
          </button>
          <button
            type="button"
            className="btn"
            onClick={close}
            style={{ padding: 12, borderRadius: 10, cursor: 'pointer' }}
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
