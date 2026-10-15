import { useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import Icon from '../../../components/ui/Icon.jsx'
import { countItemSets } from '../features/routine-management/RoutineManagementSection.jsx'

export default function PlanStatsBar({ S }) {
  const isFa = baseLang(getLang()) === 'fa'
  const routines = S.routines || []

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
      estHours,
    }
  }, [routines])

  if (routines.length === 0) return null

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs transition-all hover:border-[var(--sep-op)]">
        <span className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-none">
          <Icon name="clipboard" style={{ fontSize: 18 }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-[var(--label-2)] truncate">
            {isFa ? 'روتین‌های تمرینی' : t('Routines')}
          </div>
          <div className="text-xl font-extrabold text-[var(--label-1)] tracking-tight">
            {isFa ? toPersianDigits(stats.routinesCount) : stats.routinesCount}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs transition-all hover:border-[var(--sep-op)]">
        <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-none">
          <Icon name="dumbbell" style={{ fontSize: 18 }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-[var(--label-2)] truncate">
            {isFa ? 'حرکات برنامه‌ریزی‌شده' : t('Exercises')}
          </div>
          <div className="text-xl font-extrabold text-[var(--label-1)] tracking-tight">
            {isFa ? toPersianDigits(stats.exTotal) : stats.exTotal}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs transition-all hover:border-[var(--sep-op)]">
        <span className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-none">
          <Icon name="repeat" style={{ fontSize: 18 }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-[var(--label-2)] truncate">
            {isFa ? 'مجموع ست‌ها' : t('Total sets')}
          </div>
          <div className="text-xl font-extrabold text-amber-500 tracking-tight">
            {isFa ? toPersianDigits(stats.setsTotal) : stats.setsTotal}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs transition-all hover:border-[var(--sep-op)]">
        <span className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-none">
          <Icon name="clock" style={{ fontSize: 18 }} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-[var(--label-2)] truncate">
            {isFa ? 'تخمین زمان تمرین' : t('Est. duration')}
          </div>
          <div className="text-base font-extrabold text-[var(--label-1)] tracking-tight">
            {isFa ? `~${toPersianDigits(stats.estHours)} ساعت` : `~${stats.estHours} hrs`}
          </div>
        </div>
      </div>
    </div>
  )
}
