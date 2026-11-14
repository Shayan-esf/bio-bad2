import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Animated Multi-Slice Donut Chart Component
 * Mathematically accurate SVG stroke-dasharray segments without Framer Motion pathLength conflict
 */
function DonutChart({
  slices = [], // [{ pct: 30, color: '#38BDF8', label: 'پروتئین', valText: '...' }]
  size = 135,
  strokeWidth = 16,
  centerValue = null,
  centerLabel = null,
  isFa = true,
}) {
  const [activeIdx, setActiveIdx] = useState(null)
  const total = slices.reduce((acc, s) => acc + (Number(s.pct) || 0), 0) || 100
  const r = (size - strokeWidth) / 2
  const c = 2 * Math.PI * r
  const center = size / 2

  // Pre-calculate cumulative offsets so each slice starts exactly where previous ended
  let currentOffsetPct = 0
  const computedSlices = slices.map((s, idx) => {
    const rawPct = Number(s.pct) || 0
    const normalizedPct = (rawPct / total) * 100
    const dashLength = (normalizedPct / 100) * c
    const offset = (currentOffsetPct / 100) * c
    currentOffsetPct += normalizedPct
    return {
      ...s,
      idx,
      rawPct,
      normalizedPct,
      dashLength,
      offset,
    }
  })

  const activeSlice = activeIdx != null ? computedSlices[activeIdx] : null
  const gap = slices.length > 1 ? 2 : 0

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        <defs>
          <filter id="donutGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Background Track */}
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke="var(--sep)"
          strokeOpacity="0.3"
          strokeWidth={strokeWidth}
        />

        {/* Proportional Donut Slices */}
        {computedSlices.map(slice => {
          const isHovered = activeIdx === slice.idx
          const effectiveDash = Math.max(0, slice.dashLength - gap)
          const effectiveOffset = -(slice.offset + gap / 2)

          return (
            <circle
              key={slice.idx}
              cx={center}
              cy={center}
              r={r}
              fill="none"
              stroke={slice.color}
              strokeWidth={isHovered ? strokeWidth + 3.5 : strokeWidth}
              strokeDasharray={`${effectiveDash} ${c - effectiveDash}`}
              strokeDashoffset={effectiveOffset}
              transform={`rotate(-90 ${center} ${center})`}
              strokeLinecap="butt"
              onMouseEnter={() => setActiveIdx(slice.idx)}
              onMouseLeave={() => setActiveIdx(null)}
              onClick={() => setActiveIdx(prev => (prev === slice.idx ? null : slice.idx))}
              className="cursor-pointer transition-all duration-200"
              style={{
                filter: isHovered ? `drop-shadow(0 2px 8px ${slice.color}66)` : 'none',
              }}
            />
          )
        })}
      </svg>

      {/* Center Percentage & Info Display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-1">
        <AnimatePresence mode="wait">
          {activeSlice != null ? (
            <motion.div
              key={`slice_${activeSlice.idx}`}
              initial={{ scale: 0.85, opacity: 0, y: 2 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="text-center px-1 max-w-[85px]"
            >
              <span
                className="text-[14px] font-black font-mono block leading-tight"
                style={{ color: activeSlice.color }}
              >
                {toPersianDigits(activeSlice.rawPct)}٪
              </span>
              <span className="text-[9.5px] font-bold text-[var(--label-2)] truncate block leading-tight mt-0.5">
                {activeSlice.label}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="default_center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center px-1 max-w-[85px]"
            >
              {centerValue ? (
                <>
                  <span className="text-[13px] font-black font-mono text-[var(--label)] block leading-tight">
                    {centerValue}
                  </span>
                  {centerLabel && (
                    <span className="text-[9px] font-bold text-[var(--label-3)] truncate block leading-tight mt-0.5">
                      {centerLabel}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[11px] font-mono font-bold text-[var(--label-3)]">
                  {toPersianDigits(100)}٪
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/**
 * Animated Vertical Bar Chart for Metabolism
 */
function MetabolismBarChart({ bmr = 1520, tdee = 2150, tci = 1850, isFa = true }) {
  const [hoverBar, setHoverBar] = useState(null)
  const maxVal = Math.max(3200, Math.ceil(Math.max(bmr, tdee, tci) * 1.15 / 250) * 250)
  const step = Math.round(maxVal / 4)
  const ticks = [step * 4, step * 3, step * 2, step, 0]

  const bars = [
    { id: 'bmr', label: 'BMR', val: bmr, color: '#10B981', desc: isFa ? 'کالری پایه سوخت‌وساز' : 'Basal Metabolic Rate' },
    { id: 'tdee', label: 'TDEE', val: tdee, color: '#0284C7', desc: isFa ? 'کالری کل با احتساب تحرک' : 'Total Daily Energy Expenditure' },
    { id: 'tci', label: 'TCI', val: tci, color: '#F59E0B', desc: isFa ? 'هدف کالری دریافتی' : 'Target Calorie Intake' },
  ]

  const deficit = tci && tdee ? Math.round(tci - tdee) : 0

  return (
    <div className="w-full flex flex-col pt-1">
      {/* Top Deficit / Surplus Tag */}
      {deficit !== 0 && (
        <div className="flex items-center justify-between mb-2 text-[10.5px] font-mono px-1">
          <span className="text-[var(--label-3)] font-medium">{isFa ? 'تراز انرژی هدف:' : 'Energy Balance:'}</span>
          <span
            className={`font-black px-2 py-0.5 rounded-lg border ${
              deficit < 0
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}
          >
            {deficit > 0 ? '+' : ''}
            {isFa ? toPersianDigits(deficit) : deficit} {isFa ? 'کالری' : 'kcal'} {deficit < 0 ? (isFa ? '(کسری)' : '(Deficit)') : (isFa ? '(مازاد)' : '(Surplus)')}
          </span>
        </div>
      )}

      <div className="w-full flex items-end gap-2.5 h-[135px] relative">
        {/* Y-Axis Labels & Dashed Grid Lines */}
        <div className="absolute inset-x-0 inset-y-0 flex flex-col justify-between pointer-events-none text-[8.5px] font-mono text-[var(--label-3)]">
          {ticks.map(t => (
            <div key={t} className="w-full flex items-center gap-1.5">
              <span className="w-7 text-end shrink-0">{isFa ? toPersianDigits(t) : t}</span>
              <div className="flex-1 border-b border-dashed border-[var(--sep)]/50" />
            </div>
          ))}
        </div>

        {/* Bars Container */}
        <div className="relative z-10 flex-1 h-full flex items-end justify-around mr-8 ml-1">
          {bars.map((b, i) => {
            const heightPct = Math.max(12, Math.min(100, (b.val / maxVal) * 100))
            const isHovered = hoverBar === b.id

            return (
              <div
                key={b.id}
                className="flex flex-col items-center h-full justify-end cursor-pointer group"
                onMouseEnter={() => setHoverBar(b.id)}
                onMouseLeave={() => setHoverBar(null)}
                onClick={() => setHoverBar(prev => (prev === b.id ? null : b.id))}
              >
                {/* Tooltip value */}
                <motion.span
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.1 }}
                  className={`text-[11px] font-black font-mono mb-1 transition-all ${
                    isHovered ? 'scale-115 text-[var(--label)] font-black' : 'text-[var(--label-2)]'
                  }`}
                >
                  {isFa ? toPersianDigits(b.val) : b.val}
                </motion.span>

                {/* Animated Vertical Bar */}
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: `${heightPct}%`, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 95,
                    damping: 15,
                    delay: 0.08 + i * 0.12,
                  }}
                  className={`w-7 sm:w-8 rounded-t-xl shadow-xs transition-all duration-200 ${
                    isHovered ? 'brightness-115 scale-x-105' : 'group-hover:brightness-110'
                  }`}
                  style={{
                    backgroundColor: b.color,
                    boxShadow: isHovered ? `0 4px 12px ${b.color}66` : 'none',
                  }}
                />

                {/* Bar Label */}
                <span className="text-[10.5px] font-black text-[var(--label-2)] mt-1.5">
                  {b.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/**
 * Body Composition & Metabolism Physiological Charts Widget
 * Desktop layout: 2 circular donut charts in first row, full-width metabolism bar card in second row
 */
export default function BodyMetabolismChartsWidget({
  comp = { lbmKg: 57.3, fatKg: 12.7, lbmPct: 81.8, fatPct: 18.2 },
  energy = { bmr: 1520, tdee: 2150, tci: 1850 },
  macros = {
    protein: { pct: 30, g: 138 },
    fat: { pct: 25, g: 51 },
    carbs: { pct: 40, g: 185 },
    fiber: { pct: 5, g: 25 },
  },
  isFa = true,
  flat = false,
}) {
  const [tooltipCard, setTooltipCard] = useState(null)

  // Card 1 Donut: Composition (LBM vs Fat)
  const lbmPctVal = comp?.lbmPct != null ? Math.round(comp.lbmPct * 10) / 10 : 81.8
  const fatPctVal = comp?.fatPct != null ? Math.round(comp.fatPct * 10) / 10 : 18.2

  const lbmSlices = [
    { pct: lbmPctVal, color: '#FB7185', label: isFa ? 'جرم بدون چربی (LBM)' : 'Lean Mass' }, // Coral / Pink
    { pct: fatPctVal, color: '#FBBF24', label: isFa ? 'چربی بدن' : 'Body Fat' }, // Yellow / Gold
  ]

  // Card 2 Donut: Macros
  const macroSlices = [
    { pct: macros?.protein?.pct || 30, color: '#0284C7', label: isFa ? 'پروتئین' : 'Protein' }, // Blue
    { pct: macros?.fat?.pct || 25, color: '#F59E0B', label: isFa ? 'چربی' : 'Fat' }, // Yellow
    { pct: macros?.carbs?.pct || 40, color: '#F43F5E', label: isFa ? 'کربوهیدرات' : 'Carbs' }, // Coral
    { pct: macros?.fiber?.pct || 5, color: '#10B981', label: isFa ? 'فیبر' : 'Fiber' }, // Green
  ]

  return (
    <div className={`w-full space-y-4 ${flat ? 'mb-0' : 'mb-6'}`}>
      {/* 1. Desktop Row 1: Two Circular Donut Cards Side-by-Side (2 per row on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card A: ترکیب بدن (LBM) */}
        <div className={flat ? 'p-4 sm:p-5 rounded-3xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between relative overflow-hidden' : 'p-4 sm:p-5 rounded-3xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between relative overflow-hidden transition-all hover:shadow-sm'}>
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[13.5px] font-black text-[var(--label)] m-0 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FB7185]" />
              <span>{isFa ? 'ترکیب بدن (LBM)' : 'Body Composition'}</span>
            </h4>
            <button
              type="button"
              onClick={() => setTooltipCard(v => (v === 'lbm' ? null : 'lbm'))}
              className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center hover:text-[var(--label)] transition-colors cursor-pointer text-[11px] font-bold border border-[var(--sep)]/50"
            >
              i
            </button>
          </div>

          {tooltipCard === 'lbm' && (
            <div className="p-2.5 mb-2 rounded-xl bg-stone-900 text-stone-200 text-[10.5px] leading-relaxed border border-white/10">
              {isFa
                ? 'جرم بدون چربی (LBM) شامل وزن عضلات، استخوان‌ها، آب و ارگان‌های داخلی بدون احتساب توده چربی است.'
                : 'Lean Body Mass includes muscles, bones, and organs excluding stored fat.'}
            </div>
          )}

          {/* Center Donut */}
          <div className="flex items-center justify-center my-2">
            <DonutChart
              slices={lbmSlices}
              size={135}
              strokeWidth={16}
              centerValue={`${toPersianDigits(lbmPctVal)}٪`}
              centerLabel={isFa ? 'جرم خالص' : 'LBM'}
              isFa={isFa}
            />
          </div>

          {/* Legend */}
          <div className="mt-3 pt-3 border-t border-[var(--sep)] space-y-2 text-[11.5px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
                <span className="text-[var(--label-2)] font-medium">
                  {isFa ? 'جرم بدون چربی (LBM)' : 'Lean Mass'}
                </span>
                <span className="text-[10px] font-bold text-[var(--label-3)] font-mono">
                  ({toPersianDigits(lbmPctVal)}٪)
                </span>
              </div>
              <span className="font-mono font-black text-[var(--label)]">
                {toPersianDigits(comp.lbmKg)} {isFa ? 'کیلو' : 'kg'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
                <span className="text-[var(--label-2)] font-medium">
                  {isFa ? 'چربی بدن' : 'Body Fat'}
                </span>
                <span className="text-[10px] font-bold text-[var(--label-3)] font-mono">
                  ({toPersianDigits(fatPctVal)}٪)
                </span>
              </div>
              <span className="font-mono font-black text-[var(--label)]">
                {toPersianDigits(comp.fatKg)} {isFa ? 'کیلو' : 'kg'}
              </span>
            </div>
          </div>
        </div>

        {/* Card B: توزیع ماکروها (بر اساس هدف) */}
        <div className={flat ? 'p-4 sm:p-5 rounded-3xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between relative overflow-hidden' : 'p-4 sm:p-5 rounded-3xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between relative overflow-hidden transition-all hover:shadow-sm'}>
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[13.5px] font-black text-[var(--label)] m-0 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0284C7]" />
              <span>{isFa ? 'توزیع ماکروها (بر اساس هدف)' : 'Macro Distribution'}</span>
            </h4>
            <button
              type="button"
              onClick={() => setTooltipCard(v => (v === 'macros' ? null : 'macros'))}
              className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center hover:text-[var(--label)] transition-colors cursor-pointer text-[11px] font-bold border border-[var(--sep)]/50"
            >
              i
            </button>
          </div>

          {tooltipCard === 'macros' && (
            <div className="p-2.5 mb-2 rounded-xl bg-stone-900 text-stone-200 text-[10.5px] leading-relaxed border border-white/10">
              {isFa
                ? 'درصد و گرم پروتئین، چربی سالم، کربوهیدرات و فیبر مورد نیاز شما بر اساس هدف فیتنس اختصاصی کالیبره شده است.'
                : 'Personalized macronutrient splits calibrated for your specific fitness goal.'}
            </div>
          )}

          {/* Center Donut */}
          <div className="flex items-center justify-center my-2">
            <DonutChart
              slices={macroSlices}
              size={135}
              strokeWidth={16}
              centerValue={toPersianDigits(energy.tci || 2000)}
              centerLabel={isFa ? 'کالری هدف' : 'Target kcal'}
              isFa={isFa}
            />
          </div>

          {/* Legend */}
          <div className="mt-3 pt-3 border-t border-[var(--sep)] grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" />
                <span className="text-[var(--label-2)]">{isFa ? 'پروتئین' : 'Protein'}</span>
              </div>
              <span className="font-mono font-black text-[var(--label)]">
                {toPersianDigits(macros?.protein?.pct || 30)}٪
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                <span className="text-[var(--label-2)]">{isFa ? 'چربی' : 'Fat'}</span>
              </div>
              <span className="font-mono font-black text-[var(--label)]">
                {toPersianDigits(macros?.fat?.pct || 25)}٪
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
                <span className="text-[var(--label-2)]">{isFa ? 'کربوهیدرات' : 'Carbs'}</span>
              </div>
              <span className="font-mono font-black text-[var(--label)]">
                {toPersianDigits(macros?.carbs?.pct || 40)}٪
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span className="text-[var(--label-2)]">{isFa ? 'فیبر' : 'Fiber'}</span>
              </div>
              <span className="font-mono font-black text-[var(--label)]">
                {toPersianDigits(macros?.fiber?.pct || 5)}٪
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Desktop Row 2: Full-Width Card for Metabolism Bar Chart & Energy Balance */}
      <div className={flat ? 'p-4 sm:p-5 rounded-3xl bg-[var(--surface-2)] border border-[var(--sep)] relative overflow-hidden' : 'p-4 sm:p-5 rounded-3xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs relative overflow-hidden transition-all hover:shadow-sm'}>
        {/* Header */}
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[var(--sep)]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <h4 className="text-[14px] font-black text-[var(--label)] m-0">
              {isFa ? 'متابولیسم و تراز مصرف انرژی (کالری / روز)' : 'Metabolism & Energy Expenditure (kcal/day)'}
            </h4>
          </div>
          <button
            type="button"
            onClick={() => setTooltipCard(v => (v === 'energy' ? null : 'energy'))}
            className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center hover:text-[var(--label)] transition-colors cursor-pointer text-[11px] font-bold border border-[var(--sep)]/50"
          >
            i
          </button>
        </div>

        {tooltipCard === 'energy' && (
          <div className="p-2.5 mb-3 rounded-xl bg-stone-900 text-stone-200 text-[10.5px] leading-relaxed border border-white/10">
            {isFa
              ? 'BMR: کالری استراحت کامل بدن. TDEE: کالری سوخته‌شده کل با فعالیت روزانه و ورزش. TCI: هدف کالری روزانه پیشنهادی برای رسیدن به وزن هدف.'
              : 'BMR: Basal burn. TDEE: Total expenditure with lifestyle. TCI: Target intake calibrated for your goal.'}
          </div>
        )}

        {/* Content Layout: Chart on left/right, Stat Blocks on opposite side */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Vertical Bar Chart */}
          <div className="md:col-span-7">
            <MetabolismBarChart
              bmr={energy.bmr}
              tdee={energy.tdee}
              tci={energy.tci}
              isFa={isFa}
            />
          </div>

          {/* Detailed Metric Tiles */}
          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-2">
            {/* TCI Tile */}
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)]/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                <div>
                  <div className="text-[11px] font-bold text-[var(--label-2)]">
                    {isFa ? 'هدف کالری دریافتی (TCI)' : 'Calorie Target (TCI)'}
                  </div>
                  <div className="text-[9.5px] text-[var(--label-3)]">
                    {isFa ? 'سوخت روزانه رژیم' : 'Daily diet intake'}
                  </div>
                </div>
              </div>
              <span className="text-[15px] font-black font-mono text-amber-600 dark:text-amber-400">
                {isFa ? toPersianDigits(energy.tci) : energy.tci}
              </span>
            </div>

            {/* TDEE Tile */}
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)]/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" />
                <div>
                  <div className="text-[11px] font-bold text-[var(--label-2)]">
                    {isFa ? 'کالری کل سوخته‌شده (TDEE)' : 'Total Burn (TDEE)'}
                  </div>
                  <div className="text-[9.5px] text-[var(--label-3)]">
                    {isFa ? 'با احتساب فعالیت و ورزش' : 'With activity & workout'}
                  </div>
                </div>
              </div>
              <span className="text-[15px] font-black font-mono text-sky-600 dark:text-sky-400">
                {isFa ? toPersianDigits(energy.tdee) : energy.tdee}
              </span>
            </div>

            {/* BMR Tile */}
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)]/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <div>
                  <div className="text-[11px] font-bold text-[var(--label-2)]">
                    {isFa ? 'سوخت‌وساز پایه (BMR)' : 'Basal Burn (BMR)'}
                  </div>
                  <div className="text-[9.5px] text-[var(--label-3)]">
                    {isFa ? 'کالری در حالت استراحت' : 'Resting burn'}
                  </div>
                </div>
              </div>
              <span className="text-[15px] font-black font-mono text-emerald-600 dark:text-emerald-400">
                {isFa ? toPersianDigits(energy.bmr) : energy.bmr}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
