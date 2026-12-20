import {
  calculateAngle, checkElbowDrift, checkElbowFlare, checkExcessiveLean,
  checkExcessiveSideBend, checkKneeValgus, checkSpinalFlexion,
} from './biomechanics.js';

const joints = {
  knee: [[23, 25, 27], [24, 26, 28]],
  hip: [[11, 23, 25], [12, 24, 26]],
  elbow: [[11, 13, 15], [12, 14, 16]],
  shoulder: [[23, 11, 13], [24, 12, 14]],
};

export const visiblePoint = (p, min = 0.6) => Boolean(p && p.x >= 0 && p.x <= 1 &&
  p.y >= 0 && p.y <= 1 && p.visibility >= min);

// The sliding-window validator only consumes the angles named by the exercise.
export function patternAngles(rule, primaryAngle, raw, geometry) {
  const angles = { [rule.primaryJoint]: primaryAngle };
  const signature = rule.patternSignature;
  for (const joint of [...(signature?.primaryJoints || []), ...(signature?.forbiddenDominantJoints || [])]) {
    if (joint in angles || !joints[joint]) continue;
    let sum = 0;
    let count = 0;
    for (const [a, b, c] of joints[joint]) {
      if (!visiblePoint(raw[a]) || !visiblePoint(raw[b]) || !visiblePoint(raw[c])) continue;
      sum += calculateAngle(geometry[a], geometry[b], geometry[c], true);
      count++;
    }
    angles[joint] = count ? sum / count : null;
  }
  return angles;
}

// A standing elbow curl is not a push-up. Only reject a visibly upright torso,
// leaving missing hip data to the form coverage check.
export function uprightDuringFloorExercise(rule, raw, side, aspect) {
  if (!['push_up', 'plank', 'side_plank'].includes(rule.id)) return false;
  const [sh, hip] = side === 'right' ? [12, 24] : [11, 23];
  const a = raw[sh];
  const b = raw[hip];
  return visiblePoint(a, 0.75) && visiblePoint(b, 0.75) &&
    b.y - a.y > Math.max(0.13, Math.abs(a.x - b.x) * aspect * 1.6);
}

export function analyzeForm({ rule, raw, geometry, image, orientation, side, angle, tilt }) {
  const [sh, el, hip, knee, ankle] = side === 'right' ? [12, 14, 24, 26, 28] : [11, 13, 23, 25, 27];
  const visible = (...ids) => ids.every(i => visiblePoint(raw[i], 0.75));
  const profile = orientation.startsWith('side') && visible(sh, hip) &&
    visiblePoint(raw[11]) && visiblePoint(raw[12]);
  const front = orientation === 'front' && visible(11, 12, 23, 24);
  const checks = [];
  const faults = [];
  function check(id, label, available, test, reason) {
    checks.push({ id, label, available, reason });
    if (available && test()) faults.push(id);
  }

  let hipAngle = null;
  if (rule.id === 'squat') {
    const canSeeHip = profile && visible(knee);
    if (canSeeHip) hipAngle = calculateAngle(geometry[sh], geometry[hip], geometry[knee], true);
    check('excessiveForwardLean', 'Torso lean', canSeeHip,
      () => checkExcessiveLean(geometry[sh], geometry[hip]), 'Needs side view');
    const legs = front && visible(25, 26, 27, 28) && Math.abs(image[27].x - image[28].x) > 0.08;
    check('kneeValgus', 'Knee alignment', legs, () => angle < 145 &&
      checkKneeValgus(image[23], image[25], image[27], image[24], image[26], image[28]), 'Needs front view');
  } else if (rule.id === 'push_up') {
    const line = profile && visible(ankle) && Math.abs(image[sh].x - image[ankle].x) > Math.abs(image[sh].y - image[ankle].y);
    if (line) hipAngle = calculateAngle(geometry[sh], geometry[hip], geometry[ankle], true);
    check('bodyLine', 'Body line', line, () => hipAngle < 155, 'Needs side view to ankles');
  } else if (rule.id === 'bench_press') {
    check('elbowFlaring', 'Elbow flare', front && visible(el),
      () => angle < 125 && checkElbowFlare(geometry[hip], geometry[sh], geometry[el]), 'Needs full upper-body view');
  } else if (rule.id === 'bicep_curl') {
    check('elbowDrift', 'Elbow stability', profile && visible(el),
      () => checkElbowDrift(geometry[hip], geometry[sh], geometry[el]), 'Needs side view');
  } else if (rule.id === 'deadlift') {
    check('spinalFlexion', 'Torso lean', profile && visible(knee),
      () => checkSpinalFlexion(geometry[sh], geometry[hip], geometry[knee]), 'Needs side view');
  } else if (rule.id === 'side_bend') {
    check('excessiveSideBend', 'Lateral tilt', front,
      () => checkExcessiveSideBend(tilt, rule.maxTilt ?? 50), 'Needs front view');
  }
  const scope = checks.find(c => c.available)?.id ?? null;
  return { checks, scope, hipAngle, faults };
}
