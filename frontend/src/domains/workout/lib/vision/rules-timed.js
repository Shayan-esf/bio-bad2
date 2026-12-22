/**
 * Timed isometric vision rules and push-up rule definition.
 */

// The elbow cycle is shared, but a bench reference and its faults cannot evaluate a push-up.
export const PUSH_UP_RULE = {
  id: 'push_up',
  name: 'Push-up',
  category: 'chest',
  metric: 'jointAngle',
  primaryJoint: 'elbow',
  preferredOrientation: 'side',
  bilateral: true,
  angleJoints: {
    left: [11, 13, 15],
    right: [12, 14, 16],
  },
  angleLabel: 'Elbow angle',
  framingHint: 'Place the camera to your side so your shoulder, elbow, wrist, hip, and ankle are visible.',
  startHint: 'Set up in a push-up position with arms extended.',
  thresholds: { readyAngle: 155, startEccentric: 133, fullRom: 85, parallelRom: 100, partialCutoff: 115, lockoutAngle: 145 },
  loweringPhase: 'first',
  tempo: { idealLowerSec: 2, idealHoldSec: 0.5, idealWorkSec: 1, minLoweringSec: 0.8 },
  faults: {
    bodyLine: { id: 'body_line', name: 'Body line', cue: 'Keep your shoulder, hip, and ankle in a straight line' },
  },
  patternSignature: { primaryJoints: ['elbow', 'shoulder'], forbiddenDominantJoints: ['knee'] },
};

export const TIMED_RULES = {
  plank: {
    id: 'plank',
    name: 'Plank',
    aliases: ['plank', 'forearm plank', 'high plank', 'elbow plank', 'پلانک'],
    category: 'core',
    primaryJoint: 'hip',
    bilateral: false,
    metric: 'isometricHold',
    preferredOrientation: 'side',
    angleLabel: 'Body line',
    framingHint: 'Position yourself sideways so your shoulder, hip, and ankle are visible.',
    startHint: 'Hold your body in a straight line to start the timer.',
    angleJoints: { left: [11, 23, 27], right: [12, 24, 28] },
    thresholds: { minAngle: 148, maxAngle: 185, fullRom: 175, readyAngle: 175 },
    holdCue: 'Keep your back flat and brace your core',
  },
  side_plank: {
    id: 'side_plank',
    name: 'Side Plank',
    aliases: ['side plank', 'side bridge', 'پلانک پهلو', 'پلانک جانبی'],
    category: 'core',
    primaryJoint: 'hip',
    bilateral: false,
    metric: 'isometricHold',
    preferredOrientation: 'front',
    angleLabel: 'Side line',
    framingHint: 'Face the camera in a side plank position.',
    startHint: 'Keep your hips lifted so your shoulder, hip, and ankle align.',
    angleJoints: { left: [11, 23, 27], right: [12, 24, 28] },
    thresholds: { minAngle: 148, maxAngle: 185, fullRom: 175, readyAngle: 175 },
    holdCue: 'Do not let your hips drop',
  },
  wall_sit: {
    id: 'wall_sit',
    name: 'Wall Sit',
    aliases: ['wall sit', 'wall squat', 'وال سیت', 'وال‌سیت', 'نشستن کنار دیوار'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: false,
    metric: 'isometricHold',
    preferredOrientation: 'side',
    angleLabel: 'Knee angle',
    framingHint: 'Position yourself sideways so your hip, knee, and ankle are visible.',
    startHint: 'Bend your knees near 90 degrees and hold steady.',
    angleJoints: { left: [23, 25, 27], right: [24, 26, 28] },
    thresholds: { minAngle: 72, maxAngle: 118, fullRom: 90, readyAngle: 90 },
    holdCue: 'Keep your knees near 90 degrees',
  },
  dead_hang: {
    id: 'dead_hang',
    name: 'Dead Hang',
    aliases: ['3297', 'dead hang', 'active hang', 'arch hang', 'آویزان', 'دد هنگ'],
    category: 'back',
    primaryJoint: 'shoulder',
    bilateral: true,
    metric: 'isometricHold',
    preferredOrientation: 'front',
    angleLabel: 'Shoulder extension',
    framingHint: 'Face the camera so your hip, shoulder, and elbow stay in frame.',
    startHint: 'Hang with straight arms so the timer counts.',
    angleJoints: { left: [23, 11, 13], right: [24, 12, 14] },
    thresholds: { minAngle: 140, maxAngle: 185, fullRom: 170, readyAngle: 170 },
    holdCue: 'Keep your arms straight',
  },
};

export function findTimedVisionRule(id = '', name = '', ex = null) {
  const normId = String(id).toLowerCase().trim();
  const normName = String(name || ex?.n || '').toLowerCase()
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c_-]/g, ' ').replace(/\s+/g, ' ').trim();

  for (const rule of Object.values(TIMED_RULES)) {
    if (rule.id === normId || rule.aliases.includes(normId)) return rule;
  }
  if (/side plank|side bridge|پلانک (?:پهلو|جانبی)/.test(normName)) return TIMED_RULES.side_plank;
  if (/plank|پلانک/.test(normName)) return TIMED_RULES.plank;
  if (/wall sit|wall squat|وال\s*سیت|نشستن کنار دیوار/.test(normName)) return TIMED_RULES.wall_sit;
  if (/dead hang|active hang|arch hang|دد هنگ|آویزان/.test(normName)) return TIMED_RULES.dead_hang;
  if (ex?.cat === 'isometric' || /\bhold\b/.test(normName)) {
    return { ...TIMED_RULES.plank, id: `timed_${normId || 'hold'}`, name: name || ex?.n || 'Hold' };
  }
  return null;
}
