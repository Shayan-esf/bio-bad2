/**
 * Pure, deterministic TDEE & macro target calculator (Mifflin-St Jeor).
 * Zero req/res, zero fs — directly unit-testable.
 */

export const ACTIVITY_LEVELS = Object.freeze([
  { id: 'sedentary', mult: 1.2 },
  { id: 'light', mult: 1.375 },
  { id: 'moderate', mult: 1.55 },
  { id: 'heavy', mult: 1.725 },
  { id: 'extreme', mult: 1.9 },
]);

export const DIET_GOAL_PRESETS = Object.freeze([
  { id: 'cut', deltaPct: -0.18, proteinPerKg: 2.0, fatShare: 0.25 },
  { id: 'recomp', deltaPct: -0.05, proteinPerKg: 2.0, fatShare: 0.27 },
  { id: 'maintain', deltaPct: 0, proteinPerKg: 1.8, fatShare: 0.28 },
  { id: 'bulk', deltaPct: 0.12, proteinPerKg: 1.8, fatShare: 0.25 },
]);

export function clampCalorieCeiling(kcal) {
  const n = Number(kcal);
  if (!Number.isFinite(n)) return 2000;
  return Math.max(1000, Math.min(8000, Math.round(n / 10) * 10));
}

export function deriveAgeFromBirthDate(birthDate, nowYear = new Date().getFullYear()) {
  if (!birthDate || typeof birthDate !== 'string') return 28;
  const match = birthDate.trim().match(/^(\d{4})/);
  if (!match) return 28;
  const year = Number(match[1]);
  if (!Number.isFinite(year)) return 28;
  const age = year < 1600 ? (nowYear - 621) - year : nowYear - year;
  if (age < 14 || age > 90) return 28;
  return age;
}

/**
 * Compute BMR, TDEE, target calories, and macro split (grams).
 * @param {{ weightKg?: number, heightCm?: number, age?: number, gender?: string, activity?: string, goal?: string }} input
 */
export function calculateTdeeAndMacros({
  weightKg = 75,
  heightCm = 175,
  age = 28,
  gender = 'male',
  activity = 'moderate',
  goal = 'maintain',
} = {}) {
  const safeWeight = Math.max(35, Math.min(250, Number(weightKg) || 75));
  const safeHeight = Math.max(120, Math.min(230, Number(heightCm) || 175));
  const safeAge = Math.max(14, Math.min(90, Number(age) || 28));

  const genderOffset = gender === 'female' ? -161 : gender === 'male' ? 5 : -78;
  const bmr = Math.round(10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + genderOffset);

  const actObj = ACTIVITY_LEVELS.find(a => a.id === activity) || ACTIVITY_LEVELS[2];
  const goalObj = DIET_GOAL_PRESETS.find(g => g.id === goal) || DIET_GOAL_PRESETS[2];

  const tdee = Math.round(bmr * actObj.mult);
  const targetKcal = clampCalorieCeiling(Math.round(tdee * (1 + goalObj.deltaPct)));

  const rawProtein = Math.round(safeWeight * goalObj.proteinPerKg);
  const maxProteinByKcal = Math.floor((targetKcal * 0.45) / 4);
  const proteinGrams = Math.max(50, Math.min(rawProtein, maxProteinByKcal));

  const fatGrams = Math.max(35, Math.round((targetKcal * goalObj.fatShare) / 9));
  const remainingKcal = targetKcal - proteinGrams * 4 - fatGrams * 9;
  const carbsGrams = Math.max(40, Math.round(remainingKcal / 4));

  return {
    bmr,
    tdee,
    targetKcal,
    proteinGrams,
    carbsGrams,
    fatGrams,
    activity: actObj.id,
    goal: goalObj.id,
  };
}
