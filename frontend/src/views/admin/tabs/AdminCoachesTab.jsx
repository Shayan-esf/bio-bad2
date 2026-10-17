import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminCoachesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [coaches, setCoaches] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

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

  useEffect(() => {
    loadCoaches()
  }, [])

  const toggleVerifyCoach = async (id) => {
    const coach = coaches.find(c => c.id === id)
    if (!coach) return
    const nextStatus = coach.status === 'verified' ? 'suspended' : 'verified'
    try {
      await api('/api/admin/coaches/status', {
        method: 'POST',
        body: JSON.stringify({ id, status: nextStatus })
      })
      toast(nextStatus === 'verified' ? `مربی «${coach.name}» تایید و فعال شد.` : `دسترسی مربی «${coach.name}» معلق شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت مربی')
    }
  }

  const updateCommission = async (id, newPct) => {
    const coach = coaches.find(c => c.id === id)
    if (!coach) return
    try {
      await api('/api/admin/coaches/save', {
        method: 'POST',
        body: JSON.stringify({ ...coach, commissionPct: Number(newPct) || 0 })
      })
      toast('درصد کارمزد مربی بروزرسانی شد.')
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در بروزرسانی کارمزد')
    }
  }

  const deleteCoach = async (id, name) => {
    if (!confirm(`آیا از حذف مربی «${name}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/coaches/delete', {
        method: 'POST',
        body: JSON.stringify({ id })
      })
      toast(`مربی «${name}» با موفقیت حذف شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در حذف مربی')
    }
  }

  const openAddCoachModal = () => {
    openSheet(close => <AddCoachSheet close={close} onSaved={loadCoaches} />)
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner and Quick Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 12,
        }}
      >
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کل مربیان همکار</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(coaches.length)} مربی
          </div>
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>شاگردان تحت پوشش مربیان</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(coaches.reduce((acc, c) => acc + (c.activeTrainees || 0), 0))} شاگرد
          </div>
        </div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--label-3)' }}>کلاس‌ها و سانس‌های فعال</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 4 }}>
            {toPersianDigits(coaches.reduce((acc, c) => acc + (c.classesCount || 0), 0))} سانس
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
            { id: 'pending_review', label: 'در انتظار تایید' },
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
            onClick={openAddCoachModal}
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>درحال بارگذاری مربیان...</div>
        ) : filteredCoaches.length === 0 ? (
          <div className="adm-empty">هیچ مربی با این مشخصات یافت نشد.</div>
        ) : (
          filteredCoaches.map(c => {
            const isVerified = c.status === 'verified'
            const isPending = c.status === 'pending_review'
            return (
              <div
                key={c.id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  borderRadius: 14,
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        border: '1px solid var(--sep)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        color: 'var(--label)',
                        fontSize: 15,
                      }}
                    >
                      <Icon name="dumbbell" size={20} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--label)' }}>{c.name}</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: isVerified
                              ? 'color-mix(in srgb, var(--green) 14%, transparent)'
                              : isPending
                              ? 'color-mix(in srgb, var(--yellow) 16%, transparent)'
                              : 'color-mix(in srgb, var(--red) 14%, transparent)',
                            color: isVerified ? 'var(--green)' : isPending ? 'var(--yellow)' : 'var(--red)',
                          }}
                        >
                          {isVerified ? 'مربی تاییدشده' : isPending ? 'بررسی مدارک' : 'معلق'}
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>★ {c.rating || '۵.۰'}</span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 2 }}>{c.specialty}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      onClick={() => toggleVerifyCoach(c.id)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: '1px solid var(--sep)',
                        background: isVerified ? 'var(--surface-2)' : 'var(--acc)',
                        color: isVerified ? 'var(--label-2)' : 'var(--on-acc)',
                      }}
                    >
                      {isVerified ? 'تعلیق فعالیت' : 'تایید مربیگری'}
                    </button>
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

                {/* Coach Telemetry Row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: 'var(--surface-2)',
                    fontSize: 12,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>شاگردان: </span>
                    <strong style={{ color: 'var(--label)' }}>
                      {toPersianDigits(c.activeTrainees || 0)} / {toPersianDigits(c.maxCapacity || 25)}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>سانس‌های کلاسی: </span>
                    <strong style={{ color: 'var(--label)' }}>{toPersianDigits(c.classesCount || 1)} کلاس</strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: 'var(--label-3)' }}>کارمزد اپ: </span>
                    <select
                      value={c.commissionPct || 15}
                      onChange={e => updateCommission(c.id, e.target.value)}
                      style={{
                        padding: '3px 8px',
                        borderRadius: 6,
                        border: '1px solid var(--sep)',
                        background: 'var(--surface)',
                        color: 'var(--label)',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <option value="10">۱۰٪</option>
                      <option value="15">۱۵٪</option>
                      <option value="20">۲۰٪</option>
                      <option value="25">۲۵٪</option>
                    </select>
                  </div>
                  <div>
                    <span style={{ color: 'var(--label-3)' }}>شماره تماس: </span>
                    <span style={{ color: 'var(--label)', direction: 'ltr', display: 'inline-block' }}>{c.phone}</span>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

function AddCoachSheet({ close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [name, setName] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [commissionPct, setCommissionPct] = useState('15')
  const [maxCapacity, setMaxCapacity] = useState('20')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast('نام مربی الزامی است.')
    try {
      setSubmitting(true)
      await api('/api/admin/coaches/save', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          specialty: specialty.trim() || 'بدنسازی و فیتنس',
          phone: phone.trim(),
          email: email.trim(),
          commissionPct: Number(commissionPct) || 15,
          maxCapacity: Number(maxCapacity) || 20,
        })
      })
      toast('مربی با موفقیت ثبت شد.')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت مربی')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '8px 4px', direction: 'rtl' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>ثبت مربی جدید در سیستم</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>نام و نام خانوادگی</label>
          <input
            type="text"
            className="input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثال: علی رضایی"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>تخصص و حوزه تمرینی</label>
          <input
            type="text"
            className="input"
            value={specialty}
            onChange={e => setSpecialty(e.target.value)}
            placeholder="مثال: هایپرتروفی، فانکشنال، اصلاحی"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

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

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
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
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button
            type="submit"
            className="btn primary"
            disabled={submitting}
            style={{ flex: 1, padding: 12, borderRadius: 10, fontWeight: 700 }}
          >
            {submitting ? 'درحال ثبت...' : 'ذخیره مربی'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={close}
            style={{ padding: 12, borderRadius: 10 }}
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
