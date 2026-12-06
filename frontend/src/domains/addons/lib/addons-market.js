import { ADDON_GROUPS } from './addons-data.js'

/**
 * Market display order.
 *
 * Shelves go from the modules that pay off with just a phone in hand to the
 * sensor shelf, which only works once a band is connected.
 */
export const ADDON_GROUP_ORDER = ['nutrition', 'sleep', 'body', 'aiLifestyle', 'health']

/**
 * Curated discovery order — what a newcomer should try first.
 *
 * The always-on basics sink below the opt-in modules: an inactive module is the
 * one a visitor can still activate, so it deserves the top of the list.
 */
export const ADDON_PRIORITY = [
  'water_hydration',
  'sleep_recovery',
  'solar_lotion',
  'caffeine_window',
  'fasting_protocol',
  'ai_coach',
  'challenges_gamification',
  'gym_membership',
  'calorie_counter',
  'diet_regimen',
  'protein_nutrition',
  'nutrition_analytics',
  'glp1_companion',
  'structural_balance',
  'body_measurements',
  'weight_trend',
  'progress_photos',
  'health_vitals_heart',
  'health_sleep_telemetry',
  'health_hrv_recovery',
  'daily_journal',
  'health_steps_activity',
  'health_blood_oxygen',
  'health_skin_temperature',
  'health_menstrual_cycle',
]

const PRIORITY_INDEX = new Map(ADDON_PRIORITY.map((id, index) => [id, index]))

export function marketRank(addonOrId) {
  const id = typeof addonOrId === 'string' ? addonOrId : addonOrId?.id
  const rank = PRIORITY_INDEX.get(id)
  return rank == null ? ADDON_PRIORITY.length : rank
}

export function sortAddonsForMarket(list, sort = 'priority') {
  const items = [...list]
  if (sort === 'popular') {
    return items.sort(
      (a, b) => (Number(b.installs) || 0) - (Number(a.installs) || 0) || marketRank(a) - marketRank(b)
    )
  }
  if (sort === 'rating') {
    return items.sort(
      (a, b) =>
        (Number(b.rating) || 0) - (Number(a.rating) || 0) ||
        (Number(b.installs) || 0) - (Number(a.installs) || 0)
    )
  }
  return items.sort((a, b) => marketRank(a) - marketRank(b))
}

export function sortGroupsForMarket(groups = Object.keys(ADDON_GROUPS)) {
  const rank = groupId => {
    const index = ADDON_GROUP_ORDER.indexOf(groupId)
    return index === -1 ? ADDON_GROUP_ORDER.length : index
  }
  return [...groups].sort((a, b) => rank(a) - rank(b))
}
