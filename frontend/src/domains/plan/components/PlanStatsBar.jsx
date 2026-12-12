import { useState, useMemo } from 'react'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import PlanStatArt from './PlanStatArt.jsx'
import { countItemSets } from '../features/routine-management/RoutineManagementSection.jsx'
import PlanStatsDetailModal from './PlanStatsDetailModal.jsx'

export default function PlanStatsBar({ S }) {
  const isFa = baseLang(getLang()) === 'fa'
  const routines = S.routines || []
  const [selectedStat, setSelectedStat] = useState(null)

  const stats = useMemo(() => {
    let exTotal = 0
    let setsTotal = 0
    for (const r of routines) {
      exTotal += r.ex?.length || 0
      for (const item of r.ex || []) {
        setsTotal += countItemSets(item)
      }
    }
    // Estimate: ~2.5 min per set (working set + rest)
    const estMinutes = setsTotal * 2.5
    const estHours = Math.round((estMinutes / 60) * 10) / 10

    return {
      routinesCount: routines.length,
      exTotal,
      setsTotal,
      estMinutes: Math.round(estMinutes),
      estHours,
    }
  }, [routines])

  if (routines.length === 0) return null

  const format = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en')
  const minutes = stats.estMinutes
  const cards = [
    { key: 'routines', tone: 'text-blue-500 dark:text-blue-400', label: isFa ? 'روتین‌ها' : t('Routines'), value: stats.routinesCount },
    { key: 'exercises', tone: 'text-teal-600 dark:text-teal-400', label: isFa ? 'حرکات برنامه' : t('Exercises'), value: stats.exTotal },
    { key: 'sets', tone: 'text-orange-500 dark:text-orange-400', label: isFa ? 'مجموع ست‌ها' : t('Sets'), value: stats.setsTotal },
    {
      key: 'duration',
      tone: 'text-violet-500 dark:text-violet-400',
      label: isFa ? 'زمان تقریبی' : 'Est. duration',
      value: minutes < 60 ? minutes : stats.estHours,
      unit: minutes < 60 ? (isFa ? 'دقیقه' : 'min') : (isFa ? 'ساعت' : t('hrs')),
    },
  ]

  return (
    <>
      <div className="@container mb-4">
        <div className="grid grid-cols-2 gap-2.5 @min-[680px]:grid-cols-4">
        {cards.map((card) => (
          <button
            key={card.key}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setSelectedStat(card.key)}
            className={`group @container relative isolate flex min-w-0 cursor-pointer items-center justify-between gap-1 overflow-hidden rounded-[20px] border border-[var(--sep)] bg-[var(--surface)] p-3 text-start shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-safe:transition-transform motion-safe:active:scale-[.97] ${card.tone}`}
          >
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-l from-current to-transparent opacity-[.12] group-hover:opacity-20 ltr:bg-linear-to-r" />
            <span className="flex min-w-0 flex-col gap-1 text-[var(--label)]">
              <span className="text-xs font-bold leading-5 text-[var(--label-2)] @min-[160px]:text-[13px]">{card.label}</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <bdi dir="ltr" className="text-[clamp(1.5rem,16cqi,2rem)] font-black leading-tight tabular-nums">{format.format(card.value)}</bdi>
                {card.unit && <span className="text-xs font-medium text-[var(--label-2)]">{card.unit}</span>}
              </span>
            </span>
            <PlanStatArt stat={card.key} />
          </button>
        ))}
        </div>
      </div>

      {/* 3D Multi-State Character & Stats Insights Modal */}
      <PlanStatsDetailModal
        isOpen={Boolean(selectedStat)}
        initialStatKey={selectedStat || 'routines'}
        stats={stats}
        onClose={() => setSelectedStat(null)}
      />
    </>
  )
}
