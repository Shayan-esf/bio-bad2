// Presenter / Demo Mode Configuration & Policy
//
// Lets the owner switch from their personal/admin environment into a clean,
// uncluttered "Lite Presentation Mode" with best-case sample data and zero
// admin/developer chrome — without touching or syncing real account data.

export const PRESENTER_DEMO_USER = {
  id: 'presenter_demo_athlete',
  name: 'آرش رحیمی',
  admin: false,
  isLocalAdmin: false,
  isPresenterDemo: true,
  gender: 'male',
}

export const EMPTY_FIRST_RUN_USER = {
  id: 'presenter_empty_user',
  name: 'کاربر اولیه',
  admin: false,
  isLocalAdmin: false,
  isPresenterDemo: true,
  isEmptyFirstRun: true,
  gender: 'male',
}

/**
 * Minimal, high-impact add-on set for Lite Presentation Mode.
 * Prevents visual clutter on first glance while showcasing core capabilities
 * (workout, goals, weight trend, calories, hydration, and 4 key health metrics).
 */
export const PRESENTER_ESSENTIAL_ADDON_IDS = [
  'calorie_counter',
  'water_hydration',
  'weight_trend',
  'body_measurements',
  'health_vitals_heart',
  'health_hrv_recovery',
  'health_sleep_telemetry',
  'health_steps_activity',
]

export const PRESENTER_DISABLED_ADDON_IDS = [
  'diet_regimen',
  'fasting_protocol',
  'caffeine_window',
  'sleep_recovery',
  'daily_journal',
  'smart_tip',
  'challenges_gamification',
  'glp1_companion',
  'solar_lotion',
  'health_menstrual_cycle',
  'health_blood_oxygen',
  'health_skin_temperature',
  'nutrition_analytics',
  'structural_balance',
  'progress_photos',
  'strava',
  'gym_membership',
  'ai_coach',
  'readiness_recovery',
  'protein_nutrition',
]

export function buildPresenterAddonsMap() {
  const map = {}
  for (const id of PRESENTER_DISABLED_ADDON_IDS) map[id] = 'disabled'
  for (const id of PRESENTER_ESSENTIAL_ADDON_IDS) map[id] = 'active'
  return map
}

/**
 * Whether admin/developer UI surfaces may be shown.
 * Always returns `false` when Presenter Mode is active.
 */
export function isAdminSurfaceVisible({ user, presenterMode, localhost = false } = {}) {
  if (presenterMode) return false
  return Boolean(user?.admin || user?.isLocalAdmin || localhost)
}
