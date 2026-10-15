import { useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  calculateSleepDebtHistory,
  formatDurationFa,
  formatDurationCompactFa,
} from '../../../../lib/sleep/sleep-model.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function SleepDebtChart({ S, targetIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const debtData = useMemo(() => calculateSleepDebtHistory(S, targetIso, 7), [S, targetIso])

  const maxVal = useMemo(() => {
    let m = 600 // 10h baseline max
    for (const d of debtData.days) {
      if (d.actualMinutes > m) m = d.actualMinutes
      if (d.neededMinutes > m) m = d.neededMinutes
    }
    return m + 30
  }, [debtData.days])

  return (
    <div className="card p-5 rounded-3xl bg-gradient-to-br from-blue-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-blue-500/20 dark:border-blue-400/20 text-start select-none shadow-xs">
      {/* 1. Header with Cumulative Debt Badge */}
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-1.5 text-[14px] font-extrabold text-[var(--label)]">
            <Icon name="chart" style={{ fontSize: 16, color: '#0284C7' }} />
            <span>{isFa ? 'تراز و تحلیل بدهی خواب ۷ روز گذشته' : '7-Day Sleep Debt & Balance'}</span>
          </div>
          <p className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">
            {isFa
              ? 'مقایسه بلادرنگ خواب واقعی با نیاز فیزیولوژیک بر اساس شدت تمرین'
              : 'Actual sleep duration vs. strain-adaptive recovery need'}
          </p>
        </div>

        {/* Severity Badge */}
        <div
          className="px-2.5 py-1 rounded-xl text-center shrink-0 border"
          style={{
            backgroundColor: `${debtData.severityTone}15`,
            borderColor: `${debtData.severityTone}30`,
            color: debtData.severityTone,
          }}
        >
          <div className="text-[13px] font-black leading-none">
            {debtData.cumulativeDebtMinutes > 0
              ? `-${formatDurationCompactFa(debtData.cumulativeDebtMinutes)}`
              : isFa ? 'تراز مثبت' : 'Optimal'}
          </div>
          <div className="text-[9.5px] font-bold mt-0.5">
            {debtData.severityLabelFa}
          </div>
        </div>
      </div>

      {/* 2. Visual Bar Chart */}
      <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-black/[0.05] dark:border-white/[0.06]">
        {debtData.days.map((day, idx) => {
          const hasData = day.hasData
          const actualM = day.actualMinutes || 0
          const neededM = day.neededMinutes || 450

          const actualHeightPct = Math.min(100, (actualM / maxVal) * 100)
          const neededLinePct = Math.min(100, (neededM / maxVal) * 100)

          const isSurplus = day.deltaMinutes >= 0
          const isSevere = day.deltaMinutes < -90
          const barColor = !hasData
            ? 'var(--surface-3)'
            : isSurplus
              ? '#10B981'
              : isSevere
                ? '#EF4444'
                : '#F59E0B'

          return (
            <div key={day.dateIso || idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
              {/* Tooltip on Hover */}
              <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 text-white text-[9.5px] font-bold px-2 py-0.5 rounded pointer-events-none whitespace-nowrap z-10 shadow-sm">
                {hasData
                  ? `${toPersianDigits(Math.floor(actualM / 60))}:${String(actualM % 60).padStart(2, '0')} س (نیاز: ${toPersianDigits(Math.floor(neededM / 60))} س)`
                  : isFa ? 'بدون داده' : 'No data'}
              </div>

              {/* Bar Container */}
              <div className="w-full max-w-[28px] h-full relative flex items-end justify-center">
                {/* Needed Baseline Marker Line */}
                <div
                  className="absolute w-full border-t-2 border-dashed border-sky-400/60 z-10 pointer-events-none"
                  style={{ bottom: `${neededLinePct}%` }}
                  title={isFa ? `هدف نیاز: ${formatDurationFa(neededM)}` : `Need: ${neededM}m`}
                />

                {/* Actual Sleep Filled Bar */}
                <div
                  className="w-full rounded-t-lg transition-all duration-500 ease-out flex items-center justify-center relative overflow-hidden"
                  style={{
                    height: `${hasData ? Math.max(10, actualHeightPct) : 8}%`,
                    backgroundColor: barColor,
                  }}
                >
                  {hasData && (
                    <span className="text-[9px] font-black text-white/95 leading-none rotate-[-90deg] min-[400px]:rotate-0">
                      {toPersianDigits(Math.floor(actualM / 60))}
                    </span>
                  )}
                </div>
              </div>

              {/* Day Label below bar */}
              <span className="text-[10px] font-bold text-[var(--label-2)] mt-2">
                {day.dayName}
              </span>
            </div>
          )
        })}
      </div>

      {/* 3. Legend Row */}
      <div className="flex items-center justify-between gap-2 mt-3 pt-1 text-[10.5px] font-bold text-[var(--label-2)] flex-wrap">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981]" />
            <span>{isFa ? 'کافی / مازاد' : 'Optimal'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" />
            <span>{isFa ? 'کسری خفیف' : 'Mild deficit'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444]" />
            <span>{isFa ? 'بدهی شدید' : 'Severe debt'}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
          <span className="w-3 border-t-2 border-dashed border-current" />
          <span>{isFa ? 'خط نیاز تمرین' : 'Strain need line'}</span>
        </div>
      </div>

      {/* 4. Insight Subcard */}
      <div className="mt-3.5 p-3 rounded-xl bg-[var(--surface-card)] border border-black/[0.04] dark:border-white/[0.05] flex items-start gap-2.5">
        <div className="w-5 h-5 rounded-lg bg-[#0284C7]/10 text-[#0284C7] flex items-center justify-center shrink-0 mt-0.5">
          ✦
        </div>
        <p className="m-0 text-[11.5px] leading-relaxed text-[var(--label)] font-medium">
          {debtData.recommendationFa}
        </p>
      </div>
    </div>
  )
}
