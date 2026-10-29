/**
 * frontend/src/lib/vision/rules.js
 * Client-side biomechanical rules catalog and matching heuristic.
 */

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
  squat: {
    id: 'squat',
    name: 'اسکات',
    aliases: ['0043', '0044', '0045', 'barbell squat', 'dumbbell squat', 'bodyweight squat', 'goblet squat', 'اسکات'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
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
  },
  bench_press: {
    id: 'bench_press',
    name: 'پرس سینه و شنا',
    aliases: ['0025', '0026', '0662', 'push up', 'barbell bench press', 'dumbbell bench press', 'شنا', 'پرس سینه'],
    category: 'chest',
    primaryJoint: 'elbow',
    bilateral: true,
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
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
  },
  bicep_curl: {
    id: 'bicep_curl',
    name: 'جلو بازو',
    aliases: ['0294', '0295', '0313', '0314', 'barbell curl', 'dumbbell curl', 'hammer curl', 'جلوبازو'],
    category: 'arms',
    primaryJoint: 'elbow',
    bilateral: true,
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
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
  },
  deadlift: {
    id: 'deadlift',
    name: 'ددلیفت',
    aliases: ['0032', '0033', 'romanian deadlift', 'barbell deadlift', 'rdl', 'ددلیفت'],
    category: 'back_legs',
    primaryJoint: 'hip',
    bilateral: true,
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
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
  },
  shoulder_press: {
    id: 'shoulder_press',
    name: 'پرس سرشانه',
    aliases: ['0070', '0071', 'overhead press', 'military press', 'dumbbell press', 'سرشانه'],
    category: 'shoulders',
    primaryJoint: 'elbow',
    bilateral: true,
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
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
  },
};

export function findClientVisionRule(id = '', name = '') {
  const normId = String(id).toLowerCase().trim();
  const normName = String(name).toLowerCase().trim();

  for (const rule of Object.values(DEFAULT_RULES)) {
    if (rule.id === normId) return rule;
    if (rule.aliases?.some(a => normId.includes(a.toLowerCase()) || normName.includes(a.toLowerCase()))) {
      return rule;
    }
  }

  // Fallback heuristic: keyword matching
  if (/squat|اسکات|legs|پا/i.test(normName) || /squat/i.test(normId)) return DEFAULT_RULES.squat;
  if (/bench|push|سینه|شنا/i.test(normName)) return DEFAULT_RULES.bench_press;
  if (/curl|بازو/i.test(normName)) return DEFAULT_RULES.bicep_curl;
  if (/deadlift|ددلیفت|rdl/i.test(normName)) return DEFAULT_RULES.deadlift;
  if (/press|سرشانه|shoulder/i.test(normName)) return DEFAULT_RULES.shoulder_press;

  // Default to squat rule if movement unknown
  return DEFAULT_RULES.squat;
}
