import { t } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'

export default function WeightBiometricsGrid({
  hasData,
  isFa,
  unit,
  latest,
  latestWeekAvg,
  weekDelta,
  targetW,
  goalDelta,
  totalDelta,
}) {
  if (!hasData) return null

  return (
    <div className="relative z-10 grid grid-cols-3 gap-2 pt-2 border-t border-black/5 dark:border-white/5">
      {/* 7-Day Average Tile */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between text-center">
        <span className="text-[10px] font-bold text-[var(--label-3)] truncate">
          {isFa ? 'میانگین ۷ روزه' : t('7-day avg')}
        </span>
        <span className="text-[13px] font-black text-[var(--label)] mt-1 tabular-nums leading-none">
          {latestWeekAvg
            ? `${isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)}`
            : (latest ? `${isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)}` : '—')}
          <span className="text-[9.5px] font-normal text-[var(--label-3)] ms-1">{unit}</span>
        </span>
      </div>

      {/* Weekly Change Tile */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between text-center">
        <span className="text-[10px] font-bold text-[var(--label-3)] truncate">
          {isFa ? 'تغییرات هفته' : t('Weekly change')}
        </span>
        <span
          className="text-[13px] font-black mt-1 tabular-nums flex items-center justify-center gap-0.5 leading-none"
          style={{
            color: weekDelta == null ? 'var(--label)' : weekDelta > 0 ? '#EF4444' : '#10B981',
          }}
        >
          {weekDelta != null ? (
            <>
              <span dir="ltr">{weekDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(weekDelta)) : fmtNum(weekDelta)}</span>
              <span className="text-[9.5px] font-normal text-[var(--label-3)] ms-0.5">{unit}</span>
            </>
          ) : (
            <span className="text-xs text-[var(--label-3)] font-normal">{isFa ? 'ثبت اولیه' : '—'}</span>
          )}
        </span>
      </div>

      {/* Target Distance / Total Change Tile */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col justify-between text-center">
        <span className="text-[10px] font-bold text-[var(--label-3)] truncate">
          {targetW ? (isFa ? 'فاصله تا هدف' : t('To goal')) : (isFa ? 'تغییر کل دوره' : t('Total change'))}
        </span>
        <span
          className="text-[13px] font-black mt-1 tabular-nums flex items-center justify-center gap-0.5 leading-none"
          style={{
            color: goalDelta != null ? (goalDelta > 0 ? '#F59E0B' : '#10B981') : 'var(--label)',
          }}
        >
          {goalDelta != null ? (
            <>
              <span dir="ltr">{goalDelta > 0 ? '-' : '+'}{isFa ? toPersianDigits(fmtNum(Math.abs(goalDelta))) : fmtNum(Math.abs(goalDelta))}</span>
              <span className="text-[9.5px] font-normal text-[var(--label-3)] ms-0.5">{unit}</span>
            </>
          ) : totalDelta != null ? (
            <>
              <span dir="ltr">{totalDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(totalDelta)) : fmtNum(totalDelta)}</span>
              <span className="text-[9.5px] font-normal text-[var(--label-3)] ms-0.5">{unit}</span>
            </>
          ) : (
            <span className="text-xs text-[var(--label-3)] font-normal">—</span>
          )}
        </span>
      </div>
    </div>
  )
}
