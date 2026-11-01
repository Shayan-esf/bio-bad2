/* Biomechanical rules registry for exercise Pose estimation & ROM analysis.
   Maps MediaPipe Pose 33-point landmarks to anatomical angles and fault thresholds. */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';
const RULES_FILE = path.join(DATA, 'vision-rules.json');

/**
 * Standard MediaPipe Pose Landmark Indexes:
 * 11: left_shoulder, 12: right_shoulder
 * 13: left_elbow,    14: right_elbow
 * 15: left_wrist,    16: right_wrist
 * 23: left_hip,      24: right_hip
 * 25: left_knee,     26: right_knee
 * 27: left_ankle,    28: right_ankle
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

/**
 * Default biomechanics movement catalog
 */
export const DEFAULT_RULES = {
  // Squat (اسکات)
  squat: {
    id: 'squat',
    name: 'اسکات',
    aliases: ['0043', '0044', '0045', 'barbell squat', 'dumbbell squat', 'bodyweight squat', 'goblet squat'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: true,
    preferredView: 'side_or_front',
    // Angle points: A, B (vertex), C
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
    // ROM angle thresholds (degrees)
    thresholds: {
      readyAngle: 165,       // ایستاده، زانو تقریباً صاف
      startEccentric: 150,   // آغاز خم شدن زانو
      fullRom: 85,           // دامنه کامل (موازی یا پایین‌تر از موازی)
      parallelRom: 95,       // حد قابل قبول
      partialCutoff: 115,    // بالاتر از این دامنه ناقص حساب می‌شود
      lockoutAngle: 165,     // بازگشت به فاز ایستاده
    },
    // Fault detection criteria
    faults: {
      kneeValgus: {
        id: 'knee_valgus',
        nameFa: 'انحراف زانو به داخل',
        nameEn: 'Knee Valgus',
        cueFa: 'زانوها را در راستای انگشتان پا به بیرون هدایت کن',
        severity: 'high',
      },
      excessiveForwardLean: {
        id: 'excessive_lean',
        nameFa: 'خم شدن بیش از حد بالاتنه به جلو',
        nameEn: 'Excessive Forward Lean',
        cueFa: 'قفسه سینه را بالا نگه دار و با لگن پایین برو',
        severity: 'medium',
      },
      incompleteDepth: {
        id: 'incomplete_rom',
        nameFa: 'دامنه ناقص و ننشستن کافی',
        nameEn: 'Incomplete Depth',
        cueFa: 'ران‌ها را حداقل تا خط موازی با زمین پایین بیاور',
        severity: 'medium',
      },
    },
    cues: {
      start: 'صاف بایست، نگاه رو به جلو',
      inflection: 'عالی، عمق کامل شد! بالا بیا',
      complete: 'تکرار صحیح',
    },
    patternSignature: {
      primaryJoints: ['knee', 'hip'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: {
        knee: { eccentricMin: 70, concentricMax: 170 },
        hip: { eccentricMin: 60, concentricMax: 175 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1500 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Bench Press / Push-up (پرس سینه و شنا)
  bench_press: {
    id: 'bench_press',
    name: 'پرس سینه و شنا سوئدی',
    aliases: ['0025', '0026', '0662', 'push up', 'barbell bench press', 'dumbbell bench press'],
    category: 'chest',
    primaryJoint: 'elbow',
    bilateral: true,
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: {
      readyAngle: 160,       // دست‌ها کشیده
      startEccentric: 145,   // شروع پایین آمدن
      fullRom: 80,           // آرنج ۹۰ یا کمتر (تماس میله با سینه)
      parallelRom: 90,
      partialCutoff: 110,
      lockoutAngle: 160,
    },
    faults: {
      elbowFlaring: {
        id: 'elbow_flaring',
        nameFa: 'باز شدن بیش از حد آرنج‌ها به طرفین',
        nameEn: 'Elbow Flaring',
        cueFa: 'زاویه آرنج‌ها با بالاتنه حدود ۴۵ تا ۶۰ درجه باشد',
        severity: 'high',
      },
      halfRep: {
        id: 'half_rep',
        nameFa: 'پایین نیامدن کافی میله تا سینه',
        nameEn: 'Partial Press',
        cueFa: 'میله را تا نزدیک قفسه سینه پایین بیاور',
        severity: 'medium',
      },
      asymmetry: {
        id: 'asymmetric_push',
        nameFa: 'عدم تقارن در بالا بردن دست‌ها',
        nameEn: 'Asymmetrical Push',
        cueFa: 'به هر دو دست نیروی یکنواخت وارد کن',
        severity: 'medium',
      },
    },
    cues: {
      start: 'دست‌ها قفل، کتف‌ها به عقب',
      inflection: 'لمس سینه، با قدرت پرس کن',
      complete: 'پرس کامل',
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        elbow: { eccentricMin: 70, concentricMax: 165 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1500 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Bicep Curl (جلوبازو)
  bicep_curl: {
    id: 'bicep_curl',
    name: 'جلو بازو',
    aliases: ['0294', '0295', '0313', '0314', 'barbell curl', 'dumbbell curl', 'hammer curl'],
    category: 'arms',
    primaryJoint: 'elbow',
    bilateral: true,
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: {
      readyAngle: 155,       // دست کشیده به پایین
      startEccentric: 135,
      fullRom: 50,           // انقباض کامل در بالا
      parallelRom: 65,
      partialCutoff: 90,
      lockoutAngle: 150,
    },
    faults: {
      elbowDrift: {
        id: 'elbow_drift',
        nameFa: 'تاب دادن آرنج‌ها به جلو و عقب',
        nameEn: 'Elbow Drift',
        cueFa: 'آرنج‌ها را کنار دنده‌ها ثابت قفل کن',
        severity: 'medium',
      },
      bodySwing: {
        id: 'body_swing',
        nameFa: 'تاب دادن تنه برای بلند کردن وزنه',
        nameEn: 'Torso Momentum',
        cueFa: 'ستون فقرات ثابت، فقط مفصل آرنج حرکت کند',
        severity: 'high',
      },
    },
    cues: {
      start: 'آرنج‌ها چسبیده به بدن',
      inflection: 'انقباض اوج جلوبازو، کنترل‌شده برگرد',
      complete: 'تکرار عالی',
    },
    patternSignature: {
      primaryJoints: ['elbow'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        elbow: { eccentricMin: 45, concentricMax: 160 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1500 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Deadlift (ددلیفت و لولا شدن لگن)
  deadlift: {
    id: 'deadlift',
    name: 'ددلیفت و لولا لگن',
    aliases: ['0032', '0033', 'romanian deadlift', 'barbell deadlift', 'rdl'],
    category: 'back_legs',
    primaryJoint: 'hip',
    bilateral: true,
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
    thresholds: {
      readyAngle: 170,       // ایستاده، لگن قفل
      startEccentric: 150,   // آغاز عقب بردن باسن
      fullRom: 85,           // زاویه لگن در پایین‌ترین نقطه
      parallelRom: 95,
      partialCutoff: 110,
      lockoutAngle: 170,
    },
    faults: {
      spinalFlexion: {
        id: 'spinal_flexion',
        nameFa: 'گرد شدن کمر در حین لیفت',
        nameEn: 'Spine Rounding',
        cueFa: 'سینه را جلو بده و گودی طبیعی ستون فقرات را حفظ کن',
        severity: 'critical',
      },
      hyperExtension: {
        id: 'hyper_extension',
        nameFa: 'قفل کردن بیش از حد به عقب در بالا',
        nameEn: 'Excessive Lumbar Hyperextension',
        cueFa: 'در بالا فقط باسن را منقبض کن، به عقب خم نشو',
        severity: 'high',
      },
    },
    cues: {
      start: 'پایه‌ای محکم، ستون فقرات خنثی',
      inflection: 'کشش همسترینگ، حالا با لگن به جلو فشار بیار',
      complete: 'ایستادن کامل',
    },
    patternSignature: {
      primaryJoints: ['hip', 'knee'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: {
        hip: { eccentricMin: 70, concentricMax: 175 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1500 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Overhead Shoulder Press (پرس سرشانه)
  shoulder_press: {
    id: 'shoulder_press',
    name: 'پرس سرشانه',
    aliases: ['0070', '0071', 'overhead press', 'military press', 'dumbbell press'],
    category: 'shoulders',
    primaryJoint: 'elbow',
    bilateral: true,
    preferredView: 'front_or_side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: {
      readyAngle: 75,        // دست‌ها در سطح چانه/گوش
      startEccentric: 95,    // شروع پرس به بالا
      fullRom: 165,          // دست‌ها کشیده در بالای سر
      parallelRom: 150,
      partialCutoff: 130,
      lockoutAngle: 75,
    },
    faults: {
      incompleteLockout: {
        id: 'incomplete_lockout',
        nameFa: 'قفل نکردن کامل آرنج‌ها در بالا',
        nameEn: 'Incomplete Lockout',
        cueFa: 'وزنه را کامل تا بالای سر پرس کن',
        severity: 'medium',
      },
      archingBack: {
        id: 'arching_back',
        nameFa: 'قوس دادن بیش از حد به کمر',
        nameEn: 'Excessive Lumbar Arch',
        cueFa: 'عضلات شکم و باسن را سفت کن تا کمر قوس برندارد',
        severity: 'high',
      },
    },
    cues: {
      start: 'شکم سفت، میله روی ترقوه',
      inflection: 'پرس کامل بالای سر، سر را کمی جلو بده',
      complete: 'تکرار ثبت شد',
    },
    patternSignature: {
      primaryJoints: ['elbow', 'shoulder'],
      secondaryJoints: ['wrist'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        elbow: { eccentricMin: 70, concentricMax: 170 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1500 },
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

/**
 * Load customized or runtime rules merged with defaults
 */
let cachedRules = null;

export function loadVisionRules() {
  if (cachedRules) return cachedRules;
  try {
    if (fs.existsSync(RULES_FILE)) {
      const custom = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8'));
      cachedRules = { ...DEFAULT_RULES, ...custom };
      return cachedRules;
    }
  } catch (err) {
    console.warn('[vision/rules] Failed to load custom rules:', err.message);
  }
  cachedRules = { ...DEFAULT_RULES };
  return cachedRules;
}

export function saveVisionRules(rules) {
  cachedRules = { ...DEFAULT_RULES, ...rules };
  try {
    atomicWrite(RULES_FILE, JSON.stringify(cachedRules, null, 2));
    return true;
  } catch (err) {
    console.error('[vision/rules] Failed to save custom rules:', err.message);
    return false;
  }
}

/**
 * Find matched rule by exercise ID or name
 */
export function findRuleForExercise(exerciseId, exerciseName = '') {
  const rules = loadVisionRules();
  const idStr = String(exerciseId || '').toLowerCase().trim();
  const nameStr = String(exerciseName || '').toLowerCase().trim();

  // 1. Direct rule id match
  if (rules[idStr]) return rules[idStr];

  // 2. Search by aliases
  for (const rule of Object.values(rules)) {
    if (rule.aliases && Array.isArray(rule.aliases)) {
      if (rule.aliases.some(a => a.toLowerCase() === idStr || (nameStr && nameStr.includes(a.toLowerCase())))) {
        return rule;
      }
    }
  }

  // 3. Fallback heuristic based on whole-word exercise name keywords
  // Split on whitespace/punctuation for Persian and English word-boundary matching
  const words = nameStr.split(/[\s،,.\-\/]+/).filter(Boolean);
  const hasWord = (...kws) => kws.some(kw => words.includes(kw));
  if (hasWord('squat', 'اسکات')) return rules.squat;
  if (hasWord('bench', 'شنا', 'push-up', 'pushup') || nameStr.includes('پرس سینه')) return rules.bench_press;
  if (hasWord('curl', 'جلوبازو', 'جلو‌بازو') || nameStr.includes('جلو بازو')) return rules.bicep_curl;
  if (hasWord('deadlift', 'ددلیفت')) return rules.deadlift;
  if (hasWord('press', 'سرشانه') && !nameStr.includes('bench')) return rules.shoulder_press;
  if (hasWord('side', 'bend', 'پهلو', 'جانبی') || nameStr.includes('خم شدن به پهلو')) return rules.side_bend;

  return null;
}
