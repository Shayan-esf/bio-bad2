/**
 * Smart Exercise Swap Engine (تعویض هوشمند حرکت در باشگاه)
 * Provides instant biomechanically-equivalent exercise substitutions
 * tailored for scenarios like "Machine Busy" (دستگاه اشغال است) or "Joint Discomfort" (درد مفاصل).
 */

import PROGRESSION_LADDERS from '@data/exercises/progression-ladders.json' with { type: 'json' }

export const MOVEMENT_PATTERNS = {
  PUSH_HORIZONTAL: 'push_horizontal',
  PUSH_VERTICAL: 'push_vertical',
  PULL_HORIZONTAL: 'pull_horizontal',
  PULL_VERTICAL: 'pull_vertical',
  KNEE_DOMINANT: 'knee_dominant',
  HIP_DOMINANT: 'hip_dominant',
  SHOULDER_ISOLATION: 'shoulder_isolation',
  ELBOW_FLEXION: 'elbow_flexion',
  ELBOW_EXTENSION: 'elbow_extension',
  CORE: 'core',
  CALVES: 'calves',
  OTHER: 'other'
}

/**
 * Infer the primary biomechanical movement pattern from an exercise's properties.
 */
export function getMovementPattern(ex) {
  if (!ex) return MOVEMENT_PATTERNS.OTHER
  const n = (ex.n || '').toLowerCase()
  const tg = (ex.tg || '').toLowerCase()
  const bp = (ex.bp || '').toLowerCase()

  // Chest / Pectorals
  if (tg === 'pectorals' || bp === 'chest') {
    return MOVEMENT_PATTERNS.PUSH_HORIZONTAL
  }

  // Shoulders / Deltoids
  if (tg === 'deltoids' || bp === 'shoulders') {
    if (n.includes('press') || n.includes('overhead') || n.includes('military') || n.includes('arnold') || n.includes('pike')) {
      return MOVEMENT_PATTERNS.PUSH_VERTICAL
    }
    return MOVEMENT_PATTERNS.SHOULDER_ISOLATION
  }

  // Back / Lats / Traps
  if (tg === 'lats' || tg === 'upper back' || bp === 'back') {
    if (n.includes('pulldown') || n.includes('pull-up') || n.includes('pull up') || n.includes('chin-up') || n.includes('chin up') || n.includes('pullover')) {
      return MOVEMENT_PATTERNS.PULL_VERTICAL
    }
    return MOVEMENT_PATTERNS.PULL_HORIZONTAL
  }

  // Legs / Quads / Hamstrings / Glutes
  if (tg === 'quadriceps' || n.includes('squat') || n.includes('leg press') || n.includes('lunge') || n.includes('split squat')) {
    return MOVEMENT_PATTERNS.KNEE_DOMINANT
  }
  if (tg === 'hamstrings' || tg === 'glutes' || n.includes('deadlift') || n.includes('rdl') || n.includes('hip thrust') || n.includes('good morning') || n.includes('curl')) {
    return MOVEMENT_PATTERNS.HIP_DOMINANT
  }

  // Arms
  if (tg === 'biceps' || (bp === 'upper arms' && n.includes('curl'))) {
    return MOVEMENT_PATTERNS.ELBOW_FLEXION
  }
  if (tg === 'triceps' || (bp === 'upper arms' && (n.includes('extension') || n.includes('pushdown') || n.includes('dip') || n.includes('crusher')))) {
    return MOVEMENT_PATTERNS.ELBOW_EXTENSION
  }

  // Core / Calves
  if (tg === 'abs' || bp === 'waist') return MOVEMENT_PATTERNS.CORE
  if (tg === 'calves' || bp === 'lower legs') return MOVEMENT_PATTERNS.CALVES

  return MOVEMENT_PATTERNS.OTHER
}

/**
 * Return easier (regression) and harder (progression) exercise IDs along a
 * curated calisthenics/strength progression ladder, or null if none applies.
 * @param {string} exerciseId
 * @returns {{ family: string, easier: { id: string, name: string } | null, harder: { id: string, name: string } | null } | null}
 */
export function getProgressionNeighbors(exerciseId) {
  if (!exerciseId) return null
  const ladders = PROGRESSION_LADDERS?.ladders || []
  for (const ladder of ladders) {
    const idx = ladder.steps.findIndex(step => step.id === exerciseId)
    if (idx !== -1) {
      return {
        family: ladder.family,
        easier: idx > 0 ? ladder.steps[idx - 1] : null,
        harder: idx < ladder.steps.length - 1 ? ladder.steps[idx + 1] : null,
      }
    }
  }
  return null
}

/**
 * Check whether an exercise is considered joint-friendly (free path of motion, variable resistance, or low axial load).
 */
export function isJointFriendly(ex) {
  if (!ex) return false
  const eq = (ex.eq || '').toLowerCase()
  const n = (ex.n || '').toLowerCase()

  // Dumbbells allow natural rotational paths for wrist/elbow/shoulder
  if (eq === 'dumbbell') return true
  // Cables provide smooth continuous tension without joint lockout impact
  if (eq === 'cable') return true
  // Bodyweight with free movement (pushups, suspension)
  if (eq === 'body weight' && !n.includes('muscle-up')) return true
  // Machines with chest support or guided natural arcs
  if (n.includes('chest supported') || n.includes('incline') || n.includes('neutral')) return true

  return false
}

/**
 * Generate human-readable reason tag for why this swap is recommended.
 */
export function getSwapReasonBadge(currentEx, candidateEx, reason, isFa) {
  const cEq = (currentEx.eq || '').toLowerCase()
  const candEq = (candidateEx.eq || '').toLowerCase()
  const candN = (candidateEx.n || '').toLowerCase()

  if (reason === 'joint') {
    if (candEq === 'dumbbell') {
      return isFa ? 'مسیر چرخش آزاد مچ و شانه با دمبل' : 'Free rotational joint path with dumbbells'
    }
    if (candEq === 'cable') {
      return isFa ? 'تنش نرم و مداوم سیم‌کش بدون ضربه مفصلی' : 'Smooth cable resistance without joint shock'
    }
    if (candEq === 'body weight') {
      return isFa ? 'حرکت طبیعی کتف و فشار مهارشده با وزن بدن' : 'Natural scapular motion with bodyweight'
    }
    if (candN.includes('neutral') || candN.includes('hammer')) {
      return isFa ? 'دستگیره موازی برای حفظ سلامت مچ و آرنج' : 'Neutral grip for wrist and elbow comfort'
    }
    return isFa ? 'فشار کمتر روی مفاصل و تاندون‌ها' : 'Reduced joint and tendon strain'
  }

  if (reason === 'busy') {
    if (cEq.includes('machine') && candEq === 'dumbbell') {
      return isFa ? 'جایگزین فوری با دمبل (بدون معطلی برای دستگاه)' : 'Instant dumbbell substitute (no waiting)'
    }
    if (cEq.includes('machine') && candEq === 'cable') {
      return isFa ? 'شبیه‌سازی تنش دستگاه با کابل آزاد' : 'Machine tension matched on free cables'
    }
    if (candEq === 'body weight') {
      return isFa ? 'اجرای سریع با وزن بدن بدون نیاز به تجهیزات' : 'Zero equipment wait with bodyweight'
    }
    if (cEq === 'barbell' && candEq === 'dumbbell') {
      return isFa ? 'اجرای الگوی هالتر با دمبل‌های آزاد' : 'Barbell movement performed with free dumbbells'
    }
    return isFa ? 'تجهیزات در دسترس و الگوی حرکتی یکسان' : 'Available equipment with same movement pattern'
  }

  // Generic / Biomechanical match
  if (candEq === cEq) {
    return isFa ? 'همان تجهیزات با زاویه و تنش مکمل' : 'Same equipment with complementary angle'
  }
  return isFa ? 'الگوی بیومکانیک و فعال‌سازی عضلانی یکسان' : 'Matching biomechanical pattern and muscle target'
}

/**
 * Filter and rank smart exercise substitutions.
 */
export function getSmartExerciseSwaps(allExercises, currentEx, { reason = 'all', eqFilter = 'all', limit = 6 } = {}) {
  if (!currentEx || !Array.isArray(allExercises)) return []

  const curPattern = getMovementPattern(currentEx)
  const curTg = (currentEx.tg || '').toLowerCase()
  const curBp = (currentEx.bp || '').toLowerCase()
  const curEq = (currentEx.eq || '').toLowerCase()

  // Filter candidates: ignore current exercise
  let candidates = allExercises.filter(e => e && e.id !== currentEx.id)

  // Equipment filter
  if (eqFilter && eqFilter !== 'all') {
    if (eqFilter === 'dumbbell') candidates = candidates.filter(e => e.eq === 'dumbbell')
    else if (eqFilter === 'cable') candidates = candidates.filter(e => e.eq === 'cable')
    else if (eqFilter === 'bodyweight' || eqFilter === 'body weight') candidates = candidates.filter(e => e.eq === 'body weight')
    else if (eqFilter === 'barbell') candidates = candidates.filter(e => e.eq === 'barbell')
    else if (eqFilter === 'machine') candidates = candidates.filter(e => e.eq && e.eq.includes('machine'))
  }

  // Score each candidate
  const scored = candidates.map(cand => {
    let score = 0
    const candTg = (cand.tg || '').toLowerCase()
    const candBp = (cand.bp || '').toLowerCase()
    const candEq = (cand.eq || '').toLowerCase()
    const candPattern = getMovementPattern(cand)

    // Muscle targeting
    if (curTg && candTg === curTg) score += 60
    else if (curBp && candBp === curBp) score += 30

    // Movement pattern match
    if (curPattern !== MOVEMENT_PATTERNS.OTHER && candPattern === curPattern) {
      score += 45
    }

    // Reason-specific scoring
    if (reason === 'busy') {
      // Current is a machine/rack that is typically congested
      if (curEq.includes('machine') || curEq === 'barbell') {
        if (candEq === 'dumbbell') score += 35
        else if (candEq === 'cable') score += 30
        else if (candEq === 'body weight') score += 25
        else if (candEq === 'barbell' && curEq !== 'barbell') score += 15
        else if (candEq.includes('machine')) score -= 20
      }
    } else if (reason === 'joint') {
      // Joint friendly priority
      if (isJointFriendly(cand)) score += 40
      if (candEq === 'barbell') score -= 25 // straight bars fix the path
      const candN = (cand.n || '').toLowerCase()
      if (candN.includes('neutral') || candN.includes('hammer')) score += 20
      if (candN.includes('cable')) score += 15
    }

    return { ex: cand, score }
  })

  // Sort descending by score and pick top results
  return scored
    .filter(item => item.score > 35) // Must have at least matching muscle or pattern
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.ex)
}
