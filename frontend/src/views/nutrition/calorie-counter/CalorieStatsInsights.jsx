import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import { MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { MEAL_CONTEXT_TAGS } from '@domains/nutrition/features/calories/calorie-cross-sync.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const PANEL = 'card flex flex-col gap-3 p-4 sm:p-5'

function shiftIso(baseIso, offsetDays) {
  const d = new Date(baseIso + 'T12:00:00')
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00')
  return Number.isFinite(d.getTime())
    ? d.toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
    : iso
}

// 1. Macro Trend Chart (7 / 14 / 30 days)
export function CalorieMacroTrendCard({ days = {}, goals = {}, selectedDate }) {
  const gradId = useId()
  const [range, setRange] = useState(7)
  const [macro, setMacro] = useState('protein')
  const [pickedIso, setPickedIso] = useState(null)

  const macroMeta = {
    protein: { label: 'پروتئین', target: goals?.proteinGrams || 100, unit: 'گرم' },
    carbs: { label: 'کربوهیدرات', target: goals?.carbsGrams || 250, unit: 'گرم' },
    fat: { label: 'چربی', target: goals?.fatGrams || 67, unit: 'گرم' },
    fiber: { label: 'فیبر', target: goals?.fiberGrams || 25, unit: 'گرم' },
  }
  const activeMeta = macroMeta[macro]

  const rows = useMemo(() => {
    return Array.from({ length: range }, (_, i) => {
      const iso = shiftIso(selectedDate, i - range + 1)
      const dayObj = days[iso]
      const totals = dayObj ? calculateDayTotals(dayObj) : null
      const hasData = Boolean(totals && (totals.kcal > 0 || totals.protein > 0))
      return {
        iso,
        hasData,
        value: hasData ? Math.round(totals[macro] || 0) : null,
      }
    })
  }, [days, range, macro, selectedDate])

  const loggedRows = rows.filter(r => r.hasData && r.value != null)
  const avgVal = loggedRows.length
    ? Math.round(loggedRows.reduce((sum, r) => sum + r.value, 0) / loggedRows.length)
    : 0
  const adherencePct = activeMeta.target > 0
    ? Math.min(150, Math.round((avgVal / activeMeta.target) * 100))
    : 0

  const maxVal = Math.max(activeMeta.target * 1.15, ...loggedRows.map(r => r.value), 10)
  const W = 320
  const H = 108
  const padX = 14
  const topY = 12
  const bottomY = 88
  const targetY = bottomY - (activeMeta.target / maxVal) * (bottomY - topY)

  const plotted = rows
    .map((r, idx) => {
      if (r.value == null) return null
      const x = rows.length <= 1 ? W / 2 : padX + (idx / (rows.length - 1)) * (W - padX * 2)
      const y = bottomY - (r.value / maxVal) * (bottomY - topY)
      return { ...r, x, y }
    })
    .filter(Boolean)

  const linePath = plotted.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')
  const areaPath = plotted.length > 1
    ? `${linePath} L ${plotted.at(-1).x.toFixed(1)} ${bottomY} L ${plotted[0].x.toFixed(1)} ${bottomY} Z`
    : ''
  const activePt = plotted.find(p => p.iso === pickedIso) || plotted.at(-1)

  return (
    <section className={PANEL} aria-label="روند درشت‌مغذی‌ها">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="chart" tone="emerald" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">روند درشت‌مغذی‌ها</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">میانگین واقعی در برابر هدف روزانه</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
          {toFaNum(adherencePct)}٪ هدف
        </span>
      </header>

      {/* Range & Macro Controls */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-emerald-500/[0.08] p-1">
        {[7, 14, 30].map(val => (
          <button
            key={val}
            type="button"
            aria-pressed={range === val}
            onClick={() => { setRange(val); setPickedIso(null) }}
            className="min-h-9 cursor-pointer rounded-lg text-xs font-bold text-(--label-2) aria-pressed:bg-(--surface-card) aria-pressed:text-emerald-700 aria-pressed:shadow-xs dark:aria-pressed:text-emerald-300"
          >
            {toFaNum(val)} روز
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {Object.entries(macroMeta).map(([key, meta]) => (
          <button
            key={key}
            type="button"
            aria-pressed={macro === key}
            onClick={() => { setMacro(key); setPickedIso(null) }}
            className="min-h-9 cursor-pointer rounded-xl bg-(--surface-2) px-2 text-xs font-bold text-(--label-2) aria-pressed:bg-emerald-600 aria-pressed:text-white"
          >
            {meta.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 text-center text-xs">
        <div className="rounded-xl bg-emerald-500/[0.07] p-2.5">
          <div className="text-[11px] text-(--label-2)">میانگین روزانه</div>
          <strong className="mt-1 block text-base font-black tabular-nums text-emerald-700 dark:text-emerald-300">
            {toFaNum(avgVal)} {activeMeta.unit}
          </strong>
        </div>
        <div className="rounded-xl bg-emerald-500/[0.07] p-2.5">
          <div className="text-[11px] text-(--label-2)">هدف روزانه</div>
          <strong className="mt-1 block text-base font-black tabular-nums text-(--label)">
            {toFaNum(activeMeta.target)} {activeMeta.unit}
          </strong>
        </div>
      </div>

      {plotted.length > 0 ? (
        <div className="flex flex-col gap-2 rounded-2xl bg-emerald-500/[0.06] p-3">
          <svg role="img" aria-label={`نمودار روند ${activeMeta.label}`} viewBox={`0 0 ${W} ${H}`} className="h-28 w-full overflow-visible">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(5, 150, 105)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="rgb(5, 150, 105)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Target dashed line */}
            <line x1={padX} x2={W - padX} y1={targetY} y2={targetY} stroke="rgb(5, 150, 105)" strokeOpacity="0.5" strokeDasharray="4 3" />

            {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
            {linePath && <path d={linePath} fill="none" stroke="rgb(5, 150, 105)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}

            {plotted.map(pt => {
              const isSelected = activePt?.iso === pt.iso
              return (
                <g
                  key={pt.iso}
                  role="button"
                  tabIndex={0}
                  aria-label={`${shortDate(pt.iso)}، ${toFaNum(pt.value)} ${activeMeta.unit}`}
                  onClick={() => setPickedIso(pt.iso)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPickedIso(pt.iso) } }}
                  className="cursor-pointer outline-none"
                >
                  <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                  <circle cx={pt.x} cy={pt.y} r={isSelected ? 4.5 : 3} fill="rgb(5, 150, 105)" stroke="white" strokeWidth="1.5" />
                </g>
              )
            })}

            <text x={padX} y={H - 2} textAnchor="start" className="fill-(--label-2) text-[9px]">{shortDate(rows[0].iso)}</text>
            <text x={W - padX} y={H - 2} textAnchor="end" className="fill-(--label-2) text-[9px]">{shortDate(rows.at(-1).iso)}</text>
          </svg>

          {activePt && (
            <div className="flex items-center justify-between rounded-xl bg-(--surface-card) px-3 py-2 text-xs">
              <span className="font-bold text-(--label)">{shortDate(activePt.iso)}</span>
              <strong className="font-black text-emerald-700 dark:text-emerald-300">
                {toFaNum(activePt.value)} از {toFaNum(activeMeta.target)} {activeMeta.unit}
              </strong>
            </div>
          )}
        </div>
      ) : (
        <p className="m-0 rounded-xl bg-emerald-500/[0.06] p-3 text-xs text-(--label-2)">
          برای رسم نمودار روند درشت‌مغذی‌ها، وعده‌های غذایی خود را ثبت کنید.
        </p>
      )}
    </section>
  )
}

// 2. Calorie Balance vs. Real Weight Card
export function CalorieWeightBalanceCard({ days = {}, goals = {}, weights = [], unit = 'kg', selectedDate }) {
  const fromIso = shiftIso(selectedDate, -13)
  const targetKcal = goals?.targetKcal || 2000
  const tdee = goals?.tdee || targetKcal

  const loggedCalorieDays = useMemo(() => {
    const list = []
    for (let i = -13; i <= 0; i++) {
      const iso = shiftIso(selectedDate, i)
      const totals = days[iso] ? calculateDayTotals(days[iso]) : null
      if (totals && totals.kcal > 0) list.push({ iso, kcal: totals.kcal, diffFromTdee: totals.kcal - tdee })
    }
    return list
  }, [days, selectedDate, tdee])

  const avgDailyBalance = loggedCalorieDays.length
    ? Math.round(loggedCalorieDays.reduce((s, d) => s + d.diffFromTdee, 0) / loggedCalorieDays.length)
    : null

  const periodWeights = useMemo(() => {
    return (weights || [])
      .filter(w => {
        const d = w?.d || w?.date
        return d && d >= fromIso && d <= selectedDate && Number(w?.w) > 0
      })
      .sort((a, b) => (a.d || a.date).localeCompare(b.d || b.date))
  }, [weights, fromIso, selectedDate])

  const weightDelta = periodWeights.length > 1
    ? Math.round((Number(periodWeights.at(-1).w) - Number(periodWeights[0].w)) * 10) / 10
    : null
  const unitLabel = unit === 'lb' ? 'پوند' : 'کیلوگرم'

  let insight = 'با ثبت منظم کالری و وزن طی دو هفته، تطابق کسری کالری با تغییر وزن واقعی اینجا تحلیل می‌شود.'
  if (avgDailyBalance != null && weightDelta != null) {
    if (avgDailyBalance < -150 && weightDelta < 0) {
      insight = `میانگین کسری روزانه ${toFaNum(Math.abs(avgDailyBalance))} کالری بوده و وزن واقعی ${toFaNum(Math.abs(weightDelta))} ${unitLabel} کاهش یافته است؛ روند کاملاً هم‌جهت است.`
    } else if (avgDailyBalance < -200 && weightDelta >= 0) {
      insight = 'کسری کالری ثبت شده اما وزن کاهش نداشته؛ احتمال خطای تخمین سهم غذاها یا احتباس آب وجود دارد.'
    } else if (avgDailyBalance > 150 && weightDelta > 0) {
      insight = `مازاد کالری روزانه (+${toFaNum(avgDailyBalance)}) با افزایش وزن ${toFaNum(weightDelta)} ${unitLabel} هم‌راستاست.`
    } else {
      insight = 'کالری مصرفی و وزن شما در محدوده ثبات و نگهداری قرار دارند.'
    }
  }

  return (
    <section className={PANEL} aria-label="تراز کالری در برابر وزن واقعی">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="scale" tone="emerald" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">تراز کالری و وزن ۱۴ روزه</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">مقایسه کسری/مازاد انرژی با وزن واقعی ثبت‌شده</p>
          </div>
        </div>
        <Link to="/weight-trend" className="shrink-0 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300">
          کارت وزن
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-2 text-center text-xs">
        <div className="rounded-xl bg-emerald-500/[0.07] p-2.5">
          <div className="text-[11px] text-(--label-2)">میانگین تراز روزانه</div>
          <strong dir="ltr" className="mt-1 block text-base font-black tabular-nums text-emerald-700 dark:text-emerald-300">
            {avgDailyBalance == null ? '—' : `${avgDailyBalance > 0 ? '+' : ''}${toFaNum(avgDailyBalance)}`}
          </strong>
          <span className="text-[10px] text-(--label-2)">نسبت به TDEE ({toFaNum(loggedCalorieDays.length)} روز)</span>
        </div>
        <div className="rounded-xl bg-emerald-500/[0.07] p-2.5">
          <div className="text-[11px] text-(--label-2)">تغییر وزن واقعی</div>
          <strong dir="ltr" className="mt-1 block text-base font-black tabular-nums text-(--label)">
            {weightDelta == null ? '—' : `${weightDelta > 0 ? '+' : ''}${toFaNum(weightDelta)} ${unitLabel}`}
          </strong>
          <span className="text-[10px] text-(--label-2)">{toFaNum(periodWeights.length)} ثبت وزن در ۱۴ روز</span>
        </div>
      </div>

      <p className="m-0 rounded-xl bg-emerald-500/[0.06] p-3 text-xs leading-relaxed text-(--label-2)">
        {insight}
      </p>
    </section>
  )
}

// 3. Smart Behavioral Eating Insights Card
export function CalorieBehavioralInsightsCard({ days = {}, selectedDate }) {
  const analysis = useMemo(() => {
    const slotTotals = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 }
    let weekdaySum = 0
    let weekdayCount = 0
    let weekendSum = 0
    let weekendCount = 0
    const foodMap = new Map()
    const tagMap = new Map()

    for (let i = -13; i <= 0; i++) {
      const iso = shiftIso(selectedDate, i)
      const dayObj = days[iso]
      if (!dayObj) continue
      const totals = calculateDayTotals(dayObj)
      if (totals.kcal <= 0) continue

      const dow = new Date(iso + 'T12:00:00').getDay() // Thu=4, Fri=5 in Iran
      if (dow === 4 || dow === 5) {
        weekendSum += totals.kcal
        weekendCount += 1
      } else {
        weekdaySum += totals.kcal
        weekdayCount += 1
      }

      for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
        for (const item of dayObj[slot] || []) {
          if (item?.consumed === false) continue
          const kcal = Number(item?.kcal) || 0
          slotTotals[slot] += kcal
          const name = (item?.nameFa || item?.name || '').trim()
          if (name) {
            const prev = foodMap.get(name) || { name, count: 0, totalProtein: 0 }
            prev.count += 1
            prev.totalProtein += Number(item?.protein) || 0
            foodMap.set(name, prev)
          }
          if (item?.contextTag) {
            const prevTag = tagMap.get(item.contextTag) || { id: item.contextTag, count: 0, kcal: 0 }
            prevTag.count += 1
            prevTag.kcal += kcal
            tagMap.set(item.contextTag, prevTag)
          }
        }
      }
    }

    const grandTotal = Object.values(slotTotals).reduce((a, b) => a + b, 0)
    const slotShares = Object.entries(slotTotals).map(([id, kcal]) => ({
      id,
      label: MEAL_SLOTS[id]?.labelFa || id,
      pct: grandTotal > 0 ? Math.round((kcal / grandTotal) * 100) : 0,
    }))
    const topFoods = [...foodMap.values()].sort((a, b) => b.count - a.count).slice(0, 4)
    const contextBreakdown = [...tagMap.values()]
      .sort((a, b) => b.kcal - a.kcal)
      .map(t => ({
        ...t,
        labelFa: MEAL_CONTEXT_TAGS.find(m => m.id === t.id)?.labelFa || t.id,
        avgKcal: t.count > 0 ? Math.round(t.kcal / t.count) : 0,
      }))

    return {
      hasData: grandTotal > 0,
      slotShares,
      weekdayAvg: weekdayCount ? Math.round(weekdaySum / weekdayCount) : null,
      weekendAvg: weekendCount ? Math.round(weekendSum / weekendCount) : null,
      topFoods,
      contextBreakdown,
    }
  }, [days, selectedDate])

  return (
    <section className={PANEL} aria-label="اینسایت‌های رفتاری تغذیه">
      <header className="flex items-start gap-2.5">
        <CardIcon name="sparkles" tone="emerald" size="sm" />
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-black text-(--label)">اینسایت‌های رفتاری تغذیه</h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">سهم هر وعده، مقایسه آخر هفته و غذاهای پرتکرار ۱۴ روزه</p>
        </div>
      </header>

      {!analysis.hasData ? (
        <p className="m-0 rounded-xl bg-emerald-500/[0.06] p-3 text-xs text-(--label-2)">
          با ثبت چند روز وعده غذایی، الگوی خوردوخوراک و مقایسه روزهای هفته و آخر هفته شما تحلیل می‌شود.
        </p>
      ) : (
        <>
          {/* Meal Distribution */}
          <div className="space-y-2">
            {analysis.slotShares.map(slot => (
              <div key={slot.id} className="flex items-center gap-2.5 text-xs">
                <span className="w-16 shrink-0 font-bold text-(--label-2)">{slot.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-emerald-500/15">
                  <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${slot.pct}%` }} />
                </div>
                <span className="w-10 shrink-0 text-end font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                  {toFaNum(slot.pct)}٪
                </span>
              </div>
            ))}
          </div>

          {/* Weekday vs Weekend */}
          {(analysis.weekdayAvg != null || analysis.weekendAvg != null) && (
            <div className="grid grid-cols-2 gap-2 border-t border-(--sep) pt-3 text-center text-xs">
              <div className="rounded-xl bg-emerald-500/[0.06] p-2.5">
                <div className="text-[11px] text-(--label-2)">میانگین روزهای هفته</div>
                <strong className="mt-1 block text-sm font-black tabular-nums text-(--label)">
                  {analysis.weekdayAvg != null ? `${toFaNum(analysis.weekdayAvg)} کالری` : '—'}
                </strong>
              </div>
              <div className="rounded-xl bg-emerald-500/[0.06] p-2.5">
                <div className="text-[11px] text-(--label-2)">پنجشنبه و جمعه</div>
                <strong className="mt-1 block text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                  {analysis.weekendAvg != null ? `${toFaNum(analysis.weekendAvg)} کالری` : '—'}
                </strong>
              </div>
            </div>
          )}

          {/* Top Frequent Foods */}
          {analysis.topFoods.length > 0 && (
            <div className="border-t border-(--sep) pt-3">
              <div className="mb-2 text-xs font-bold text-(--label-2)">پرتکرارترین غذاهای ۱۴ روز اخیر</div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.topFoods.map(f => (
                  <span key={f.name} className="rounded-xl bg-emerald-500/[0.08] px-2.5 py-1 text-[11px] font-bold text-(--label)">
                    {f.name} <span className="text-emerald-700 dark:text-emerald-300">({toFaNum(f.count)}×)</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Context Tags Behavioral Breakdown */}
          {analysis.contextBreakdown?.length > 0 && (
            <div className="border-t border-(--sep) pt-3">
              <div className="mb-2 text-xs font-bold text-(--label-2)">تحلیل برچسب‌های موقعیت وعده</div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.contextBreakdown.map(t => (
                  <span key={t.id} className="rounded-xl border border-(--sep) bg-(--surface-2) px-2.5 py-1 text-[11px] font-bold text-(--label)">
                    {t.labelFa}: <span className="text-emerald-700 dark:text-emerald-300 tabular-nums">میانگین {toFaNum(t.avgKcal)} کالری ({toFaNum(t.count)}×)</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}

// 4. 30-Day Consistency Heatmap
export function CalorieConsistencyHeatmapCard({ days = {}, goals = {}, selectedDate }) {
  const [picked, setPicked] = useState(null)
  const targetKcal = goals?.targetKcal || 2000

  const cells = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const iso = shiftIso(selectedDate, i - 29)
      const totals = days[iso] ? calculateDayTotals(days[iso]) : null
      const kcal = totals ? Math.round(totals.kcal || 0) : 0
      let status = 'empty'
      if (kcal > 0) {
        const ratio = kcal / targetKcal
        if (ratio >= 0.85 && ratio <= 1.12) status = 'met'
        else if (ratio > 1.12) status = 'over'
        else status = 'under'
      }
      return { iso, kcal, status }
    })
  }, [days, targetKcal, selectedDate])

  const loggedCount = cells.filter(c => c.status !== 'empty').length
  const metCount = cells.filter(c => c.status === 'met').length
  const activeCell = cells.find(c => c.iso === picked) || cells.at(-1)

  const cellColors = {
    empty: 'bg-(--surface-2) text-(--label-3)',
    met: 'bg-emerald-600 text-white',
    under: 'bg-emerald-500/30 text-emerald-900 dark:text-emerald-100',
    over: 'bg-rose-500/75 text-white',
  }

  return (
    <section className={PANEL} aria-label="نقشه حرارتی پایبندی ۳۰ روزه">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="calendar" tone="emerald" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">نقشه پایبندی ۳۰ روزه</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {toFaNum(loggedCount)} روز ثبت‌شده · {toFaNum(metCount)} روز در محدوده هدف
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-10 gap-1.5">
        {cells.map(cell => (
          <button
            key={cell.iso}
            type="button"
            onClick={() => setPicked(cell.iso)}
            aria-label={`${shortDate(cell.iso)}، ${cell.kcal > 0 ? `${toFaNum(cell.kcal)} کالری` : 'ثبت نشده'}`}
            aria-pressed={activeCell?.iso === cell.iso}
            className={`aspect-square cursor-pointer rounded-lg text-[9px] font-bold transition-transform aria-pressed:scale-105 aria-pressed:ring-2 aria-pressed:ring-emerald-600 ${cellColors[cell.status]}`}
          >
            {toFaNum(Number(cell.iso.slice(8)))}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-(--label-2)">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs bg-emerald-600" />در هدف</span>
          <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs bg-emerald-500/30" />کمتر از هدف</span>
          <span className="inline-flex items-center gap-1"><span className="size-2.5 rounded-xs bg-rose-500/75" />مازاد</span>
        </div>
        {activeCell && (
          <span className="font-bold text-(--label)">
            {shortDate(activeCell.iso)}: {activeCell.kcal > 0 ? `${toFaNum(activeCell.kcal)} کالری` : 'ثبت نشده'}
          </span>
        )}
      </div>
    </section>
  )
}
