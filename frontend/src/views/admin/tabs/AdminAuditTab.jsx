import React, { useEffect, useState } from 'react'
import { api } from '../../../lib/api/api.js'
import { useUI } from '../../../store/ui/useUI.js'
import { confirmSheet } from '../../../sheets.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { Button } from '../../../components/ui/controls.jsx'
import { auditCat, auditLine, fmtWhen } from '../../../lib/api/audit.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../lib/i18n/format.js'

export default function AdminAuditTab({ tick = 0 }) {
  const toast = useUI(s => s.toast)
  const [meta, setMeta] = useState(null)
  const [rows, setRows] = useState([])
  const [cat, setCat] = useState('')
  const [loading, setLoading] = useState(false)

  const load = (c, before) => {
    setLoading(true)
    return api('/api/admin/audit?limit=50&cat=' + c + (before ? '&before=' + before : ''))
      .then(r => {
        setMeta(r)
        setRows(x => (before ? x.concat(r.events) : r.events))
      })
      .catch(e => toast(e.message || 'خطا در بارگذاری لاگ‌ها'))
      .finally(() => setLoading(false))
  }

  const pick = c => {
    setCat(c)
    setRows([])
    setMeta(null)
    load(c)
  }

  useEffect(() => {
    load(cat)
  }, [tick])

  const clear = () => confirmSheet({
    title: 'پاکسازی لاگ‌های فعالیت و امنیت سرور؟',
    message: 'تمامی رکوردهای رویدادهای ثبت‌شده تا کنون حذف خواهند شد. عمل پاکسازی لاگ به خودی خود ثبت می‌شود تا فاصله ایجادشده قابل تشخیص باشد.',
    confirmText: 'پاکسازی همه لاگ‌ها',
    danger: true,
    onConfirm: () => api('/api/admin/audit/clear', { method: 'POST', body: '{}' })
      .then(() => {
        toast('لاگ فعالیت با موفقیت پاکسازی شد')
        pick(cat)
      })
      .catch(e => toast(e.message || 'خطا در پاکسازی لاگ')),
  })

  if (meta && !meta.enabled) {
    return (
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <h2 style={{ margin: 0, fontSize: 16 }}>ثبت رویدادهای ممیزی (Audit Log)</h2>
        <div className="adm-empty" style={{ marginTop: 8 }}>
          سیستم ممیزی لاگ در پیکربندی سرور غیرفعال است.
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header and Controls */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>لاگ‌های امنیتی و ممیزی رویدادها (Audit Logs)</h2>
              {meta && (
                <span className="adm-pill ok">
                  {toPersianDigits(fmtNum(meta.total))} رویداد ثبت‌شده
                </span>
              )}
            </div>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              مشاهده ورودها، تلاش‌های ناموفق احراز هویت، تغییرات صورت‌گرفته توسط مدیران و رویدادهای سیستمی سرور.
              {meta?.retention?.days ? ` نگهداری به مدت ${toPersianDigits(meta.retention.days)} روز.` : ''}
            </div>
          </div>

          <button
            type="button"
            className="btn danger"
            onClick={clear}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}
          >
            <Icon name="trash" size={14} />
            <span>پاکسازی لاگ‌ها</span>
          </button>
        </div>

        {/* Filter Categories */}
        <div className="chips" style={{ margin: 0 }}>
          {[
            ['', 'همه رویدادها'],
            ['auth', 'ورود و احراز هویت'],
            ['admin', 'عملیات مدیران'],
            ['fail', 'خطاها و شکست‌ها'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`chip ${cat === val ? 'on' : ''}`}
              onClick={() => pick(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Rows Card */}
      <div className="card" style={{ margin: 0, padding: '10px 16px' }}>
        {rows.length > 0 ? (
          <div className="list" style={{ gap: 0 }}>
            {rows.map(e => {
              const line = auditLine(e)
              const isFail = !e.ok
              const isAdmin = auditCat(e.ev) === 'admin'

              return (
                <div
                  key={e.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 6px',
                    borderBottom: '1px solid var(--sep)',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: isFail
                          ? 'color-mix(in srgb, var(--red) 15%, transparent)'
                          : isAdmin
                            ? 'var(--acc-soft)'
                            : 'var(--surface-3)',
                        color: isFail ? 'var(--red)' : isAdmin ? 'var(--acc)' : 'var(--label)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      <Icon name={isFail ? 'warning' : isAdmin ? 'crown' : 'activity'} size={16} />
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--label)' }}>
                          {line.title}
                        </span>
                        {isFail && <span className="adm-pill bad">شکست</span>}
                        {isAdmin && <span className="adm-pill acc">مدیر</span>}
                      </div>

                      {line.sub && (
                        <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                          {line.sub}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: 11.5,
                      color: 'var(--label-3)',
                      flexShrink: 0,
                      direction: 'ltr',
                    }}
                  >
                    {fmtWhen(e.ts, meta?.now)}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="adm-empty" style={{ textAlign: 'center', padding: '36px 10px' }}>
            {loading ? (
              <div style={{ color: 'var(--label-2)', fontWeight: 600 }}>درحال دریافت اطلاعات از سرور...</div>
            ) : (
              <div>
                <Icon name="shield" size={30} style={{ opacity: 0.4, color: 'var(--label-3)', marginBottom: 8 }} />
                <div style={{ fontWeight: 700, color: 'var(--label-2)' }}>رویدادی در این دسته یافت نشد.</div>
              </div>
            )}
          </div>
        )}

        {meta?.nextBefore && (
          <div style={{ padding: '14px 0 6px', textAlign: 'center' }}>
            <Button
              size="sm"
              onClick={() => load(cat, meta.nextBefore)}
              disabled={loading}
            >
              {loading ? 'درحال بارگذاری...' : 'نمایش موارد بیشتر'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
