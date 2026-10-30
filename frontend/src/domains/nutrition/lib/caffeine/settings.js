// Store-free resolution of the effective caffeine settings: defaults ← recovery
// goals ← the user's own saved settings, in that order.

import { DEFAULT_CAFFEINE_SETTINGS } from './caffeine.js'

export function resolveCaffeineSettings(caffeineSettings, recoveryGoals = {}) {
  const base = { ...DEFAULT_CAFFEINE_SETTINGS }
  if (recoveryGoals.maxCaffeineMg) {
    base.dailyGoal = Number(recoveryGoals.maxCaffeineMg)
  }
  if (recoveryGoals.caffeineCutoffHoursBeforeSleep) {
    base.bufferHours = Number(recoveryGoals.caffeineCutoffHoursBeforeSleep)
  }
  if (recoveryGoals.targetBedTime) {
    const parts = String(recoveryGoals.targetBedTime).split(':').map(Number)
    if (Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      base.bedtime = parts[0] * 60 + parts[1]
    }
  }
  return { ...base, ...(caffeineSettings || {}) }
}
