import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { ProgramBundleFormModal } from './ProgramBundleFormModal.jsx'

const fa = toPersianDigits
const isPublished = bundle => bundle.published !== false

const PILLARS = [
  { id: 'workout', label: 'تمرین', icon: 'dumbbell', color: '#d97706' },
  { id: 'nutrition', label: 'رژیم', icon: 'apple', color: '#059669' },
  { id: 'supplements', label: 'مکمل', icon: 'pill', color: '#7c3aed' },
]

export default function AdminProgramBundlesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [bundles, setBundles] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('all')
  const [togglingId, setTogglingId] = useState(null)

  const fetchBundles = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/program-bundles')
      setBundles(res?.bundles || [])
    } catch (err) {
      toast(err.message || 'خطا در دریافت پکیج‌های جامع')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchBundles()
  }, [fetchBundles])

  const openBundleModal = bundle => openSheet(
    close => <ProgramBundleFormModal bundle={bundle} onClose={close} onSaved={fetchBundles} />,
    { kind: 'center' }
  )

  const handleTogglePublished = async (bundle, e) => {
    e?.stopPropagation?.()
    const nextPublished = !isPublished(bundle)
    setTogglingId(bundle.id)
    try {
      const res = await api('/api/admin/program-bundles/status', {
        method: 'POST',
        body: JSON.stringify({ id: bundle.id, published: nextPublished }),
      })
      setBundles(prev => prev.map(b => (
        b.id === bundle.id ? { ...b, ...(res?.bundle || {}), published: nextPublished } : b
      )))
      toast(nextPublished ? `«${bundle.title}» برای مربیان منتشر شد` : `«${bundle.title}» به پیش‌نویس خصوصی منتقل شد`)
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت انتشار پکیج')
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = (bundle, e) => {
    e?.stopPropagation?.()
    confirmSheet({
      title: `حذف پکیج «${bundle.title}»`,
      message: 'این پکیج از بانک عمومی حذف می‌شود. نسخه‌هایی که قبلاً روی پرونده شاگردان اعمال شده‌اند دست نمی‌خورند.',
      confirmText: 'حذف پکیج',
      onConfirm: async () => {
        try {
          await api('/api/admin/program-bundles/delete', {
            method: 'POST',
            body: JSON.stringify({ id: bundle.id }),
          })
          setBundles(prev => prev.filter(b => b.id !== bundle.id))
          toast('پکیج جامع حذف شد')
        } catch (err) {
          toast(err.message || 'خطا در حذف پکیج')
        }
      },
    })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bundles.filter(bundle => {
      if (scope === 'public' && !isPublished(bundle)) return false
      if (scope === 'private' && isPublished(bundle)) return false
      if (!q) return true
      return `${bundle.title || ''} ${bundle.subtitle || ''} ${bundle.badge || ''}`.toLowerCase().includes(q)
    })
  }, [bundles, query, scope])

  const publicCount = useMemo(() => bundles.filter(isPublished).length, [bundles])

  return (
    <div className="adm-tab-pane" style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)', margin: 0 }}>
              پکیج‌های جامع ۳۶۰ درجه
            </h2>
            <span style={{
              padding: '2px 9px',
              borderRadius: 8,
              background: 'color-mix(in srgb, var(--acc) 14%, transparent)',
              color: 'var(--acc)',
              fontSize: 12,
              fontWeight: 800,
            }}>
              {fa(bundles.length)} پکیج
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
            تمرین، رژیم و مکمل را در یک بسته جمع کنید؛ پکیج عمومی در بانک مربیان دیده می‌شود و پیش‌نویس خصوصی فقط در همین پنل است
          </div>
        </div>

        <button
          type="button"
          onClick={() => openBundleModal(null)}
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
          <span>ساخت پکیج جامع جدید</span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 4, padding: 3, borderRadius: 11, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
          {[
            { id: 'all', label: `همه (${fa(bundles.length)})` },
            { id: 'public', label: `موارد عمومی ادمین (${fa(publicCount)})` },
            { id: 'private', label: `پکیج‌های خصوصی ادمین (${fa(bundles.length - publicCount)})` },
          ].map(chip => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setScope(chip.id)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: 'none',
                background: scope === chip.id ? 'var(--surface)' : 'transparent',
                color: scope === chip.id ? 'var(--label)' : 'var(--label-3)',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: scope === chip.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            type="text"
            placeholder="جستجوی عنوان یا توضیح پکیج..."
            value={query}
            onChange={e => setQuery(e.target.value)}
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
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
          در حال بارگذاری پکیج‌های جامع...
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
          <Icon name="layers" size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--label)' }}>پکیجی یافت نشد</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            {bundles.length === 0
              ? 'برای ساخت اولین بسته ترکیبی، روی «ساخت پکیج جامع جدید» کلیک کنید.'
              : 'عبارت جستجو یا فیلتر عمومی/خصوصی را تغییر دهید.'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(340px, 100%), 1fr))', gap: 14 }}>
          {filtered.map(bundle => {
            const workout = bundle.workout || {}
            const nutrition = bundle.nutrition || {}
            const supplementItems = Array.isArray(bundle.supplements?.items) ? bundle.supplements.items : []
            const published = isPublished(bundle)
            const busy = togglingId === bundle.id
            const values = {
              workout: workout.splitTitle || 'روتین انتخابی',
              nutrition: nutrition.targetKcal ? `${fa(nutrition.targetKcal)} kcal` : 'رژیم انتخابی',
              supplements: supplementItems.length ? `${fa(supplementItems.length)} مکمل` : 'استک انتخابی',
            }

            return (
              <div
                key={bundle.id}
                style={{
                  borderRadius: 16,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
              >
                <div style={{
                  padding: '14px 16px',
                  background: 'linear-gradient(120deg, color-mix(in srgb, var(--acc) 22%, var(--surface-3)), var(--surface-3))',
                  color: 'var(--label)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 6, background: 'var(--surface)', color: 'var(--label-2)' }}>
                      {bundle.badge || 'پکیج جامع ادمین'}
                    </span>
                    <span style={{
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: published ? 'color-mix(in srgb, var(--acc) 16%, transparent)' : 'var(--surface)',
                      color: published ? 'var(--acc)' : 'var(--label-3)',
                    }}>
                      {published ? 'منتشرشده عمومی' : 'پیش‌نویس خصوصی'}
                    </span>
                  </div>
                  <h3 style={{ margin: '8px 0 0', fontSize: 14.5, fontWeight: 900, lineHeight: 1.5 }}>
                    {bundle.title}
                  </h3>
                  {bundle.duration && (
                    <div style={{ fontSize: 11, marginTop: 3, color: 'var(--label-2)' }}>{bundle.duration}</div>
                  )}
                </div>

                <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  {bundle.subtitle && (
                    <div style={{ fontSize: 11.5, color: 'var(--label-2)', lineHeight: 1.7 }} className="line-clamp-2">
                      {bundle.subtitle}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                    {PILLARS.map(pillar => (
                      <div
                        key={pillar.id}
                        style={{
                          padding: '7px 8px',
                          borderRadius: 9,
                          background: 'var(--surface)',
                          border: '1px solid var(--sep)',
                          minWidth: 0,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 800, color: pillar.color }}>
                          <Icon name={pillar.icon} size={11} />
                          <span>{pillar.label}</span>
                        </div>
                        <div style={{ marginTop: 3, fontSize: 10.5, fontWeight: 700, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {values[pillar.id]}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ fontSize: 10.5, color: 'var(--label-3)' }}>
                    سطح: {bundle.level || 'متوسط'}
                    {bundle.workout?.daysCount ? ` · ${fa(bundle.workout.daysCount)} روز تمرین در هفته` : ''}
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginTop: 'auto',
                    paddingTop: 10,
                    borderTop: '1px solid var(--sep)',
                  }}>
                    <button
                      type="button"
                      onClick={e => handleTogglePublished(bundle, e)}
                      disabled={busy}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        background: 'var(--surface)',
                        border: '1px solid var(--sep)',
                        color: 'var(--label-2)',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: busy ? 'wait' : 'pointer',
                        opacity: busy ? 0.6 : 1,
                      }}
                    >
                      {busy ? 'در حال اعمال…' : published ? 'خصوصی‌سازی' : 'انتشار عمومی'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => openBundleModal(bundle)}
                        style={{ padding: '5px 10px', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--sep)', color: 'var(--label)', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
                      >
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={e => handleDelete(bundle, e)}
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
    </div>
  )
}
