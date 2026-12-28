/* Body-facing detection and muscle visibility hints from MediaPipe landmarks (pure). */
import { t } from '@shared/lib/i18n/i18n.js'
const POSTERIOR_ONLY = new Set(['gluteal', 'glutes', 'hamstring', 'hamstrings', 'lats', 'upper-back', 'upperback', 'lower-back', 'lowerback', 'calves', 'rear_delts'])
const ANTERIOR_ONLY = new Set(['chest', 'abs', 'quadriceps', 'quads', 'biceps', 'front_delts', 'hip-flexors', 'hip_flexors', 'serratus', 'tibialis'])

export function detectBodyFacing(landmarks) {
  if (!landmarks) return 'unknown'
  const lSh = landmarks[11]
  const rSh = landmarks[12]
  const lHip = landmarks[23]
  const rHip = landmarks[24]
  const nose = landmarks[0]

  const isVis = (p, min = 0.5) => Boolean(p && (p.visibility ?? 1) >= min)

  const torsoSamples = []
  if (isVis(lSh) && isVis(lHip)) torsoSamples.push(Math.hypot(lSh.x - lHip.x, lSh.y - lHip.y))
  if (isVis(rSh) && isVis(rHip)) torsoSamples.push(Math.hypot(rSh.x - rHip.x, rSh.y - rHip.y))
  const torsoH = torsoSamples.length ? torsoSamples.reduce((a, b) => a + b, 0) / torsoSamples.length : null

  const shoulderDx = isVis(lSh) && isVis(rSh) ? lSh.x - rSh.x : null
  const hipDx = isVis(lHip) && isVis(rHip) ? lHip.x - rHip.x : null
  const shoulderW = shoulderDx != null ? Math.abs(shoulderDx) : null

  if (torsoH && shoulderW != null && shoulderW / Math.max(torsoH * .60, 1e-4) < .62) {
    return 'side'
  }

  let frontScore = 0
  let backScore = 0
  if (shoulderDx != null && Math.abs(shoulderDx) > .03) {
    if (shoulderDx > 0) frontScore += 2
    else backScore += 2
  }
  if (hipDx != null && Math.abs(hipDx) > .025) {
    if (hipDx > 0) frontScore += 1
    else backScore += 1
  }
  if (nose && isVis(lSh) && isVis(rSh) && Number.isFinite(nose.z) && Number.isFinite(lSh.z) && Number.isFinite(rSh.z)) {
    const shMidZ = (lSh.z + rSh.z) / 2
    if (nose.z < shMidZ - .04) frontScore += 1
    else if (nose.z > shMidZ + .04) backScore += 1
  }

  if (frontScore >= 2 && frontScore > backScore) return 'front'
  if (backScore >= 2 && backScore > frontScore) return 'back'
  return 'unknown'
}

export function isMuscleVisibleFromFacing(key, facing = 'unknown') {
  if (facing === 'front' && POSTERIOR_ONLY.has(key)) return false
  if (facing === 'back' && ANTERIOR_ONLY.has(key)) return false
  return true
}

export function getHiddenMuscleHint(keys = [], facing = 'unknown') {
  if (!keys?.length || (facing !== 'front' && facing !== 'back')) return null
  const hidden = keys.filter(key => !isMuscleVisibleFromFacing(key, facing))
  if (!hidden.length) return null
  const hasVisible = keys.some(key => isMuscleVisibleFromFacing(key, facing))
  if (hasVisible) return null
  if (facing === 'front') return t('To see back muscles, face away or turn sideways.')
  return t('To see front muscles, face the camera or turn sideways.')
}
