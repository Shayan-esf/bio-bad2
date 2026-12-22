/* Movement pattern signature matching (pure). */
/**
 * Match current biomechanical movement features against a planned exercise patternSignature.
 * Detects whether forbidden dominant joints are active instead of the planned primary joints.
 *
 * @param {object} features Computed features from extractFrameFeatures
 * @param {object} patternSignature Rule's patternSignature
 * @param {object} motionExcursions Running peak-to-peak angle swings in current rep/window
 * @returns {{ isMatch: boolean, score: number, reason?: string }}
 */
export function matchMovementPattern(features, patternSignature, motionExcursions = null) {
  if (!patternSignature || !features) {
    return { isMatch: true, score: 1.0 };
  }

  const forbidden = patternSignature.forbiddenDominantJoints || [];
  const primary = patternSignature.primaryJoints || [];
  const excursions = motionExcursions || features.angularVelocities || {};

  // Check if forbidden joints exhibit dominant movement while primary joints are inactive.
  // Example: user performs bicep curl (elbow swinging) while squat is planned (knee/hip expected).
  let maxForbiddenActivity = 0;
  for (const j of forbidden) {
    const activity = excursions[j] || 0;
    if (activity > maxForbiddenActivity) maxForbiddenActivity = activity;
  }

  let maxPrimaryActivity = 0;
  for (const j of primary) {
    const activity = excursions[j] || 0;
    if (activity > maxPrimaryActivity) maxPrimaryActivity = activity;
  }

  // If motion excursions are angle deltas (degrees):
  // A threshold of > 22 deg movement in a forbidden joint while primary joint moved < 12 deg
  // indicates a distinct exercise mismatch.
  const isAngleDelta = motionExcursions != null;
  const forbiddenThreshold = isAngleDelta ? 22 : 35; // degrees swing or deg/s velocity
  const primaryThreshold = isAngleDelta ? 14 : 20;

  if (maxForbiddenActivity > forbiddenThreshold && maxPrimaryActivity < primaryThreshold) {
    const ratio = maxPrimaryActivity / Math.max(1, maxForbiddenActivity);
    const score = Math.max(0.1, Number(Math.min(0.45, ratio * 0.5).toFixed(2)));
    return {
      isMatch: false,
      score,
      reason: 'forbidden_joint_dominant',
    };
  }

  // Overshooting beyond nominal lockout/peak angles (e.g. deeper squat or fuller extension)
  // is valid mobility and should not trigger a movement-type mismatch.

  // If primary joint has active movement, confidence is high
  const score = maxPrimaryActivity > 15 ? 0.95 : 0.85;
  return { isMatch: true, score };
}

/**
 * Sliding Window Movement Pattern Validator
 * Accumulates frame-by-frame validations over a sliding 350-500ms window
 * to prevent transient noisy frames from causing false Type Mismatches.
 */
export class MovementPatternValidator {
  constructor(patternSignature, windowMs = 450) {
    this.patternSignature = patternSignature;
    this.windowMs = windowMs;
    this.reset();
  }

  reset() {
    this.history = [];
  }

  recordFrame(features, now = Date.now()) {
    if (!features) return { isMatch: true, score: 1.0 };

    const cutoff = now - this.windowMs;
    this.history = this.history.filter(h => h.timestampMs >= cutoff);
    const sample = { timestampMs: now, angles: features.angles };
    this.history.push(sample);
    const joints = [...(this.patternSignature?.primaryJoints || []), ...(this.patternSignature?.forbiddenDominantJoints || [])];
    const excursions = {};
    for (const joint of joints) {
      const observed = this.history.map(frame => frame.angles?.[joint]).filter(Number.isFinite);
      if (observed.length > 1) excursions[joint] = Math.max(...observed) - Math.min(...observed);
    }
    const validation = matchMovementPattern(features, this.patternSignature, features.angles ? excursions : null);
    sample.validation = validation;

    // Track detection quality
    const maxPrimary = Math.max(
      ...(this.patternSignature?.primaryJoints || []).map(j => excursions[j] || 0),
      0
    );

    // Evaluate window consensus:
    if (this.history.length >= 3) {
      const mismatches = this.history.filter(frame => !frame.validation?.isMatch);
      if (!validation.isMatch && mismatches.length / this.history.length >= 0.65) {
        return {
          isMatch: false,
          score: validation.score,
          reason: validation.reason,
          detectionQuality: 'MISMATCH',
        };
      }
    }

    // Two distinct modes:
    // 1. Weak detection / low amplitude oscillation (needs structure guide)
    // 2. Clean high-ROM movement (high confidence, optimal swing)
    let detectionQuality = 'OPTIMAL';
    if (maxPrimary < 14) {
      detectionQuality = 'WEAK_DETECTION';
    } else if (validation.score >= 0.9 && maxPrimary >= 25) {
      detectionQuality = 'CLEAN_HIGH_ROM';
    }

    return {
      isMatch: true,
      score: validation.score,
      detectionQuality,
      primaryJointActivity: maxPrimary,
    };
  }
}

