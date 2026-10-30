// Pure analytics for the nutrition analytics screen: multi-day range aggregation,
// energy-balance stats, chart series, meal pacing, empirical TDEE, and food diversity.
// Store-free — the view's hook feeds state in and renders the results.

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'

// Multi-day comprehensive range aggregation
export function dailyRangeDataOf({ days, rangeDaysCount, tdee, targetKcal, bw, isFa, workoutDatesSet }) {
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
}

// Core range statistics
export function rangeStatsOf({ dailyRangeData, validDays, tdee, bw }) {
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
}

// Chart series and points configuration based on active chart metric
export function chartConfigFor(chartMetric, dailyRangeData, { targetKcal, isFa }) {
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
}

// Meal Distribution Breakdown
export function mealDistributionOf(dailyRangeData, days) {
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
}

// Weight Correlation & Empirical TDEE
export function weightCorrelationOf(bodyweight, { rangeDaysCount, avgKcal, tdee }) {
  const list = bodyweight || []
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
  const empiricalTDEE = avgKcal > 0 ? Math.round(avgKcal - dailyObservedShiftKcal) : tdee

  return {
    daysElapsed,
    actualDeltaKg,
    empiricalTDEE,
    tdeeDelta: empiricalTDEE - tdee,
    isMetabolismHealthy: Math.abs(empiricalTDEE - tdee) < 250,
  }
}

// Workout vs Rest Days Fueling
export function workoutFuelingOf(dailyRangeData) {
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
}

// Hydration average across dailyRangeData
export function hydrationAvgOf({ dailyRangeData, hydration, waterGlassesByDate }) {
  const waterMap = waterGlassesByDate || {}
  let sumMl = 0
  let count = 0
  for (const d of dailyRangeData) {
    const entry = hydration?.[d.dateIso]
    const ml = entry?.total != null ? Number(entry.total) : ((waterMap[d.dateIso] || 0) * 250)
    sumMl += ml
    count++
  }
  const avgMl = count > 0 ? Math.round(sumMl / count) : 0
  const avgLiters = Math.round((avgMl / 1000) * 10) / 10
  const avgGlasses = Math.round((avgMl / 250) * 10) / 10
  return { avgGlasses, avgLiters, avgMl }
}

// Food Diversity & Micronutrient Quality Analysis across dailyRangeData
export function foodDiversityOf(dailyRangeData, days) {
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
}

// Copy share report text
export function shareReportText({ isFa, timeframe, stats, targetKcal, hydration }) {
  return isFa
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
}

// Simulated Pacing
export function simulatedPacing({ avgKcal, netBalance, simDeltaKcal, targetKcal, tdee }) {
  const simulatedTarget = targetKcal + simDeltaKcal
  const simulatedNet = avgKcal > 0 ? (avgKcal + simDeltaKcal) - tdee : netBalance + simDeltaKcal
  const simulatedWeeklyFatLossKg = Math.round((simulatedNet * 7 / 7700) * 10) / 10
  return { simulatedTarget, simulatedNet, simulatedWeeklyFatLossKg }
}
