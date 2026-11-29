import { fetchHealthSummary } from '@domains/health/platform/health-api.js'
import { getProviderStatus, loadHealthConfig, readProviderAggregates } from '@domains/health/platform/health-provider.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import { fmtDate, fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { AI_SHORTCUTS } from './assistant-prompt-bank.js'

const prompt = AI_SHORTCUTS.find(item => item.id === 'calorie_report').prompt
const knownCalories = value => Number.isFinite(value) && value >= 0
const kcal = value => `${fmtNum(Math.round(value))} کیلوکالری`

export async function answerCalorieReport(message, state, signal) {
  if (String(message || '').trim() !== prompt) return null
  const date = todayISO()
  const startTime = new Date(`${date}T00:00:00`).getTime()
  const endTime = Date.now()
  const meals = state?.calories?.days?.[date] || {}
  const foods = Object.fromEntries(['breakfast', 'lunch', 'dinner', 'snack'].map(slot => [
    slot, (meals[slot] || []).filter(item => item?.consumed !== false && knownCalories(item?.kcal)),
  ]))
  const intake = Object.values(foods).some(items => items.length) ? calculateDayTotals(foods).kcal : null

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
  const source = value => knownCalories(device?.[value]) ? 'دستگاه متصل' : 'دادهٔ همگام‌شدهٔ سلامت'
  const lines = [
    intake == null ? '• ورودی: غذای مصرف‌شده با کالری مشخص ثبت نشده است.' : `• ورودی ثبت‌شده در بیوپاد: ${kcal(intake)}`,
    total == null ? '• خروجی کل: داده‌ای برای امروز در دسترس نیست.' : `• خروجی کل (${source('totalCalories')}): ${kcal(total)}`,
  ]
  if (active != null) lines.push(`• کالری فعالیت (${source('activeCalories')}): ${kcal(active)}`)
  if (intake != null && total != null) {
    lines.push(`• اختلاف ثبت‌شده (ورودی منهای خروجی تا این لحظه): ${kcal(intake - total)}`)
  }
  return {
    provider: 'health-data', isLiveLlm: false, exercises: [], metrics: [], suggestions: [],
    reply: `گزارش کالری امروز · ${fmtDate(date, true, true)}\n\n${lines.join('\n')}`,
  }
}
