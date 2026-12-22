/**
 * frontend/src/lib/vision/rules.js
 * Client-side biomechanical rules catalog and matching heuristic.
 */

import referenceProfilesData from './reference-profiles.json' with { type: 'json' };
import { PUSH_UP_RULE, TIMED_RULES, findTimedVisionRule } from './rules-timed.js';
import { buildExtraRules, matchClientVisionRule } from './rules-extra.js';
export { PUSH_UP_RULE, TIMED_RULES, findTimedVisionRule };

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
  lunge: {
    id: 'lunge',
    name: 'Lunge',
    aliases: ['0054', '0336', '0612', '0676', 'barbell lunge', 'dumbbell lunge', 'lunge', 'reverse lunge', 'walking lunge', 'لانج', 'لانگز'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: false,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Front knee angle',
    framingHint: 'Stand sideways so your hip, knee, and ankle stay clearly visible.',
    startHint: 'Step into a controlled lunge with your torso upright.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    thresholds: {
      readyAngle: 165,
      startEccentric: 148,
      fullRom: 90,
      parallelRom: 100,
      partialCutoff: 120,
      lockoutAngle: 160,
    },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.78, minLoweringSec: 0.75 },
    faults: {
      kneeValgus: {
        id: 'knee_valgus',
        name: 'Knee Valgus',
        cue: 'Keep your front knee aligned with your toes',
      },
      excessiveForwardLean: {
        id: 'excessive_lean',
        name: 'Excessive Forward Lean',
        cue: 'Keep your torso tall and chest up',
      },
    },
    patternSignature: {
      primaryJoints: ['knee', 'hip'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: {
        knee: { eccentricMin: 80, concentricMax: 170 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  barbell_row: {
    id: 'barbell_row',
    name: 'Bent-Over Row',
    aliases: ['0027', '0118', '0293', 'barbell bent over row', 'dumbbell bent over row', 'bent over row', 'barbell row', 'زیربغل هالتر خم', 'زیر بغل هالتر خم', 'زیربغل دمبل خم'],
    category: 'back',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Elbow angle',
    framingHint: 'Turn sideways with a flat back so shoulder, elbow, and wrist stay visible.',
    startHint: 'Hinge at the hips and keep your torso still while rowing.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: {
      readyAngle: 160,
      startEccentric: 142,
      fullRom: 80,
      parallelRom: 95,
      partialCutoff: 118,
      lockoutAngle: 152,
    },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.7 },
    faults: {
      bodySwing: {
        id: 'body_swing',
        name: 'Torso Momentum',
        cue: 'Keep your back angle steady and pull with your lats',
      },
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee'],
      angleRanges: {
        elbow: { eccentricMin: 70, concentricMax: 165 },
      },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  pull_up: {
    id: 'pull_up',
    name: 'Pull-Up',
    aliases: ['0651', '0652', '0253', '1326', 'pull up', 'pull-up', 'chin up', 'chin-up', 'بارفیکس'],
    category: 'back',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'front',
    angleLabel: 'Elbow angle',
    framingHint: 'Face the camera so your shoulders, elbows, and wrists stay in frame.',
    startHint: 'Start from a controlled dead hang, then pull your chin above the bar.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: { readyAngle: 160, startEccentric: 142, fullRom: 70, parallelRom: 85, partialCutoff: 110, lockoutAngle: 152 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.75, minLoweringSec: 0.7 },
    faults: {
      incompleteRom: { id: 'incomplete_rom', name: 'Incomplete ROM', cue: 'Pull your chin over the bar and lower to full extension' },
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee'],
      angleRanges: { elbow: { eccentricMin: 60, concentricMax: 170 } },
      temporalConstraints: { minEccentricMs: 300, maxConcentricMs: 2500 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  lat_pulldown: {
    id: 'lat_pulldown',
    name: 'Lat Pulldown',
    aliases: ['0150', '0153', '0177', '0197', 'lat pulldown', 'lateral pulldown', 'cable pulldown', 'زیربغل سیم کش', 'زیربغل سیم‌کش'],
    category: 'back',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'front',
    angleLabel: 'Elbow angle',
    framingHint: 'Face the camera so both arms and your upper torso are visible.',
    startHint: 'Start with arms fully extended overhead and pull down to your upper chest.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: { readyAngle: 162, startEccentric: 145, fullRom: 72, parallelRom: 88, partialCutoff: 112, lockoutAngle: 152 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.7 },
    faults: {
      bodySwing: { id: 'body_swing', name: 'Torso Lean Back', cue: 'Keep your chest tall and pull with your elbows' },
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee'],
      angleRanges: { elbow: { eccentricMin: 60, concentricMax: 170 } },
      temporalConstraints: { minEccentricMs: 300, maxConcentricMs: 2200 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  calf_raise: {
    id: 'calf_raise',
    name: 'Calf Raise',
    aliases: ['0108', '0111', '0417', '0605', 'standing calf raise', 'calf raise', 'ساق پا'],
    category: 'legs',
    primaryJoint: 'ankle',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Ankle angle',
    framingHint: 'Turn sideways so your knee, ankle, and toes stay visible.',
    startHint: 'Keep your knees straight and drive up onto the balls of your feet.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE, 31],
      right: [LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE, 32],
    },
    thresholds: { readyAngle: 95, startEccentric: 105, fullRom: 132, parallelRom: 122, partialCutoff: 112, lockoutAngle: 100 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.65, minLoweringSec: 0.65 },
    faults: {
      kneeBend: { id: 'knee_bend', name: 'Knee Bend', cue: 'Keep your knees straight throughout the rep' },
    },
    patternSignature: {
      primaryJoints: ['ankle'],
      secondaryJoints: ['knee'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: { ankle: { eccentricMin: 85, concentricMax: 145 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 2000 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  hip_thrust: {
    id: 'hip_thrust',
    name: 'Hip Thrust',
    aliases: ['1060', '1061', '1062', 'barbell hip thrust', 'hip thrust', 'هیپ تراست'],
    category: 'legs',
    primaryJoint: 'hip',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Hip angle',
    framingHint: 'Position the camera to your side showing shoulder, hip, and knee.',
    startHint: 'Drive through your heels and lock out your hips at the top.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
    thresholds: { readyAngle: 110, startEccentric: 125, fullRom: 172, parallelRom: 162, partialCutoff: 145, lockoutAngle: 118 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.7 },
    faults: {
      hyperExtension: { id: 'hyper_extension', name: 'Lumbar Hyperextension', cue: 'Squeeze your glutes at lockout without arching your lower back' },
    },
    patternSignature: {
      primaryJoints: ['hip', 'knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: { hip: { eccentricMin: 95, concentricMax: 180 } },
      temporalConstraints: { minEccentricMs: 300, maxConcentricMs: 2000 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  triceps_extension: {
    id: 'triceps_extension',
    name: 'Triceps Extension',
    aliases: ['triceps extension', 'tricep pushdown', 'pushdown', 'skullcrusher', 'kickback', 'dip', 'پشت بازو'],
    category: 'arms',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Elbow angle',
    framingHint: 'Turn sideways so your shoulder, elbow, and wrist stay visible.',
    startHint: 'Keep your upper arms pinned and extend smoothly at the elbow.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: { readyAngle: 80, startEccentric: 98, fullRom: 162, parallelRom: 150, partialCutoff: 128, lockoutAngle: 88 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.68, minLoweringSec: 0.65 },
    faults: { elbowDrift: { id: 'elbow_drift', name: 'Elbow Drift', cue: 'Keep your elbows pinned to your sides' } },
    patternSignature: {
      primaryJoints: ['elbow'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: { elbow: { eccentricMin: 70, concentricMax: 170 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  leg_extension: {
    id: 'leg_extension',
    name: 'Leg Extension',
    aliases: ['leg extension', 'knee extension', 'جلو پا'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Knee angle',
    framingHint: 'Position the camera to your side showing hip, knee, and ankle.',
    startHint: 'Extend your knees smoothly and pause briefly at the top.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    thresholds: { readyAngle: 92, startEccentric: 108, fullRom: 168, parallelRom: 155, partialCutoff: 132, lockoutAngle: 98 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.65 },
    faults: { incompleteRom: { id: 'incomplete_rom', name: 'Incomplete Extension', cue: 'Extend fully through your quads' } },
    patternSignature: {
      primaryJoints: ['knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: { knee: { eccentricMin: 85, concentricMax: 175 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  leg_curl: {
    id: 'leg_curl',
    name: 'Leg Curl',
    aliases: ['leg curl', 'hamstring curl', 'nordic curl', 'پشت پا'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Knee angle',
    framingHint: 'Position the camera to your side showing hip, knee, and ankle.',
    startHint: 'Curl your heels smoothly toward your glutes with hips steady.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    thresholds: { readyAngle: 165, startEccentric: 148, fullRom: 82, parallelRom: 96, partialCutoff: 120, lockoutAngle: 156 },
    tempo: { idealLowerSec: 2.0, maxLowerSpeedMps: 0.72, minLoweringSec: 0.65 },
    faults: { incompleteRom: { id: 'incomplete_rom', name: 'Incomplete Flexion', cue: 'Curl smoothly through full hamstring contraction' } },
    patternSignature: {
      primaryJoints: ['knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: { knee: { eccentricMin: 70, concentricMax: 175 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  crunch: {
    id: 'crunch',
    name: 'Crunch',
    aliases: ['crunch', 'sit up', 'sit-up', 'leg raise', 'v-up', 'کرانچ', 'درازنشست'],
    category: 'core',
    primaryJoint: 'hip',
    bilateral: false,
    metric: 'jointAngle',
    preferredOrientation: 'side',
    angleLabel: 'Hip angle',
    framingHint: 'Place the camera to your side showing shoulder, hip, and knee.',
    startHint: 'Curl smoothly with core tension and avoid swinging.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
    thresholds: { readyAngle: 150, startEccentric: 135, fullRom: 92, parallelRom: 105, partialCutoff: 122, lockoutAngle: 144 },
    tempo: { idealLowerSec: 1.8, maxLowerSpeedMps: 0.7, minLoweringSec: 0.6 },
    faults: { bodySwing: { id: 'body_swing', name: 'Momentum Swing', cue: 'Move smoothly with core control' } },
    patternSignature: {
      primaryJoints: ['hip'],
      secondaryJoints: ['trunk'],
      forbiddenDominantJoints: ['elbow'],
      angleRanges: { hip: { eccentricMin: 80, concentricMax: 165 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 2000 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
  ...buildExtraRules(LANDMARK_INDEXES),
};

for (const [id, rule] of Object.entries(DEFAULT_RULES)) {
  if (REFERENCE_PROFILES[id]) {
    rule.referenceProfile = REFERENCE_PROFILES[id];
  }
}


// A target muscle does not identify a motion. Only match movement families with a counting rule.
export function findClientVisionRule(id = '', name = '', ex = null) {
  return matchClientVisionRule(DEFAULT_RULES, PUSH_UP_RULE, id, name, ex);
}
