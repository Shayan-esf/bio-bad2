/* Exercise biomechanics rules (part B: front_raise..lat_pulldown). */
import { LANDMARK_INDEXES } from './landmarks.js';
export const RULES_B = {
  // Front Raise (نشر از جلو)
  front_raise: {
    id: 'front_raise',
    name: 'نشر از جلو',
    aliases: ['0387', '1230', '4341', '6075', 'front raise', 'alternate front raise', 'نشر جلو', 'نشر از جلو'],
    category: 'shoulders',
    primaryJoint: 'shoulder',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW],
    },
    thresholds: {
      readyAngle: 18,
      startEccentric: 32,
      fullRom: 85,
      parallelRom: 72,
      partialCutoff: 48,
      lockoutAngle: 30,
    },
    faults: {
      bodySwing: {
        id: 'body_swing',
        nameFa: 'تاب دادن تنه برای بالا بردن وزنه',
        nameEn: 'Torso Momentum',
        cueFa: 'شکم را سفت نگه دار و فقط با مفصل شانه وزنه را بالا ببر',
        severity: 'medium',
      },
    },
    cues: {
      start: 'صاف بایست، دست‌ها کشیده جلو ران',
      inflection: 'هم‌سطح شانه، کنترل‌شده پایین بیاور',
      complete: 'تکرار صحیح',
    },
    patternSignature: {
      primaryJoints: ['shoulder'],
      secondaryJoints: ['elbow'],
      forbiddenDominantJoints: ['knee', 'hip'],
      angleRanges: {
        shoulder: { eccentricMin: 18, concentricMax: 95 },
      },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Lateral Raise (نشر از جانب)
  lateral_raise: {
    id: 'lateral_raise',
    name: 'نشر از جانب',
    aliases: ['0334', '0178', '0584', '2234', 'lateral raise', 'side raise', 'نشر جانب', 'نشر از جانب', 'نشر طرفین', 'نشر بغل'],
    category: 'shoulders',
    primaryJoint: 'shoulder',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'front',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW],
    },
    thresholds: {
      readyAngle: 16,
      startEccentric: 29,
      fullRom: 85,
      parallelRom: 75,
      partialCutoff: 45,
      lockoutAngle: 24,
    },
    faults: {
      shrugging: {
        id: 'shoulder_shrug',
        nameFa: 'بالا انداختن شانه و درگیری کول',
        nameEn: 'Shoulder Shrugging',
        cueFa: 'شانه‌ها را پایین نگه دار و از مفصل شانه باز کن',
        severity: 'medium',
      },
    },
    cues: {
      start: 'شانه‌ها رها و پایین، آرنج کمی خم',
      inflection: 'هم‌سطح شانه توقف کوتاه، آرام برگرد',
      complete: 'تکرار صحیح',
    },
    patternSignature: {
      primaryJoints: ['shoulder'],
      secondaryJoints: ['elbow'],
      forbiddenDominantJoints: ['elbow', 'knee', 'hip'],
      angleRanges: {
        shoulder: { eccentricMin: 15, concentricMax: 95 },
      },
      temporalConstraints: { minEccentricMs: 250, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Lunge (لانج)
  lunge: {
    id: 'lunge',
    name: 'لانج',
    aliases: ['0054', '0336', '0612', '0676', 'barbell lunge', 'dumbbell lunge', 'lunge', 'reverse lunge', 'walking lunge'],
    category: 'legs',
    primaryJoint: 'knee',
    bilateral: false,
    metric: 'jointAngle',
    preferredView: 'side',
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
    faults: {
      kneeValgus: {
        id: 'knee_valgus',
        nameFa: 'انحراف زانوی جلو به داخل',
        nameEn: 'Knee Valgus',
        cueFa: 'زانوی جلو را در راستای انگشتان پا نگه دار',
        severity: 'high',
      },
      excessiveForwardLean: {
        id: 'excessive_lean',
        nameFa: 'خم شدن بیش از حد بالاتنه به جلو',
        nameEn: 'Excessive Forward Lean',
        cueFa: 'بالاتنه را عمودی و قفسه سینه را بالا نگه دار',
        severity: 'medium',
      },
    },
    cues: {
      start: 'قدم کنترل‌شده، بالاتنه صاف',
      inflection: 'زانوی عقب نزدیک زمین، با پاشنه جلو برگرد',
      complete: 'تکرار صحیح',
    },
    patternSignature: {
      primaryJoints: ['knee', 'hip'],
      secondaryJoints: ['ankle'],
      forbiddenDominantJoints: ['elbow', 'shoulder'],
      angleRanges: {
        knee: { eccentricMin: 80, concentricMax: 170 },
        hip: { eccentricMin: 80, concentricMax: 175 },
      },
      temporalConstraints: { minEccentricMs: 350, maxConcentricMs: 1800 },
      requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
    },
  },

  // Barbell Bent-Over Row (زیربغل هالتر خم)
  barbell_row: {
    id: 'barbell_row',
    name: 'زیربغل هالتر خم',
    aliases: ['0027', '0118', '0293', 'barbell bent over row', 'dumbbell bent over row', 'bent over row', 'barbell row'],
    category: 'back',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'side',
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
    faults: {
      bodySwing: {
        id: 'body_swing',
        nameFa: 'تاب دادن کمر برای بالا کشیدن وزنه',
        nameEn: 'Torso Momentum',
        cueFa: 'زاویه بالاتنه را ثابت نگه دار و با عضلات پشت بکش',
        severity: 'high',
      },
    },
    cues: {
      start: 'لگن عقب، کمر صاف و ثابت',
      inflection: 'آرنج‌ها را تا کنار دنده بکش، کنترل‌شده پایین ببر',
      complete: 'تکرار صحیح',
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

  // Pull-Up (بارفیکس)
  pull_up: {
    id: 'pull_up',
    name: 'بارفیکس',
    aliases: ['0651', '0652', '0253', '1326', 'pull up', 'pull-up', 'chin up', 'chin-up'],
    category: 'back',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'front',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: {
      readyAngle: 160,
      startEccentric: 142,
      fullRom: 70,
      parallelRom: 85,
      partialCutoff: 110,
      lockoutAngle: 152,
    },
    faults: {
      incompleteRom: {
        id: 'incomplete_rom',
        nameFa: 'پایین نیامدن کامل یا بالا نرسیدن چانه',
        nameEn: 'Incomplete Pull-Up ROM',
        cueFa: 'از آویزان کامل شروع کن و چانه را بالای میله برسان',
        severity: 'medium',
      },
    },
    cues: {
      start: 'آویزان کنترل‌شده، کتف‌ها فعال',
      inflection: 'چانه بالای میله، آرام پایین بیا',
      complete: 'تکرار صحیح',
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

  // Lat Pulldown (زیربغل سیم‌کش از جلو)
  lat_pulldown: {
    id: 'lat_pulldown',
    name: 'زیربغل سیم‌کش',
    aliases: ['0150', '0153', '0177', '0197', 'lat pulldown', 'lateral pulldown', 'cable pulldown'],
    category: 'back',
    primaryJoint: 'elbow',
    bilateral: true,
    metric: 'jointAngle',
    preferredView: 'front',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
    thresholds: {
      readyAngle: 162,
      startEccentric: 145,
      fullRom: 72,
      parallelRom: 88,
      partialCutoff: 112,
      lockoutAngle: 152,
    },
    faults: {
      bodySwing: {
        id: 'body_swing',
        nameFa: 'تاب دادن بالاتنه به عقب',
        nameEn: 'Torso Lean Back',
        cueFa: 'سینه را بالا نگه دار و با آرنج‌ها به پایین بکش',
        severity: 'medium',
      },
    },
    cues: {
      start: 'دست‌ها کشیده بالا، کتف‌ها آزاد',
      inflection: 'میله نزدیک ترقوه، کنترل‌شده بالا برگردان',
      complete: 'تکرار صحیح',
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

};
