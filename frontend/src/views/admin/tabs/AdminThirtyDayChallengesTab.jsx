import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { ThirtyDayChallengeFormModal } from './ThirtyDayChallengeFormModal.jsx'
import CustomSelect from '../components/CustomSelect.jsx'

export default function AdminThirtyDayChallengesTab() {
  const toast = useUI(s => s.toast)
  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterQuery, setFilterQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'active' | 'inactive'
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingChallenge, setEditingChallenge] = useState(null)

  const fetchChallenges = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/thirty-day-challenges')
      setChallenges(res?.challenges || [])
    } catch (err) {
      toast(err.message || 'خطا در دریافت چالش‌های ۳۰ روزه')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchChallenges()
  }, [])

  const handleToggleStatus = async (ch, e) => {
    e?.stopPropagation?.()
    try {
      const newActive = ch.active === false
      await api('/api/admin/thirty-day-challenges/status', {
        method: 'POST',
        body: JSON.stringify({ id: ch.id, active: newActive }),
      })
      setChallenges(prev => prev.map(c => c.id === ch.id ? { ...c, active: newActive } : c))
      toast(newActive ? `چالش «${ch.title}» فعال شد` : `چالش «${ch.title}» از اپلیکیشن پنهان شد`)
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت چالش')
    }
  }

  const handleDelete = (ch, e) => {
    e?.stopPropagation?.()
    confirmSheet({
      title: `حذف چالش «${ch.title}»`,
      message: 'این چالش از کاتالوگ صفحه امروز حذف می‌شود. چالش‌های اولیه (seed) با دکمه بازسازی کاتالوگ قابل بازگردانی هستند.',
      confirmText: 'حذف چالش',
      onConfirm: async () => {
        try {
          await api('/api/admin/thirty-day-challenges/delete', {
            method: 'POST',
            body: JSON.stringify({ id: ch.id }),
          })
          setChallenges(prev => prev.filter(c => c.id !== ch.id))
          toast('چالش با موفقیت حذف شد')
        } catch (err) {
          toast(err.message || 'خطا در حذف چالش')
        }
      },
    })
  }

  const handleReseed = () => {
    confirmSheet({
      title: 'بازسازی کاتالوگ استاندارد',
      message: 'نسخه اولیه چالش‌های استاندارد (۵ چالش seed) دوباره در کاتالوگ قرار می‌گیرد. چالش‌های دستی و تغییرات سایر چالش‌ها دست نمی‌خورد، ولی ویرایش‌های انجام‌شده روی چالش‌های استاندارد بازنویسی می‌شود.',
      confirmText: 'بازسازی کاتالوگ',
      onConfirm: async () => {
        try {
          const res = await api('/api/admin/thirty-day-challenges/seed-defaults', { method: 'POST', body: '{}' })
          toast(`${toPersianDigits(res?.reseeded || 0)} چالش استاندارد بازگردانی شد`)
          await fetchChallenges()
        } catch (err) {
          toast(err.message || 'خطا در بازسازی کاتالوگ')
        }
      },
    })
  }

  const stats = useMemo(() => {
    const total = challenges.length
    const active = challenges.filter(c => c.active !== false).length
    const totalParticipants = challenges.reduce((sum, c) => sum + (c.participantsCount || 0), 0)
    return { total, active, hidden: total - active, totalParticipants }
  }, [challenges])

  const categories = useMemo(() => {
    const map = new Map()
    for (const c of challenges) {
      const key = c.category || 'general'
      if (!map.has(key)) map.set(key, c.categoryLabel || key)
    }
    return [...map].map(([value, label]) => ({ value, label }))
  }, [challenges])

  const filtered = useMemo(() => {
    return challenges.filter(c => {
      const q = filterQuery.trim().toLowerCase()
      if (q && !(c.title || '').toLowerCase().includes(q) && !(c.subtitle || '').toLowerCase().includes(q)) return false
      if (statusFilter === 'active' && c.active === false) return false
      if (statusFilter === 'inactive' && c.active !== false) return false
      if (categoryFilter !== 'all' && (c.category || 'general') !== categoryFilter) return false
      return true
    })
  }, [challenges, filterQuery, statusFilter, categoryFilter])

  return (
    <div className="adm-tab-pane" style={{ direction: 'rtl' }}>
      {/* 1. Header Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)', margin: 0 }}>
              ساخت و مدیریت چالش‌های ۳۰ روزه
            </h2>
            <span style={{
              padding: '2px 9px',
              borderRadius: 8,
              background: 'color-mix(in srgb, var(--acc) 14%, transparent)',
              color: 'var(--acc)',
              fontSize: 12,
              fontWeight: 800,
            }}>
              {toPersianDigits(challenges.length)} چالش
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
            تعریف چالش‌های آماده تحول ۱ ماهه که در کاروسل صفحه امروز به کاربران نمایش داده می‌شود
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={handleReseed}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              color: 'var(--label-2)',
              border: '1px solid var(--sep)',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Icon name="reset" size={14} />
            <span>بازسازی کاتالوگ استاندارد</span>
          </button>

          <button
            type="button"
            onClick={() => { setEditingChallenge(null); setModalOpen(true) }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '10px 16px',
              borderRadius: 12,
              background: 'var(--acc)',
              color: 'var(--on-acc)',
              border: 'none',
              fontSize: 13,
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 25%, transparent)',
            }}
          >
            <Icon name="plus" size={15} />
            <span>ایجاد چالش ۳۰ روزه</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'کل چالش‌های کاتالوگ', value: `${toPersianDigits(stats.total)}`, color: 'var(--label)' },
          { label: 'فعال در صفحه امروز', value: `${toPersianDigits(stats.active)}`, color: '#10b981' },
          { label: 'پنهان‌شده', value: `${toPersianDigits(stats.hidden)}`, color: 'var(--label-3)' },
          { label: 'مجموع شرکت‌کنندگان', value: `${toPersianDigits(stats.totalParticipants.toLocaleString('fa-IR'))} نفر`, color: 'var(--acc)' },
        ].map(kpi => (
          <div key={kpi.label} style={{ padding: '14px 16px', borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
            <div style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>{kpi.label}</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: kpi.color, marginTop: 4 }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* 3. Search & Filters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            type="text"
            placeholder="جستجوی عنوان یا توضیح چالش..."
            value={filterQuery}
            onChange={e => setFilterQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              fontSize: 13,
              color: 'var(--label)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ width: 180 }}>
          <CustomSelect
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            options={[{ value: 'all', label: 'همه دسته‌ها' }, ...categories]}
          />
        </div>

        <div style={{ width: 140 }}>
          <CustomSelect
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'همه وضعیت‌ها' },
              { value: 'active', label: 'فقط فعال‌ها' },
              { value: 'inactive', label: 'پنهان‌شده‌ها' },
            ]}
          />
        </div>
      </div>

      {/* 4. Challenge Cards */}
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
          در حال بارگذاری کاتالوگ چالش‌ها...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          padding: '40px 20px',
          textAlign: 'center',
          borderRadius: 16,
          background: 'var(--surface-2)',
          border: '1px dashed var(--sep)',
          color: 'var(--label-3)',
        }}>
          <Icon name="trophy" size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--label)' }}>هیچ چالشی یافت نشد</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            برای ساخت اولین چالش روی «ایجاد چالش ۳۰ روزه» یا برای بازگردانی کاتالوگ استاندارد روی «بازسازی کاتالوگ» کلیک کنید.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 12 }}>
          {filtered.map(ch => {
            const isHidden = ch.active === false
            return (
              <div
                key={ch.id}
                style={{
                  borderRadius: 16,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  opacity: isHidden ? 0.72 : 1,
                }}
              >
                {/* Cover */}
                <div style={{ position: 'relative', height: 110 }}>
                  {ch.image ? (
                    <img src={ch.image} alt={ch.title} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="trophy" size={24} style={{ color: 'var(--label-3)' }} />
                    </div>
                  )}
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent)' }} />
                  <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6 }}>
                    {ch.badge && (
                      <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 800, background: 'rgba(255,255,255,0.2)', color: '#fff', backdropFilter: 'blur(4px)' }}>
                        {ch.badge}
                      </span>
                    )}
                  </div>
                  <div style={{ position: 'absolute', bottom: 8, right: 10, left: 10 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: ch.accentColor || '#f59e0b' }}>{ch.categoryLabel || ch.category}</div>
                    <div style={{ fontSize: 13, fontWeight: 900, color: '#fff', lineHeight: 1.4 }} className="line-clamp-1">{ch.title}</div>
                  </div>
                </div>

                {/* Body */}
                <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div style={{ fontSize: 11.5, color: 'var(--label-2)', lineHeight: 1.7 }} className="line-clamp-2">{ch.subtitle}</div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 700, background: 'var(--surface-3)', color: 'var(--label-2)' }}>
                      {toPersianDigits(ch.daysPerWeek || 0)} روز/هفته • ~{toPersianDigits(ch.sessionMinutes || 0)} دقیقه
                    </span>
                    {ch.level && (
                      <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 700, background: 'var(--surface-3)', color: 'var(--label-2)' }}>
                        {ch.level}
                      </span>
                    )}
                    {ch.participantsCount > 0 && (
                      <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 700, background: 'var(--surface-3)', color: 'var(--label-2)' }}>
                        {toPersianDigits(ch.participantsCount.toLocaleString('fa-IR'))} شرکت‌کننده
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--sep)' }}>
                    <button
                      type="button"
                      onClick={e => handleToggleStatus(ch, e)}
                      style={{ background: 'transparent', border: 'none', fontSize: 12, fontWeight: 700, color: isHidden ? '#10b981' : 'var(--label-2)', cursor: 'pointer', padding: 0 }}
                    >
                      {isHidden ? 'نمایش در اپ' : 'پنهان‌سازی'}
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => { setEditingChallenge(ch); setModalOpen(true) }}
                        style={{ padding: '5px 10px', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--sep)', color: 'var(--label)', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={e => handleDelete(ch, e)}
                        style={{ padding: '5px 10px', borderRadius: 8, background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <ThirtyDayChallengeFormModal
          challenge={editingChallenge}
          onClose={() => setModalOpen(false)}
          onSaved={fetchChallenges}
        />
      )}
    </div>
  )
}
