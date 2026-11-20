import React, { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SOLAR_PACKAGES, solarPackageOf, solarStats } from '@domains/solar/index.js'

const n = value => toPersianDigits(value)
const AMBER = '#F59E0B'

const packageLabel = id => SOLAR_PACKAGES.find(p => p.id === id)?.label || ''

function Tile({ icon, label, value }) {
  return (
    <div
      style={{
        flex: '1 1 140px',
        background: 'var(--surface)',
        border: '1px solid var(--sep)',
        borderRadius: 14,
        padding: '12px 14px',
      }}
    >
      <Icon name={icon} size={15} style={{ color: 'var(--label-3)' }} />
      <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--label)', marginTop: 6 }}>{value}</div>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--label-3)', marginTop: 2 }}>{label}</div>
    </div>
  )
}

export default function AdminSolarTab() {
  const toast = useUI(s => s.toast)
  const today = todayISO()

  const [coaches, setCoaches] = useState([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [overview, setOverview] = useState(null)
  const [overviewLoading, setOverviewLoading] = useState(false)

  const loadCoaches = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/coaches')
      if (Array.isArray(res?.coaches)) setCoaches(res.coaches)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری مربیان')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCoaches()
  }, [])

  const enabledCount = useMemo(() => coaches.filter(c => c.solarEnabled === true).length, [coaches])
  const publicCount = useMemo(
    () => coaches.filter(c => c.solarEnabled === true && c.solarPublic === true).length,
    [coaches]
  )

  const loadOverview = async coachId => {
    try {
      setOverviewLoading(true)
      const res = await api(`/api/coach/solar-overview?coachId=${encodeURIComponent(coachId)}`)
      setOverview(res?.ok ? res : { trainees: [] })
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری میز سولار')
      setOverview({ trainees: [] })
    } finally {
      setOverviewLoading(false)
    }
  }

  const toggleSolar = async coach => {
    const nextVal = coach.solarEnabled !== true
    try {
      setTogglingId(coach.id)
      await api('/api/admin/coaches/toggle-solar', {
        method: 'POST',
        body: JSON.stringify({ id: coach.id, solarEnabled: nextVal }),
      })
      toast(nextVal ? `سرویس سولار برای «${coach.name}» فعال شد.` : `سرویس سولار «${coach.name}» غیرفعال شد.`)
      await loadCoaches()
      if (selectedId === coach.id) await loadOverview(coach.id)
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت سرویس سولار')
    } finally {
      setTogglingId(null)
    }
  }

  const selectCoach = coach => {
    setSelectedId(coach.id)
    loadOverview(coach.id)
  }

  const toggleSolarPublic = async coach => {
    const nextVal = coach.solarPublic !== true
    try {
      setTogglingId(coach.id)
      await api('/api/admin/coaches/toggle-solar', {
        method: 'POST',
        body: JSON.stringify({ id: coach.id, solarPublic: nextVal }),
      })
      toast(nextVal ? `پروفایل سولار «${coach.name}» در دایرکتوری عمومی منتشر شد.` : `انتشار عمومی پروفایل سولار «${coach.name}» بسته شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر انتشار عمومی پروفایل سولار')
    } finally {
      setTogglingId(null)
    }
  }

  const selectedCoach = coaches.find(c => c.id === selectedId) || null

  return (
    <div style={{ direction: 'rtl', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--label)' }}>مدیریت سولار و لوسیون</div>
        <div style={{ fontSize: 11.5, color: 'var(--label-3)', marginTop: 4, lineHeight: 1.8 }}>
          سرویس سولار را برای هر مربی فعال کنید؛ پس از فعال‌سازی، آیتم «سولار و لوسیون» در سایدبار پنل
          مربی ظاهر می‌شود و مربی می‌تواند جلسات، شاگردان و پکیج‌های سولار را مدیریت کند. با روشن کردن
          «انتشار عمومی»، پروفایل سولار همان مربی در صفحه سولار و فهرست سولارهای تحت پوشش نمایش داده می‌شود.
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Tile icon="sun" label="مربیان دارای سرویس سولار" value={n(enabledCount)} />
        <Tile icon="globe" label="پروفایل سولار عمومی" value={n(publicCount)} />
        <Tile icon="users" label="کل مربیان" value={n(coaches.length)} />
        <Tile icon="clipboard" label="شاگردان میز انتخاب‌شده" value={n(overview?.trainees?.length || 0)} />
      </div>

      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 16,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>مربیان و وضعیت سرویس</div>
        {loading ? (
          <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>در حال بارگذاری...</div>
        ) : coaches.length === 0 ? (
          <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>مربی‌ای ثبت نشده است.</div>
        ) : (
          coaches.map(c => {
            const enabled = c.solarEnabled === true
            const active = selectedId === c.id
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: `1px solid ${active ? AMBER : 'var(--sep)'}`,
                  background: active ? 'color-mix(in srgb, ' + AMBER + ' 7%, var(--surface))' : 'var(--surface-2)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{c.name}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                    {c.specialty || 'مربی'} · {enabled ? 'سرویس سولار فعال' : 'سرویس سولار غیرفعال'}
                    {enabled ? (c.solarPublic ? ' · پروفایل عمومی' : ' · منتشر نشده') : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => selectCoach(c)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 10,
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: '1px solid var(--sep)',
                      background: 'var(--surface)',
                      color: 'var(--label-2)',
                    }}
                  >
                    مشاهده میز
                  </button>
                  {enabled && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={c.solarPublic === true}
                      disabled={togglingId === c.id}
                      onClick={() => toggleSolarPublic(c)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 10,
                        fontSize: 11.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                        border: '1px solid var(--sep)',
                        background: c.solarPublic ? 'rgba(16,185,129,0.14)' : 'var(--surface)',
                        color: c.solarPublic ? '#047857' : 'var(--label-3)',
                        opacity: togglingId === c.id ? 0.6 : 1,
                      }}
                    >
                      {c.solarPublic ? 'نمایش عمومی فعال' : 'انتشار عمومی'}
                    </button>
                  )}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    disabled={togglingId === c.id}
                    onClick={() => toggleSolar(c)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 10,
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: '1px solid var(--sep)',
                      background: enabled ? 'color-mix(in srgb, ' + AMBER + ' 16%, transparent)' : 'var(--surface)',
                      color: enabled ? '#B45309' : 'var(--label-3)',
                      opacity: togglingId === c.id ? 0.6 : 1,
                    }}
                  >
                    {enabled ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {selectedCoach && (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--sep)',
            borderRadius: 16,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>
            میز سولار · {selectedCoach.name}
          </div>
          {overviewLoading ? (
            <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>در حال بارگذاری شاگردان...</div>
          ) : !overview?.trainees?.length ? (
            <div style={{ fontSize: 11.5, color: 'var(--label-3)' }}>شاگردی برای این مربی ثبت نشده است.</div>
          ) : (
            overview.trainees.map(t => {
              const stats = solarStats({ solar: t.solar || undefined }, today)
              const assigned = t.program?.packageId ? packageLabel(t.program.packageId) : ''
              return (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>{t.name}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                      {solarPackageOf({ solar: t.solar || undefined }).label}
                      {assigned ? ` · برنامه مربی: ${assigned}` : ''}
                      {stats.lastVisit ? ` · آخرین جلسه ${fmtDate(stats.lastVisit.d, true)}` : ' · بدون جلسه'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontSize: 10.5,
                        fontWeight: 800,
                        background: 'color-mix(in srgb, ' + AMBER + ' 14%, transparent)',
                        color: '#B45309',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {n(stats.usedInPackage)} از {n(stats.package.sessions)} جلسه
                    </span>
                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontSize: 10.5,
                        fontWeight: 800,
                        background: 'var(--surface)',
                        color: 'var(--label-2)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {n(stats.remaining)} جلسه باقی
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}