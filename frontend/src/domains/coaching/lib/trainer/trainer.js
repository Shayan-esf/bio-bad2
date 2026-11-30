// Trainer state management & business logic
import { DEFAULT_TRAINER_STATE } from '@data/coaching/trainer-defaults.js'

/**
 * Bring a class record to the canonical shape the class screens read.
 * Seeded/persisted classes still carry time/days/venue and isFull.
 */
export function normalizeClass(cls) {
  if (!cls || typeof cls !== 'object') return cls

  if (!cls.schedule) {
    const days = Array.isArray(cls.days) ? cls.days.join('، ') : cls.days
    const schedule = [cls.time, days].filter(Boolean).join(' • ')
    if (schedule) cls.schedule = schedule
  }

  if (!cls.location && cls.venue) cls.location = cls.venue

  const capacity = Math.max(1, Number(cls.capacity) || 1)
  const booked = Number(cls.booked) || 0
  cls.status = booked >= capacity ? 'full' : 'available'

  return cls
}

/**
 * Ensure the trainer slice exists and has all required properties.
 */
export function ensureTrainerState(S) {
  if (!S) return
  if (!S.trainer || typeof S.trainer !== 'object') {
    S.trainer = JSON.parse(JSON.stringify(DEFAULT_TRAINER_STATE))
  } else {
    if (!Array.isArray(S.trainer.trainees)) S.trainer.trainees = [...DEFAULT_TRAINER_STATE.trainees]
    if (!Array.isArray(S.trainer.classes)) S.trainer.classes = [...DEFAULT_TRAINER_STATE.classes]
    if (!Array.isArray(S.trainer.templates)) S.trainer.templates = [...DEFAULT_TRAINER_STATE.templates]
    if (!S.trainer.attendance || typeof S.trainer.attendance !== 'object') S.trainer.attendance = { ...DEFAULT_TRAINER_STATE.attendance }
  }

  if (!Array.isArray(S.trainer.bank)) S.trainer.bank = []
  if (!S.trainer.exerciseAliases || typeof S.trainer.exerciseAliases !== 'object') S.trainer.exerciseAliases = {}
  if (Array.isArray(S.trainer.classes)) S.trainer.classes.forEach(normalizeClass)
}

/**
 * Get coach custom alias for an exercise if set.
 */
export function getTrainerExerciseAlias(trainer, exerciseId) {
  return trainer?.exerciseAliases?.[exerciseId] || null
}

/**
 * Set or delete coach custom alias for an exercise.
 */
export function setTrainerExerciseAlias(trainer, exerciseId, alias) {
  if (!trainer || !exerciseId) return trainer
  if (!trainer.exerciseAliases || typeof trainer.exerciseAliases !== 'object') {
    trainer.exerciseAliases = {}
  }
  const clean = typeof alias === 'string' ? alias.trim() : ''
  if (clean) {
    trainer.exerciseAliases[exerciseId] = clean
  } else {
    delete trainer.exerciseAliases[exerciseId]
  }
  return trainer
}

/**
 * Recalculate dynamic trainer KPIs based on current reactive trainees and classes data.
 */
export function computeTrainerKpis(trainerState) {
  const trainees = Array.isArray(trainerState?.trainees) ? trainerState.trainees : []
  const classes = Array.isArray(trainerState?.classes) ? trainerState.classes : []

  const activeTrainees = trainees.length
  const vipPrivateTrainees = trainees.filter(t => t.membershipTier === 'private').length
  const semiPrivateTrainees = trainees.filter(t => t.membershipTier === 'semi_private').length
  const pendingPlanUpdates = trainees.filter(
    t => t.planStatus === 'needs_renewal' || t.planStatus === 'expired' || (t.planExpiryDays != null && t.planExpiryDays <= 7)
  ).length
  const todayClasses = classes.length

  const totalAdherence = trainees.reduce((sum, t) => sum + (Number(t.complianceRate) || 85), 0)
  const adherenceRate = trainees.length ? Math.round(totalAdherence / trainees.length) : 90
  const weeklyCheckIns = trainees.reduce((sum, t) => sum + (t.daysPerWeek ? t.daysPerWeek * 3 : 10), 0)

  return {
    activeTrainees,
    vipPrivateTrainees,
    semiPrivateTrainees,
    pendingPlanUpdates,
    todayClasses,
    adherenceRate,
    weeklyCheckIns,
  }
}

/**
 * Add a new trainee into the persistent store.
 */
export function addTrainee(S, traineeData) {
  ensureTrainerState(S)
  S.trainer.trainees.unshift(traineeData)
}

/**
 * Update an existing trainee in the store.
 */
export function updateTrainee(S, traineeId, patch) {
  ensureTrainerState(S)
  const idx = S.trainer.trainees.findIndex(t => t.id === traineeId)
  if (idx !== -1) {
    S.trainer.trainees[idx] = {
      ...S.trainer.trainees[idx],
      ...patch,
    }
  }
}

/**
 * Remove a trainee from the store.
 */
export function deleteTrainee(S, traineeId) {
  ensureTrainerState(S)
  S.trainer.trainees = S.trainer.trainees.filter(t => t.id !== traineeId)
}

/**
 * Add a new workout day to a trainee's plan.
 */
export function addWorkoutDay(S, traineeId, dayData) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return
  if (!Array.isArray(trainee.workoutDays)) trainee.workoutDays = []
  trainee.workoutDays.push(dayData)
}

/**
 * Remove a workout day from a trainee's plan.
 */
export function removeWorkoutDay(S, traineeId, dayIdx) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee || !Array.isArray(trainee.workoutDays)) return
  trainee.workoutDays = trainee.workoutDays.filter((_, idx) => idx !== dayIdx)
}

/**
 * Add an exercise to a specific workout day of a trainee.
 */
export function addExerciseToDay(S, traineeId, dayIdx, exData) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return
  if (!Array.isArray(trainee.workoutDays)) trainee.workoutDays = []
  const day = trainee.workoutDays[dayIdx]
  if (!day) return
  if (!Array.isArray(day.exercises)) day.exercises = []
  day.exercises.push(exData)
}

/**
 * Remove an exercise from a specific workout day of a trainee.
 */
export function removeExerciseFromDay(S, traineeId, dayIdx, exId) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee || !Array.isArray(trainee.workoutDays)) return
  const day = trainee.workoutDays[dayIdx]
  if (!day || !Array.isArray(day.exercises)) return
  day.exercises = day.exercises.filter(ex => ex.id !== exId)
}

/**
 * Update a field of an exercise in a specific workout day.
 */
export function updateExerciseInDay(S, traineeId, dayIdx, exId, field, value) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee || !Array.isArray(trainee.workoutDays)) return
  const day = trainee.workoutDays[dayIdx]
  if (!day || !Array.isArray(day.exercises)) return
  const ex = day.exercises.find(e => e.id === exId)
  if (ex) {
    ex[field] = value
  }
}

/**
 * Save attendance records for a gym class.
 */
export function saveAttendance(S, classId, records) {
  ensureTrainerState(S)
  S.trainer.attendance[classId] = {
    ...(S.trainer.attendance[classId] || {}),
    ...records,
  }
}

/**
 * Apply a preset template to a trainee's workout plan.
 */
export function applyTemplateToTrainee(S, traineeId, template) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return
  trainee.split = template.title
  trainee.daysPerWeek = template.daysCount
  trainee.currentPlanName = template.title
  trainee.workoutDays = JSON.parse(JSON.stringify(template.workoutDays))
}

/**
 * Add a new class/sans to the gym class roster.
 */
export function addClass(S, classData) {
  ensureTrainerState(S)
  S.trainer.classes.push(classData)
}

/**
 * Update an existing gym class.
 */
export function updateClass(S, classId, patch) {
  ensureTrainerState(S)
  const idx = S.trainer.classes.findIndex(c => c.id === classId)
  if (idx !== -1) {
    S.trainer.classes[idx] = {
      ...S.trainer.classes[idx],
      ...patch,
    }
  }
}

/**
 * Delete a gym class.
 */
export function deleteClass(S, classId) {
  ensureTrainerState(S)
  S.trainer.classes = S.trainer.classes.filter(c => c.id !== classId)
  delete S.trainer.attendance[classId]
}

/**
 * Update nutrition & macros for a trainee.
 */
export function updateNutrition(S, traineeId, nutritionPatch) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return
  trainee.nutrition = {
    ...(trainee.nutrition || {}),
    ...nutritionPatch,
  }
}

/**
 * Update coach notes for a trainee.
 */
export function updateCoachNotes(S, traineeId, notes) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return
  trainee.coachNotes = notes
}

/* ---------- Ghost Mode & Access Control Helpers ---------- */
export const GHOST_COACH_KEY = 'biopod_ghost_coach'

/**
 * Retrieve the currently active ghost coach if in ghost mode.
 */
export function getGhostCoach() {
  try {
    const raw = localStorage.getItem(GHOST_COACH_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Set or clear the ghost coach impersonation.
 */
export function setGhostCoach(coach) {
  try {
    if (!coach) {
      localStorage.removeItem(GHOST_COACH_KEY)
    } else {
      localStorage.setItem(GHOST_COACH_KEY, JSON.stringify(coach))
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ghost-coach-change'))
    }
  } catch {}
}

export function clearGhostCoach() {
  setGhostCoach(null)
}

/**
 * Determine if current user has the coach/trainer role.
 */
export function isCoachUser(user, S) {
  if (!user && !S) return false
  const roles = Array.isArray(user?.roles) ? user.roles : []
  const role = String(user?.role || '').toLowerCase()
  return Boolean(
    role === 'coach' ||
    role === 'trainer' ||
    roles.some(value => ['coach', 'trainer'].includes(String(value?.id || value?.name || value).toLowerCase())) ||
    user?.isCoach ||
    user?.coachId ||
    user?.tier === 'coach' ||
    user?.subscriptionTier === 'coach' ||
    S?.userRole === 'coach' ||
    S?.userRole === 'trainer' ||
    S?.subscription?.tier === 'coach'
  )
}

/**
 * Determine if current user or session can access the Coach Portal.
 * Permitted only for:
 * 1. Admin users (user?.admin)
 * 2. Authenticated coaches on their own panel (isCoachUser)
 * 3. Admins in Ghost Mode (getGhostCoach())
 */
export function canAccessCoachPortal(user, S) {
  if (user?.admin) return true
  if (isCoachUser(user, S)) return true
  if (getGhostCoach()) return true
  return false
}

/**
 * Save current plan snapshot into trainee's plan history (for diff & rollbacks).
 */
export function saveTraineePlanVersion(S, traineeId, { summary, changeNotes, updatedBy = 'مدیریت' } = {}) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return null
  if (!Array.isArray(trainee.planHistory)) trainee.planHistory = []

  const versionNum = trainee.planHistory.length + 1
  const snapshot = {
    version: versionNum,
    savedAt: new Date().toISOString(),
    savedBy: updatedBy,
    planName: trainee.currentPlanName || `نسخه ${versionNum}`,
    split: trainee.split || 'عمومی',
    daysPerWeek: trainee.daysPerWeek || 3,
    workoutDays: JSON.parse(JSON.stringify(trainee.workoutDays || [])),
    nutrition: trainee.nutrition ? JSON.parse(JSON.stringify(trainee.nutrition)) : null,
    summary: summary || `${trainee.workoutDays?.length || 0} روز تمرینی`,
    changeNotes: changeNotes || 'ثبت نسخه برنامه در تاریخچه',
  }
  trainee.planHistory.unshift(snapshot)
  return snapshot
}

/**
 * Update a trainee's workout & diet plan with automatic history snapshot.
 */
export function updateTraineePlanWithHistory(S, traineeId, newPlanData, { changeNotes, updatedBy = 'مدیریت' } = {}) {
  ensureTrainerState(S)
  const trainee = S.trainer.trainees.find(t => t.id === traineeId)
  if (!trainee) return false

  // 1. Snapshot previous plan if exists
  saveTraineePlanVersion(S, traineeId, {
    summary: `نسخه قبلی: ${trainee.currentPlanName || 'برنامه'}`,
    changeNotes: changeNotes || 'به‌روزرسانی و اعمال روتین جدید',
    updatedBy,
  })

  // 2. Apply new plan data
  if (newPlanData.currentPlanName) trainee.currentPlanName = newPlanData.currentPlanName
  if (newPlanData.split) trainee.split = newPlanData.split
  if (newPlanData.daysPerWeek) trainee.daysPerWeek = newPlanData.daysPerWeek
  if (Array.isArray(newPlanData.workoutDays)) trainee.workoutDays = JSON.parse(JSON.stringify(newPlanData.workoutDays))
  if (newPlanData.nutrition) trainee.nutrition = JSON.parse(JSON.stringify(newPlanData.nutrition))
  if (newPlanData.periodizationPhase) trainee.periodizationPhase = newPlanData.periodizationPhase

  trainee.planStatus = 'active'
  trainee.planExpiryDays = newPlanData.planExpiryDays != null ? newPlanData.planExpiryDays : 28
  trainee.lastUpdated = new Date().toISOString()
  trainee.lastUpdatedBy = updatedBy

  return true
}

/**
 * Get the history of plans for a given trainee.
 */
export function getTraineePlanHistory(trainee) {
  if (!trainee || !Array.isArray(trainee.planHistory)) return []
  return trainee.planHistory
}

