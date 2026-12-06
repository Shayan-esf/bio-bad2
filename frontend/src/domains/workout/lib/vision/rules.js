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
  lateral_raise: {
    id: 'lateral_raise',
    name: 'نشر جانب',
    aliases: ['0334', '0178', '0584', '2234', 'lateral raise', 'side raise', 'نشر جانب', 'نشر از جانب', 'نشر طرفین', 'نشر بغل'],
    category: 'shoulders',
    primaryJoint: 'shoulder',
    metric: 'jointAngle',
    preferredOrientation: 'front',
    angleLabel: 'زاویه بازو',
    framingHint: 'روبه‌روی دوربین بایست تا لگن، شانه و آرنج در کادر باشند.',
    startHint: 'بازو را از کنار بدن بالا بیاور و دوباره به حالت شروع برگردان.',
    angleJoints: { left: [23, 11, 13], right: [24, 12, 14] },
    thresholds: { readyAngle: 16, startEccentric: 29, fullRom: 85, parallelRom: 75, partialCutoff: 45, lockoutAngle: 24 },
    minEccentricMs: 180,
    minAngleSwing: 27,
    patternSignature: {
      primaryJoints: ['shoulder'],
      forbiddenDominantJoints: ['elbow', 'knee', 'hip'],
    },
  },
  squat: {
    id: 'squat',
    name: 'اسکات',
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
      lockoutAngle: 165,
    },
    faults: {
      kneeValgus: {
        id: 'knee_valgus',
        nameFa: 'انحراف زانو به داخل',
        nameEn: 'Knee Valgus',
        cueFa: 'زانوها به سمت بیرون',
      },
      excessiveForwardLean: {
        id: 'excessive_lean',
        nameFa: 'خم شدن بیش از حد بالاتنه',
        nameEn: 'Excessive Forward Lean',
        cueFa: 'سینه را بالا نگه دار',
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
    name: 'پرس سینه و شنا',
    aliases: ['0025', '0033', '0045', '0314', '0662', 'push up', 'barbell bench press', 'dumbbell bench press', 'شنا', 'پرس سینه'],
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
      lockoutAngle: 160,
    },
    faults: {
      elbowFlaring: {
        id: 'elbow_flaring',
        nameFa: 'باز شدن بیش از حد آرنج‌ها',
        nameEn: 'Elbow Flaring',
        cueFa: 'آرنج‌ها را کمی جمع کن',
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
    name: 'جلو بازو',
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
      readyAngle: 155,
      startEccentric: 135,
      fullRom: 50,
      parallelRom: 65,
      partialCutoff: 90,
      lockoutAngle: 150,
    },
    faults: {
      elbowDrift: {
        id: 'elbow_drift',
        nameFa: 'حرکت آرنج‌ها به جلو',
        nameEn: 'Elbow Drift',
        cueFa: 'آرنج‌ها کنار پهلو ثابت',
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
    name: 'ددلیفت',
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
      lockoutAngle: 170,
    },
    faults: {
      spinalFlexion: {
        id: 'spinal_flexion',
        nameFa: 'گرد شدن کمر',
        nameEn: 'Spine Rounding',
        cueFa: 'گودی کمر را حفظ کن',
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
    name: 'پرس سرشانه',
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
      lockoutAngle: 75,
    },
    faults: {
      incompleteLockout: {
        id: 'incomplete_lockout',
        nameFa: 'عدم قفل کامل دست‌ها',
        nameEn: 'Incomplete Lockout',
        cueFa: 'کامل تا بالا پرس کن',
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
    name: 'خم شدن به پهلو',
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
    angleLabel: 'شیب تنه',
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
    // A quarter-bend still counts, but is scored as a partial rep rather than ignored:
    // 12° of real lean (≈ a hand to the ribs) is unambiguous; a 5° sway is not.
    minAngleSwing: 12,
    // One second down, one second up is textbook; 0.35 s still leaves room for brisk
    // reps while a landmark snap (100–200 ms) cannot produce a count.
    minEccentricMs: 350,
    maxTilt: 50,
    bodyParts: ['waist'],
    targets: ['obliques'],
    faults: {
      excessiveSideBend: {
        id: 'excessive_side_bend',
        nameFa: 'خم شدن بیش از حد به پهلو',
        nameEn: 'Excessive Lateral Flexion',
        cueFa: 'تا پایین‌تر از زانو خم نشو',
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


// A target muscle does not identify a motion. Only match movement families with a counting rule.
export function findClientVisionRule(id = '', name = '', ex = null) {
  const normId = String(id).toLowerCase().trim();
  const normName = String(name || ex?.n || '').toLowerCase()
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c_-]/g, ' ').replace(/\s+/g, ' ').trim();

  for (const rule of Object.values(DEFAULT_RULES)) {
    if (rule.id === normId || rule.aliases.includes(normId)) return rule;
  }
  if (/\b(?:lateral|side) (?:[a-z]+ )?raises?\b|نشر (?:از )?(?:جانب|طرفین|بغل)/.test(normName) &&
      !/\b(?:leg|hip|rear|front|lying|plank|over|landmine)\b|خمیده|خوابیده/.test(normName)) return DEFAULT_RULES.lateral_raise;
  if (/side bends?|lateral (flexion|bend)|خم شدن به پهلو|خمش جانبی/.test(normName)) return DEFAULT_RULES.side_bend;
  if (/shoulder press|overhead press|military press|پرس\s*(?:سر\s*شانه|شانه)/.test(normName)) return DEFAULT_RULES.shoulder_press;
  if (/bench press|push ?up|پرس\s*سینه|^شنا(?:\s|$)/.test(normName)) return DEFAULT_RULES.bench_press;
  if (/deadlift|ددلیفت|دد لیفت|\brdl\b/.test(normName)) return DEFAULT_RULES.deadlift;
  if (/squat|اسکات|اسکوات/.test(normName) &&
      !/\b(?:split|hack|jump|jumping|pulse|pistol|single leg|lunge)\b|جهشی|پالسی|تپانچه|تک پا/.test(normName)) return DEFAULT_RULES.squat;
  if (/bicep|hammer curl|barbell curl|dumbbell curl|cable curl|جلو\s*بازو/.test(normName) && !/leg curl|wrist curl/.test(normName)) return DEFAULT_RULES.bicep_curl;
  return null;
}
