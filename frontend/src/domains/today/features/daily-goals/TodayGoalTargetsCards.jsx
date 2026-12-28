import Icon from '@shared/ui/Icon.jsx'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CARD, TILE, SectionHeader } from './TodayGoalWidgets.jsx'

const fa = v => toPersianDigits(v)

export function TodayGoalMilestonesCard({ milestones, activeId, reachedCount, activePhase, onEdit }) {
  if (!milestones.length) return null
  return (
    <div id="today-goal-milestones" className={`${CARD} scroll-mt-3 space-y-3`}>
      <SectionHeader
        icon="flag"
        tone="blue"
        onEdit={onEdit}
        title="نقشه راه هدف"
        subtitle={`${fa(reachedCount)} از ${fa(milestones.length)} ایستگاه فتح شده`}
      />

      <div className="relative pt-1">
        <div className="absolute top-[18px] right-[12.5%] left-[12.5%] h-0.5 bg-black/[0.08] dark:bg-white/10" />
        <div className="relative grid grid-cols-4 gap-1">
          {milestones.map(ms => {
            const isReached = Boolean(ms.reached)
            const isActive = !isReached && ms.id === activeId
            return (
              <div key={ms.id} className="flex flex-col items-center gap-1 text-center">
                <span
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black border-2 transition-colors ${
                    isReached
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : isActive
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-[var(--surface-1)] border-black/10 dark:border-white/15 text-[var(--label-3)]'
                  }`}
                >
                  {isReached ? <Icon name="check" size={14} /> : fa(ms.step)}
                </span>
                <span className="text-[11px] font-black text-[var(--label)] tabular-nums leading-none">
                  {fa(fmtNum(ms.targetKg))}
                  <span className="text-[9px] font-bold text-[var(--label-3)]"> کگ</span>
                </span>
                <span className="text-[9.5px] text-[var(--label-3)] tabular-nums">{fa(ms.pct)}٪</span>
              </div>
            )
          })}
        </div>
      </div>

      {activePhase ? (
        <div className={`${TILE} p-2.5`}>
          <div className="text-[11px] font-black text-[var(--label)]">{activePhase.titleFa}</div>
          <p className="text-[10.5px] text-[var(--label-3)] leading-relaxed mt-0.5">{activePhase.descFa}</p>
        </div>
      ) : null}
    </div>
  )
}

export function TodayGoalStrengthCard({ strengthTargets, unit, onEdit }) {
  if (!strengthTargets.length) return null
  return (
    <div id="today-goal-strength" className={`${CARD} scroll-mt-3 space-y-2.5`}>
      <SectionHeader icon="bolt" title="اهداف قدرت (۱RM)" subtitle="رکورد بیشینه یک تکرار" onEdit={onEdit} />
      <div className="grid grid-cols-2 gap-2">
        {strengthTargets.map(t => (
          <div key={t.id} className={`${TILE} p-2.5`}>
            <div className="flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1 min-w-0 text-[11px] font-bold text-[var(--label)]">
                <Icon name={t.icon} size={12} className="opacity-70 shrink-0" />
                <span className="leading-tight line-clamp-2">{t.label}</span>
              </span>
              <span
                className={`shrink-0 text-[9.5px] font-black px-1.5 py-0.5 rounded-full tabular-nums ${
                  t.progress.achieved
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                }`}
              >
                {t.progress.achieved ? '✓' : `${fa(t.progress.pct)}٪`}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-1 text-[10px] text-[var(--label-3)] tabular-nums">
              <span>
                هدف {fa(fmtNum(t.targetKg))} <span className="text-[9px]">{unit}</span>
              </span>
              <span className="font-bold text-[var(--label-2)]">
                فعلی {t.currentKg > 0 ? fa(fmtNum(t.currentKg)) : '–'}
              </span>
            </div>
            <div className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full ${t.progress.achieved ? 'bg-emerald-500' : 'bg-blue-500'}`}
                style={{ width: `${Math.min(100, t.progress.pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function TodayGoalMeasurementsCard({ measurementItems, onEdit }) {
  if (!measurementItems.length) return null
  return (
    <div id="today-goal-measurements" className={`${CARD} scroll-mt-3 space-y-2.5`}>
      <SectionHeader icon="ruler" tone="blue" title="اهداف سایز و ترکیب بدنی" subtitle="آخرین اندازه‌گیری در برابر هدف" onEdit={onEdit} />
      <div className="grid grid-cols-2 gap-2">
        {measurementItems.map(it => (
          <div key={it.key} className={`${TILE} p-2.5`}>
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-bold text-[var(--label)] truncate">{it.label}</span>
              <span
                className={`shrink-0 text-[9.5px] font-black px-1.5 py-0.5 rounded-full tabular-nums ${
                  it.cur == null
                    ? 'bg-black/[0.05] dark:bg-white/10 text-[var(--label-3)]'
                    : it.res.achieved
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                }`}
              >
                {it.cur == null ? 'ثبت نشده' : it.res.achieved ? '✓' : `${fa(fmtNum(it.res.deltaCm))} ${it.unit} تا هدف`}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-1 text-[10px] text-[var(--label-3)] tabular-nums">
              <span>
                هدف {fa(fmtNum(it.target))} <span className="text-[9px]">{it.unit}</span>
              </span>
              <span className="font-bold text-[var(--label-2)]">
                فعلی {it.cur != null ? fa(fmtNum(it.cur)) : '–'}
              </span>
            </div>
            <div className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full ${it.res.achieved ? 'bg-emerald-500' : 'bg-blue-500'}`}
                style={{ width: `${Math.min(100, Math.max(0, it.res.pct))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
