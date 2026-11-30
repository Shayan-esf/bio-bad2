/**
 * Domain model for Diet U-Turn (دور برگردان)
 * Tracking dietary deviations (cheat items) and scheduling compensatory recovery recommendations.
 */

export function createUTurnLog({
  foodName = '',
  caloriesPerUnit = 0,
  units = 1,
  isManual = false,
  note = '',
  date = null,
  timestamp = null,
}) {
  const safeUnits = Number(units) > 0 ? Number(units) : 1
  const safeCaloriesPerUnit = Math.max(0, Math.round(Number(caloriesPerUnit) || 0))
  const totalCalories = Math.round(safeCaloriesPerUnit * safeUnits)
  const now = new Date()
  const nowTs = timestamp || now.getTime()
  const logDate = date || now.toISOString().split('T')[0]

  return {
    id: `uturn_${nowTs}_${Math.random().toString(36).slice(2, 7)}`,
    foodName: String(foodName).trim() || 'خوراکی ثبت‌شده',
    caloriesPerUnit: safeCaloriesPerUnit,
    units: safeUnits,
    totalCalories,
    isManual: Boolean(isManual),
    note: String(note || '').trim(),
    date: logDate,
    timestamp: nowTs,
    status: 'scheduled_8am',
    timeStr: formatTimeFa(nowTs),
  }
}

export function computeTodayUTurnStats(logs, targetDate = null) {
  const effectiveDate = targetDate || new Date().toISOString().split('T')[0]
  if (!Array.isArray(logs) || logs.length === 0) {
    return {
      count: 0,
      totalCalories: 0,
      todayLogs: [],
    }
  }

  const todayLogs = logs.filter(item => item && item.date === effectiveDate)
  const totalCalories = todayLogs.reduce((sum, item) => sum + (Number(item.totalCalories) || 0), 0)

  return {
    count: todayLogs.length,
    totalCalories: Math.round(totalCalories),
    todayLogs,
  }
}

export function generateCompensatoryAdvice(log) {
  if (!log) return ''
  const cals = Number(log.totalCalories) || 0
  const food = log.foodName || 'وعده پرکالری'

  if (cals > 800) {
    return `توصیه جبرانی برای ${food} (${cals} کالری): فردا راس ساعت ۸:۰۰ صبح برنامه کاهش کربوهیدرات و افزایش فیبر + ۴۰ دقیقه پیاده‌روی ناشتا برای تنظیم حساسیت انسولینی برای شما فعال خواهد شد.`
  }
  if (cals > 400) {
    return `توصیه جبرانی برای ${food} (${cals} کالری): فردا راس ساعت ۸:۰۰ صبح استراتژی افزایش نوشیدن آب، تاخیر ۱ ساعته در وعده صبحانه و ۳۰ دقیقه تمرین سبک ارائه خواهد شد.`
  }
  return `توصیه جبرانی برای ${food} (${cals} کالری): اثر این تقلب اندک است. فردا راس ساعت ۸:۰۰ صبح با یک وعده صبحانه غنی از پروتئین و هیدراتاسیون مناسب به مدار رژیم بازخواهید گشت.`
}

export function formatTimeFa(timestamp) {
  if (!timestamp) return ''
  try {
    const d = new Date(timestamp)
    const hours = String(d.getHours()).padStart(2, '0')
    const mins = String(d.getMinutes()).padStart(2, '0')
    return `${hours}:${mins}`
  } catch {
    return ''
  }
}
