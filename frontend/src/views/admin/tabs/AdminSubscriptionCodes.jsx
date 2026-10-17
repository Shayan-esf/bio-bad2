import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminSubscriptionCodes() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [codes, setCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const loadCodes = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/subscription-codes')
      if (res?.codes) setCodes(res.codes)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری کدهای اشتراک')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCodes()
  }, [])

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {})
    toast(`کد اشتراک «${code}» در کلیپ‌بورد کپی شد.`)
  }

  const toggleStatus = async (id, currentActive) => {
    try {
      await api('/api/admin/subscription-codes/status', {
        method: 'POST',
        body: JSON.stringify({ id, active: !currentActive }),
      })
      toast(!currentActive ? 'کد اشتراک فعال شد.' : 'کد اشتراک غیرفعال شد.')
      await loadCodes()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت کد')
    }
  }

  const deleteCode = async (id, codeStr) => {
    if (!confirm(`آیا از ابطال و حذف کد اشتراک «${codeStr}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/subscription-codes/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast(`کد «${codeStr}» با موفقیت حذف شد.`)
      await loadCodes()
    } catch (err) {
      toast(err.message || 'خطا در حذف کد اشتراک')
    }
  }

  const openCreateModal = () => {
    openSheet(close => <CreateCodeSheet close={close} onCreated={loadCodes} />)
  }

  const filteredCodes = codes.filter(c => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return c.code?.toLowerCase().includes(q) || c.note?.toLowerCase().includes(q) || c.tier?.toLowerCase().includes(q)
  })

  const tierLabels = {
    basic: { label: 'پایه (Basic)', color: '#64748b' },
    plus: { label: 'پلاس (Plus)', color: '#0284c7' },
    premium: { label: 'پریمیوم (Premium)', color: '#8b5cf6' },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Action Bar */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 14,
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 240 }}>
          <Icon name="magnifier" size={16} style={{ color: 'var(--label-3)' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی کد اشتراک، پلن یا یادداشت..."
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

        <button
          onClick={openCreateModal}
          className="btn primary"
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            cursor: 'pointer',
          }}
        >
          <Icon name="plus" size={14} />
          <span>ساخت کد اشتراک جدید</span>
        </button>
      </div>

      {/* Codes Grid / List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>درحال بارگذاری کدها...</div>
        ) : filteredCodes.length === 0 ? (
          <div className="card" style={{ margin: 0, padding: 30, textAlign: 'center', color: 'var(--label-3)' }}>
            هیچ کد اشتراکی تعریف نشده است. با کلیک بر روی «ساخت کد اشتراک جدید» اولین کد را بسازید.
          </div>
        ) : (
          filteredCodes.map(c => {
            const tierInfo = tierLabels[c.tier] || tierLabels.plus
            const isFull = c.maxUses > 0 && c.usedCount >= c.maxUses
            return (
              <div
                key={c.id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  borderRadius: 14,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  opacity: c.active ? 1 : 0.6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: tierInfo.color,
                    }}
                  >
                    <Icon name="key" size={20} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        onClick={() => copyCode(c.code)}
                        title="کلیک برای کپی کد"
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          fontFamily: 'monospace',
                          letterSpacing: '0.04em',
                          color: 'var(--label)',
                          cursor: 'pointer',
                          background: 'var(--surface-2)',
                          padding: '2px 8px',
                          borderRadius: 6,
                          border: '1px solid var(--sep)',
                        }}
                      >
                        {c.code}
                      </span>

                      <button
                        onClick={() => copyCode(c.code)}
                        style={{ background: 'transparent', border: 0, color: 'var(--label-3)', cursor: 'pointer', padding: 2 }}
                        title="کپی کد"
                      >
                        <Icon name="clipboard" size={14} />
                      </button>

                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 6,
                          background: `color-mix(in srgb, ${tierInfo.color} 15%, transparent)`,
                          color: tierInfo.color,
                        }}
                      >
                        پلن {tierInfo.label}
                      </span>

                      {!c.active && (
                        <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>غیرفعال</span>
                      )}
                    </div>

                    <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
                      مدت اعتبار: <strong>{toPersianDigits(c.durationDays)} روز</strong>
                      {c.note ? ` · ${c.note}` : ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  {/* Usage Counter */}
                  <div style={{ textAlign: 'right', fontSize: 12 }}>
                    <div style={{ color: 'var(--label-3)' }}>میزان استفاده</div>
                    <div style={{ fontWeight: 800, color: isFull ? 'var(--red)' : 'var(--label)', marginTop: 2 }}>
                      {toPersianDigits(c.usedCount || 0)} از {c.maxUses > 0 ? `${toPersianDigits(c.maxUses)} بار` : 'نامحدود'}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      onClick={() => toggleStatus(c.id, c.active)}
                      className="btn"
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        border: '1px solid var(--sep)',
                        background: c.active ? 'var(--surface-2)' : 'var(--green)',
                        color: c.active ? 'var(--label-2)' : '#fff',
                        cursor: 'pointer',
                      }}
                    >
                      {c.active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                    </button>

                    <button
                      onClick={() => deleteCode(c.id, c.code)}
                      style={{
                        padding: 6,
                        borderRadius: 8,
                        background: 'transparent',
                        border: 0,
                        color: 'var(--red)',
                        cursor: 'pointer',
                      }}
                      title="حذف و ابطال کد"
                    >
                      <Icon name="trash" size={15} />
                    </button>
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

function CreateCodeSheet({ close, onCreated }) {
  const toast = useUI(s => s.toast)
  const [code, setCode] = useState('')
  const [tier, setTier] = useState('plus')
  const [durationDays, setDurationDays] = useState('30')
  const [maxUses, setMaxUses] = useState('1')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const generateRandomCode = () => {
    const rnd = Math.random().toString(36).substring(2, 6).toUpperCase()
    setCode(`BIO-${tier.toUpperCase()}-${rnd}`)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      const res = await api('/api/admin/subscription-codes/new', {
        method: 'POST',
        body: JSON.stringify({
          code: code.trim(),
          tier,
          durationDays: Number(durationDays) || 30,
          maxUses: Number(maxUses) || 1,
          note: note.trim(),
        }),
      })
      toast(`کد اشتراک «${res.code.code}» با موفقیت ساخته شد ✅`)
      onCreated?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ایجاد کد اشتراک')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '6px 4px', direction: 'rtl' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>ساخت کد اشتراک و کارت هدیه جدید</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>کد اشتراک (انگلیسی)</label>
            <button
              type="button"
              onClick={generateRandomCode}
              style={{ background: 'transparent', border: 0, color: 'var(--acc)', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
            >
              تولید خودکار کد تصادفی
            </button>
          </div>
          <input
            type="text"
            className="input"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="مثال: BIO-PLUS-SPECIAL یا خالی برای تولید خودکار"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr', fontFamily: 'monospace', fontWeight: 700 }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>پلن اشتراک</label>
            <select
              value={tier}
              onChange={e => setTier(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="plus">پلاس (Plus)</option>
              <option value="premium">پریمیوم (Premium)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>مدت اعتبار</label>
            <select
              value={durationDays}
              onChange={e => setDurationDays(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="30">۳۰ روزه (۱ ماه)</option>
              <option value="90">۹۰ روزه (۳ ماه)</option>
              <option value="180">۱۸۰ روزه (۶ ماه)</option>
              <option value="365">۳۶۵ روزه (۱ سال)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>سقف دفعات استفاده</label>
            <select
              value={maxUses}
              onChange={e => setMaxUses(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="1">۱ بار (کد هدیه تک کاربره)</option>
              <option value="5">۵ بار</option>
              <option value="10">۱۰ بار</option>
              <option value="50">۵۰ بار</option>
              <option value="100">۱۰۰ بار</option>
              <option value="0">نامحدود</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>یادداشت و هدف کد</label>
            <input
              type="text"
              className="input"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="مثال: جایزه مسابقه / کد اختصاصی"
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
            {submitting ? 'درحال ساخت...' : 'ثبت و انتشار کد اشتراک'}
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
