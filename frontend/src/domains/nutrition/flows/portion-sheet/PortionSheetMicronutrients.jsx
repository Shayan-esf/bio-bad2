import { useState } from 'react'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

const TABS = [
  { id: 'all', label: 'همه' },
  { id: 'mineral', label: 'املاح' },
  { id: 'vitamin', label: 'ویتامین‌ها' },
]

export default function PortionSheetMicronutrients({ microChips, isEstimated = false }) {
  const [activeGroup, setActiveGroup] = useState('all')

  if (!microChips || !microChips.length) {
    return (
      <section aria-label="ویتامین‌ها و املاح این سهم" className="space-y-2">
        <div className="flex items-center flex-wrap justify-between gap-2">
          <h3 className="m-0 text-[13px] font-black text-[var(--label)]">
            ویتامین‌ها و املاح
          </h3>
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
            ثبت نشده
          </span>
        </div>
        <p className="m-0 rounded-2xl border border-dashed border-black/10 dark:border-white/10 bg-[var(--surface-2)]/60 px-3 py-2.5 text-[11px] leading-relaxed text-[var(--label-2)]">
          دادهٔ تأییدشدهٔ ویتامین‌ها و املاح برای این مورد ثبت نشده است.
        </p>
      </section>
    )
  }

  const hasMinerals = microChips.some(m => m.group === 'mineral')
  const hasVitamins = microChips.some(m => m.group === 'vitamin')
  const showFilter = hasMinerals && hasVitamins

  const visibleChips = activeGroup === 'all'
    ? microChips
    : microChips.filter(m => m.group === activeGroup)

  return (
    <section aria-label="ویتامین‌ها و املاح این سهم" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-[13px] font-black text-[var(--label)]">
            ویتامین‌ها و املاح
          </h3>
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
            {toFaNum(visibleChips.length)} مورد
          </span>
        </div>

        {showFilter && (
          <div
            role="tablist"
            aria-label="فیلتر ریزمغذی‌ها"
            className="inline-flex rounded-xl bg-[var(--surface-2)] p-0.5 border border-black/[0.04] dark:border-white/[0.06]"
          >
            {TABS.map(tab => {
              const active = activeGroup === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveGroup(tab.id)}
                  className={`cursor-pointer rounded-lg min-h-10 px-3 py-1 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
                      : 'text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {isEstimated && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-200">
          <Icon name="info" size={14} className="shrink-0 text-amber-600 dark:text-amber-400" />
          <span>مقادیر از معادل پایهٔ غذایی برآورد شده و ممکن است با برند متفاوت باشد.</span>
        </div>
      )}

      <dl className="m-0 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {visibleChips.map(m => {
          const isVitamin = m.group === 'vitamin'
          const rdaPct = m.target > 0 ? Math.round((Number(m.value) / m.target) * 100) : null
          const barWidth = rdaPct != null ? Math.min(100, Math.max(0, rdaPct)) : 0
          const dotColor = isVitamin ? 'bg-amber-500' : 'bg-teal-500'
          const barColor = isVitamin ? 'bg-amber-500/80' : 'bg-teal-500/80'

          return (
            <div
              key={m.key}
              className="rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 px-2.5 py-2.5 text-right min-w-0 flex flex-col justify-between"
            >
              <dt className="flex items-center justify-between gap-1 text-xs font-bold text-[var(--label-2)]">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} aria-hidden />
                  <span className="truncate">{m.labelFa}</span>
                </span>
                {rdaPct != null && rdaPct > 0 && (
                  <span className="font-mono text-[11px] font-bold text-[var(--label-2)] shrink-0">
                    {toFaNum(rdaPct)}٪
                  </span>
                )}
              </dt>

              <dd className="m-0 mt-1.5 flex items-baseline gap-1 font-mono text-[13px] font-black text-[var(--label)]">
                <span>{toFaNum(m.value)}</span>
                <span className="font-sans text-[11px] font-bold text-[var(--label-2)] truncate">
                  {m.unit}
                </span>
              </dd>

              {rdaPct != null && (
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              )}
            </div>
          )
        })}
      </dl>
    </section>
  )
}
