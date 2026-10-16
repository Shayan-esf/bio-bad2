import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { toFaNum } from '../../../../domains/calories/calorie-data.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

const BALANCE_DEMO = {
  week: {
    bars: [
      { label: 'ش', eaten: 1780, burned: 2150 },
      { label: 'ی', eaten: 1920, burned: 2100 },
      { label: 'د', eaten: 1640, burned: 2200 },
      { label: 'س', eaten: 2240, burned: 1950 },
      { label: 'چ', eaten: 1810, burned: 2050 },
      { label: 'پ', eaten: 1705, burned: 2100 },
      { label: 'ج', eaten: 1486, burned: 1900 },
    ],
  },
  month: {
    bars: [
      { label: 'هفته ۱', eaten: 13720, burned: 14700 },
      { label: 'هفته ۲', eaten: 13125, burned: 14500 },
      { label: 'هفته ۳', eaten: 12530, burned: 14600 },
      { label: 'هفته ۴', eaten: 12782, burned: 14400 },
    ],
  },
  threeMonths: {
    bars: [
      { label: 'تیر', eaten: 62550, burned: 65100 },
      { label: 'مرداد', eaten: 58200, burned: 64500 },
      { label: 'شهریور', eaten: 55140, burned: 63800 },
    ],
  },
}

export default function CaloriesBalanceTrendCard() {
  const [range, setRange] = useState('week')
  const currentData = BALANCE_DEMO[range] || BALANCE_DEMO.week
  const bars = currentData.bars
  const [selectedIdx, setSelectedIdx] = useState(bars.length - 1)

  const surplusList = useMemo(() => {
    return bars.map(b => b.eaten - b.burned)
  }, [bars])

  const safeIdx = Math.min(bars.length - 1, Math.max(0, selectedIdx))
  const selectedBar = bars[safeIdx]
  const selectedSurplus = surplusList[safeIdx]

  const totalSurplus = surplusList.reduce((s, v) => s + v, 0)
  const isGaining = totalSurplus > 0
  const overDays = surplusList.filter(v => v > 0).length
  const worstSurplus = Math.max(0, ...surplusList)

  const maxAbs = Math.max(400, ...surplusList.map(v => Math.abs(v)))

  // 7700 kcal = 1 kg fat
  const projectedKg = (Math.abs(totalSurplus) / 7700).toFixed(2)
  const monthlyProjectionKg = ((Math.abs(totalSurplus) * 4) / 7700).toFixed(1)

  const handleRangeChange = (newRange) => {
    setRange(newRange)
    setSelectedIdx(BALANCE_DEMO[newRange].bars.length - 1)
  }

  return (
    <div className="card cyan select-none" data-tone="cyan">
      {/* Top Header Row with Range Pills */}
      <div className="card-header flex items-center justify-between mb-1">
        <div className="card-title-wrap flex items-center gap-3">
          <CardIcon name="trending-up" tone="cyan" size="md" />
          <div>
            <h3 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
              مازاد و کسری کالری
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] mt-0.5 block">
              تعادل انرژی و پیش‌بینی تغییر وزن
            </span>
          </div>
        </div>

        {/* Range Pills */}
        <div className="bg-[var(--surface-2)] p-1 rounded-xl flex items-center gap-1 border border-black/5 dark:border-white/5">
          <button
            type="button"
            onClick={() => handleRangeChange('week')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              range === 'week'
                ? 'bg-[var(--surface)] text-emerald-600 dark:text-emerald-400 shadow-2xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            هفته
          </button>
          <button
            type="button"
            onClick={() => handleRangeChange('month')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              range === 'month'
                ? 'bg-[var(--surface)] text-emerald-600 dark:text-emerald-400 shadow-2xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            ماه
          </button>
          <button
            type="button"
            onClick={() => handleRangeChange('threeMonths')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              range === 'threeMonths'
                ? 'bg-[var(--surface)] text-emerald-600 dark:text-emerald-400 shadow-2xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            ۳ ماه
          </button>
        </div>
      </div>

      <p className="text-[11px] text-[var(--label-2)] leading-relaxed mb-4">
        تفاوت کالری دریافتی منهای مصرفی. بالای خط تراز نشان‌دهنده مازاد و پایین خط نشان‌دهنده کسری کالری است.
      </p>

      {/* 3 Summary Stats */}
      <div className="grid grid-cols-3 gap-2 text-center py-2.5 bg-[var(--surface-2)] rounded-2xl mb-4 border border-black/5 dark:border-white/5">
        <div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">
            {isGaining ? 'مجموع مازاد' : 'مجموع کسری'}
          </div>
          <div
            className={`text-[13px] font-black font-mono mt-0.5 ${
              isGaining ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {toFaNum(Math.abs(totalSurplus))}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">روزهای مازاد</div>
          <div className="text-[13px] font-black text-[var(--label)] font-mono mt-0.5">
            {toFaNum(overDays)} از {toFaNum(bars.length)}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">بیشترین مازاد</div>
          <div className="text-[13px] font-black text-[var(--label)] font-mono mt-0.5">
            {toFaNum(worstSurplus)}
          </div>
        </div>
      </div>

      {/* Bidirectional Zero-Line Chart Area */}
      <div className="relative h-40 pt-2 pb-1">
        {/* Zero baseline with exact mathematical center and caption */}
        <div className="absolute left-0 right-0 top-1/2 border-b border-dashed border-black/15 dark:border-white/20 pointer-events-none z-10 flex items-center justify-between px-2">
          <span className="text-[8.5px] font-mono font-bold text-[var(--label-3)] bg-[var(--surface-2)]/90 px-1.5 py-0.5 rounded-md -translate-y-1/2 border border-black/5 dark:border-white/5 shadow-2xs">
            تراز صفر
          </span>
          <span className="text-[8.5px] font-mono font-bold text-rose-500/80 -translate-y-3">
            + مازاد
          </span>
          <span className="text-[8.5px] font-mono font-bold text-emerald-500/80 translate-y-2.5">
            - کسری
          </span>
        </div>

        {/* Dedicated Bars Track */}
        <div className="flex items-center justify-between h-full px-2">
          {bars.map((bar, idx) => {
            const val = surplusList[idx]
            const isPos = val > 0
            const heightPct = Math.min(100, Math.round((Math.abs(val) / maxAbs) * 100))
            const isSelected = idx === safeIdx

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className="flex-1 flex flex-col items-center justify-center h-full group focus:outline-none cursor-pointer relative"
              >
                {/* Top Half (Surplus - grows UPWARDS from centerline) */}
                <div className="h-1/2 w-full flex flex-col justify-end items-center pb-[1px] relative">
                  {isPos && (
                    <>
                      {/* Floating value badge on selected or hover */}
                      {isSelected && (
                        <motion.span
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute -top-5 text-[9px] font-mono font-black text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded-md border border-rose-500/25 z-20 pointer-events-none whitespace-nowrap shadow-2xs"
                        >
                          +{toFaNum(val)}
                        </motion.span>
                      )}
                      <div
                        style={{ height: `${Math.max(14, heightPct)}%` }}
                        className={`rounded-t-lg transition-all duration-300 ${
                          isSelected
                            ? 'w-4.5 bg-gradient-to-t from-rose-500 to-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.35)]'
                            : 'w-3.5 bg-rose-400/80 group-hover:bg-rose-400'
                        }`}
                      />
                    </>
                  )}
                </div>

                {/* Bottom Half (Deficit - grows DOWNWARDS from centerline) */}
                <div className="h-1/2 w-full flex flex-col justify-start items-center pt-[1px] relative">
                  {!isPos && (
                    <>
                      <div
                        style={{ height: `${Math.max(14, heightPct)}%` }}
                        className={`rounded-b-lg transition-all duration-300 ${
                          isSelected
                            ? 'w-4.5 bg-gradient-to-b from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.35)]'
                            : 'w-3.5 bg-emerald-400/80 group-hover:bg-emerald-400'
                        }`}
                      />
                      {/* Floating value badge on selected or hover */}
                      {isSelected && (
                        <motion.span
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute -bottom-5 text-[9px] font-mono font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/25 z-20 pointer-events-none whitespace-nowrap shadow-2xs"
                        >
                          {toFaNum(val)}
                        </motion.span>
                      )}
                    </>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Clean Day Labels Flex Row (Isolated below the baseline axis) */}
      <div className="flex items-center justify-between px-2 pt-2 border-t border-black/5 dark:border-white/5">
        {bars.map((bar, idx) => {
          const isSelected = idx === safeIdx
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`flex-1 text-center py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-black shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {bar.label}
            </button>
          )
        })}
      </div>

      {/* Selected Day Detailed Readout */}
      <div className="bg-[var(--surface-2)] rounded-2xl p-3 mt-3 border border-black/5 dark:border-white/5 flex items-center justify-between text-xs">
        <span className="font-bold text-[var(--label)] text-[11.5px]">
          {selectedBar.label} • دریافتی: {toFaNum(selectedBar.eaten)} • مصرفی: {toFaNum(selectedBar.burned)}
        </span>
        <span
          className={`font-black font-mono text-[11px] ${
            selectedSurplus > 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'
          }`}
        >
          {selectedSurplus > 0 ? `+${toFaNum(selectedSurplus)}` : toFaNum(selectedSurplus)} تراز
        </span>
      </div>

      {/* Body Fat Outcome Statement Box */}
      <div
        className={`p-3 rounded-2xl mt-2.5 flex items-start gap-2.5 border ${
          isGaining
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300'
            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
        }`}
      >
        <div className="mt-0.5">
          <Icon name={isGaining ? 'trending-up' : 'trending-down'} size={16} />
        </div>
        <p className="text-[11px] leading-relaxed font-bold">
          {isGaining
            ? `${toFaNum(totalSurplus)} کیلوکالری مازاد در این دوره — معادل حدود ${toFaNum(
                projectedKg
              )} کیلوگرم. اگر همین روند ادامه یابد، ماهانه حدود ${toFaNum(
                monthlyProjectionKg
              )} کیلوگرم افزایش وزن رخ می‌دهد.`
            : `${toFaNum(Math.abs(totalSurplus))} کیلوکالری کسری در این دوره — معادل حدود ${toFaNum(
                projectedKg
              )} کیلوگرم. روند دریافت و مصرف انرژی با هدف کاهش هماهنگ است.`}
        </p>
      </div>
    </div>
  )
}
