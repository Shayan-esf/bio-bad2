import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toFaNum } from '../../../../domains/calories/calorie-data.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

const DEMO_RANGES = {
  week: [
    { label: 'ش', kcal: 1780, protein: 108, carbs: 198, fat: 60 },
    { label: 'ی', kcal: 1920, protein: 121, carbs: 214, fat: 66 },
    { label: 'د', kcal: 1640, protein: 99, carbs: 182, fat: 55 },
    { label: 'س', kcal: 2240, protein: 112, carbs: 268, fat: 82 },
    { label: 'چ', kcal: 1810, protein: 118, carbs: 196, fat: 61 },
    { label: 'پ', kcal: 1705, protein: 124, carbs: 176, fat: 58 },
    { label: 'ج', kcal: 1486, protein: 86, carbs: 168, fat: 49 },
  ],
  month: [
    { label: 'هفته ۱', kcal: 1960, protein: 112, carbs: 224, fat: 68 },
    { label: 'هفته ۲', kcal: 1875, protein: 118, carbs: 206, fat: 63 },
    { label: 'هفته ۳', kcal: 1790, protein: 121, carbs: 194, fat: 59 },
    { label: 'هفته ۴', kcal: 1826, protein: 110, carbs: 202, fat: 61 },
  ],
  threeMonths: [
    { label: 'تیر', kcal: 2085, protein: 104, carbs: 246, fat: 74 },
    { label: 'مرداد', kcal: 1940, protein: 114, carbs: 218, fat: 66 },
    { label: 'شهریور', kcal: 1838, protein: 119, carbs: 201, fat: 61 },
  ],
}

function MiniMacroBar({ label, value, goal, color }) {
  const ratio = goal > 0 ? Math.min(1, value / goal) : 0
  return (
    <div className="flex items-center gap-2 text-[10px]">
      <span className="w-12 text-[var(--label-2)] text-right font-bold">{label}</span>
      <div className="flex-1 h-1.5 bg-[var(--surface-3)] rounded-full overflow-hidden flex flex-row-reverse">
        <div
          className="h-full rounded-full"
          style={{ width: `${ratio * 100}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-14 text-left font-mono font-black text-[var(--label)]">
        {toFaNum(Math.round(value))} گرم
      </span>
    </div>
  )
}

export default function CaloriesTrendCard({ goal = 2000 }) {
  const [range, setRange] = useState('week')
  const bars = DEMO_RANGES[range] || DEMO_RANGES.week
  const [selectedIdx, setSelectedIdx] = useState(bars.length - 1)

  const safeIdx = Math.min(bars.length - 1, Math.max(0, selectedIdx))
  const selectedBar = bars[safeIdx] || bars[bars.length - 1]

  const peak = Math.max(...bars.map(b => b.kcal), goal * 1.15)
  const average = Math.round(bars.reduce((s, b) => s + b.kcal, 0) / bars.length)
  const inRangeCount = bars.filter(b => Math.abs(b.kcal - goal) <= goal * 0.1).length

  const handleRangeChange = (newRange) => {
    setRange(newRange)
    setSelectedIdx(DEMO_RANGES[newRange].length - 1)
  }

  const delta = selectedBar.kcal - goal
  const isOver = delta > 0

  return (
    <div className="card emerald select-none" data-tone="emerald">
      {/* Top Header Row with Range Pills */}
      <div className="card-header flex items-center justify-between mb-4">
        <div className="card-title-wrap flex items-center gap-3">
          <CardIcon name="bar-chart-2" tone="emerald" size="md" />
          <div>
            <h3 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
              روند دریافت کالری
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] mt-0.5 block">
              تاریخچه و میانگین در مقایسه با تارگت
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

      {/* 3 Summary Stats */}
      <div className="grid grid-cols-3 gap-2 text-center py-2.5 bg-[var(--surface-2)] rounded-2xl mb-4 border border-black/5 dark:border-white/5">
        <div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">میانگین دوره</div>
          <div className="text-[13px] font-black text-[var(--label)] font-mono mt-0.5">
            {toFaNum(average)}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">بیشترین دریافت</div>
          <div className="text-[13px] font-black text-[var(--label)] font-mono mt-0.5">
            {toFaNum(Math.max(...bars.map(b => b.kcal)))}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">در محدوده هدف</div>
          <div className="text-[13px] font-black text-[var(--label)] font-mono mt-0.5">
            {toFaNum(inRangeCount)} از {toFaNum(bars.length)}
          </div>
        </div>
      </div>

      {/* Bar Chart with Target Horizontal Line & Explicit Baseline */}
      <div className="relative pt-6 pb-1">
        {/* Dedicated Bar Track Area (Bars and Target Line share exact same 0-100% height coordinate space) */}
        <div className="relative h-36 w-full">
          {/* Target/Goal line across the bars */}
          <div
            style={{ bottom: `${Math.min(100, Math.max(0, (goal / peak) * 100))}%` }}
            className="absolute inset-x-0 border-b border-dashed border-emerald-500/70 pointer-events-none z-10"
          >
            <span className="absolute -top-3 left-1 text-[9px] text-emerald-600 dark:text-emerald-400 bg-[var(--surface-2)] px-1.5 py-0.5 rounded-md font-mono font-black border border-emerald-500/25 shadow-2xs">
              تارگت: {toFaNum(goal)}
            </span>
          </div>

          {/* Explicit Baseline axis at bottom of bars: exactly 0% */}
          <div className="absolute inset-x-0 bottom-0 border-b border-black/10 dark:border-white/10 pointer-events-none z-10" />

          {/* Bars columns inside the track starting exactly on the baseline */}
          <div className="flex items-end justify-between h-full px-2">
            {bars.map((bar, idx) => {
              const isSelected = idx === safeIdx
              const heightPct = Math.min(100, Math.round((bar.kcal / peak) * 100))
              const isBarOver = bar.kcal > goal * 1.05

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className="flex-1 flex flex-col items-center justify-end h-full group focus:outline-none cursor-pointer relative"
                >
                  {/* Floating Calorie Number above bar top */}
                  <span
                    className={`absolute text-[9px] font-mono transition-all pointer-events-none ${
                      isSelected
                        ? 'font-black text-[var(--label)] -top-4 scale-105'
                        : 'font-bold text-[var(--label-2)] opacity-70 group-hover:opacity-100'
                    }`}
                    style={{ bottom: `calc(${heightPct}% + 4px)` }}
                  >
                    {toFaNum(bar.kcal)}
                  </span>

                  {/* Bar Pill starting exactly at baseline */}
                  <div
                    className={`rounded-t-xl transition-all duration-300 relative ${
                      isSelected
                        ? 'w-5 ring-2 ring-emerald-500/40 shadow-sm'
                        : 'w-3.5 opacity-80 group-hover:opacity-100'
                    }`}
                    style={{
                      height: `${Math.max(6, heightPct)}%`,
                      background: isBarOver
                        ? 'linear-gradient(to top, #EF4444, #F87171)'
                        : isSelected
                        ? 'linear-gradient(to top, #059669, #34D399)'
                        : 'linear-gradient(to top, #10B981, #6EE7B7)',
                    }}
                  />
                </button>
              )
            })}
          </div>
        </div>

        {/* X-Axis Day/Period Labels strictly below the baseline */}
        <div className="flex items-center justify-between px-2 pt-2.5">
          {bars.map((bar, idx) => {
            const isSelected = idx === safeIdx
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`flex-1 text-center text-[10.5px] transition-all cursor-pointer ${
                  isSelected
                    ? 'text-emerald-600 dark:text-emerald-400 font-black scale-105'
                    : 'text-[var(--label-2)] font-bold hover:text-[var(--label)]'
                }`}
              >
                {bar.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Day Detail Card */}
      <div className="bg-[var(--surface-2)] rounded-2xl p-3.5 mt-3 border border-black/5 dark:border-white/5">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-black text-[var(--label)]">
            {selectedBar.label} • {toFaNum(selectedBar.kcal)} کیلوکالری
          </span>
          <span
            className={`font-black font-mono text-[11px] ${
              isOver ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isOver ? `+${toFaNum(delta)} از هدف` : `-${toFaNum(Math.abs(delta))} از هدف`}
          </span>
        </div>

        {/* 3 Mini Macro Bars */}
        <div className="space-y-1.5 pt-2 border-t border-black/5 dark:border-white/5">
          <MiniMacroBar
            label="پروتئین"
            value={selectedBar.protein}
            goal={100}
            color="#41B0F1"
          />
          <MiniMacroBar
            label="کربوهیدرات"
            value={selectedBar.carbs}
            goal={250}
            color="#FFB71B"
          />
          <MiniMacroBar
            label="چربی"
            value={selectedBar.fat}
            goal={67}
            color="#A98BF5"
          />
        </div>
      </div>
    </div>
  )
}
