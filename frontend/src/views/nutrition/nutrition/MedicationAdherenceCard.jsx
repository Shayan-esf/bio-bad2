import { useEffect, useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { computeRoutineAdherence } from '@domains/nutrition/lib/medication/adherence.js'
import { localIntake, localReminders } from '@domains/nutrition/lib/medication/local-routine.js'

const SLOT_LABELS_FA = {
  morning: 'صبح',
  noon: 'ظهر',
  evening: 'عصر',
  night: 'شب',
}

function buildDateRange(endIso, count) {
  const out = []
  const base = new Date(`${endIso}T12:00:00`)
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(base)
    d.setDate(base.getDate() - i)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    out.push(`${y}-${m}-${day}`)
  }
  return out
}

export default function MedicationAdherenceCard({ todayIso, isFa = true }) {
  const account = useStore(s => s.user?.id)
  const isGhost = useStore(s => s.isGhost)
  const [span, setSpan] = useState(7) // 7 | 30
  const [data, setData] = useState(null)

  const dates = useMemo(() => buildDateRange(todayIso, span), [todayIso, span])
  const from = dates[0]
  const to = dates[dates.length - 1]

  useEffect(() => {
    if (isGhost || !from || !to) return

    if (!account) {
      const items = localReminders()
      const takenByDate = {}
      for (const iso of dates) {
        const rows = localIntake(iso)
        if (rows.length) takenByDate[iso] = rows
      }
      setData({ items, takenByDate })
      return
    }

    let active = true
    api(`/api/medications/intake?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, { timeout: 8000 })
      .then(result => {
        if (!active || !Array.isArray(result?.items)) return
        setData({ items: result.items, takenByDate: result.takenByDate || {} })
      })
      .catch(() => {})
    return () => { active = false }
  }, [account, isGhost, from, to, dates])

  const stats = useMemo(() => {
    if (!data) return null
    return computeRoutineAdherence({
      dates,
      items: data.items,
      takenByDate: data.takenByDate,
      kind: 'medication',
      todayIso,
    })
  }, [data, dates, todayIso])

  if (isGhost || !stats || !stats.hasRoutine) return null

  const pct = stats.adherencePct ?? 0
  const barDays = stats.days.slice(-7)

  return (
    <section className="card mb-4 rounded-2xl p-4 text-start" dir="rtl" aria-label="پایبندی دارویی">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
            <Icon name="pill" size={15} />
          </span>
          <div>
            <h3 className="m-0 text-[18px] font-extrabold text-[var(--label)]">
              {isFa ? 'پایبندی مصرف دارو' : 'Medication adherence'}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-2)] p-0.5 border border-black/5 dark:border-white/5">
          {[7, 30].map(daysCount => (
            <button
              key={daysCount}
              type="button"
              onClick={() => setSpan(daysCount)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-colors ${
                span === daysCount
                  ? 'bg-[var(--surface)] text-indigo-700 dark:text-indigo-300 shadow-2xs'
                  : 'text-[var(--label-2)]'
              }`}
            >
              {toPersianDigits(daysCount)} روز
            </button>
          ))}
        </div>
      </div>

      {/* Main percentage + 7-day mini bar chart */}
      <div className="flex items-end justify-between gap-4 rounded-2xl bg-[var(--surface-2)] p-3 border border-black/5 dark:border-white/5">
        <div>
          <div className="text-2xl font-black tabular-nums text-[var(--label)] leading-none">
            {toPersianDigits(pct)}٪
          </div>
          <div className="text-[10.5px] font-bold text-[var(--label-2)] mt-1">
            {pct >= 85 ? 'نظم عالی' : pct >= 60 ? 'نیاز به یادآوری بیشتر' : 'پایبندی پایین'}
          </div>
        </div>

        <div className="flex items-end gap-1.5 h-12" aria-label="روند ۷ روز اخیر">
          {barDays.map(d => {
            const h = d.pct == null ? 14 : Math.max(18, Math.round((d.pct / 100) * 44))
            const tone = d.pct == null
              ? 'bg-black/10 dark:bg-white/10'
              : d.pct >= 100
                ? 'bg-emerald-500'
                : d.pct > 0
                  ? 'bg-amber-500'
                  : 'bg-rose-400/70'
            return (
              <div key={d.iso} className="flex flex-col items-center gap-1" title={`${d.iso}: ${d.pct ?? 0}%`}>
                <div className={`w-3.5 rounded-full transition-all ${tone}`} style={{ height: `${h}px` }} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Insight on most-missed item or time slot */}
      {(stats.mostMissed[0] || stats.topMissedSlot) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--label-2)]">
          {stats.mostMissed[0] && (
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-200 font-bold">
              بیشترین فراموشی: {stats.mostMissed[0].name} ({toPersianDigits(stats.mostMissed[0].missed)} نوبت)
            </span>
          )}
          {stats.topMissedSlot && SLOT_LABELS_FA[stats.topMissedSlot.slot] && (
            <span className="px-2.5 py-1 rounded-xl bg-[var(--surface-2)] font-bold">
              ساعت حساس: {SLOT_LABELS_FA[stats.topMissedSlot.slot]}
            </span>
          )}
        </div>
      )}
    </section>
  )
}
