import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  calculateSleepConsistency,
  parseTimeToMinutes,
} from '../../../../lib/sleep/sleep-model.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function SleepRangesTab({ S, targetIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeTab, setActiveTab] = useState('bedtime') // 'bedtime' | 'waketime'
  const recoveryGoals = S?.goals?.recovery || {}
  const targetTime = activeTab === 'bedtime' ? (recoveryGoals.targetBedTime || '23:30') : (recoveryGoals.targetWakeTime || '07:30')

  const consistency = useMemo(
    () => calculateSleepConsistency(S, targetIso, 7),
    [S, targetIso]
  )

  return (
    <div className="card p-5 rounded-3xl bg-gradient-to-br from-indigo-500/[0.07] via-[var(--surface)] to-[var(--surface)] border border-indigo-500/20 dark:border-indigo-400/20 text-start select-none shadow-xs">
      {/* 1. Header & Segmented Tab Switcher */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5 text-[14px] font-extrabold text-[var(--label)]">
            <Icon name="clock" style={{ fontSize: 16, color: '#0284C7' }} />
            <span>{isFa ? 'رنج و ثبات ساعت خواب و بیداری' : 'Bedtime & Wake Regularity'}</span>
          </div>
          <p className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">
            {consistency.labelFa}
          </p>
        </div>

        {/* Regularity Pill */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0284C7]/10 text-[#0284C7] font-black text-[12px] border border-[#0284C7]/20">
          <span>{isFa ? 'شاخص نظم:' : 'Regularity:'}</span>
          <span>{toPersianDigits(consistency.consistencyPct)}٪</span>
        </div>
      </div>

      {/* 2. Tab Buttons */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('bedtime')}
          className={`py-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'bedtime'
              ? 'bg-white dark:bg-slate-800 text-[var(--label)] shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="moon" style={{ fontSize: 13, color: '#0284C7' }} />
          <span>{isFa ? 'ساعت به تخت رفتن (خواب)' : 'Bedtime Range'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('waketime')}
          className={`py-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'waketime'
              ? 'bg-white dark:bg-slate-800 text-[var(--label)] shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="sun" style={{ fontSize: 13, color: '#F59E0B' }} />
          <span>{isFa ? 'ساعت بیدار شدن' : 'Wake Time Range'}</span>
        </button>
      </div>

      {/* 3. Metric Hero for Active Tab */}
      <div className="p-3.5 rounded-xl bg-[var(--surface-card)] border border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between mb-4">
        <div>
          <span className="text-[11px] font-bold text-[var(--label-2)] block">
            {activeTab === 'bedtime'
              ? (isFa ? 'میانگین ساعت خوابیدن این هفته' : 'Average Weekly Bedtime')
              : (isFa ? 'میانگین ساعت بیداری این هفته' : 'Average Weekly Wake Time')}
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-[20px] font-black text-[var(--label)] tracking-tight block">
              {activeTab === 'bedtime'
                ? toPersianDigits(consistency.avgBedTimeStr)
                : toPersianDigits(consistency.avgWakeTimeStr)}
            </span>
            {targetTime && (
              <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                {isFa ? `هدف: ${toPersianDigits(targetTime)}` : `Target: ${targetTime}`}
              </span>
            )}
          </div>
        </div>

        <div className="text-end">
          <span className="text-[11px] font-bold text-[var(--label-2)] block">
            {isFa ? 'میزان نوسان ریتم' : 'Variability'}
          </span>
          <span className="text-[13px] font-extrabold text-[#0284C7] mt-0.5 block">
            ±{toPersianDigits(activeTab === 'bedtime' ? consistency.bedVariabilityMins : consistency.wakeVariabilityMins)} دقیقه
          </span>
        </div>
      </div>

      {/* 4. Daily Points Strip */}
      <div className="space-y-2">
        <span className="text-[11px] font-extrabold text-[var(--label-2)] block px-1">
          {activeTab === 'bedtime'
            ? (isFa ? 'روند ساعات خواب در طول هفته' : 'Daily Bedtime Timeline')
            : (isFa ? 'روند ساعات بیداری در طول هفته' : 'Daily Wake Time Timeline')}
        </span>

        <div className="space-y-1.5">
          {consistency.recordedDays?.map((d, i) => {
            const timeStr = activeTab === 'bedtime' ? d.bedTime : d.wakeTime
            const mins = parseTimeToMinutes(timeStr)

            // Calculate offset percentage relative to a 4-hour window
            // For bedtime: around 21:00 to 02:00
            // For waketime: around 05:00 to 10:00
            const baseM = activeTab === 'bedtime' ? 1260 : 300 // 21:00 or 05:00
            const normM = activeTab === 'bedtime' && mins < 720 ? mins + 1440 : mins
            const pct = Math.max(5, Math.min(95, ((normM - baseM) / 360) * 100))

            return (
              <div
                key={d.dateIso || i}
                className="flex items-center gap-3 p-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] text-[11.5px]"
              >
                <span className="w-10 font-bold text-[var(--label-2)] shrink-0">
                  {d.dayName}
                </span>

                {/* Timeline Visual Bar */}
                <div className="flex-1 h-3 rounded-full bg-black/[0.04] dark:bg-white/[0.06] relative flex items-center">
                  <div
                    className="absolute w-4 h-4 rounded-full border-2 border-white shadow-sm transition-all"
                    style={{
                      left: `${pct}%`,
                      transform: 'translateX(-50%)',
                      backgroundColor: activeTab === 'bedtime' ? '#0284C7' : '#F59E0B',
                    }}
                    title={toPersianDigits(timeStr)}
                  />
                </div>

                <span className="w-12 text-end font-black text-[var(--label)] shrink-0">
                  {toPersianDigits(timeStr)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
