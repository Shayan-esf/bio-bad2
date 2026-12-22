/* Human pose plausibility, ROM %, symmetry, hand-raise gesture, and framing hints (pure). */

export function calculateRomPct(currentAngle, startAngle, targetAngle) {
  if (startAngle === targetAngle) return 100;
  const totalRange = Math.abs(startAngle - targetAngle);
  const currentProgress = Math.abs(startAngle - currentAngle);
  if ((startAngle > targetAngle && currentAngle > startAngle) ||
      (startAngle < targetAngle && currentAngle < startAngle)) {
    return 0;
  }
  const pct = (currentProgress / totalRange) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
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




