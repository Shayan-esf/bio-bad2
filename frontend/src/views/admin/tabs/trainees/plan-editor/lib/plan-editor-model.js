// Form defaults, factories and payload shaping for the admin plan editor. Pure: no React and no
// store, so the modal keeps state/handlers and this file keeps the shapes they move around.
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '@domains/workout/lib/trial-plan.js'

export const DEFAULT_PLAN_NAME = 'دوره اختصاصی تمرین و تغذیه'
export const DEFAULT_SPLIT = 'Push / Pull / Legs (PPL)'
export const DEFAULT_CHANGE_NOTE = 'به‌روزرسانی مستقیم توسط مدیریت سیستم'

export const PERIODIZATION_OPTIONS = [
  { value: 'hypertrophy', label: 'هایپرتروفی و حجم عضلانی' },
  { value: 'cutting', label: 'کات و چربی‌سوزی مسابقه‌ای' },
  { value: 'strength', label: 'قدرتی و افزایش ۱RM' },
  { value: 'deload', label: 'دی‌لود و ریکاوری مفاصل' },
]

export const EDITOR_TABS = [
  { id: 'workout', label: 'طراحی روزها و حرکات تمرینی', icon: 'dumbbell' },
  { id: 'nutrition', label: 'رژیم غذایی و اهداف درشت‌مغذی', icon: 'apple' },
  { id: 'template_clone', label: 'کلون سریع از بانک برنامه‌ها', icon: 'copy' },
]

export function getRoutineBank() {
  try {
    return getRoutineBankCatalog()
  } catch {
    return []
  }
}

export function createInitialWorkoutDays(trainee) {
  if (Array.isArray(trainee?.workoutDays) && trainee.workoutDays.length > 0) {
    return JSON.parse(JSON.stringify(trainee.workoutDays))
  }
  return [
    {
      dayId: 'd1',
      title: 'روز ۱: عضلات سینه و جلو بازو (Push Focus)',
      targetMuscles: 'سینه، سرشانه قدامی، جلوبازو',
      exercises: [
        { id: 'ex_1', name: 'پرس سینه با هالتر', sets: 4, reps: '8-10', load: '70kg', rpe: '8.5', cue: 'انقباض کامل در اوج حرکت' },
        { id: 'ex_2', name: 'پرس بالاسینه دمبل', sets: 3, reps: '10-12', load: '22kg', rpe: '8', cue: 'زاویه میز ۳۰ درجه' },
      ],
    },
  ]
}

export function createWorkoutDay(newIdx) {
  return {
    dayId: `d_${Date.now()}`,
    title: `روز ${toPersianDigits(newIdx)}: تمرین اختصاصی`,
    targetMuscles: 'عضلات هدف',
    exercises: [
      { id: `ex_${Date.now()}`, name: 'حرکت جدید', sets: 3, reps: '10-12', load: '', rpe: '8', cue: '' },
    ],
  }
}

export function createExercise() {
  return { id: `ex_${Date.now()}`, name: '', sets: 3, reps: '10-12', load: '', rpe: '8', cue: '' }
}

// The draft a routine-bank card writes into the form: meta fields plus the cloned days.
export function cloneTemplateDraft(tmpl) {
  const workoutDays = (tmpl.routines || []).map((r, i) => ({
    dayId: `d_cloned_${i}`,
    title: r.nameFa || r.name || `روز ${i + 1}`,
    targetMuscles: r.targetMuscles || 'عضلات هدف',
    exercises: (r.exercises || []).map(e => ({
      id: e.id || `ex_${Math.random()}`,
      name: e.nameFa || e.name || 'حرکت ورزشی',
      sets: Number(e.sets) || 3,
      reps: String(e.reps || '10-12'),
      load: e.load || '',
      rpe: String(e.rpe || '8'),
      cue: e.cue || '',
    })),
  }))

  return {
    planName: `دوره ${tmpl.nameFa || tmpl.name}`,
    split: tmpl.nameFa || tmpl.name,
    daysPerWeek: tmpl.daysPerWeek || (tmpl.routines || []).length || 3,
    workoutDays,
  }
}

// [state key, value] pairs a diet preset overwrites; a falsy preset value leaves the field alone.
export function dietPresetUpdates(preset) {
  if (!preset) return []
  const updates = []
  if (preset.targetKcal) updates.push(['targetCalories', preset.targetKcal])
  if (preset.proteinG) updates.push(['proteinGrams', preset.proteinG])
  if (preset.carbsG) updates.push(['carbsGrams', preset.carbsG])
  if (preset.fatG) updates.push(['fatsGrams', preset.fatG])
  return updates
}

export function buildPlanPayload({
  planName,
  split,
  daysPerWeek,
  planExpiryDays,
  periodizationPhase,
  workoutDays,
  targetCalories,
  proteinGrams,
  carbsGrams,
  fatsGrams,
}) {
  return {
    currentPlanName: planName.trim() || 'برنامه اختصاصی',
    split: split.trim() || 'PPL',
    daysPerWeek: Number(daysPerWeek) || workoutDays.length,
    planExpiryDays: Number(planExpiryDays) || 28,
    periodizationPhase,
    workoutDays,
    nutrition: {
      targetCalories: Number(targetCalories) || 2200,
      proteinGrams: Number(proteinGrams) || 150,
      carbsGrams: Number(carbsGrams) || 220,
      fatsGrams: Number(fatsGrams) || 60,
    },
  }
}
