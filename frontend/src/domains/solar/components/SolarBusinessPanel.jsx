import React, { useCallback, useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SolarSellPackageModal from './SolarSellPackageModal.jsx'

const n = value => toPersianDigits(value)
const AMBER = '#F59E0B'

const monthLabel = key => {
  const p = getPersianDate(new Date(key + '-01T12:00:00'))
  return p.monthName ? `${p.monthName} ${toPersianDigits(p.year)}` : toPersianDigits(key)
}

const shiftMonth = (key, delta) => {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(y, (m - 1) + delta, 1)
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')
}

function Kpi({ icon, label, value, tone }) {
  return (
    <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5">
      <Icon name={icon} size={15} className="text-[var(--label-3)]" />
      <div className="mt-1 text-[16px] font-black" style={{ color: tone || 'var(--label)' }}>{value}</div>
      <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">{label}</div>
    </div>
  )
}

// The business desk: what the room earned and delivered this month, who the spenders are, and who
// is about to run out of sessions or has gone quiet.
export default function SolarBusinessPanel({ coachId, trainees = [], toast, onChanged }) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sellOpen, setSellOpen] = useState(false)

  const load = useCallback(() => {
    if (!coachId) {
      setMetrics(null)
      setLoading(false)
      return () => {}
    }
    let alive = true
    setLoading(true)
    api(`/api/coach/solar/business?coachId=${encodeURIComponent(coachId)}&month=${encodeURIComponent(month)}`)
      .then(res => {
        if (!alive) return
        setMetrics(res?.ok ? res.metrics : null)
        if (!res?.ok && res?.error) toast?.(res.error)
      })
      .catch(err => {
        if (alive) toast?.(err.message || 'خطا در بارگذاری گزارش کسبوکار')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [coachId, month, toast])

  useEffect(() => load(), [load])

  const atRisk = (metrics?.clientHealth || []).filter(c => c.lapsed || c.lowOnSessions)

  return (
    <div className="flex flex-col gap-3" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMonth(m => shiftMonth(m, -1))}
            className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]"
            aria-label="ماه قبل"
          >
            <Icon name="arrowRight" size={14} />
          </button>
          <div className="min-w-[110px] text-center text-[12.5px] font-black text-[var(--label)]">
            {monthLabel(month)}
          </div>
          <button
            type="button"
            onClick={() => setMonth(m => shiftMonth(m, 1))}
            className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)]"
            aria-label="ماه بعد"
          >
            <Icon name="arrowLeft" size={14} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSellOpen(true)}
          disabled={trainees.length === 0}
          className="flex min-h-8 items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-[11px] font-black text-stone-950 shadow-xs hover:bg-amber-400 active:scale-95 disabled:opacity-50"
        >
          <Icon name="calculator" size={13} />
          فروش پکیج
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-6 text-center text-[11.5px] font-bold text-[var(--label-3)]">
          در حال محاسبه گزارش ماه...
        </div>
      ) : !metrics ? (
        <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-6 text-center text-[11.5px] font-bold text-[var(--label-3)]">
          گزارش این ماه در دسترس نیست.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Kpi icon="calculator" label="درآمد ماه (تومان)" value={fmtTomanFa(metrics.revenue)} tone={AMBER} />
            <Kpi icon="gift" label="پکیج فروختهشده" value={n(metrics.packagesSold)} />
            <Kpi icon="sun" label="جلسات انجامشده" value={n(metrics.sessionsCompleted)} />
            <Kpi icon="chartLine" label="میانگین هر جلسه" value={fmtTomanFa(metrics.avgPerSession)} />
            <Kpi icon="gauge" label="پرشدگی سالن" value={`${n(metrics.occupancyPct)}٪`} />
            <Kpi icon="xCircle" label="نرخ لغو" value={`${n(metrics.cancelRatePct)}٪`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
                <Icon name="medal" size={14} className="text-amber-500" />
                مشتریان پرمصرف ماه
              </div>
              {metrics.topTrainees.length === 0 ? (
                <p className="m-0 text-[11px] font-bold text-[var(--label-3)]">در این ماه خریدی ثبت نشده است.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {metrics.topTrainees.map((t, i) => (
                    <div key={t.traineeId} className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-2.5 py-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[10px] font-black" style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}>
                          {n(i + 1)}
                        </span>
                        <span className="truncate text-[11.5px] font-black text-[var(--label)]">{t.name}</span>
                      </div>
                      <span className="whitespace-nowrap text-[10.5px] font-bold text-[var(--label-2)]">
                        {fmtTomanFa(t.revenue)} تومان · {n(t.packages)} پکیج
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
                <Icon name="layers" size={14} className="text-amber-500" />
                فروش به تفکیک پکیج
              </div>
              {metrics.byPackage.length === 0 ? (
                <p className="m-0 text-[11px] font-bold text-[var(--label-3)]">فروشی برای تفکیک وجود ندارد.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {metrics.byPackage.map(p => (
                    <div key={p.packageId} className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-2.5 py-1.5">
                      <span className="truncate text-[11.5px] font-black text-[var(--label)]">{p.label}</span>
                      <span className="whitespace-nowrap text-[10.5px] font-bold text-[var(--label-2)]">
                        {n(p.count)} فروش · {fmtTomanFa(p.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
                <Icon name="bell" size={14} className="text-amber-500" />
                پیگیری مشتریان
              </span>
              <span className="text-[10px] font-bold text-[var(--label-3)]">
                {n(atRisk.length)} نیازمند پیگیری
              </span>
            </div>
            {atRisk.length === 0 ? (
              <p className="m-0 text-[11px] font-bold text-[var(--label-3)]">همه شاگردان سهمیه کافی دارند و بهموقع مراجعه کردهاند.</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {atRisk.map(c => (
                  <div key={c.traineeId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface-2)] px-2.5 py-1.5">
                    <span className="text-[11.5px] font-black text-[var(--label)]">{c.name}</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {c.lowOnSessions && (
                        <span className="whitespace-nowrap rounded-full bg-amber-500/15 px-2 py-0.5 text-[9.5px] font-black text-amber-700 dark:text-amber-400">
                          سهمیه رو به پایان ({n(c.remaining)})
                        </span>
                      )}
                      {c.lapsed && (
                        <span className="whitespace-nowrap rounded-full bg-rose-500/15 px-2 py-0.5 text-[9.5px] font-black text-rose-600 dark:text-rose-400">
                          {c.quietDays != null ? `${n(c.quietDays)} روز بیمراجعه` : 'بیمراجعه'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {sellOpen && (
        <SolarSellPackageModal
          coachId={coachId}
          trainees={trainees}
          onSold={() => {
            load()
            onChanged?.()
          }}
          onClose={() => setSellOpen(false)}
          toast={toast}
        />
      )}
    </div>
  )
}
