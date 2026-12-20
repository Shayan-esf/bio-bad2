/**
 * frontend/src/lib/vision/rules.js
 * Client-side biomechanical rules catalog and matching heuristic.
 */

import referenceProfilesData from './reference-profiles.json' with { type: 'json' };

const REFERENCE_PROFILES = referenceProfilesData?.profiles || {};

export const LANDMARK_INDEXES = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
};

export const DEFAULT_RULES = {
  front_raise: {
    id: 'front_raise',
    name: 'Front Raise',
    aliases: ['0387', '1230', '4341', '6075', 'front raise', 'alternate front raise', 'نشر جلو', 'نشر از جلو'],
    category: 'shoulders',
    primaryJoint: 'shoulder',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Shoulder angle',
    framingHint: 'Turn slightly sideways so your hip, shoulder, and elbow stay in frame.',
    startHint: 'Raise your straight arm forward to shoulder height, then lower it back down.',
    angleJoints: { left: [23, 11, 13], right: [24, 12, 14] },
    thresholds: { readyAngle: 18, startEccentric: 32, fullRom: 85, parallelRom: 72, partialCutoff: 48, lockoutAngle: 30 },
    minEccentricMs: 180,
    minAngleSwing: 25,
    tempo: { idealLowerSec: 1.8, maxLowerSpeedMps: 0.68, minLoweringSec: 0.7 },
    patternSignature: {
      primaryJoints: ['shoulder'],
      forbiddenDominantJoints: ['knee', 'hip'],
    },
  },
  lateral_raise: {
    id: 'lateral_raise',
    name: 'Lateral Raise',
    aliases: ['0334', '0178', '0584', '2234', 'lateral raise', 'side raise', 'نشر جانب', 'نشر از جانب', 'نشر طرفین', 'نشر بغل'],
    category: 'shoulders',
    primaryJoint: 'shoulder',
    metric: 'jointAngle',
    preferredOrientation: 'front',
    angleLabel: 'Arm angle',
    framingHint: 'Face the camera so your hip, shoulder, and elbow stay in frame.',
    startHint: 'Raise your arm out to the side, then return to the start position.',
    angleJoints: { left: [23, 11, 13], right: [24, 12, 14] },
    thresholds: { readyAngle: 16, startEccentric: 29, fullRom: 85, parallelRom: 75, partialCutoff: 45, lockoutAngle: 24 },
    minEccentricMs: 180,
    minAngleSwing: 27,
    tempo: { idealLowerSec: 1.8, maxLowerSpeedMps: 0.65, minLoweringSec: 0.7 },
    patternSignature: {
      primaryJoints: ['shoulder'],
      forbiddenDominantJoints: ['elbow', 'knee', 'hip'],
    },
  },
  squat: {
    id: 'squat',
    preferredOrientation: 'side',
    framingHint: 'Show your shoulder, hip, knee, and ankle from the side. Knee alignment is checked from the front.',
    startHint: 'Stand tall to start your squat.',
    angleLabel: 'Knee angle',
    name: 'Squat',
    aliases: ['0043', '0026', 'barbell squat', 'dumbbell squat', 'bodyweight squat', 'goblet squat', 'اسکات'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    metric: 'jointAngle',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    // Body parts that fall back to this rule when neither the id nor the name matched
    // (a custom or newly imported exercise). "What the exercise trains" then picks the
    // joint that gets watched, instead of every unknown movement being counted as a squat.
    bodyParts: ['upper legs', 'lower legs'],
    thresholds: {
      readyAngle: 165,
      startEccentric: 150,
      fullRom: 85,
      parallelRom: 95,
      partialCutoff: 115,
      lockoutAngle: 158,
    },
    tempo: { idealLowerSec: 3, idealHoldSec: 1, idealWorkSec: 1, maxLowerSpeedMps: 0.85, minLoweringSec: 0.9 },
    faults: {
      kneeValgus: {
        id: 'knee_valgus',
        name: 'Knee Valgus',
        cue: 'Keep your knees aligned with your toes',
      },
      excessiveForwardLean: {
        id: 'excessive_lean',
        name: 'Excessive Forward Lean',
        cue: 'Keep your chest up',
      },
    },
    patternSignature: {
      primaryJoints: ['knee', 'hip'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: {
        knee: { eccentricMin: 70, concentricMax: 170 },
        hip: { eccentricMin: 60, concentricMax: 175 },
      },
      temporalConstraints: {
        minEccentricMs: 350,
        maxConcentricMs: 1500,
      },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  bench_press: {
    id: 'bench_press',
    name: 'Bench Press',
    aliases: ['0025', '0033', '0045', '0314', 'barbell bench press', 'dumbbell bench press', 'پرس سینه'],
    category: 'chest',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    bodyParts: ['chest'],
    thresholds: {
      readyAngle: 160,
      startEccentric: 145,
      fullRom: 80,
      parallelRom: 90,
      partialCutoff: 110,
      lockoutAngle: 154,
    },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.8 },
    faults: {
      elbowFlaring: {
        id: 'elbow_flaring',
        name: 'Elbow Flaring',
        cue: 'Tuck your elbows slightly in',
      },
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        elbow: { eccentricMin: 70, concentricMax: 165 },
      },
      temporalConstraints: {
        minEccentricMs: 350,
        maxConcentricMs: 1500,
      },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  bicep_curl: {
    id: 'bicep_curl',
    name: 'Bicep Curl',
    aliases: ['0070', '0294', '0313', 'barbell curl', 'dumbbell curl', 'hammer curl', 'جلوبازو'],
    category: 'arms',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    bodyParts: ['upper arms', 'lower arms'],
    thresholds: {
      readyAngle: 150,
      startEccentric: 130,
      fullRom: 55,
      parallelRom: 74,
      partialCutoff: 95,
      lockoutAngle: 125,
    },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.65, minLoweringSec: 0.75 },
    faults: {
      elbowDrift: {
        id: 'elbow_drift',
        name: 'Elbow Drift',
        cue: 'Keep your elbows pinned to your sides',
      },
    },
    patternSignature: {
      primaryJoints: ['elbow'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        elbow: { eccentricMin: 45, concentricMax: 160 },
      },
      temporalConstraints: {
        minEccentricMs: 350,
        maxConcentricMs: 1500,
      },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  deadlift: {
    id: 'deadlift',
    name: 'Deadlift',
    aliases: ['0032', 'romanian deadlift', 'barbell deadlift', 'rdl', 'ددلیفت'],
    category: 'back_legs',
    primaryJoint: 'hip',
    bilateral: true,
    metric: 'jointAngle',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
    bodyParts: ['back', 'hips', 'glutes'],
    thresholds: {
      readyAngle: 170,
      startEccentric: 150,
      fullRom: 85,
      parallelRom: 95,
      partialCutoff: 110,
      lockoutAngle: 163,
    },
    tempo: { idealLowerSec: 2.4, maxLowerSpeedMps: 0.80, minLoweringSec: 0.85 },
    faults: {
      spinalFlexion: {
        id: 'spinal_flexion',
        name: 'Spine Rounding',
        cue: 'Control your torso angle',
      },
    },
    patternSignature: {
      primaryJoints: ['hip', 'knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: {
        hip: { eccentricMin: 70, concentricMax: 175 },
      },
      temporalConstraints: {
        minEccentricMs: 350,
        maxConcentricMs: 1500,
      },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  shoulder_press: {
    id: 'shoulder_press',
    name: 'Shoulder Press',
    aliases: ['overhead press', 'military press', 'shoulder press', 'پرس سرشانه'],
    category: 'shoulders',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    bodyParts: ['shoulders'],
    thresholds: {
      readyAngle: 75,
      startEccentric: 95,
      fullRom: 165,
      parallelRom: 150,
      partialCutoff: 130,
      lockoutAngle: 82,
    },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.75 },
    faults: {
      incompleteLockout: {
        id: 'incomplete_lockout',
        name: 'Incomplete Lockout',
        cue: 'Press all the way to the top',
      },
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        elbow: { eccentricMin: 70, concentricMax: 170 },
      },
      temporalConstraints: {
        minEccentricMs: 350,
        maxConcentricMs: 1500,
      },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  /**
   * Lateral flexion / side bend family: standing cable side bend (0222), the Bosu-ball
   * crunch variation (0221) and the v2 (5657), dumbbell and 45° side bends.
   *
   * These movements have no joint that folds — the trunk itself leans. Watching a knee or
   * elbow angle here reads a flat ~173° line no matter how many reps are performed, which
   * is exactly why the generic squat fallback never counted them. The measured quantity is
   * therefore the torso's tilt from vertical (`metric: 'trunkTilt'`), and the thresholds
   * are degrees of lean rather than degrees of joint flexion:
   *
   *   upright (0–7°)  →  bend begins at 7°  →  full range at 30°  →  back to upright
   *
   * `calibrated: true` lets the rep counter learn the athlete's own neutral, because a
   * phone propped against a bench tilts the image's vertical by a few degrees — the same
   * reason the absolute number is meaningless here but not for a squat's knee angle.
   */
  side_bend: {
    id: 'side_bend',
    name: 'Side Bend',
    aliases: [
      '0222', '0221', '5657', '2576',
      'cable side bend', 'side bend', 'dumbbell side bend', '45 degree side bend',
      'lateral bend', 'lateral flexion', 'خم شدن به پهلو', 'کرانچ جانبی',
    ],
    category: 'core',
    primaryJoint: 'trunk',
    bilateral: false,
    metric: 'trunkTilt',
    preferredOrientation: 'front',
    calibrated: true,
    // Shown at the "joint angle" slot of the HUD: there is no joint, the trunk is leaning.
    angleLabel: 'Trunk tilt',
    focus: 'trunk',
    // Degrees of lean: ready ≈ upright, fullRom = a bend to about knee height.
    thresholds: {
      readyAngle: 2,
      startEccentric: 9,
      fullRom: 30,
      parallelRom: 25, // accepted as "full" at the top of the visible arc
      partialCutoff: 15,
      lockoutAngle: 5,
    },
    minAngleSwing: 12,
    // One second down, one second up is textbook; 0.35 s still leaves room for brisk
    // reps while a landmark snap (100–200 ms) cannot produce a count.
    minEccentricMs: 350,
    maxTilt: 50,
    tempo: { idealLowerSec: 1.6, maxLowerSpeedMps: 0.60, minLoweringSec: 0.6 },
    bodyParts: ['waist'],
    targets: ['obliques'],
    faults: {
      excessiveSideBend: {
        id: 'excessive_side_bend',
        name: 'Excessive Lateral Flexion',
        cue: 'Do not bend lower than your knee',
      },
    },
    patternSignature: {
      primaryJoints: ['trunk'],
      secondaryJoints: ['hip'],
      forbiddenDominantJoints: ['elbow', 'knee'],
      angleRanges: {
        trunk: { eccentricMin: 15, concentricMax: 45 },
      },
      temporalConstraints: {
        minEccentricMs: 350,
        maxConcentricMs: 1500,
      },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
};

for (const [id, rule] of Object.entries(DEFAULT_RULES)) {
  if (REFERENCE_PROFILES[id]) {
    rule.referenceProfile = REFERENCE_PROFILES[id];
  }
}


// The elbow cycle is shared, but a bench reference and its faults cannot evaluate a push-up.
export const PUSH_UP_RULE = {
  id: 'push_up',
  name: 'Push-up',
  category: 'chest',
  metric: 'jointAngle',
  primaryJoint: 'elbow',
  preferredOrientation: 'side',
  bilateral: true,
  angleJoints: DEFAULT_RULES.bench_press.angleJoints,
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

// A target muscle does not identify a motion. Only match movement families with a counting rule.
export function findClientVisionRule(id = '', name = '', ex = null) {
  const normId = String(id).toLowerCase().trim();
  const normName = String(name || ex?.n || '').toLowerCase()
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c_-]/g, ' ').replace(/\s+/g, ' ').trim();

  if (['0662', '2881', 'push_up', 'push-up', 'push up', 'pushup', 'شنا'].includes(normId) ||
      /\bpush ?ups?\b|^شنا(?:\s|$)/.test(normName)) return PUSH_UP_RULE;
  for (const rule of Object.values(DEFAULT_RULES)) {
    if (rule.id === normId || rule.aliases.includes(normId)) return rule;
  }
  if (/\bfront (?:[a-z]+ )?raises?\b|نشر (?:از )?جلو/.test(normName) &&
      !/\b(?:leg|hip|calf)\b/.test(normName)) return DEFAULT_RULES.front_raise;
  if (/\b(?:lateral|side) (?:[a-z]+ )?raises?\b|نشر (?:از )?(?:جانب|طرفین|بغل)/.test(normName) &&
      !/\b(?:leg|hip|rear|front|lying|plank|over|landmine)\b|خمیده|خوابیده/.test(normName)) return DEFAULT_RULES.lateral_raise;
  if (/side bends?|lateral (flexion|bend)|خم شدن به پهلو|خمش جانبی/.test(normName)) return DEFAULT_RULES.side_bend;
  if (/shoulder press|overhead press|military press|پرس\s*(?:سر\s*شانه|شانه)/.test(normName)) return DEFAULT_RULES.shoulder_press;
  if (/bench press|پرس\s*سینه/.test(normName)) return DEFAULT_RULES.bench_press;
  if (/deadlift|ددلیفت|دد لیفت|\brdl\b/.test(normName)) return DEFAULT_RULES.deadlift;
  if (/squat|اسکات|اسکوات/.test(normName) &&
      !/\b(?:split|hack|jump|jumping|pulse|pistol|single leg|lunge)\b|جهشی|پالسی|تپانچه|تک پا/.test(normName)) return DEFAULT_RULES.squat;
  if (/bicep|hammer curl|barbell curl|dumbbell curl|cable curl|جلو\s*بازو/.test(normName) && !/leg curl|wrist curl/.test(normName)) return DEFAULT_RULES.bicep_curl;
  return null;
}
