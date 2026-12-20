import { t } from '@shared/lib/i18n/i18n-core.js'
import { healthRecordDate } from '../../model/provider-records.js'
import { estimateMobilityFromSteps } from '../../platform/phone-activity.js'

const known = (value) =>
  value != null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0
const positive = (value) => known(value) && Number(value) > 0
const timestamp = (value) => Number(value) || Date.parse(value || '') || 0

export function energyGoal(S) {
  return Number([S?.goals?.activity?.calories, S?.goals?.activeCalories].find(positive) || 800)
}

export function energyWeek(end) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(end + 'T12:00:00')
    day.setDate(day.getDate() - 6 + index)
    return healthRecordDate(day.getTime())
  })
}

export function loggedActivity(S, date) {
  const rows = []
  const seen = new Set()
  for (const key of ['workouts', 'sessions', 'activities']) {
    if (!Array.isArray(S?.[key])) continue
    for (const w of S[key]) {
      if (
        !w ||
        w.completed === false ||
        w.deleted ||
        w._deleted ||
        w.status === 'planned' ||
        w.status === 'cancelled'
      )
        continue
      const start = timestamp(w.start ?? w.startedAt)
      const end = timestamp(w.end ?? w.endedAt ?? w.completedAt ?? w.at)
      const day =
        w.d ||
        (typeof w.date === 'string' ? w.date.slice(0, 10) : null) ||
        healthRecordDate(start || end)
      if (day !== date) continue
      const ids = [w.id, w._wid, w.workoutId].filter((v) => v != null).map(String)
      if (ids.some((id) => seen.has(id))) continue
      ids.forEach((id) => seen.add(id))
      const elapsed = end > start && start ? (end - start) / 60000 : null
      const duration = [
        elapsed,
        w.durationMin,
        w.durationMinutes,
        w.minutes,
        w.durationSec / 60,
        w.telemetry?.durationSeconds / 60,
        w.duration,
      ].find((v) => positive(v) && v <= 1440)
      const minutes = duration ? Math.round(duration) : null
      const logged = [w.netActiveKcal, w.activeCalories, w.kcal, w.calories, w.telemetry?.calories].find(
        positive
      )
      // Same duration fallback as the calorie counter, only when there is a logged duration.
      const kcal =
        logged != null ? Math.round(Number(logged)) : minutes ? Math.round(minutes * 6.5) : null
      rows.push({
        name: w.name || w.title || w.routineName || w.entries?.[0]?.name,
        time: start || end,
        minutes,
        kcal,
        estimated: logged == null && kcal != null,
        report: key === 'workouts' ? w.id ?? w._wid ?? w.start : null,
        imported: w.telemetry?.manufacturer || null,
      })
    }
  }
  return rows.sort((a, b) => b.time - a.time)
}

export function resolveEnergyDay({
  date,
  S,
  device,
  synced,
  phoneSteps,
  rows = loggedActivity(S, date),
}) {
  const workouts = rows.some((r) => r.kcal != null)
    ? rows.reduce((sum, row) => sum + (row.kcal || 0), 0)
    : null
  const measured =
    [device, synced].find((item) => positive(item?.activeCalories)) ??
    [device, synced].find((item) => known(item?.activeCalories))
  const stepCounts = [device?.steps, synced?.steps, phoneSteps]
  const steps = stepCounts.find(positive) ?? stepCounts.find(known)
  const stepBurn = positive(steps) ? estimateMobilityFromSteps(steps, S).activeCalories : null
  // Day aggregates contain no workout IDs or times. Do not add overlapping sources.
  const sensor = measured ? Math.round(Number(measured.activeCalories)) : null
  const fallback =
    workouts != null && workouts >= (stepBurn ?? 0) ? 'app' : stepBurn != null ? 'steps' : null
  const source =
    sensor != null && (sensor > 0 || !fallback) ? (measured === device ? 'device' : 'synced') : fallback
  const active = source === 'app' ? workouts : source === 'steps' ? stepBurn : sensor
  // Legacy HealthKit records sometimes echoed active kcal as the total.
  const totalRow = [device, synced].find(
    (item) =>
      positive(item?.totalCalories) &&
      item.totalCalories > Math.max(active ?? 0, item.activeCalories ?? 0)
  )
  const total = totalRow ? Math.round(Number(totalRow.totalCalories)) : null
  const rest = totalRow && totalRow === measured && sensor === active ? total - active : null
  return {
    date,
    rows,
    source,
    provider: device?.provider,
    active,
    total,
    rest,
    workouts,
    steps,
    stepBurn,
    sensor,
    goal: energyGoal(S),
    estimated: source === 'steps' || (source === 'app' && rows.some((r) => r.estimated)),
  }
}

export function sampleEnergyDay(date, today, isFa) {
  const days = Math.round((Date.parse(today) - Date.parse(date)) / 86400000)
  const index = ((days % 7) + 7) % 7
  const active = [640, 520, 840, 415, 725, 890, 480][index]
  const rest = [1750, 1730, 1710, 1740, 1755, 1720, 1745][index]
  const workout = Math.round(active * 0.46)
  const walk = Math.round(active * 0.17)
  const rows = [
    {
      name: t("Upper-body strength"),
      time: Date.parse(date + 'T10:15:00'),
      minutes: 45,
      kcal: workout,
      estimated: true,
    },
    {
      name: t("Brisk walk"),
      time: Date.parse(date + 'T07:30:00'),
      minutes: 24,
      kcal: walk,
    },
  ]
  return resolveEnergyDay({
    date,
    rows,
    device: {
      provider: 'health-connect',
      activeCalories: active,
      totalCalories: active + rest,
      steps: 8420 - index * 393,
    },
  })
}
