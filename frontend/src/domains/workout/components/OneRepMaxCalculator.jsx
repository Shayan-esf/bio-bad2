import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { EXIDX } from '../../exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { FORMULAS, FORMULA_NAMES, estimate1RM } from '../lib/progression/onerm.js'

const fa = toPersianDigits

const FORMULA_OPTIONS = [
  { id: 'brzycki', name: 'برزیکی (Brzycki)', desc: 'استاندارد و ایمن برای ست‌های زیر ۱۰ تکرار' },
  { id: 'epley', name: 'اپلی (Epley)', desc: 'محبوب‌ترین فرمول بین پاورلیفترها' },
  { id: 'lombardi', name: 'لومباردی (Lombardi)', desc: 'مناسب برای تکرارهای متوسط' },
  { id: 'oconner', name: 'اوکانر (O’Conner)', desc: 'برآورد محافظه‌کارانه توان بیشینه' },
  { id: 'mayhew', name: 'میهیو (Mayhew)', desc: 'بر پایه شبیه‌سازی بیومکانیک' },
  { id: 'wathan', name: 'واتان (Wathan)', desc: 'منحنی توانی استقامت عضلانی' },
  { id: 'lander', name: 'لاندر (Lander)', desc: 'محاسبه خطی استاندارد' },
  { id: 'weighted', name: 'میانگین وزنی ترکیبی (Ensemble)', desc: 'ترکیب ۷ فرمول با کمترین خطا' },
]

const REP_PRESETS = [1, 3, 5, 8, 10, 12]

const PCT_METADATA = {
  100: { repTarget: '۱ تکرار بیشینه', focus: 'سنجش رکورد و توان مطلق' },
  90: { repTarget: '۲ تا ۴ تکرار', focus: 'افزایش قدرت حداکثر و هماهنگی عصب-عضله' },
  80: { repTarget: '۵ تا ۸ تکرار', focus: 'هایپرتروفی قدرتی و اضافه‌بار مکانیکی' },
  70: { repTarget: '۸ تا ۱۲ تکرار', focus: 'هایپرتروفی بهینه و رشد عضلانی' },
  60: { repTarget: '۱۲ تا ۱۵ تکرار', focus: 'استقامت عضلانی و پمپاژ خون' },
  50: { repTarget: '۱۵+ تکرار', focus: 'گرم‌کردن و ریکاوری فعال' },
}

/**
 * Calculate plate breakdown for a standard 20kg Olympic barbell
 */
function getPlateBreakdown(targetWeightKg, barWeightKg = 20) {
  if (targetWeightKg <= barWeightKg) return null
  const perSide = (targetWeightKg - barWeightKg) / 2
  const plates = [25, 20, 15, 10, 5, 2.5, 1.25]
  let rem = perSide
  const used = []

  for (const p of plates) {
    const count = Math.floor(rem / p)
    if (count > 0) {
      used.push(`${count}×${p}`)
      rem = Math.round((rem - count * p) * 100) / 100
    }
  }

  return {
    perSide: Math.round(perSide * 10) / 10,
    text: used.join(' + '),
  }
}

export function compute1RmDetails(weight, reps, formula = 'brzycki', rir = 0) {
  const w = Math.max(0, Number(weight) || 0)
  const rawR = Math.max(1, Math.min(15, Number(reps) || 1))
  const effectiveR = Math.min(15, rawR + (Number(rir) || 0))

  if (w <= 0) {
    return {
      oneRm: 0,
      rangeMin: 0,
      rangeMax: 0,
      zones: [],
      pctTable: [50, 60, 70, 80, 90, 100].map(pct => ({ pct, load: 0, ...PCT_METADATA[pct] })),
    }
  }

  let oneRm = 0
  if (effectiveR === 1) {
    oneRm = w
  } else if (formula === 'weighted') {
    oneRm = estimate1RM(w, rawR, 'weighted', rir) || (w * 36 / (37 - effectiveR))
  } else {
    const fn = FORMULAS[formula] || FORMULAS.brzycki
    oneRm = fn(w, effectiveR)
  }
  oneRm = Math.round(oneRm)

  // Calculate range across all formulas
  const allEsts = Object.keys(FORMULAS)
    .map(f => (effectiveR === 1 ? w : FORMULAS[f](w, effectiveR)))
    .filter(val => val != null && isFinite(val) && val > 0)

  const rangeMin = allEsts.length ? Math.round(Math.min(...allEsts)) : Math.round(oneRm * 0.97)
  const rangeMax = allEsts.length ? Math.round(Math.max(...allEsts)) : Math.round(oneRm * 1.04)

  const zones = [
    {
      key: 'warmup',
      label: 'گرم‌کردن و آماده‌سازی',
      enLabel: 'Warm-up',
      pctRange: '50–60%',
      minPct: 50,
      maxPct: 60,
      minLoad: Math.round(oneRm * 0.5),
      maxLoad: Math.round(oneRm * 0.6),
      color: '#38bdf8',
      gradient: 'from-sky-500 to-blue-500',
    },
    {
      key: 'volume',
      label: 'حجم و هایپرتروفی',
      enLabel: 'Volume',
      pctRange: '65–75%',
      minPct: 65,
      maxPct: 75,
      minLoad: Math.round(oneRm * 0.65),
      maxLoad: Math.round(oneRm * 0.75),
      color: '#3b82f6',
      gradient: 'from-blue-500 to-indigo-500',
    },
    {
      key: 'strength',
      label: 'افزایش قدرت و لود',
      enLabel: 'Strength',
      pctRange: '80–90%',
      minPct: 80,
      maxPct: 90,
      minLoad: Math.round(oneRm * 0.8),
      maxLoad: Math.round(oneRm * 0.9),
      color: '#6366f1',
      gradient: 'from-indigo-500 to-violet-500',
    },
    {
      key: 'peak',
      label: 'اوج توان و تک‌تکرار',
      enLabel: 'Peak',
      pctRange: '95–100%',
      minPct: 95,
      maxPct: 100,
      minLoad: Math.round(oneRm * 0.95),
      maxLoad: oneRm,
      color: '#f43f5e',
      gradient: 'from-rose-500 to-pink-500',
    },
  ]

  const pctTable = [50, 60, 70, 80, 90, 100].map(pct => ({
    pct,
    load: Math.round((oneRm * pct) / 100),
    ...PCT_METADATA[pct],
  }))

  return {
    oneRm,
    rangeMin,
    rangeMax,
    zones,
    pctTable,
  }
}

/**
 * Barbell Graphic with dynamic load scale and 1RM indicator marker
 */
function BarbellScaleGraphic({ oneRm, liftedWeight, unit }) {
  const centerVal = oneRm || liftedWeight || 100
  const step = centerVal > 150 ? 20 : centerVal > 80 ? 10 : 5
  const roundedCenter = Math.round(centerVal / step) * step

  const ticks = [
    roundedCenter - step * 3,
    roundedCenter - step * 2,
    roundedCenter - step,
    roundedCenter,
    roundedCenter + step,
    roundedCenter + step * 2,
  ].filter(v => v > 0)

  const minScale = ticks[0] || 40
  const maxScale = ticks[ticks.length - 1] || 160
  const span = maxScale - minScale || 1

  const rawPct = ((oneRm - minScale) / span) * 100
  const markerPct = Math.max(10, Math.min(90, rawPct))

  return (
    <div className="w-full py-4 select-none">
      <div className="text-[11px] font-black tracking-wider uppercase text-center text-slate-400 dark:text-slate-500 mb-6">
        ESTIMATED ONE-REP MAX
      </div>

      <div className="relative w-full max-w-lg mx-auto px-10">
        {/* Scale Numbers above the bar */}
        <div className="flex justify-between items-end mb-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 px-2 font-mono">
          {ticks.map((val, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span>{val}{idx === ticks.length - 1 ? ` ${unit}` : ''}</span>
              <div className="w-0.5 h-2 bg-slate-400/40 dark:bg-slate-600/60 mt-1" />
            </div>
          ))}
        </div>

        {/* 1RM Indicator Arrow */}
        <div
          className="absolute -top-1 transition-all duration-300 ease-out z-20 flex flex-col items-center -translate-x-1/2"
          style={{ left: `${markerPct}%` }}
        >
          <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-rose-500 shadow-sm" />
          <div className="w-0.5 h-8 bg-rose-500/80 shadow-sm" />
        </div>

        {/* Barbell Assembly */}
        <div className="relative flex items-center h-16">
          {/* Left Weight Plates */}
          <div className="flex items-center gap-0.5 z-10 shrink-0">
            <div className="w-2.5 h-14 rounded-sm bg-blue-600 dark:bg-blue-500 shadow-xs" />
            <div className="w-2.5 h-12 rounded-sm bg-blue-600/90 dark:bg-blue-500/90 shadow-xs" />
            <div className="w-2.5 h-10 rounded-sm bg-blue-600/80 dark:bg-blue-500/80 shadow-xs" />
            <div className="w-2 h-7 rounded-sm bg-blue-600/70 dark:bg-blue-500/70 shadow-xs" />
            <div className="w-1.5 h-4 rounded-xs bg-slate-400 dark:bg-slate-500 ms-0.5" />
          </div>

          {/* Bar Shaft */}
          <div className="relative flex-1 h-3 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 dark:from-blue-500 dark:via-blue-400 dark:to-blue-500 rounded-full shadow-inner mx-1">
            <div className="absolute inset-y-0 left-1/4 w-12 opacity-25 bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,#fff_2px,#fff_4px)]" />
            <div className="absolute inset-y-0 right-1/4 w-12 opacity-25 bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,#fff_2px,#fff_4px)]" />
          </div>

          {/* Right Weight Plates */}
          <div className="flex items-center gap-0.5 z-10 shrink-0">
            <div className="w-1.5 h-4 rounded-xs bg-slate-400 dark:bg-slate-500 me-0.5" />
            <div className="w-2 h-7 rounded-sm bg-blue-600/70 dark:bg-blue-500/70 shadow-xs" />
            <div className="w-2.5 h-10 rounded-sm bg-blue-600/80 dark:bg-blue-500/80 shadow-xs" />
            <div className="w-2.5 h-12 rounded-sm bg-blue-600/90 dark:bg-blue-500/90 shadow-xs" />
            <div className="w-2.5 h-14 rounded-sm bg-blue-600 dark:bg-blue-500 shadow-xs" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OneRepMaxCalculator({
  initialWeight = 100,
  initialReps = 5,
  initialUnit = 'kg',
  initialFormula = 'brzycki',
  exerciseName: initialExerciseName = '',
  onApply = null,
  isModal = false,
}) {
  const S = useStore(s => s.S)
  const [unit, setUnit] = useState(initialUnit)
  const [weight, setWeight] = useState(initialWeight)
  const [reps, setReps] = useState(initialReps)
  const [rir, setRir] = useState(0) // Reps In Reserve (0 = failure, 1 = 1 in tank, 2 = 2 in tank)
  const [formula, setFormula] = useState(initialFormula)
  const [exerciseName, setExerciseName] = useState(initialExerciseName)
  const [selectedPct, setSelectedPct] = useState(80) // 80% default selected
  const [copied, setCopied] = useState(false)

  // Scan user's workouts for quick-fill chips
  const quickLifts = useMemo(() => {
    if (!S?.workouts?.length) return []
    const map = new Map()
    for (const w of S.workouts) {
      for (const entry of w.entries || []) {
        if (!entry.id) continue
        for (const set of entry.sets || []) {
          if (!set?.done || set.w == null || set.r == null || Number(set.w) <= 0 || Number(set.r) <= 0) continue
          const key = entry.id
          const current = map.get(key)
          const est = Number(set.w) * (1 + Number(set.r) / 30)
          if (!current || est > current.est) {
            const name = EXIDX[key] ? exerciseNameFor(EXIDX[key]) : (entry.n || key)
            map.set(key, { id: key, name, weight: Number(set.w), reps: Number(set.r), est })
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.est - a.est).slice(0, 4)
  }, [S])

  const details = useMemo(() => {
    return compute1RmDetails(weight, reps, formula, rir)
  }, [weight, reps, formula, rir])

  // Active percentage details and plate math
  const activePctInfo = useMemo(() => {
    const item = details.pctTable.find(p => p.pct === selectedPct) || details.pctTable[3]
    const plateMath = unit === 'kg' ? getPlateBreakdown(item.load, 20) : null
    return { ...item, plateMath }
  }, [details, selectedPct, unit])

  const handleCopyChart = () => {
    const lines = [
      `📊 جدول لودهای تمرینی بر مبنای ۱RM: ${details.oneRm} ${unit}`,
      exerciseName ? `حرکت: ${exerciseName}` : null,
      `فرمول محاسبه: ${FORMULA_NAMES[formula] || formula}`,
      rir > 0 ? `ذخیره توان: ${rir} تکرار (RIR)` : null,
      `محدوده تخمینی توان: ${details.rangeMin} تا ${details.rangeMax} ${unit}`,
      '',
      '🔹 زون‌های تمرینی:',
      ...details.zones.map(z => `• ${z.label} (${z.pctRange}): ${z.minLoad} - ${z.maxLoad} ${unit}`),
      '',
      '🔹 جدول درصدی وزنه و تکرار هدف:',
      ...details.pctTable.map(p => `• %${p.pct} (${p.repTarget}): ${p.load} ${unit}`),
    ].filter(Boolean)

    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className={`w-full text-start font-sans ${isModal ? 'p-1' : 'py-3'}`}>
      {/* Quick Exercise Record Chips (if available) */}
      {quickLifts.length > 0 && (
        <div className="mb-4">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Icon name="zap" size={13} className="text-amber-500" />
            <span>پرکردن سریع از برترین رکوردهای شما:</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {quickLifts.map(lift => (
              <button
                key={lift.id}
                type="button"
                onClick={() => {
                  setWeight(lift.weight)
                  setReps(lift.reps)
                  setExerciseName(lift.name)
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold shrink-0 transition-all active:scale-[0.97] cursor-pointer flex items-center gap-1.5 ${
                  exerciseName === lift.name && weight === lift.weight
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                }`}
              >
                <span>{lift.name}</span>
                <span className="font-mono opacity-80 font-black">
                  {fa(lift.weight)}×{fa(lift.reps)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Inputs on Left/Top, Output on Right/Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Your Lift Form */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-white/10">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white m-0 flex items-center gap-2">
                <Icon name="activity" size={17} className="text-blue-500" />
                <span>مشخصات وزنه (Your Lift)</span>
              </h3>
              {exerciseName && (
                <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {exerciseName}
                </span>
              )}
            </div>

            {/* Units Toggle */}
            <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/60 dark:border-white/10 text-xs font-bold font-mono">
              <button
                type="button"
                onClick={() => setUnit('kg')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  unit === 'kg'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                KG
              </button>
              <button
                type="button"
                onClick={() => setUnit('lbs')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  unit === 'lbs'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                LBS
              </button>
            </div>
          </div>

          {/* Weight Lifted Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="lift-weight" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                وزنه جابجا شده (Weight lifted)
              </label>
              <span className="text-[11px] font-mono text-slate-400 font-bold uppercase">{unit}</span>
            </div>
            <div className="relative flex items-center">
              <input
                id="lift-weight"
                type="number"
                min="1"
                max="600"
                step="0.5"
                value={weight || ''}
                onChange={e => setWeight(Math.max(0, Number(e.target.value)))}
                placeholder="100"
                className="w-full h-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-mono font-bold text-base focus:outline-none focus:border-blue-500 transition-colors"
              />
              <div className="absolute end-3 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setWeight(w => Math.max(0, (w || 0) - 2.5))}
                  className="w-7 h-7 rounded-lg bg-slate-200/60 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center transition-colors text-sm"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setWeight(w => (w || 0) + 2.5)}
                  className="w-7 h-7 rounded-lg bg-slate-200/60 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center transition-colors text-sm"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Reps Performed Input & Quick Preset Buttons */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="lift-reps" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                تعداد تکرار اجرا شده (Reps performed)
              </label>
              <div className="flex items-center gap-1">
                {REP_PRESETS.map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setReps(preset)}
                    className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-mono font-bold transition-all ${
                      reps === preset
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative flex items-center">
              <input
                id="lift-reps"
                type="number"
                min="1"
                max="15"
                value={reps || ''}
                onChange={e => setReps(Math.min(15, Math.max(1, Number(e.target.value))))}
                placeholder="5"
                className="w-full h-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-mono font-bold text-base focus:outline-none focus:border-blue-500 transition-colors"
              />
              <div className="absolute end-3 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setReps(r => Math.max(1, (r || 1) - 1))}
                  className="w-7 h-7 rounded-lg bg-slate-200/60 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center transition-colors text-sm"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setReps(r => Math.min(15, (r || 1) + 1))}
                  className="w-7 h-7 rounded-lg bg-slate-200/60 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center transition-colors text-sm"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* RIR (Reps In Reserve) / Effort Level */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                فاصله تا واماندگی (RIR / Effort)
              </label>
              <span className="text-[10.5px] font-bold text-slate-400">
                {rir === 0 ? 'واماندگی کامل (0 RIR)' : `${fa(rir)} تکرار در مخزن`}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { val: 0, label: 'واماندگی' },
                { val: 1, label: '۱ ذخیره' },
                { val: 2, label: '۲ ذخیره' },
                { val: 3, label: '۳ ذخیره' },
              ].map(item => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setRir(item.val)}
                  className={`py-1.5 px-1 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                    rir === item.val
                      ? 'bg-blue-500/15 border-blue-500/40 text-blue-600 dark:text-blue-400 font-extrabold'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/60 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Formula Selector */}
          <div>
            <label htmlFor="lift-formula" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              فرمول محاسباتی (Formula)
            </label>
            <select
              id="lift-formula"
              value={formula}
              onChange={e => setFormula(e.target.value)}
              className="w-full h-12 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-bold text-xs focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              {FORMULA_OPTIONS.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 mb-0 leading-normal">
              {FORMULA_OPTIONS.find(o => o.id === formula)?.desc}
            </p>
          </div>

          {/* Apply Callback (if in Coach or Plan mode) */}
          {onApply && (
            <button
              type="button"
              onClick={() => onApply(details.oneRm, details)}
              className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>اعمال ۱RM بر روی برنامه ({fa(details.oneRm)} {unit})</span>
            </button>
          )}

          {/* Safety Disclaimer */}
          <div className="pt-2 flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-white/5">
            <Icon name="shield" size={14} className="text-blue-500 shrink-0 mt-0.5" />
            <span>
              محاسبات بر اساس تخمین ساب‌ماکزیمال است. برای آزمودن رکوردهای واقعی بالای ۹۰٪ حتماً از حریف تمرینی یا رک ایمن بهره بگیرید.
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Results, Barbell & Training Zones */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 p-5 shadow-xs space-y-6">
          {/* Barbell Scale Graphic */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/60 dark:border-white/5 p-2">
            <BarbellScaleGraphic oneRm={details.oneRm} liftedWeight={weight} unit={unit} />

            {/* Giant Score & Range */}
            <div className="text-center pb-4 pt-1">
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
                  {fa(details.oneRm)}
                </span>
                <span className="text-lg font-bold text-slate-500 dark:text-slate-400 uppercase font-mono">
                  {unit}
                </span>
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                محدوده تخمینی: <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{fa(details.rangeMin)}–{fa(details.rangeMax)} {unit}</span>
              </div>
            </div>
          </div>

          {/* Training Zones Section */}
          <div>
            <div className="text-[11.5px] font-black tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
              <span>زون‌های تمرینی و هایپرتروفی (TRAINING ZONES)</span>
              <span className="text-[10.5px] text-slate-400 font-medium">درصد از ۱RM</span>
            </div>

            <div className="space-y-2.5">
              {details.zones.map(zone => (
                <div
                  key={zone.key}
                  className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  {/* Left: Zone label & % */}
                  <div className="flex items-center gap-2.5 min-w-[140px]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: zone.color }}
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {zone.label}
                      </div>
                      <div className="text-[10.5px] font-mono text-slate-400">
                        {zone.enLabel} ({zone.pctRange})
                      </div>
                    </div>
                  </div>

                  {/* Middle: Visual Bar Indicator */}
                  <div className="flex-1 max-w-xs h-2 rounded-full bg-slate-200 dark:bg-slate-700/60 overflow-hidden relative mx-1">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${zone.gradient}`}
                      style={{
                        marginInlineStart: `${zone.minPct}%`,
                        width: `${zone.maxPct - zone.minPct}%`,
                      }}
                    />
                  </div>

                  {/* Right: Load in kg/lbs */}
                  <div className="text-end font-mono font-black text-xs sm:text-sm text-slate-900 dark:text-white shrink-0">
                    {fa(zone.minLoad)}–{fa(zone.maxLoad)} <span className="text-[10px] font-bold text-slate-400">{unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Percentage Load Chart */}
          <div className="pt-2 border-t border-slate-100 dark:border-white/5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11.5px] font-black tracking-wider uppercase text-slate-500 dark:text-slate-400">
                جدول درصدهای بار تمرینی (PERCENTAGE LOAD CHART)
              </span>
              <span className="text-[10.5px] text-blue-500 font-bold">برای انتخاب کلیک کنید</span>
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:gap-2 text-center">
              {details.pctTable.map(item => {
                const isSelected = selectedPct === item.pct
                return (
                  <button
                    key={item.pct}
                    type="button"
                    onClick={() => setSelectedPct(item.pct)}
                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm scale-[1.03]'
                        : item.pct === 100
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 font-black'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-white/5 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className={`text-[10px] font-mono font-bold mb-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                      {item.pct}%
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono">
                      {fa(item.load)}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Selected Percentage Insight & Plate Math Box */}
            {activePctInfo && (
              <motion.div
                key={activePctInfo.pct}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 p-3 rounded-xl bg-blue-500/8 dark:bg-blue-500/10 border border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white font-mono font-black text-xs">
                    %{activePctInfo.pct}
                  </span>
                  <div>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      هدف: {activePctInfo.repTarget}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 ms-1.5">
                      ({activePctInfo.focus})
                    </span>
                  </div>
                </div>

                {activePctInfo.plateMath ? (
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                    <Icon name="dumbbell" size={13} className="text-blue-500" />
                    <span>هر طرف هالتر:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {fa(activePctInfo.plateMath.perSide)}kg ({activePctInfo.plateMath.text})
                    </span>
                  </div>
                ) : (
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {fa(activePctInfo.load)} {unit}
                  </span>
                )}
              </motion.div>
            )}

            {/* Copy Load Chart Button */}
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleCopyChart}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
              >
                <Icon name={copied ? 'check' : 'clipboard'} size={14} className={copied ? 'text-emerald-500' : ''} />
                <span>{copied ? 'جدول با موفقیت کپی شد' : 'کپی جدول لودها (Copy load chart)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
