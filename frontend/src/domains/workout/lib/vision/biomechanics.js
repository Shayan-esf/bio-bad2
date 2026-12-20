/**
 * frontend/src/lib/vision/biomechanics.js
 * Geometric vector calculations, 3D joint angles, One-Euro jitter filtering,
 * and posture fault detection for exercise form analysis.
 */

/**
 * 1 Euro Filter implementation for smoothing noisy landmark coordinates
 * Jitter reduction at low speeds + zero phase-lag at high speeds.
 */
export class OneEuroFilter {
  constructor({ minCutoff = 1.0, beta = 0.007, dCutoff = 1.0 } = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.xPrev = null;
    this.dxPrev = null;
    this.tPrev = null;
  }

  alpha(rate, cutoff) {
    const tau = 1.0 / (2.0 * Math.PI * cutoff);
    const te = 1.0 / rate;
    return 1.0 / (1.0 + tau / te);
  }

  filter(x, timestampMs = Date.now()) {
    if (this.tPrev === null) {
      this.xPrev = x;
      this.dxPrev = 0;
      this.tPrev = timestampMs;
      return x;
    }

    const dt = Math.max(0.001, (timestampMs - this.tPrev) / 1000.0);
    this.tPrev = timestampMs;

    const rate = 1.0 / dt;
    const dx = (x - this.xPrev) * rate;
    const edx = this.alpha(rate, this.dCutoff) * dx + (1.0 - this.alpha(rate, this.dCutoff)) * this.dxPrev;
    this.dxPrev = edx;

    const cutoff = this.minCutoff + this.beta * Math.abs(edx);
    const a = this.alpha(rate, cutoff);
    const xFiltered = a * x + (1.0 - a) * this.xPrev;
    this.xPrev = xFiltered;

    return xFiltered;
  }

  reset() {
    this.xPrev = null;
    this.dxPrev = null;
    this.tPrev = null;
  }
}

/**
 * Filter 33 landmarks with a bank of OneEuroFilters (x, y, z per landmark)
 */
export class LandmarkSmoother {
  constructor() {
    this.filters = new Map();
  }

  smooth(landmarks, timestampMs = Date.now()) {
    if (!Array.isArray(landmarks)) return landmarks;

    return landmarks.map((pt, idx) => {
      if (!pt) return pt;
      const keyX = `${idx}_x`;
      const keyY = `${idx}_y`;
      const keyZ = `${idx}_z`;

      if (!this.filters.has(keyX)) this.filters.set(keyX, new OneEuroFilter({ minCutoff: 2.3 }));
      if (!this.filters.has(keyY)) this.filters.set(keyY, new OneEuroFilter({ minCutoff: 2.3 }));
      if (!this.filters.has(keyZ)) this.filters.set(keyZ, new OneEuroFilter({ minCutoff: 2.3 }));

      return {
        ...pt,
        x: this.filters.get(keyX).filter(pt.x, timestampMs),
        y: this.filters.get(keyY).filter(pt.y, timestampMs),
        z: pt.z != null ? this.filters.get(keyZ).filter(pt.z, timestampMs) : 0,
      };
    });
  }

  reset() {
    this.filters.clear();
  }
}

/**
 * Calculate 3-point angle in degrees between vectors BA and BC (vertex at B)
 * @param {{x: number, y: number, z?: number}} a
 * @param {{x: number, y: number, z?: number}} b - Vertex
 * @param {{x: number, y: number, z?: number}} c
 * @param {boolean} use3D - Whether to include Z coordinate in distance
 * @returns {number} Angle in degrees [0..180]
 */
export function calculateAngle(a, b, c, use3D = false) {
  if (!a || !b || !c) return 0;

  const abX = a.x - b.x;
  const abY = a.y - b.y;
  const abZ = use3D ? (a.z || 0) - (b.z || 0) : 0;

  const cbX = c.x - b.x;
  const cbY = c.y - b.y;
  const cbZ = use3D ? (c.z || 0) - (b.z || 0) : 0;

  const dot = abX * cbX + abY * cbY + abZ * cbZ;
  const magAB = Math.sqrt(abX * abX + abY * abY + abZ * abZ);
  const magCB = Math.sqrt(cbX * cbX + cbY * cbY + cbZ * cbZ);

  if (magAB === 0 || magCB === 0) return 0;

  let cosAngle = dot / (magAB * magCB);
  // Clamp due to potential floating point overflow [-1..1]
  cosAngle = Math.max(-1.0, Math.min(1.0, cosAngle));

  const radians = Math.acos(cosAngle);
  return Math.round((radians * 180.0) / Math.PI);
}

// Project the upper arm onto the body's outward axis to distinguish a lateral raise
// from lifting the elbow forward. Remove the component along the torso first.
export function calculateLateralRaiseAngle(hip, shoulder, oppositeShoulder, elbow) {
  const vector = (from, to) => [to.x - from.x, to.y - from.y, (to.z ?? 0) - (from.z ?? 0)];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const down = vector(shoulder, hip);
  const shoulders = vector(oppositeShoulder, shoulder);
  const arm = vector(shoulder, elbow);
  const downSquared = dot(down, down);
  if (downSquared < 1e-8) return null;
  const alongTorso = dot(shoulders, down) / downSquared;
  const outward = shoulders.map((value, i) => value - alongTorso * down[i]);
  const scale = Math.hypot(...outward) * Math.hypot(...arm);
  if (scale < 1e-8) return null;
  const abduction = Math.max(0, Math.min(1, dot(arm, outward) / scale));
  return Math.round(Math.asin(abduction) * 180 / Math.PI);
}

/**
 * Compute progress percentage toward target ROM
 * @param {number} currentAngle Current measured angle
 * @param {number} startAngle Starting ready angle (e.g. 170 for squat)
 * @param {number} targetAngle Target full ROM angle (e.g. 85 for squat)
 * @returns {number} Percentage [0..100]
 */
export function calculateRomPct(currentAngle, startAngle, targetAngle) {
  if (startAngle === targetAngle) return 100;
  const totalRange = Math.abs(startAngle - targetAngle);
  const currentProgress = Math.abs(startAngle - currentAngle);

  // If moving in opposite direction
  if ((startAngle > targetAngle && currentAngle > startAngle) ||
      (startAngle < targetAngle && currentAngle < startAngle)) {
    return 0;
  }

  const pct = (currentProgress / totalRange) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

/**
 * Detect user orientation relative to the camera
 * @param {Array} landmarks MediaPipe 33 landmarks
 * @returns {'front' | 'side_left' | 'side_right' | 'back'}
 */
export function detectUserOrientation(landmarks, imageAspect = 1) {
  if (!landmarks || landmarks.length < 25) return 'front';

  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];
  const nose = landmarks[0];

  if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) return 'front';

  // The torso is horizontal during a push-up. Use its projected length in either posture.
  const shoulderWidth = Math.hypot((leftShoulder.x - rightShoulder.x) * imageAspect, leftShoulder.y - rightShoulder.y);
  const torsoLength = Math.hypot(
    (leftShoulder.x + rightShoulder.x - leftHip.x - rightHip.x) * imageAspect / 2,
    (leftShoulder.y + rightShoulder.y - leftHip.y - rightHip.y) / 2,
  );
  const aspect = shoulderWidth / Math.max(0.01, torsoLength);

  // Narrow aspect indicates side profile
  if (aspect < 0.35) {
    // Determine which side is facing based on Z depth or visibility
    const leftZ = leftShoulder.z || 0;
    const rightZ = rightShoulder.z || 0;
    return leftZ < rightZ ? 'side_left' : 'side_right';
  }

  // Check if back is facing: nose visibility or Z-depth
  if (nose && (nose.z || 0) > Math.min(leftShoulder.z || 0, rightShoulder.z || 0) + 0.15) {
    return 'back';
  }

  return 'front';
}

/**
 * Fault Detector: Knee Valgus in Squat (knees caving inward)
 * Compares knee distance relative to ankle distance
 */
export function checkKneeValgus(leftHip, leftKnee, leftAnkle, rightHip, rightKnee, rightAnkle) {
  if (!leftKnee || !rightKnee || !leftAnkle || !rightAnkle) return false;

  const kneeDist = Math.abs(leftKnee.x - rightKnee.x);
  const ankleDist = Math.abs(leftAnkle.x - rightAnkle.x);

  // If knees are significantly closer than ankles (ratio < 0.75)
  return ankleDist > 0.08 && (kneeDist / ankleDist) < 0.72;
}

/**
 * Fault Detector: Elbow Flare in Bench Press / Push-up
 * Calculates angle between torso line (hip-shoulder) and upper arm (shoulder-elbow)
 */
export function checkElbowFlare(hip, shoulder, elbow) {
  if (!hip || !shoulder || !elbow) return false;
  const torsoAngle = calculateAngle(hip, shoulder, elbow);
  // Healthy elbow angle relative to torso is ~45-65 deg. Flare is > 78 deg.
  return torsoAngle > 78;
}

/**
 * Fault Detector: Excessive Forward Lean in Squat
 * Angle of torso line (hip-shoulder) relative to vertical axis
 */
export function checkExcessiveLean(shoulder, hip) {
  if (!shoulder || !hip) return false;
  // Point directly above hip
  const verticalPoint = { x: hip.x, y: hip.y - 1.0, z: hip.z };
  const leanAngle = calculateAngle(verticalPoint, hip, shoulder);
  // Lean angle > 45 deg relative to vertical is excessive forward flexion
  return leanAngle > 45;
}

/**
 * Fault Detector: Elbow Drift in Bicep Curl
 * Measures how far the upper arm swings away from the torso line (hip -> shoulder -> elbow).
 */
export function checkElbowDrift(hip, shoulder, elbow, limit = 35) {
  if (!hip || !shoulder || !elbow) return false;
  const upperArmAngle = calculateAngle(hip, shoulder, elbow, true);
  return upperArmAngle > limit;
}

/**
 * Fault Detector: Spinal Flexion / Excessive Torso Collapse in Deadlift
 * Detects when the torso drops past horizontal (> 82 deg from vertical) while knees remain nearly straight.
 */
export function checkSpinalFlexion(shoulder, hip, knee) {
  if (!shoulder || !hip) return false;
  const verticalPoint = { x: hip.x, y: hip.y - 1.0, z: hip.z || 0 };
  const torsoFromVertical = calculateAngle(verticalPoint, hip, shoulder, true);
  if (torsoFromVertical > 85) return true;
  if (knee) {
    const hipHinge = calculateAngle(shoulder, hip, knee, true);
    return torsoFromVertical > 78 && hipHinge < 70;
  }
  return false;
}

const MIN_VISIBILITY = 0.4;

/** Is this landmark present and confidently tracked? */
function isTracked(p, minVisibility = MIN_VISIBILITY) {
  return !!p && (p.visibility == null || p.visibility >= minVisibility);
}

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: ((a.z || 0) + (b.z || 0)) / 2 });

/**
 * Lateral inclination of the torso, in degrees away from vertical — the measurement a
 * side bend is actually made of.
 *
 * A side bend is not a joint angle: nothing folds at the hip, knee or elbow, the whole
 * trunk leans, so every angle-based rule reads a flat line and never counts a rep (the
 * knee stays at ~173° through a cable side bend). This returns the torso axis
 * (hip midline → shoulder midline) against the image vertical instead, which is what the
 * spine's lateral flexion moves.
 *
 * The axis is built from the shoulder *line* and the hip *line*, never from the arms:
 * both segments rotate with the spine but are unaffected by the working arm reaching for
 * the handle or the free hand resting behind the head.
 *
 * MediaPipe normalises x/y to the image, so "vertical" here is the camera's vertical. A
 * phone propped at an angle therefore reads a standing athlete as a few degrees off —
 * rules that use this metric declare `calibrated: true` and the rep counter learns the
 * neutral from the athlete's own posture instead of trusting the absolute number.
 *
 * @param {Array} landmarks MediaPipe 33 pose landmarks
 * @returns {{ tilt: number, signedTilt: number, confidence: number }}
 *   `tilt` is the unsigned magnitude (left and right bends both count), `signedTilt`
 *   carries the direction, `confidence` is 0 when the torso cannot be measured.
 */
export function calculateTrunkTilt(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 25) {
    return { tilt: 0, signedTilt: 0, confidence: 0 };
  }

  const lShoulder = landmarks[11];
  const rShoulder = landmarks[12];
  const lHip = landmarks[23];
  const rHip = landmarks[24];

  const shouldersOk = isTracked(lShoulder) && isTracked(rShoulder);
  const hipsOk = isTracked(lHip) && isTracked(rHip);

  // Tilt of a vector away from "straight up". 0 = upright, + leans toward image right.
  const axisTilt = (from, to) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (Math.hypot(dx, dy) < 1e-4) return null;
    return wrapDeg((Math.atan2(dx, -dy) * 180) / Math.PI);
  };

  // Tilt of a segment away from horizontal. 0 = level.
  const lineTilt = (a, b) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.hypot(dx, dy) < 1e-4) return null;
    return wrapDeg((Math.atan2(dy, dx) * 180) / Math.PI);
  };

  // Preferred: the full torso axis from the hip midline up to the shoulder midline.
  // Both segments are averaged so a hip pushed out to the side cannot fake a bend.
  if (shouldersOk && hipsOk) {
    const signedTilt = axisTilt(mid(lHip, rHip), mid(lShoulder, rShoulder));
    if (signedTilt == null) return { tilt: 0, signedTilt: 0, confidence: 0 };
    return {
      tilt: Math.abs(signedTilt),
      signedTilt,
      confidence: Math.min(visibilityOf(lShoulder, rShoulder, lHip, rHip), 1),
    };
  }

  // One side of the frame: a single shoulder→hip axis is still a long lever and measures
  // the same lean, so a forearm or the opposite edge being cropped does not stop the set.
  const sides = [
    [lShoulder, lHip],
    [rShoulder, rHip],
  ];
  for (const [shoulder, hip] of sides) {
    if (isTracked(shoulder) && isTracked(hip)) {
      const signedTilt = axisTilt(hip, shoulder);
      if (signedTilt == null) continue;
      return {
        tilt: Math.abs(signedTilt),
        signedTilt,
        confidence: Math.min(visibilityOf(shoulder, hip), 1) * 0.7,
      };
    }
  }

  // Last resort: only the shoulders are in view. The shoulder line is perpendicular to the
  // torso axis, so its tilt from horizontal carries the same signal — but it is a short
  // lever (≈0.16 of the frame), where a percent of landmark noise turns into several
  // degrees. Reported for telemetry, deliberately below the 0.5 tracking gate.
  if (shouldersOk) {
    const signedTilt = lineTilt(lShoulder, rShoulder);
    if (signedTilt == null) return { tilt: 0, signedTilt: 0, confidence: 0 };
    return {
      tilt: Math.abs(signedTilt),
      signedTilt,
      confidence: Math.min(visibilityOf(lShoulder, rShoulder), 1) * 0.4,
    };
  }

  return { tilt: 0, signedTilt: 0, confidence: 0 };
}

// Fold an angle into (-90°, 90°]: a line has no direction, so ±180° is the same as 0°.
function wrapDeg(deg) {
  let d = deg;
  while (d > 90) d -= 180;
  while (d <= -90) d += 180;
  return d;
}

function visibilityOf(...points) {
  let sum = 0;
  let n = 0;
  for (const p of points) {
    if (p && p.visibility != null) {
      sum += p.visibility;
      n++;
    }
  }
  return n === 0 ? 1 : sum / n;
}

/**
 * Fault Detector: Excessive Lateral Flexion (side bend)
 * Bending past ~50° loads the lumbar spine in shear without adding oblique work, and is
 * usually the lifter swinging the whole ribcage rather than crunching the waist.
 */
export function checkExcessiveSideBend(tilt, limit = 50) {
  return Number.isFinite(tilt) && Math.abs(tilt) > limit;
}

/**
 * Feature Extractor: Computes full-body joint angles, velocities, and asymmetries
 * from MediaPipe 33-point landmarks in each video frame.
 */
export function extractFrameFeatures(landmarks, prevFeatures = null, timestampMs = Date.now()) {
  if (!Array.isArray(landmarks) || landmarks.length < 29) {
    return null;
  }

  // 1. Joint angles
  const kneeL = calculateAngle(landmarks[23], landmarks[25], landmarks[27], true);
  const kneeR = calculateAngle(landmarks[24], landmarks[26], landmarks[28], true);
  const hipL = calculateAngle(landmarks[11], landmarks[23], landmarks[25], true);
  const hipR = calculateAngle(landmarks[12], landmarks[24], landmarks[26], true);
  const elbowL = calculateAngle(landmarks[11], landmarks[13], landmarks[15], true);
  const elbowR = calculateAngle(landmarks[12], landmarks[14], landmarks[16], true);
  const shoulderL = calculateAngle(landmarks[23], landmarks[11], landmarks[13], true);
  const shoulderR = calculateAngle(landmarks[24], landmarks[12], landmarks[14], true);

  const trunkTiltData = calculateTrunkTilt(landmarks);
  const trunkTilt = trunkTiltData.tilt;

  const angles = {
    knee: Math.round((kneeL + kneeR) / 2),
    hip: Math.round((hipL + hipR) / 2),
    elbow: Math.round((elbowL + elbowR) / 2),
    shoulder: Math.round((shoulderL + shoulderR) / 2),
    trunk: Math.round(trunkTilt),
    kneeL, kneeR,
    hipL, hipR,
    elbowL, elbowR,
    shoulderL, shoulderR,
  };

  // 2. Velocities & displacement from previous features
  let angularVelocities = { knee: 0, hip: 0, elbow: 0, shoulder: 0, trunk: 0 };
  let dtSec = 0.033; // ~30 fps fallback

  if (prevFeatures?.timestampMs) {
    dtSec = Math.max(0.005, (timestampMs - prevFeatures.timestampMs) / 1000.0);
    angularVelocities = {
      knee: Math.abs(angles.knee - (prevFeatures.angles?.knee ?? angles.knee)) / dtSec,
      hip: Math.abs(angles.hip - (prevFeatures.angles?.hip ?? angles.hip)) / dtSec,
      elbow: Math.abs(angles.elbow - (prevFeatures.angles?.elbow ?? angles.elbow)) / dtSec,
      shoulder: Math.abs(angles.shoulder - (prevFeatures.angles?.shoulder ?? angles.shoulder)) / dtSec,
      trunk: Math.abs(angles.trunk - (prevFeatures.angles?.trunk ?? angles.trunk)) / dtSec,
    };
  }

  // 3. Asymmetry scores (percentage difference between left and right)
  const kneeDiff = Math.abs(kneeL - kneeR);
  const elbowDiff = Math.abs(elbowL - elbowR);
  const asymmetryScore = Math.min(100, Math.round(((kneeDiff + elbowDiff) / 2) * 1.5));

  return {
    timestampMs,
    angles,
    angularVelocities,
    asymmetryScore,
    trunkConfidence: trunkTiltData.confidence,
  };
}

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

/**
 * Resample a numeric angle sequence to a fixed length using linear interpolation.
 * @param {number[]} values
 * @param {number} targetLength
 * @returns {number[]}
 */
export function resampleTrajectory(values, targetLength = 24) {
  if (!Array.isArray(values) || values.length === 0) return [];
  if (values.length === 1) return Array(targetLength).fill(values[0]);
  if (values.length === targetLength) return [...values];

  const out = new Array(targetLength);
  const scale = (values.length - 1) / Math.max(1, targetLength - 1);
  for (let i = 0; i < targetLength; i++) {
    const pos = i * scale;
    const lo = Math.floor(pos);
    const hi = Math.min(values.length - 1, lo + 1);
    const frac = pos - lo;
    out[i] = values[lo] + (values[hi] - values[lo]) * frac;
  }
  return out;
}

/**
 * Sakoe-Chiba banded Dynamic Time Warping distance (mean absolute angular error in degrees).
 * Speed-invariant comparison between a user's rep angle curve and a pre-extracted reference clip curve.
 * @param {number[]} seqA
 * @param {number[]} seqB
 * @param {number} bandWidth
 * @returns {number} Mean per-step angular distance in degrees
 */
export function computeDtwDistance(seqA, seqB, bandWidth = 4) {
  const n = seqA?.length || 0;
  const m = seqB?.length || 0;
  if (n === 0 || m === 0) return Infinity;

  const w = Math.max(bandWidth, Math.abs(n - m));
  const dp = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(Infinity));
  dp[0][0] = 0;

  for (let i = 1; i <= n; i++) {
    const jStart = Math.max(1, i - w);
    const jEnd = Math.min(m, i + w);
    for (let j = jStart; j <= jEnd; j++) {
      const cost = Math.abs(seqA[i - 1] - seqB[j - 1]);
      dp[i][j] = cost + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[n][m] / Math.max(n, m);
}

/**
 * Compare a completed rep's angle trajectory against a pre-extracted reference clip profile.
 * Uses phase-normalized DTW when `normalizedCurve` (0..100%) is available so camera perspective
 * differences between 2D reference clips and live phone video never cause false penalties,
 * while still catching erratic, double-bounced, or non-matching movement shapes.
 * Runs locally in < 0.2 ms per rep.
 * @param {number[]} repTrajectory
 * @param {{ curve?: number[], normalizedCurve?: number[], toleranceDeg?: number }} referenceProfile
 * @returns {{ similarity: number, dtwErrorDeg: number } | null}
 */
export function scoreRepAgainstReference(repTrajectory, referenceProfile) {
  if (!Array.isArray(repTrajectory) || repTrajectory.length < 6 || !referenceProfile) {
    return null;
  }

  const normRef = referenceProfile.normalizedCurve;
  if (Array.isArray(normRef) && normRef.length >= 6) {
    const startVal = repTrajectory[0];
    const minV = Math.min(...repTrajectory);
    const maxV = Math.max(...repTrajectory);
    const decreasing = Math.abs(startVal - minV) >= Math.abs(maxV - startVal);
    const peakVal = decreasing ? minV : maxV;
    const span = Math.max(1, Math.abs(peakVal - startVal));
    const normRep = repTrajectory.map(v => {
      const progress = decreasing ? (startVal - v) : (v - startVal);
      return Math.max(0, Math.min(100, (progress / span) * 100));
    });
    const resampled = resampleTrajectory(normRep, normRef.length);
    const dtwErrorPct = computeDtwDistance(resampled, normRef, Math.max(3, Math.round(normRef.length * 0.25)));
    const excess = Math.max(0, dtwErrorPct - 14);
    const similarity = Math.round(Math.max(0, Math.min(100, 100 - excess * 1.8)));
    return { similarity, dtwErrorDeg: Number(((dtwErrorPct / 100) * span).toFixed(1)) };
  }

  const refCurve = referenceProfile.curve;
  if (!Array.isArray(refCurve) || refCurve.length < 6) {
    return null;
  }
  const resampled = resampleTrajectory(repTrajectory, refCurve.length);
  const dtwErrorDeg = Number(computeDtwDistance(resampled, refCurve, Math.max(3, Math.round(refCurve.length * 0.2))).toFixed(1));
  const tolerance = referenceProfile.toleranceDeg ?? 7;
  const excess = Math.max(0, dtwErrorDeg - tolerance);
  const similarity = Math.round(Math.max(0, Math.min(100, 100 - excess * 2.2)));
  return { similarity, dtwErrorDeg };
}

const HUMAN_HEAD_INDEXES = [0, 2, 5, 7, 8];
const HUMAN_ARM_INDEXES = [13, 14, 15, 16];
const HUMAN_BODY_INDEXES = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

/**
 * Rejects false-positive pose detections on inanimate objects (bottles, chairs,
 * plants, cabinets, shadows) by requiring coherent human core landmarks,
 * sufficient visibility, and rotation-invariant anatomical proportions.
 * Works for standing front/side views, horizontal poses (plank, bench, pushup),
 * back-facing views, and close-up upper-body framing (seated curls/presses).
 * @param {Array<{x: number, y: number, z?: number, visibility?: number}>} landmarks
 * @returns {boolean}
 */
export function isPlausibleHumanPose(landmarks, options = {}) {
  if (!Array.isArray(landmarks) || landmarks.length < 25) return false;
  const heightScale = Number.isFinite(options?.heightScale) ? Math.max(0.85, Math.min(1.18, options.heightScale)) : 1;

  const isInFrame = (p, minVis = 0.55) => Boolean(
    p &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x >= -0.05 && p.x <= 1.05 &&
    p.y >= -0.05 && p.y <= 1.05 &&
    (p.visibility ?? 1) >= minVis,
  );
  const vis = p => p?.visibility ?? 1;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const avgPoint = pts => ({
    x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
    y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
  });

  const bodyVisibleCount = HUMAN_BODY_INDEXES.filter(i => isInFrame(landmarks[i], 0.55)).length;
  if (bodyVisibleCount < 5) return false;

  const headPts = HUMAN_HEAD_INDEXES.map(i => landmarks[i]).filter(p => isInFrame(p, 0.55));
  const lSh = isInFrame(landmarks[11], 0.55) ? landmarks[11] : null;
  const rSh = isInFrame(landmarks[12], 0.55) ? landmarks[12] : null;
  const lHip = isInFrame(landmarks[23], 0.55) ? landmarks[23] : null;
  const rHip = isInFrame(landmarks[24], 0.55) ? landmarks[24] : null;

  const shoulders = [lSh, rSh].filter(Boolean);
  const hips = [lHip, rHip].filter(Boolean);

  // Path 1: Standard torso-anchored pose (standing, side-view, plank, bench, squat, etc.)
  if (shoulders.length >= 1 && hips.length >= 1) {
    const corePts = [...shoulders, ...hips, ...(headPts.length ? [headPts[0]] : [])];
    const meanCoreVis = corePts.reduce((s, p) => s + vis(p), 0) / corePts.length;
    const allFourTorso = shoulders.length === 2 && hips.length === 2;

    // Require either a visible head or all 4 torso corners with high confidence (back view).
    if (!headPts.length && !(allFourTorso && meanCoreVis >= 0.68)) return false;
    if (meanCoreVis < 0.62) return false;

    const shMid = avgPoint(shoulders);
    const hipMid = avgPoint(hips);
    const torsoLen = dist(shMid, hipMid);
    const minTorso = 0.10 * Math.min(1, heightScale);
    if (torsoLen < minTorso || torsoLen > 0.85) return false;

    if (lSh && rSh && dist(lSh, rSh) > torsoLen * 1.45) return false;
    if (lHip && rHip && dist(lHip, rHip) > torsoLen * 1.35) return false;

    if (headPts.length) {
      const head = headPts[0];
      const headToShoulder = dist(head, shMid);
      if (headToShoulder < torsoLen * 0.04 || headToShoulder > torsoLen * 1.25) return false;

      // Head must lie on the shoulder side of the hip→shoulder axis (rotation-invariant).
      const tx = shMid.x - hipMid.x;
      const ty = shMid.y - hipMid.y;
      const hx = head.x - hipMid.x;
      const hy = head.y - hipMid.y;
      const proj = (hx * tx + hy * ty) / (torsoLen * torsoLen);
      if (proj < 0.5) return false;
    }

    return true;
  }

  // Path 2: Close-up upper-body pose (e.g. seated bicep curl where hips are below frame)
  const strongHead = HUMAN_HEAD_INDEXES.map(i => landmarks[i]).filter(p => isInFrame(p, 0.65));
  const strongArms = HUMAN_ARM_INDEXES.map(i => landmarks[i]).filter(p => isInFrame(p, 0.60));
  if (strongHead.length >= 2 && lSh && rSh && vis(lSh) >= 0.65 && vis(rSh) >= 0.65 && strongArms.length >= 2) {
    const shoulderWidth = dist(lSh, rSh);
    if (shoulderWidth < 0.12 || shoulderWidth > 0.80) return false;
    const shMid = avgPoint([lSh, rSh]);
    const headToShoulder = dist(strongHead[0], shMid);
    if (headToShoulder < shoulderWidth * 0.12 || headToShoulder > shoulderWidth * 1.45) return false;
    return true;
  }

  return false;
}

/**
 * Compare left vs right limb angles during a bilateral exercise to produce a
 * normalized balance reading [-1..1] and detect meaningful asymmetry.
 * @param {number} leftAngle
 * @param {number} rightAngle
 * @param {{ thresholds?: { readyAngle?: number, fullRom?: number }, id?: string }} rule
 * @returns {{ leftAngle: number, rightAngle: number, diffDeg: number, balance: number, status: 'balanced'|'left_low'|'right_low', hint: string|null }}
 */
export function evaluateSymmetry(leftAngle, rightAngle, rule) {
  const ready = rule?.thresholds?.readyAngle ?? 165;
  const full = rule?.thresholds?.fullRom ?? 85;
  const romL = calculateRomPct(leftAngle, ready, full);
  const romR = calculateRomPct(rightAngle, ready, full);
  const diffDeg = Math.round(leftAngle - rightAngle);
  const absDeg = Math.abs(diffDeg);
  const romDiff = romL - romR; // > 0 means left is further into ROM (right lagging)
  // balance: -1 = left lagging, 0 = balanced, +1 = right lagging
  const balance = Math.max(-1, Math.min(1, Number((romDiff / 38).toFixed(2))));

  const active = Math.max(romL, romR) >= 24;
  let status = 'balanced';
  let hint = null;
  if (active && absDeg >= 14 && Math.abs(romDiff) >= 16) {
    const isArmRaise = rule?.id === 'lateral_raise' || rule?.id === 'front_raise' || rule?.primaryJoint === 'shoulder';
    if (romDiff < 0) {
      status = 'left_low';
      hint = isArmRaise ? 'Left side is slightly lower.' : 'Keep your left side level with the right.';
    } else {
      status = 'right_low';
      hint = isArmRaise ? 'Right side is slightly lower.' : 'Keep your right side level with the left.';
    }
  }
  return {
    leftAngle: Math.round(leftAngle),
    rightAngle: Math.round(rightAngle),
    diffDeg,
    balance,
    status,
    hint,
  };
}

/**
 * Detect the unmistakable hands-free "one hand raised high overhead while the other
 * rests down" gesture so the athlete can finish a set without walking to the phone.
 * Rejects overhead bilateral lifts (both hands up) and shoulder-level raises.
 * @param {Array<{x: number, y: number, visibility?: number}>} landmarks
 * @returns {{ side: 'L'|'R', point: { x: number, y: number } } | null}
 */
export function detectRaisedSingleHand(landmarks) {
  if (!Array.isArray(landmarks) || landmarks.length < 17) return null;
  const visible = (p, min = 0.55) => Boolean(
    p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
    p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 &&
    (p.visibility ?? 1) >= min,
  );
  const head = [0, 2, 5].map(i => landmarks[i]).find(p => visible(p, 0.55));
  const lSh = landmarks[11];
  const rSh = landmarks[12];
  const lWr = landmarks[15];
  const rWr = landmarks[16];
  if (!head || !visible(lSh) || !visible(rSh) || !visible(lWr) || !visible(rWr)) return null;

  const lHip = visible(landmarks[23], 0.45) ? landmarks[23] : null;
  const rHip = visible(landmarks[24], 0.45) ? landmarks[24] : null;
  const shW = Math.hypot(lSh.x - rSh.x, lSh.y - rSh.y);
  const torsoH = lHip && rHip
    ? Math.hypot(((lSh.x + rSh.x) - (lHip.x + rHip.x)) / 2, ((lSh.y + rSh.y) - (lHip.y + rHip.y)) / 2)
    : shW * 1.45;
  const scale = Math.max(0.14, torsoH);

  const highLine = head.y - scale * 0.14;
  const leftUp = lWr.y < highLine;
  const rightUp = rWr.y < highLine;
  if (leftUp === rightUp) return null; // neither up, or BOTH hands up (overhead exercise)

  const leftDown = lWr.y > lSh.y + scale * 0.06;
  const rightDown = rWr.y > rSh.y + scale * 0.06;

  if (leftUp && rightDown) return { side: 'L', point: { x: lWr.x, y: lWr.y } };
  if (rightUp && leftDown) return { side: 'R', point: { x: rWr.x, y: rWr.y } };
  return null;
}

/**
 * Estimate whether the athlete is standing too close or too far from the camera,
 * calibrated gently by their profile height so taller/shorter users get accurate framing cues.
 * @param {Array<{x: number, y: number, visibility?: number}>} landmarks
 * @param {{ heightScale?: number }} [athleteProfile]
 * @returns {string|null}
 */
export function getDistanceFramingHint(landmarks, athleteProfile) {
  if (!Array.isArray(landmarks) || landmarks.length < 25) return null;
  const vis = p => Boolean(p && (p.visibility ?? 1) >= 0.55);
  const shs = [landmarks[11], landmarks[12]].filter(vis);
  const hips = [landmarks[23], landmarks[24]].filter(vis);
  if (!shs.length || !hips.length) return null;
  const sx = shs.reduce((s, p) => s + p.x, 0) / shs.length;
  const sy = shs.reduce((s, p) => s + p.y, 0) / shs.length;
  const hx = hips.reduce((s, p) => s + p.x, 0) / hips.length;
  const hy = hips.reduce((s, p) => s + p.y, 0) / hips.length;
  const torsoLen = Math.hypot(sx - hx, sy - hy);
  const heightScale = Number.isFinite(athleteProfile?.heightScale)
    ? Math.max(0.85, Math.min(1.18, athleteProfile.heightScale))
    : 1;
  // Taller users need to step back slightly earlier to keep full limb arcs in frame
  const maxTorso = 0.66 / Math.sqrt(heightScale);
  const minTorso = 0.14 * Math.sqrt(heightScale);
  if (torsoLen > maxTorso) return 'Step slightly back so your full movement stays in frame.';
  if (torsoLen < minTorso) return 'Step slightly closer for better tracking accuracy.';
  return null;
}



