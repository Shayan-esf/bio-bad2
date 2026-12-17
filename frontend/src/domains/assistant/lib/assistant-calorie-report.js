import { fetchHealthSummary } from '@domains/health/platform/health-api.js'
import { getProviderStatus, loadHealthConfig, readProviderAggregates } from '@domains/health/platform/health-provider.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'
import { fmtDate, fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { AI_SHORTCUTS } from './assistant-prompt-bank.js'

const prompt = AI_SHORTCUTS.find(item => item.id === 'calorie_report').prompt
const mealPrompt = 'ریز کالری وعده‌های امروز را نشان بده'
const knownCalories = value => Number.isFinite(value) && value >= 0
const kcal = value => `${fmtNum(Math.round(value))} کیلوکالری`

export async function answerCalorieReport(message, state, signal) {
  const request = String(message || '').trim()
  if (request !== prompt && request !== mealPrompt) return null
  const date = todayISO()
  const startTime = new Date(`${date}T00:00:00`).getTime()
  const endTime = Date.now()
  const meals = state?.calories?.days?.[date] || {}
  const foods = Object.fromEntries(['breakfast', 'lunch', 'dinner', 'snack'].map(slot => [
    slot, (meals[slot] || []).filter(item => item?.consumed !== false && knownCalories(item?.kcal)),
  ]))
  const intake = Object.values(foods).some(items => items.length) ? calculateDayTotals(foods).kcal : null
  const base = { provider: 'health-data', isLiveLlm: false, exercises: [], metrics: [] }
  const foodAction = { label: 'باز کردن ثبت غذا', route: '/calories' }
  if (request === mealPrompt) {
    const labels = { breakfast: 'صبحانه', lunch: 'ناهار', dinner: 'شام', snack: 'میان‌وعده' }
    const rows = Object.entries(foods).map(([slot, items]) => `• ${labels[slot]}: ${items.length
      ? kcal(items.reduce((sum, item) => sum + item.kcal, 0)) : 'غذای مصرف‌شده‌ای با کالری مشخص ثبت نشده'}`)
    return { ...base, reply: `**کالری وعده‌های ثبت‌شدهٔ امروز**\n${rows.join('\n')}`, action: foodAction, suggestions: [prompt] }
  }

  const [status, config] = await Promise.all([
    getProviderStatus().catch(() => null),
    loadHealthConfig().catch(() => null),
  ])
  signal?.throwIfAborted()
  const device = config?.on && status?.status === 'available' && (status.readGranted ?? status.granted)
    ? await readProviderAggregates({ startTime, endTime }).catch(() => null) : null
  signal?.throwIfAborted()
  const synced = !knownCalories(device?.totalCalories)
    ? (await fetchHealthSummary({ fromDate: date, toDate: date, limit: 1 }))?.summaries?.find(row => row.date === date)
    : null
  signal?.throwIfAborted()

  // Older HealthKit summaries copied active calories into total when no total was available.
  const syncedTotal = synced?.totalCalories > (synced?.activeCalories ?? 0) ? synced.totalCalories : null
  const total = [device?.totalCalories, syncedTotal].find(knownCalories)
  const active = [device?.activeCalories, synced?.activeCalories].find(knownCalories)
  const todayWorkouts = (state?.workouts || []).filter(w => workoutDay(w) === date)
  const todayMetsBurn = todayWorkouts.reduce((acc, w) => {
    const b = estimateWorkoutBurnLocal(w, state)
    if (!b) return acc
    return { net: acc.net + b.netActiveKcal, gross: acc.gross + b.grossKcal }
  }, { net: 0, gross: 0 })
  const source = value => knownCalories(device?.[value]) ? 'دستگاه متصل' : 'دادهٔ همگام‌شدهٔ سلامت'
  const lines = [
    intake == null ? '• ورودی: غذای مصرف‌شده با کالری مشخص ثبت نشده است.' : `• ورودی ثبت‌شده در بیوپاد: ${kcal(intake)}`,
    total == null ? '• خروجی کل: داده‌ای برای امروز در دسترس نیست.' : `• خروجی کل (${source('totalCalories')}): ${kcal(total)}`,
  ]
  if (active != null) lines.push(`• کالری فعالیت (${source('activeCalories')}): ${kcal(active)}`)
  if (todayMetsBurn.net > 0) {
    lines.push(`• کالری خالص فعال تمرین امروز (METs بیوپاد): ${kcal(todayMetsBurn.net)} (کل تمرین: ${kcal(todayMetsBurn.gross)})`)
  }
  const insight = intake == null ? 'برای مقایسه، اول وعده‌های مصرف‌شدهٔ امروز را ثبت کن.'
    : total != null
      ? `اختلاف ثبت‌شده تا این لحظه (ورودی منهای خروجی) ${kcal(intake - total)} است.`
      : todayMetsBurn.net > 0
        ? `تا الان ${kcal(intake)} دریافت کرده و ${kcal(todayMetsBurn.net)} کالری خالص فعال در تمرین سوزانده‌ای (خالص دریافتی: ${kcal(Math.max(0, intake - todayMetsBurn.net))}).`
        : 'کالری غذاها ثبت شده، ولی برای مقایسه هنوز دادهٔ خروجی کل لازم است.'
  return {
    ...base,
    action: intake == null ? foodAction : total == null ? { label: 'باز کردن داده‌های سلامت', route: '/health' } : null,
    suggestions: intake == null ? [] : [mealPrompt],
    reply: `**گزارش کالری امروز · ${fmtDate(date, true, true)}**\n${insight}\n\n${lines.join('\n')}`,
  }
}
