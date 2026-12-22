/* Exercise biomechanics rules (part C: calf_raise..side_bend). */
import { LANDMARK_INDEXES } from './landmarks.js';
export const RULES_C = {
  // Calf Raise (ساق پا ایستاده)
  calf_raise: {
    id: 'calf_raise',
    name: 'ساق پا ایستاده',
    aliases: ['0108', '0111', '0417', '0605', 'standing calf raise', 'calf raise'],
    category: 'legs',
    primaryJoint: 'ankle',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE, 31],
      right: [LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE, 32],
    },
    thresholds: {
      readyAngle: 95,
      startEccentric: 105,
      fullRom: 132,
      parallelRom: 122,
      partialCutoff: 112,
      lockoutAngle: 100,
    },
    faults: {
      kneeBend: {
        id: 'knee_bend',
        nameFa: 'خم کردن زانو هنگام بالا آمدن',
        nameEn: 'Knee Bend During Calf Raise',
        cueFa: 'زانوها را صاف و قفل نگه دار',
        severity: 'low',
      },
    },
    cues: {
      start: 'پاشنه پایین، زانو صاف',
      inflection: 'مکث کوتاه روی پنجه، آرام پایین بیا',
      complete: 'تکرار صحیح',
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

  // Hip Thrust (هیپ تراست)
  hip_thrust: {
    id: 'hip_thrust',
    name: 'هیپ تراست',
    aliases: ['1060', '1061', '1062', 'barbell hip thrust', 'hip thrust'],
    category: 'legs',
    primaryJoint: 'hip',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
    thresholds: {
      readyAngle: 110,
      startEccentric: 125,
      fullRom: 172,
      parallelRom: 162,
      partialCutoff: 145,
      lockoutAngle: 118,
    },
    faults: {
      hyperExtension: {
        id: 'hyper_extension',
        nameFa: 'قوس بیش از حد به کمر در بالا',
        nameEn: 'Lumbar Hyperextension',
        cueFa: 'در بالا فقط باسن را منقبض کن و دنده‌ها را پایین نگه دار',
        severity: 'high',
      },
    },
    cues: {
      start: 'لگن پایین، چانه کمی داخل',
      inflection: 'قفل کامل باسن در خط صاف',
      complete: 'تکرار صحیح',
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

  // Triceps Extension (پشت بازو)
  triceps_extension: {
    id: 'triceps_extension',
    name: 'پشت بازو',
    aliases: ['triceps extension', 'tricep pushdown', 'pushdown', 'skullcrusher', 'kickback', 'dip'],
    category: 'arms',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: { readyAngle: 80, startEccentric: 98, fullRom: 162, parallelRom: 150, partialCutoff: 128, lockoutAngle: 88 },
    faults: {
      elbowDrift: {
        id: 'elbow_drift',
        nameFa: 'حرکت دادن آرنج‌ها به جلو و عقب',
        nameEn: 'Elbow Drift',
        cueFa: 'آرنج‌ها را کنار بدن ثابت نگه دار و فقط ساعد را باز کن',
        severity: 'medium',
      },
    },
    cues: { start: 'آرنج ثابت کنار بدن', inflection: 'باز شدن کامل آرنج، آرام برگرد', complete: 'تکرار صحیح' },
    patternSignature: {
      primaryJoints: ['elbow'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: { elbow: { eccentricMin: 70, concentricMax: 170 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Leg Extension (جلو پا)
  leg_extension: {
    id: 'leg_extension',
    name: 'جلو پا',
    aliases: ['leg extension', 'knee extension'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    thresholds: { readyAngle: 92, startEccentric: 108, fullRom: 168, parallelRom: 155, partialCutoff: 132, lockoutAngle: 98 },
    faults: {
      incompleteRom: {
        id: 'incomplete_rom',
        nameFa: 'باز نکردن کامل زانو در بالا',
        nameEn: 'Incomplete Extension',
        cueFa: 'در بالا پا را تا انقباض کامل چهارسر صاف کن',
        severity: 'low',
      },
    },
    cues: { start: 'پشت چسبیده به تکیه‌گاه', inflection: 'انقباض چهارسر در بالا، کنترل‌شده پایین بیا', complete: 'تکرار صحیح' },
    patternSignature: {
      primaryJoints: ['knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: { knee: { eccentricMin: 85, concentricMax: 175 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Leg Curl (پشت پا)
  leg_curl: {
    id: 'leg_curl',
    name: 'پشت پا',
    aliases: ['leg curl', 'hamstring curl', 'nordic curl'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    thresholds: { readyAngle: 165, startEccentric: 148, fullRom: 82, parallelRom: 96, partialCutoff: 120, lockoutAngle: 156 },
    faults: {
      incompleteRom: {
        id: 'incomplete_rom',
        nameFa: 'خم نکردن کامل زانو',
        nameEn: 'Incomplete Flexion',
        cueFa: 'پاشنه را با کنترل تا نزدیک باسن جمع کن',
        severity: 'low',
      },
    },
    cues: { start: 'لگن ثابت روی تشک یا صندلی', inflection: 'انقباض کامل همسترینگ، آرام باز کن', complete: 'تکرار صحیح' },
    patternSignature: {
      primaryJoints: ['knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: { knee: { eccentricMin: 70, concentricMax: 175 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Crunch / Sit-Up (کرانچ و شکم)
  crunch: {
    id: 'crunch',
    name: 'کرانچ و درازنشست',
    aliases: ['crunch', 'sit up', 'sit-up', 'leg raise', 'v-up'],
    category: 'core',
    primaryJoint: 'hip',
    bilateral: false,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
    thresholds: { readyAngle: 150, startEccentric: 135, fullRom: 92, parallelRom: 105, partialCutoff: 122, lockoutAngle: 144 },
    faults: {
      bodySwing: {
        id: 'body_swing',
        nameFa: 'استفاده از ضربه برای بالا آمدن',
        nameEn: 'Momentum Swing',
        cueFa: 'حرکت را آرام و با انقباض شکم انجام بده',
        severity: 'medium',
      },
    },
    cues: { start: 'کمر روی زمین، چانه آرام', inflection: 'انقباض کامل شکم، کنترل‌شده برگرد', complete: 'تکرار صحیح' },
    patternSignature: {
      primaryJoints: ['hip'],
      secondaryJoints: ['trunk'],
      forbiddenDominantJoints: ['elbow'],
      angleRanges: { hip: { eccentricMin: 80, concentricMax: 165 } },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 2000 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Shrug (شراگ)
  shrug: {
    id: 'shrug',
    name: 'شراگ',
    aliases: ['shrug', 'barbell shrug', 'dumbbell shrug'],
    category: 'shoulders',
    primaryJoint: 'shoulder',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'front',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW],
    },
    thresholds: { readyAngle: 12, startEccentric: 18, fullRom: 34, parallelRom: 28, partialCutoff: 22, lockoutAngle: 14 },
    minAngleSwing: 14,
    faults: {
      rollingShoulders: {
        id: 'rolling_shoulders',
        nameFa: 'چرخاندن شانه‌ها به‌جای حرکت عمودی',
        nameEn: 'Shoulder Rolling',
        cueFa: 'شانه‌ها را مستقیم به سمت گوش بالا ببر و پایین بیاور',
        severity: 'low',
      },
    },
    cues: { start: 'شانه‌ها رها و پایین', inflection: 'مکث کوتاه در اوج انقباض کول', complete: 'تکرار صحیح' },
    patternSignature: {
      primaryJoints: ['shoulder'],
      secondaryJoints: ['neck'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: { shoulder: { eccentricMin: 10, concentricMax: 40 } },
      temporalConstraints: { minEccentricMs: 200, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Lateral Flexion / Side Bend (خم شدن به پهلو)
  side_bend: {
    id: 'side_bend',
    name: 'خم شدن به پهلو',
    aliases: ['0222', '0221', '5657', '2576', 'cable side bend', 'side bend', 'dumbbell side bend', 'lateral bend'],
    category: 'core',
    primaryJoint: 'trunk',
    bilateral: false,
    metric: 'trunkTilt',
    calibrated: true,
    preferredView: 'front',
    thresholds: {
      readyAngle: 2,
      startEccentric: 9,
      fullRom: 30,
      parallelRom: 25,
      partialCutoff: 15,
      lockoutAngle: 5,
    },
    faults: {
      excessiveSideBend: {
        id: 'excessive_side_bend',
        nameFa: 'خم شدن بیش از حد به پهلو',
        nameEn: 'Excessive Lateral Flexion',
        cueFa: 'تا پایین‌تر از زانو خم نشو',
        severity: 'medium',
      },
    },
    cues: {
      start: 'صاف بایست، نگاه مستقیم',
      inflection: 'خمش کافی، به آرامی برگرد',
      complete: 'تکرار ثبت شد',
    },
    patternSignature: {
      primaryJoints: ['trunk'],
      secondaryJoints: ['hip'],
      forbiddenDominantJoints: ['elbow', 'knee'],
      angleRanges: {
        trunk: { eccentricMin: 15, concentricMax: 45 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1500 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },
};
