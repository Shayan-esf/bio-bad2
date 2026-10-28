import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../../store/core/useStore.js'
import { t, getLang, baseLang } from '../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '../../../lib/i18n/format.js'
import { calculateRealCalorieTrends, calculateDayTotals } from '../../calories/calorie-model.js'
import { bodyweightKgOf } from '../../../lib/progression/structuralBalance.js'
import { lastBW, workoutDay } from '../../../lib/history/history.js'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { Segmented } from '../../../components/ui/controls.jsx'
import LineChart from '../../../components/charts/LineChart.jsx'
import WaterTrackerCard from '../../today/features/water-tracker/WaterTrackerCard.jsx'

export default function NutritionAnalyticsView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'

  // Timeframe and Metric selectors for the chart
  const [timeframe, setTimeframe] = useState('7d') // '7d' | '14d' | '30d' | '90d'
  const [chartMetric, setChartMetric] = useState('kcal') // 'kcal' | 'macros' | 'protein_kg' | 'cumulative'
  const [selectedDayIdx, setSelectedDayIdx] = useState(null)
  const [copied, setCopied] = useState(false)
  const [simDeltaKcal, setSimDeltaKcal] = useState(0)

  const caloriesState = S?.calories || {}
  const days = caloriesState.days || {}
  const goals = caloriesState.goals || {
    targetKcal: 2000,
    tdee: 2350,
    bmr: 1680,
    proteinGrams: 120,
    carbsGrams: 240,
    fatGrams: 65,
    goalType: 'loseSlow',
  }

  const workouts = S?.workouts || []
  const workoutDatesSet = useMemo(() => {
    return new Set(workouts.map(w => workoutDay(w)).filter(Boolean))
  }, [workouts])

  // Bodyweight for g/kg calculations
  const bw = bodyweightKgOf(S) || lastBW(S)?.w || caloriesState.profile?.weightKg || 75
  const targetKcal = goals.targetKcal || 2000
  const tdee = goals.tdee || 2350
  const targetProtein = goals.proteinGrams || 120
  const targetCarbs = goals.carbsGrams || 240
  const targetFat = goals.fatGrams || 65

  const rangeDaysCount = timeframe === '7d' ? 7 : timeframe === '14d' ? 14 : timeframe === '30d' ? 30 : 90

  // Multi-day comprehensive range aggregation
  const dailyRangeData = useMemo(() => {
    const result = []
    const today = new Date()
    let cumulative = 0

    for (let i = rangeDaysCount - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const iso = d.toISOString().split('T')[0]
      const dayData = days[iso] || {}
      const totals = calculateDayTotals(dayData)

      const kcal = totals.kcal || 0
      const p = totals.protein || 0
      const c = totals.carbs || 0
      const f = totals.fat || 0
      const net = kcal > 0 ? kcal - tdee : 0
      cumulative += net

      const pPerKg = bw > 0 ? Math.round((p / bw) * 10) / 10 : 0
      const weekdayFa = d.toLocaleDateString('fa-IR', { weekday: 'narrow' })
      const dayMonthFa = d.toLocaleDateString('fa-IR', { month: 'numeric', day: 'numeric' })

      result.push({
        dateIso: iso,
        timestamp: d.getTime(),
        label: isFa ? `${weekdayFa} ${dayMonthFa}` : iso.slice(5),
        shortLabel: weekdayFa,
        kcal,
        protein: p,
        carbs: c,
        fat: f,
        net,
        cumulative,
        proteinPerKg: pPerKg,
        isWorkout: workoutDatesSet.has(iso),
        kept: kcal > 0 && Math.abs(kcal - targetKcal) <= 200,
      })
    }
    return result
  }, [rangeDaysCount, days, tdee, targetKcal, bw, isFa, workoutDatesSet])

  const validDays = dailyRangeData.filter(d => d.kcal > 0)
  const hasData = validDays.length > 0

  // Core range statistics
  const stats = useMemo(() => {
    if (!validDays.length) {
      return {
        avgKcal: 0,
        avgProtein: 0,
        avgCarbs: 0,
        avgFat: 0,
        totalEaten: 0,
        totalBurned: 0,
        netBalance: 0,
        fatChangeKg: 0,
        adherencePct: 0,
        proteinPerKg: 0,
        carbPct: 50,
        proteinPct: 25,
        fatPct: 25,
      }
    }

    const n = validDays.length
    const avgKcal = Math.round(validDays.reduce((s, b) => s + b.kcal, 0) / n)
    const avgProtein = Math.round(validDays.reduce((s, b) => s + b.protein, 0) / n)
    const avgCarbs = Math.round(validDays.reduce((s, b) => s + b.carbs, 0) / n)
    const avgFat = Math.round(validDays.reduce((s, b) => s + b.fat, 0) / n)

    const totalEaten = dailyRangeData.reduce((s, b) => s + b.kcal, 0)
    const totalBurned = dailyRangeData.length * tdee
    const netBalance = totalEaten - totalBurned
    const fatChangeKg = Math.round((netBalance / 7700) * 10) / 10

    const keptCount = dailyRangeData.filter(b => b.kept).length
    const adherencePct = Math.round((keptCount / dailyRangeData.length) * 100)
    const proteinPerKg = bw > 0 ? Math.round((avgProtein / bw) * 10) / 10 : 0

    const totalMacroCal = avgProtein * 4 + avgCarbs * 4 + avgFat * 9
    const carbPct = totalMacroCal > 0 ? Math.round(((avgCarbs * 4) / totalMacroCal) * 100) : 50
    const proteinPct = totalMacroCal > 0 ? Math.round(((avgProtein * 4) / totalMacroCal) * 100) : 25
    const fatPct = totalMacroCal > 0 ? Math.max(0, 100 - carbPct - proteinPct) : 25

    return {
      avgKcal,
      avgProtein,
      avgCarbs,
      avgFat,
      totalEaten,
      totalBurned,
      netBalance,
      fatChangeKg,
      adherencePct,
      proteinPerKg,
      carbPct,
      proteinPct,
      fatPct,
    }
  }, [validDays, dailyRangeData, tdee, bw])

  // Chart series and points configuration based on active chart metric
  const chartConfig = useMemo(() => {
    if (chartMetric === 'macros') {
      const pPoints = dailyRangeData.map(d => ({ t: d.timestamp, y: d.protein }))
      const cPoints = dailyRangeData.map(d => ({ t: d.timestamp, y: d.carbs }))
      const fPoints = dailyRangeData.map(d => ({ t: d.timestamp, y: d.fat }))

      const hoverPoints = dailyRangeData.map(d => ({
        t: d.timestamp,
        y: d.protein,
        d: d.dateIso,
        note: isFa
          ? `${d.label} · پ: ${toPersianDigits(d.protein)}g · ک: ${toPersianDigits(d.carbs)}g · چ: ${toPersianDigits(d.fat)}g`
          : `${d.label} · P:${d.protein}g C:${d.carbs}g F:${d.fat}g`,
      }))

      return {
        points: hoverPoints,
        series: [
          { points: cPoints, color: '#3B82F6' },
          { points: pPoints, color: '#10B981' },
          { points: fPoints, color: '#F59E0B' },
        ],
        goal: null,
        unit: 'g',
        color: '#10B981',
      }
    }

    if (chartMetric === 'protein_kg') {
      const points = dailyRangeData.map(d => ({
        t: d.timestamp,
        y: d.proteinPerKg,
        d: d.dateIso,
        note: isFa
          ? `${d.label}: ${toPersianDigits(d.proteinPerKg)} گرم/کیلوگرم (${toPersianDigits(d.protein)}g)`
          : `${d.label}: ${d.proteinPerKg} g/kg (${d.protein}g)`,
      }))

      return {
        points,
        series: null,
        goal: 1.6, // Hypertrophy optimal threshold
        unit: 'g/kg',
        color: 'var(--mint, #10B981)',
      }
    }

    if (chartMetric === 'cumulative') {
      const points = dailyRangeData.map(d => ({
        t: d.timestamp,
        y: d.cumulative,
        d: d.dateIso,
        note: isFa
          ? `${d.label}: ${d.cumulative > 0 ? '+' : ''}${toPersianDigits(fmtNum(d.cumulative))} کالری تجمعی`
          : `${d.label}: ${d.cumulative > 0 ? '+' : ''}${fmtNum(d.cumulative)} kcal net`,
      }))

      return {
        points,
        series: null,
        goal: 0,
        unit: 'kcal',
        color: '#8B5CF6',
      }
    }

    // Default: 'kcal'
    const points = dailyRangeData.map(d => ({
      t: d.timestamp,
      y: d.kcal,
      d: d.dateIso,
      note: isFa
        ? `${d.label}: ${toPersianDigits(fmtNum(d.kcal))} کالری`
        : `${d.label}: ${fmtNum(d.kcal)} kcal`,
    }))

    return {
      points,
      series: null,
      goal: targetKcal,
      unit: 'kcal',
      color: 'var(--mint, #10B981)',
    }
  }, [chartMetric, dailyRangeData, targetKcal, isFa])

  // Meal Distribution Breakdown
  const mealDistribution = useMemo(() => {
    let bKcal = 0, lKcal = 0, dKcal = 0, sKcal = 0
    let bProt = 0, lProt = 0, dProt = 0, sProt = 0
    let loggedDaysCount = 0

    for (const d of dailyRangeData) {
      const dayData = days[d.dateIso]
      if (!dayData) continue
      const totals = calculateDayTotals(dayData)
      if (totals.kcal <= 0) continue

      loggedDaysCount++
      const slots = totals.bySlot || {}
      bKcal += slots.breakfast?.kcal || 0
      lKcal += slots.lunch?.kcal || 0
      dKcal += slots.dinner?.kcal || 0
      sKcal += slots.snack?.kcal || 0

      bProt += slots.breakfast?.protein || 0
      lProt += slots.lunch?.protein || 0
      dProt += slots.dinner?.protein || 0
      sProt += slots.snack?.protein || 0
    }

    if (loggedDaysCount === 0) return null

    const avgB = Math.round(bKcal / loggedDaysCount)
    const avgL = Math.round(lKcal / loggedDaysCount)
    const avgD = Math.round(dKcal / loggedDaysCount)
    const avgS = Math.round(sKcal / loggedDaysCount)
    const sumAll = Math.max(1, avgB + avgL + avgD + avgS)

    return {
      loggedDaysCount,
      breakfast: { kcal: avgB, pct: Math.round((avgB / sumAll) * 100), prot: Math.round(bProt / loggedDaysCount) },
      lunch: { kcal: avgL, pct: Math.round((avgL / sumAll) * 100), prot: Math.round(lProt / loggedDaysCount) },
      dinner: { kcal: avgD, pct: Math.round((avgD / sumAll) * 100), prot: Math.round(dProt / loggedDaysCount) },
      snack: { kcal: avgS, pct: Math.max(0, 100 - Math.round((avgB / sumAll) * 100) - Math.round((avgL / sumAll) * 100) - Math.round((avgD / sumAll) * 100)), prot: Math.round(sProt / loggedDaysCount) },
      mpsOptimized: [avgB, avgL, avgD].filter(k => k >= 400).length >= 2,
    }
  }, [dailyRangeData, days])

  // Weight Correlation & Empirical TDEE
  const weightCorrelation = useMemo(() => {
    const list = S?.bodyweight || []
    if (list.length < 2) return null

    const now = Date.now()
    const msPeriod = rangeDaysCount * 86400000
    const recent = list.filter(item => {
      const ts = item.t || (item.d ? new Date(item.d).getTime() : 0)
      return ts >= now - msPeriod
    })

    if (recent.length < 2) return null

    const first = recent[0]
    const latest = recent[recent.length - 1]
    const actualDeltaKg = Math.round((latest.w - first.w) * 10) / 10

    const tFirst = first.t || (first.d ? new Date(first.d).getTime() : now)
    const tLatest = latest.t || (latest.d ? new Date(latest.d).getTime() : now)
    const daysElapsed = Math.max(3, Math.round((tLatest - tFirst) / 86400000))

    const dailyObservedShiftKcal = Math.round((actualDeltaKg * 7700) / daysElapsed)
    const empiricalTDEE = stats.avgKcal > 0 ? Math.round(stats.avgKcal - dailyObservedShiftKcal) : tdee

    return {
      daysElapsed,
      actualDeltaKg,
      empiricalTDEE,
      tdeeDelta: empiricalTDEE - tdee,
      isMetabolismHealthy: Math.abs(empiricalTDEE - tdee) < 250,
    }
  }, [S?.bodyweight, rangeDaysCount, stats.avgKcal, tdee])

  // Workout vs Rest Days Fueling
  const workoutFueling = useMemo(() => {
    let workoutDaysKcal = 0
    let workoutDaysCarbs = 0
    let workoutDaysCount = 0

    let restDaysKcal = 0
    let restDaysCarbs = 0
    let restDaysCount = 0

    for (const d of dailyRangeData) {
      if (d.kcal <= 0) continue
      if (d.isWorkout) {
        workoutDaysKcal += d.kcal
        workoutDaysCarbs += d.carbs
        workoutDaysCount++
      } else {
        restDaysKcal += d.kcal
        restDaysCarbs += d.carbs
        restDaysCount++
      }
    }

    return {
      workoutCount: workoutDaysCount,
      restCount: restDaysCount,
      workoutAvgKcal: workoutDaysCount > 0 ? Math.round(workoutDaysKcal / workoutDaysCount) : null,
      workoutAvgCarbs: workoutDaysCount > 0 ? Math.round(workoutDaysCarbs / workoutDaysCount) : null,
      restAvgKcal: restDaysCount > 0 ? Math.round(restDaysKcal / restDaysCount) : null,
      restAvgCarbs: restDaysCount > 0 ? Math.round(restDaysCarbs / restDaysCount) : null,
    }
  }, [dailyRangeData])

  // Hydration average across dailyRangeData
  const hydration = useMemo(() => {
    const waterMap = caloriesState.waterGlassesByDate || {}
    let sumMl = 0
    let count = 0
    for (const d of dailyRangeData) {
      const entry = S?.hydration?.[d.dateIso]
      const ml = entry?.total != null ? Number(entry.total) : ((waterMap[d.dateIso] || 0) * 250)
      sumMl += ml
      count++
    }
    const avgMl = count > 0 ? Math.round(sumMl / count) : 0
    const avgLiters = Math.round((avgMl / 1000) * 10) / 10
    const avgGlasses = Math.round((avgMl / 250) * 10) / 10
    return { avgGlasses, avgLiters, avgMl }
  }, [S?.hydration, caloriesState.waterGlassesByDate, dailyRangeData])

  // Food Diversity & Micronutrient Quality Analysis across dailyRangeData
  const foodDiversity = useMemo(() => {
    const slots = ['breakfast', 'lunch', 'dinner', 'snack']
    const uniqueFoodsMap = new Map()
    let totalFiberSum = 0
    let daysWithLogs = 0

    const groups = {
      protein: { count: 0, labelFa: 'منابع پروتئین و حبوبات', icon: '🍗' },
      greens: { count: 0, labelFa: 'سبزیجات و سالادها', icon: '🥗' },
      fruits: { count: 0, labelFa: 'میوه‌ها و آنتی‌اکسیدان', icon: '🍎' },
      grains: { count: 0, labelFa: 'غلات و کربوهیدرات کمپلکس', icon: '🌾' },
      healthy_fats: { count: 0, labelFa: 'لبنیات، مغزها و چربی سالم', icon: '🥑' },
    }

    for (const d of dailyRangeData) {
      const dayData = days[d.dateIso]
      if (!dayData) continue
      let dayLogged = false
      let dayFiber = 0

      for (const slot of slots) {
        const items = dayData[slot] || []
        for (const it of items) {
          if (it.consumed === false) continue
          dayLogged = true
          const name = it.nameFa || it.nameEn || it.name || 'غذا'
          uniqueFoodsMap.set(name, (uniqueFoodsMap.get(name) || 0) + 1)

          const cat = (it.category || '').toLowerCase()
          const n = name.toLowerCase()

          // Categorization heuristic
          if (cat.includes('salad') || cat.includes('veg') || n.includes('سالاد') || n.includes('سبزی') || n.includes('بروکلی') || n.includes('خیار') || n.includes('گوجه') || n.includes('کاهو') || n.includes('اسفناج')) {
            groups.greens.count++
          } else if (cat.includes('fruit') || n.includes('سیب') || n.includes('موز') || n.includes('پرتقال') || n.includes('خرما') || n.includes('توت') || n.includes('میوه')) {
            groups.fruits.count++
          } else if (cat.includes('protein') || cat.includes('meat') || n.includes('مرغ') || n.includes('ماهی') || n.includes('گوشت') || n.includes('تخم‌مرغ') || n.includes('وی') || n.includes('استیک') || n.includes('تن')) {
            groups.protein.count++
          } else if (cat.includes('grain') || cat.includes('bread') || n.includes('برنج') || n.includes('نان') || n.includes('جو') || n.includes('سیب‌زمینی') || n.includes('ماکارونی') || n.includes('کینوا')) {
            groups.grains.count++
          } else {
            groups.healthy_fats.count++
          }

          dayFiber += (it.fiber || (it.carbs > 15 ? Math.round(it.carbs * 0.08 * 10) / 10 : 0))
        }
      }

      if (dayLogged) {
        daysWithLogs++
        totalFiberSum += dayFiber
      }
    }

    const uniqueCount = uniqueFoodsMap.size
    const activeGroupsCount = Object.values(groups).filter(g => g.count > 0).length
    const avgDailyFiber = daysWithLogs > 0 ? Math.round((totalFiberSum / daysWithLogs) * 10) / 10 : 0

    // Diversity Score 0 to 10
    let score = 0
    if (uniqueCount >= 18) score += 5
    else if (uniqueCount >= 12) score += 4
    else if (uniqueCount >= 8) score += 3
    else if (uniqueCount >= 4) score += 2
    else if (uniqueCount > 0) score += 1

    score += Math.min(5, activeGroupsCount)

    return {
      daysWithLogs,
      uniqueCount,
      activeGroupsCount,
      totalGroups: 5,
      groups,
      avgDailyFiber,
      score: Math.min(10, score),
      uniqueFoods: Array.from(uniqueFoodsMap.entries()).slice(0, 10).map(([name, count]) => ({ name, count })),
      statusFa: score >= 8
        ? 'تنوع غذایی عالی (پوشش کامل تمام گروه‌های تغذیه و سلامت میکروبیوم)'
        : score >= 5
        ? 'تنوع متوسط (بهبود مصرف سبزیجات، میوه‌ها و ریزمغذی‌ها توصیه می‌شود)'
        : 'تنوع محدود (تغذیه یکنواخت؛ تنوع بیشتر به کاهش التهاب و جذب بهتر کمک می‌کند)',
      statusEn: score >= 8 ? 'High Diversity' : score >= 5 ? 'Moderate Diversity' : 'Low Diversity',
    }
  }, [dailyRangeData, days])

  // Copy share report
  const handleShareReport = () => {
    const summaryText = isFa
      ? `📊 گزارش تغذیه (${timeframe === '7d' ? '۷ روزه' : timeframe === '14d' ? '۱۴ روزه' : timeframe === '30d' ? '۳۰ روزه' : 'فصلی'}):
• میانگین دریافتی: ${toPersianDigits(fmtNum(stats.avgKcal))} / ${toPersianDigits(fmtNum(targetKcal))} کالری
• تراز خالص: ${stats.netBalance > 0 ? `+${toPersianDigits(fmtNum(stats.netBalance))}` : toPersianDigits(fmtNum(stats.netBalance))} kcal
• پروتئین: ${toPersianDigits(stats.avgProtein)}g (${toPersianDigits(stats.proteinPerKg)}g/kg)
• پایبندی: ${toPersianDigits(stats.adherencePct)}٪
• آب مصرفی: ${toPersianDigits(hydration.avgLiters)}L روزانه`
      : `📊 Nutrition Report (${timeframe}):
• Intake: ${fmtNum(stats.avgKcal)} / ${fmtNum(targetKcal)} kcal
• Net Balance: ${stats.netBalance > 0 ? `+${stats.netBalance}` : stats.netBalance} kcal
• Protein: ${stats.avgProtein}g (${stats.proteinPerKg}g/kg)
• Adherence: ${stats.adherencePct}%
• Fluids: ${hydration.avgLiters} L/day`

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const activeDay = selectedDayIdx !== null && dailyRangeData[selectedDayIdx] ? dailyRangeData[selectedDayIdx] : null

  // Simulated Pacing
  const simulatedTarget = targetKcal + simDeltaKcal
  const simulatedNet = stats.avgKcal > 0 ? (stats.avgKcal + simDeltaKcal) - tdee : stats.netBalance + simDeltaKcal
  const simulatedWeeklyFatLossKg = Math.round((simulatedNet * 7 / 7700) * 10) / 10

  return (
    <div className="flex flex-col gap-4 pb-20">
      {/* 1. Header with Share Action */}
      <PageHeader
        title={isFa ? 'تحلیل تخصصی تغذیه' : 'Nutrition Analytics'}
        subtitle={isFa ? 'پایش عمیق تراز انرژی، درشت‌مغذی‌ها و سوخت تمرین' : 'In-depth energy balance, macro targets, and athletic fueling'}
        showBack={true}
        onBack={() => nav('/stats')}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="iconbtn"
              onClick={handleShareReport}
              aria-label={isFa ? 'اشتراک‌گذاری گزارش' : 'Share report'}
              title={isFa ? 'کپی گزارش برای مربی' : 'Share report'}
            >
              <Icon name={copied ? 'check' : 'share'} />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/diet-plan')}
              aria-label={isFa ? 'برنامه رژیم' : 'Diet Plan'}
              title={isFa ? 'تنظیم برنامه غذایی' : 'Diet Plan'}
            >
              <Icon name="apple" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/calories')}
              aria-label={isFa ? 'کالری‌شمار' : 'Calories'}
              title={isFa ? 'کالری‌شمار روزانه' : 'Calories'}
            >
              <Icon name="plus" />
            </button>
          </div>
        }
      />

      {/* 2. Timeframe Tags (7D, 14D, 30D, 90D) */}
      <div className="my-0.5">
        <Segmented
          className="seg-range"
          value={timeframe}
          onChange={val => {
            setTimeframe(val)
            setSelectedDayIdx(null)
          }}
          options={[
            { value: '7d', label: isFa ? '۷ روز اخیر' : '7 Days' },
            { value: '14d', label: isFa ? '۱۴ روز' : '14 Days' },
            { value: '30d', label: isFa ? '۳۰ روز' : '30 Days' },
            { value: '90d', label: isFa ? 'فصلی (۹۰ روز)' : '90 Days' },
          ]}
        />
      </div>

      {/* 3. Hero Energy Balance Card */}
      <div className="card card-spec card-stress p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <CardIcon name="gauge" tone="emerald" size="md" />
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'تراز انرژی و بودجه کالری' : 'Energy Balance & Budget'}
              </h3>
              <span className="text-xs text-[var(--label-2)]">
                {isFa
                  ? `میانگین عملکرد در بازه ${timeframe === '7d' ? '۷ روزه' : timeframe === '14d' ? '۱۴ روزه' : timeframe === '30d' ? 'یک‌ماهه' : 'سه‌ماهه'}`
                  : `Performance over ${timeframe}`}
              </span>
            </div>
          </div>

          <div className={`px-2.5 py-1 rounded-xl text-xs font-black ${stats.adherencePct >= 70 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : stats.adherencePct >= 40 ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'}`}>
            {isFa ? `${toPersianDigits(stats.adherencePct)}٪ پایبندی` : `${stats.adherencePct}% adherence`}
          </div>
        </div>

        {/* Big Metric Display */}
        <div className="flex items-baseline justify-between py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
          <div>
            <span className="text-3xl font-black text-[var(--label)] tracking-tight">
              {hasData ? (isFa ? toPersianDigits(fmtNum(stats.avgKcal)) : fmtNum(stats.avgKcal)) : '–'}
            </span>
            <span className="text-xs text-[var(--label-3)] font-semibold ms-1.5">
              / {isFa ? toPersianDigits(fmtNum(targetKcal)) : fmtNum(targetKcal)} {isFa ? 'کالری میانگین' : 'kcal/day'}
            </span>
          </div>

          <div className="text-end">
            <div
              className="text-lg font-black"
              style={{ color: stats.netBalance < -150 ? '#3B82F6' : stats.netBalance > 150 ? '#8B5CF6' : '#10B981' }}
            >
              {hasData
                ? (stats.netBalance > 0 ? '+' : '') + (isFa ? toPersianDigits(fmtNum(stats.netBalance)) : fmtNum(stats.netBalance)) + ' kcal'
                : '–'}
            </div>
            <div className="text-[11px] font-bold text-[var(--label-2)]">
              {stats.netBalance == null
                ? '--'
                : stats.netBalance < -150
                ? (isFa ? `کسری (~${toPersianDigits(Math.abs(stats.fatChangeKg))}kg چربی)` : `Deficit (~${Math.abs(stats.fatChangeKg)}kg fat)`)
                : stats.netBalance > 150
                ? (isFa ? `مازاد (~${toPersianDigits(stats.fatChangeKg)}kg وزن)` : `Surplus (~${stats.fatChangeKg}kg gain)`)
                : (isFa ? 'تثبیت دقیق وزن' : 'Maintenance')}
            </div>
          </div>
        </div>

        {/* 7-Day Day Strip (Visible in 7d Mode) */}
        {timeframe === '7d' && dailyRangeData.length === 7 && (
          <div className="pt-3">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2">
              <span>{isFa ? 'روزنگار هفته' : 'Week Strip'}</span>
              <span className="text-[10.5px] text-[var(--label-3)]">
                {isFa ? 'لمس برای مشاهده ماکروهای هر روز' : 'Tap day for macros'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {dailyRangeData.map((b, idx) => {
                const dayKcal = b.kcal || 0
                const isSelected = selectedDayIdx === idx
                const isWorkout = b.isWorkout
                const isOver = dayKcal > targetKcal + 100
                const isUnder = dayKcal > 0 && dayKcal < targetKcal - 100
                const isPerfect = dayKcal > 0 && !isOver && !isUnder
                const barFillPct = targetKcal > 0 ? Math.min(100, Math.round((dayKcal / (targetKcal * 1.25)) * 100)) : 0

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDayIdx(isSelected ? null : idx)}
                    className={`flex flex-col items-center py-2 px-1 rounded-xl transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--surface-3)] shadow-sm ring-1 ring-emerald-500'
                        : 'hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                      {b.shortLabel || idx + 1}
                    </span>

                    <div className="w-2 h-10 rounded-full bg-black/10 dark:bg-white/10 my-1.5 overflow-hidden flex flex-col justify-end">
                      <div
                        className="w-full rounded-full transition-all duration-300"
                        style={{
                          height: `${dayKcal > 0 ? Math.max(15, barFillPct) : 0}%`,
                          backgroundColor: isPerfect ? '#10B981' : isUnder ? '#3B82F6' : isOver ? '#F59E0B' : 'transparent',
                        }}
                      />
                    </div>

                    <span className="text-[9.5px] font-bold text-[var(--label-3)]">
                      {dayKcal > 0 ? (isFa ? toPersianDigits(Math.round(dayKcal / 100) * 100) : Math.round(dayKcal)) : '–'}
                    </span>

                    {isWorkout && (
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1" />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Selected Day Inline Drawer */}
            <AnimatePresence>
              {activeDay && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2.5 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-black text-[var(--label)]">
                      {activeDay.label}
                    </span>
                    <span className="text-[var(--label-2)]">
                      {isFa ? `${toPersianDigits(fmtNum(activeDay.kcal))} کالری` : `${fmtNum(activeDay.kcal)} kcal`}
                    </span>
                    {activeDay.isWorkout && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-orange-500/15 text-orange-600 dark:text-orange-400">
                        {isFa ? 'جلسه تمرین' : 'Workout'}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--label-3)] font-semibold">
                    {isFa
                      ? `${toPersianDigits(activeDay.protein)}g پ · ${toPersianDigits(activeDay.carbs)}g ک · ${toPersianDigits(activeDay.fat)}g چ`
                      : `${activeDay.protein}g P · ${activeDay.carbs}g C · ${activeDay.fat}g F`}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* 4. Advanced Interactive Analytics Chart Card */}
      <div className="card card-spec p-4">
        {/* Metric Selector Chips */}
        <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 mb-2 no-scrollbar">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setChartMetric('kcal')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'kcal'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'کالری و هدف' : 'Calories'}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('macros')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'macros'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'روند ماکروها' : 'Macros'}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('protein_kg')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'protein_kg'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'پروتئین/وزن' : 'Protein g/kg'}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('cumulative')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                chartMetric === 'cumulative'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
              }`}
            >
              {isFa ? 'کسری تجمعی' : 'Net Shift'}
            </button>
          </div>
        </div>

        {/* Legend Row */}
        <div className="flex items-center justify-between text-[11px] text-[var(--label-3)] font-semibold my-1.5">
          {chartMetric === 'macros' ? (
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>{isFa ? 'کربوهیدرات' : 'Carbs'}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{isFa ? 'پروتئین' : 'Protein'}</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>{isFa ? 'چربی' : 'Fat'}</span>
              </span>
            </div>
          ) : chartMetric === 'protein_kg' ? (
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 font-bold">{isFa ? 'دریافتی روزانه' : 'Intake'}</span>
              <span>·</span>
              <span className="text-amber-500">{isFa ? 'خط آستانه ۱.۶g/kg' : 'Target: 1.6 g/kg'}</span>
            </div>
          ) : chartMetric === 'cumulative' ? (
            <div className="flex items-center gap-2">
              <span className="text-purple-500 font-bold">{isFa ? 'تراز تجمعی کالری' : 'Cumulative Net'}</span>
              <span>·</span>
              <span>{isFa ? 'خط تراز صفر' : 'Baseline 0'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 font-bold">{isFa ? 'کالری روزانه' : 'Daily kcal'}</span>
              <span>·</span>
              <span className="text-amber-500">{isFa ? `هدف: ${toPersianDigits(fmtNum(targetKcal))}` : `Goal: ${fmtNum(targetKcal)}`}</span>
            </div>
          )}

          <span>{isFa ? `بازه ${dailyRangeData.length} روزه` : `${dailyRangeData.length} days`}</span>
        </div>

        {/* Dynamic Chart */}
        <div className="chart mt-1">
          <LineChart
            points={chartConfig.points}
            series={chartConfig.series}
            goal={chartConfig.goal}
            unit={chartConfig.unit}
            color={chartConfig.color}
            h={125}
          />
        </div>
      </div>

      {/* 5. Meal Distribution & Chrononutrition */}
      {mealDistribution && (
        <div className="card card-spec p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <CardIcon name="apple" tone="orange" size="md" />
              <div>
                <h3 className="text-base font-black text-[var(--label)] m-0">
                  {isFa ? 'توزیع انرژی در وعده‌های روزانه' : 'Meal Energy Distribution'}
                </h3>
                <span className="text-xs text-[var(--label-2)]">
                  {isFa ? 'سهم کالری و پروتئین در صبحانه، ناهار، شام و میان‌وعده' : 'Calorie and protein pacing throughout the day'}
                </span>
              </div>
            </div>

            <span className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold ${mealDistribution.mpsOptimized ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
              {mealDistribution.mpsOptimized
                ? (isFa ? 'توزیع آنابولیک بهینه' : 'MPS Optimized')
                : (isFa ? 'تمرکز در یک وعده' : 'Unbalanced')}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 py-2">
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'صبحانه' : 'Breakfast'}</span>
              <span className="text-sm font-black text-[var(--label)] mt-0.5">
                {isFa ? toPersianDigits(mealDistribution.breakfast.kcal) : mealDistribution.breakfast.kcal}
                <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
              </span>
              <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
                {isFa ? `${toPersianDigits(mealDistribution.breakfast.pct)}٪` : `${mealDistribution.breakfast.pct}%`}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'ناهار' : 'Lunch'}</span>
              <span className="text-sm font-black text-[var(--label)] mt-0.5">
                {isFa ? toPersianDigits(mealDistribution.lunch.kcal) : mealDistribution.lunch.kcal}
                <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
              </span>
              <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
                {isFa ? `${toPersianDigits(mealDistribution.lunch.pct)}٪` : `${mealDistribution.lunch.pct}%`}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'شام' : 'Dinner'}</span>
              <span className="text-sm font-black text-[var(--label)] mt-0.5">
                {isFa ? toPersianDigits(mealDistribution.dinner.kcal) : mealDistribution.dinner.kcal}
                <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
              </span>
              <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
                {isFa ? `${toPersianDigits(mealDistribution.dinner.pct)}٪` : `${mealDistribution.dinner.pct}%`}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'میان‌وعده' : 'Snacks'}</span>
              <span className="text-sm font-black text-[var(--label)] mt-0.5">
                {isFa ? toPersianDigits(mealDistribution.snack.kcal) : mealDistribution.snack.kcal}
                <span className="text-[10px] text-[var(--label-3)] font-normal ms-0.5">kcal</span>
              </span>
              <span className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
                {isFa ? `${toPersianDigits(mealDistribution.snack.pct)}٪` : `${mealDistribution.snack.pct}%`}
              </span>
            </div>
          </div>

          <div className="h-2 rounded-full overflow-hidden flex w-full bg-black/10 dark:bg-white/10 mt-1">
            <div style={{ width: `${mealDistribution.breakfast.pct}%`, backgroundColor: '#F59E0B' }} title="Breakfast" />
            <div style={{ width: `${mealDistribution.lunch.pct}%`, backgroundColor: '#10B981' }} title="Lunch" />
            <div style={{ width: `${mealDistribution.dinner.pct}%`, backgroundColor: '#3B82F6' }} title="Dinner" />
            <div style={{ width: `${mealDistribution.snack.pct}%`, backgroundColor: '#8B5CF6' }} title="Snacks" />
          </div>
        </div>
      )}

      {/* 6. Macronutrient Precision Card */}
      <div className="card card-spec p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <CardIcon name="dumbbell" tone="blue" size="md" />
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'درشت‌مغذی‌ها و هایپرتروفی' : 'Macronutrient Precision'}
              </h3>
              <span className="text-xs text-[var(--label-2)]">
                {isFa ? 'تفکیک دقیق پروتئین، کربوهیدرات و چربی بر اساس وزن بدن' : 'Targeted macros calibrated to your bodyweight'}
              </span>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-xl text-xs font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            {stats.proteinPerKg >= 1.6
              ? (isFa ? 'آنابولیک بهینه' : 'Optimal Anabolic')
              : (isFa ? 'زیر هدف' : 'Below Target')}
          </span>
        </div>

        <div className="flex items-baseline justify-between py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
          <div>
            <span className="text-2xl font-black text-[var(--label)]">
              {isFa ? `${toPersianDigits(stats.proteinPerKg)} g/kg` : `${stats.proteinPerKg} g/kg`}
            </span>
            <span className="text-xs text-[var(--label-3)] ms-2">
              {isFa ? `(هدف بهینه: ۱.۶ - ۲.۲)` : `(Goal: 1.6 - 2.2)`}
            </span>
          </div>
          <div className="text-xs font-black text-[var(--label-1)]">
            {isFa ? `${toPersianDigits(stats.avgProtein)}g / ${toPersianDigits(targetProtein)}g` : `${stats.avgProtein}g / ${targetProtein}g`}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 mt-3">
          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1.5 text-blue-500">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                {isFa ? 'کربوهیدرات (سوخت گلیکوژن)' : 'Carbohydrates'}
              </span>
              <span className="text-[var(--label-2)]">
                {isFa ? `${toPersianDigits(stats.avgCarbs)}g / ${toPersianDigits(targetCarbs)}g` : `${stats.avgCarbs}g / ${targetCarbs}g`}
                <span className="text-[10px] text-[var(--label-3)] ms-1">({stats.carbPct}%)</span>
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, targetCarbs > 0 ? (stats.avgCarbs / targetCarbs) * 100 : 50)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1.5 text-emerald-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {isFa ? 'پروتئین (ترمیم عضلانی)' : 'Protein'}
              </span>
              <span className="text-[var(--label-2)]">
                {isFa ? `${toPersianDigits(stats.avgProtein)}g / ${toPersianDigits(targetProtein)}g` : `${stats.avgProtein}g / ${targetProtein}g`}
                <span className="text-[10px] text-[var(--label-3)] ms-1">({stats.proteinPct}%)</span>
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, targetProtein > 0 ? (stats.avgProtein / targetProtein) * 100 : 50)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1.5 text-amber-500">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                {isFa ? 'چربی سالم (هورمونی)' : 'Healthy Fats'}
              </span>
              <span className="text-[var(--label-2)]">
                {isFa ? `${toPersianDigits(stats.avgFat)}g / ${toPersianDigits(targetFat)}g` : `${stats.avgFat}g / ${targetFat}g`}
                <span className="text-[10px] text-[var(--label-3)] ms-1">({stats.fatPct}%)</span>
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, targetFat > 0 ? (stats.avgFat / targetFat) * 100 : 50)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-3.5">
          <div className="h-2 rounded-full overflow-hidden flex w-full bg-black/10 dark:bg-white/10">
            <div style={{ width: `${stats.carbPct}%`, backgroundColor: '#3B82F6' }} />
            <div style={{ width: `${stats.proteinPct}%`, backgroundColor: '#10B981' }} />
            <div style={{ width: `${stats.fatPct}%`, backgroundColor: '#F59E0B' }} />
          </div>
        </div>
      </div>

      {/* 7. Food Diversity, Fiber & Nutritional Quality Radar */}
      <div className="card card-spec p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <CardIcon name="sparkles" tone="purple" size="md" />
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'تنوع غذایی و غنای میکروبیوم' : 'Food Diversity & Quality'}
              </h3>
              <span className="text-xs text-[var(--label-2)]">
                {isFa ? 'پایش تنوع ۵ گروه اصلی غذایی و دریافت فیبر' : 'Diversity score across 5 primary food groups'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-black bg-purple-500/15 text-purple-600 dark:text-purple-400">
            <span>{toPersianDigits(foodDiversity.score)}/۱۰</span>
            <span className="text-[10px] font-normal">{isFa ? 'امتیاز' : 'Score'}</span>
          </div>
        </div>

        {/* Top Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
          <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]">
            <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'پوشش گروه‌ها' : 'Groups Covered'}</span>
            <div className="text-lg font-black text-[var(--label)] mt-0.5">
              {toPersianDigits(foodDiversity.activeGroupsCount)} / {toPersianDigits(foodDiversity.totalGroups)}
            </div>
            <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'گروه غذایی فعال' : 'Active food groups'}</span>
          </div>

          <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]">
            <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'غذاهای مجزا' : 'Unique Foods'}</span>
            <div className="text-lg font-black text-[var(--label)] mt-0.5">
              {toPersianDigits(foodDiversity.uniqueCount)}
            </div>
            <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'منبع غذایی مختلف' : 'Distinct food sources'}</span>
          </div>

          <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'میانگین فیبر روزانه' : 'Avg Daily Fiber'}</span>
            <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
              {toPersianDigits(foodDiversity.avgDailyFiber)} g
            </div>
            <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'هدف بهینه: ۲۵-۳۵g' : 'Optimal: 25-35g'}</span>
          </div>
        </div>

        {/* 5-Group Pills */}
        <div className="mt-3">
          <div className="text-xs font-bold text-[var(--label-2)] mb-2">
            {isFa ? 'پوشش سبد غذایی در این بازه:' : 'Food basket coverage:'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {Object.entries(foodDiversity.groups).map(([key, grp]) => {
              const active = grp.count > 0
              return (
                <div
                  key={key}
                  className={`p-2 rounded-xl border flex items-center gap-2 text-xs transition-colors ${
                    active
                      ? 'bg-purple-500/[0.06] border-purple-500/20 text-[var(--label)]'
                      : 'bg-black/[0.02] dark:bg-white/[0.02] border-transparent text-[var(--label-3)] opacity-60'
                  }`}
                >
                  <span className="text-base">{grp.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold truncate text-[11px]">{isFa ? grp.labelFa : key}</div>
                    <div className="text-[9.5px] opacity-75">
                      {active ? (isFa ? `${toPersianDigits(grp.count)} ثبت` : `${grp.count} logs`) : (isFa ? 'بدون ثبت' : 'No logs')}
                    </div>
                  </div>
                  {active && <span className="text-emerald-500 font-black text-xs">✓</span>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Status Insight Banner */}
        <div className="mt-3 p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/15 text-[11.5px] leading-relaxed text-purple-900 dark:text-purple-200 font-medium">
          💡 {isFa ? foodDiversity.statusFa : foodDiversity.statusEn}
        </div>
      </div>

      {/* 8. Adaptive Metabolism & Weight Correlation */}
      {weightCorrelation && (
        <div className="card card-spec p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <CardIcon name="scale" tone="purple" size="md" />
              <div>
                <h3 className="text-base font-black text-[var(--label)] m-0">
                  {isFa ? 'همبستگی کالری با وزن و TDEE تطبیقی' : 'Adaptive TDEE & Weight Drift'}
                </h3>
                <span className="text-xs text-[var(--label-2)]">
                  {isFa ? `برآورد سرعت واقعی متابولیسم بر اساس تغییر وزن در ${toPersianDigits(weightCorrelation.daysElapsed)} روز اخیر` : `Empirical expenditure over last ${weightCorrelation.daysElapsed} days`}
                </span>
              </div>
            </div>

            <span className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold ${weightCorrelation.isMetabolismHealthy ? 'bg-emerald-500/15 text-emerald-600' : 'bg-blue-500/15 text-blue-600'}`}>
              {weightCorrelation.isMetabolismHealthy ? (isFa ? 'متابولیسم پایدار' : 'Healthy') : (isFa ? 'تطبیق متابولیک' : 'Adapted')}
            </span>
          </div>

          <div className="flex items-baseline justify-between py-2 border-b border-black/[0.04] dark:border-white/[0.05]">
            <div>
              <span className="text-2xl font-black text-[var(--label)]">
                {isFa ? toPersianDigits(fmtNum(weightCorrelation.empiricalTDEE)) : fmtNum(weightCorrelation.empiricalTDEE)}
              </span>
              <span className="text-xs text-[var(--label-3)] ms-1.5 font-semibold">
                {isFa ? 'کالری مصرف واقعی/روز' : 'empirical TDEE'}
              </span>
            </div>

            <div className="text-end">
              <span className="text-sm font-bold text-[var(--label)]">
                {weightCorrelation.actualDeltaKg > 0 ? `+${weightCorrelation.actualDeltaKg}` : weightCorrelation.actualDeltaKg} kg
              </span>
              <span className="text-[11px] text-[var(--label-3)] ms-1">
                {isFa ? 'تغییر وزن وزن‌کشی' : 'scale delta'}
              </span>
            </div>
          </div>

          <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed mt-2.5">
            {isFa
              ? `TDEE تجربی شما بر مبنای دریافت واقعی و نوسان ترازو حدود ${toPersianDigits(fmtNum(weightCorrelation.empiricalTDEE))} کالری است (${weightCorrelation.tdeeDelta >= 0 ? `${toPersianDigits(weightCorrelation.tdeeDelta)}+ بالاتر از فرمول` : `${toPersianDigits(Math.abs(weightCorrelation.tdeeDelta))} کمتر از فرمول`}).`
              : `Your empirical TDEE is ~${fmtNum(weightCorrelation.empiricalTDEE)} kcal based on scale weight drift.`}
          </div>
        </div>
      )}

      {/* 8. Athletic Fueling: Workout vs Rest Days */}
      <div className="card card-spec p-4">
        <div className="flex items-center gap-2.5 mb-3">
          <CardIcon name="flame" tone="orange" size="md" />
          <div>
            <h3 className="text-base font-black text-[var(--label)] m-0">
              {isFa ? 'سوخت‌رسانی تمرین در برابر استراحت' : 'Training vs Rest Fueling'}
            </h3>
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? 'تأمین کربوهیدرات در روزهای تمرین سنگین' : 'Comparing nutrition on workout days vs rest days'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 py-1">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-orange-600 dark:text-orange-400">
              {isFa ? 'روزهای تمرین' : 'Workout Days'} ({isFa ? toPersianDigits(workoutFueling.workoutCount) : workoutFueling.workoutCount})
            </span>
            <span className="text-lg font-black text-[var(--label)] mt-0.5">
              {workoutFueling.workoutAvgKcal != null ? `${toPersianDigits(fmtNum(workoutFueling.workoutAvgKcal))} kcal` : '–'}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {workoutFueling.workoutAvgCarbs != null ? `${toPersianDigits(workoutFueling.workoutAvgCarbs)}g کربوهیدرات` : '–'}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {isFa ? 'روزهای ریکاوری' : 'Rest Days'} ({isFa ? toPersianDigits(workoutFueling.restCount) : workoutFueling.restCount})
            </span>
            <span className="text-lg font-black text-[var(--label)] mt-0.5">
              {workoutFueling.restAvgKcal != null ? `${toPersianDigits(fmtNum(workoutFueling.restAvgKcal))} kcal` : '–'}
            </span>
            <span className="text-[11px] text-[var(--label-3)]">
              {workoutFueling.restAvgCarbs != null ? `${toPersianDigits(workoutFueling.restAvgCarbs)}g کربوهیدرات` : '–'}
            </span>
          </div>
        </div>
      </div>

      {/* 9. Hydration & Water Tracker Card (Synced with TodayView) */}
      <WaterTrackerCard
        S={S}
        today={todayISO()}
        avgLiters={hydration.avgLiters}
        timeframeLabel={
          timeframe === '7d'
            ? (isFa ? '۷ روزه' : '7d')
            : timeframe === '14d'
            ? (isFa ? '۱۴ روزه' : '14d')
            : timeframe === '30d'
            ? (isFa ? '۳۰ روزه' : '30d')
            : (isFa ? 'فصلی' : 'Season')
        }
        className="card card-spec blue"
        style={{ marginBottom: 0 }}
      />

      {/* 10. Interactive Pacing Simulator */}
      <div className="card card-spec p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon name="bolt" style={{ color: 'var(--accent, #3B82F6)' }} />
            <h3 className="text-sm font-black text-[var(--label)] m-0">
              {isFa ? 'شبیه‌ساز تغییر کسری و پیش‌بینی چربی‌سوزی' : 'Deficit & Fat Pacing Simulator'}
            </h3>
          </div>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="text-xs font-semibold text-[var(--label-2)]">
            {isFa ? 'تنظیم شبیه‌سازی بودجه روزانه:' : 'Simulate daily budget shift:'}
          </div>
          <div className="flex items-center gap-1">
            {[-300, 0, 300].map(delta => (
              <button
                key={delta}
                type="button"
                onClick={() => setSimDeltaKcal(delta)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                  simDeltaKcal === delta
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {delta === 0 ? (isFa ? 'فعلی' : 'Current') : delta > 0 ? `+${delta}` : delta}
              </button>
            ))}
          </div>
        </div>

        <div className="text-[11.5px] text-[var(--label-2)] pt-1 border-t border-black/[0.04] dark:border-white/[0.05]">
          {isFa
            ? `با بودجه ${toPersianDigits(fmtNum(simulatedTarget))} کالری، روند هفتگی شما حدود ${simulatedWeeklyFatLossKg <= 0 ? `${toPersianDigits(Math.abs(simulatedWeeklyFatLossKg))}kg چربی‌سوزی` : `${toPersianDigits(simulatedWeeklyFatLossKg)}kg افزایش وزن`} خواهد بود.`
            : `With ${fmtNum(simulatedTarget)} kcal, estimated weekly shift is ~${Math.abs(simulatedWeeklyFatLossKg)}kg.`}
        </div>
      </div>

      {/* 11. Actionable AI Coach Card */}
      <div className="card-spec-insight p-4 rounded-2xl">
        <Icon name="sparkles" style={{ fontSize: 16, color: 'var(--accent, #3B82F6)', flexShrink: 0, marginTop: 2 }} />
        <div className="flex flex-col gap-1 text-xs leading-relaxed text-[var(--label-2)]">
          <div className="font-bold text-[var(--label-1)] text-sm">
            {isFa ? 'بینش هوشمند مربی تغذیه' : 'Smart Nutrition Coach Advice'}
          </div>
          <div>
            {!hasData
              ? (isFa
                  ? 'با ثبت وعده‌ها در کالری‌شمار، سیستم تراز متابولیک و نحوه سوخت‌رسانی عضلانی شما را تحلیل می‌کند.'
                  : 'Start logging your meals to unlock actionable metabolic and macro coaching insights.')
              : stats.proteinPerKg < 1.6
              ? (isFa
                  ? `دریافت پروتئین شما (${toPersianDigits(stats.proteinPerKg)}g/kg) کمتر از هدف هایپرتروفی است. برای حفظ عضلات حین ریکاوری، افزایش پروتئین بعد از تمرین پیشنهاد می‌شود.`
                  : `Protein intake (${stats.proteinPerKg}g/kg) is below optimal muscle-building targets. Consider adding protein post-workout.`)
              : stats.netBalance < -600
              ? (isFa
                  ? `کسری کالری روزانه بیش از ۶۰۰ کالری است؛ کسری‌های خیلی سنگین می‌توانند ریکاوری را مختل کنند. کالری را به تدریج تعدیل کنید.`
                  : `Large daily deficit (>600 kcal) detected. Watch out for potential fatigue or strength loss.`)
              : (isFa
                  ? `تعادل درشت‌مغذی‌ها و ریتم مصرفی شما پایدار و عالی است. دریافت پروتئین کافی عضلات را در وضعیت آنابولیک نگه می‌دارد.`
                  : `Your nutrition habits and protein targets are on point. Keep up the high consistency.`)}
          </div>
        </div>
      </div>
    </div>
  )
}
