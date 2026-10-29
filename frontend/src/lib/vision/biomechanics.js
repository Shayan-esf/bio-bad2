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

      if (!this.filters.has(keyX)) this.filters.set(keyX, new OneEuroFilter());
      if (!this.filters.has(keyY)) this.filters.set(keyY, new OneEuroFilter());
      if (!this.filters.has(keyZ)) this.filters.set(keyZ, new OneEuroFilter());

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
export function detectUserOrientation(landmarks) {
  if (!landmarks || landmarks.length < 25) return 'front';

  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];
  const nose = landmarks[0];

  if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) return 'front';

  const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
  const hipWidth = Math.abs(leftHip.x - rightHip.x);
  const torsoHeight = Math.abs((leftShoulder.y + rightShoulder.y) / 2 - (leftHip.y + rightHip.y) / 2);

  const aspect = shoulderWidth / Math.max(0.01, torsoHeight);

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
