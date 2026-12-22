export function buildExtraRules(LANDMARK_INDEXES) {
  return {
    shrug: {
      id: 'shrug',
      name: 'Shrug',
      aliases: ['shrug', 'barbell shrug', 'dumbbell shrug', 'شراگ'],
      category: 'shoulders',
      primaryJoint: 'shoulder',
      bilateral: true,
      metric: 'jointAngle',
      preferredOrientation: 'front',
      angleLabel: 'Shoulder elevation',
      framingHint: 'Face the camera with shoulders and arms clearly visible.',
      startHint: 'Elevate your shoulders straight up toward your ears without rolling.',
      angleJoints: {
        left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW],
        right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW],
      },
      thresholds: { readyAngle: 12, startEccentric: 18, fullRom: 34, parallelRom: 28, partialCutoff: 22, lockoutAngle: 14 },
      minAngleSwing: 14,
      tempo: { idealLowerSec: 1.5, maxLowerSpeedMps: 0.55, minLoweringSec: 0.5 },
      faults: { rollingShoulders: { id: 'rolling_shoulders', name: 'Shoulder Rolling', cue: 'Lift straight up and lower straight down' } },
      patternSignature: {
        primaryJoints: ['shoulder'],
        secondaryJoints: ['neck'],
        forbiddenDominantJoints: ['knee', 'hip'],
        angleRanges: { shoulder: { eccentricMin: 10, concentricMax: 40 } },
        temporalConstraints: { minEccentricMs: 200, maxConcentricMs: 1800 },
        requiredPhaseSequence: ['READY', 'ECCENTRIC', 'INFLECTION', 'CONCENTRIC'],
      },
    },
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
      angleLabel: 'Trunk tilt',
      focus: 'trunk',
      thresholds: {
        readyAngle: 2,
        startEccentric: 9,
        fullRom: 30,
        parallelRom: 25,
        partialCutoff: 15,
        lockoutAngle: 5,
      },
      minAngleSwing: 12,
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
}

export function matchClientVisionRule(rules, pushUpRule, id = '', name = '', ex = null) {
  const normId = String(id).toLowerCase().trim();
  const normName = String(name || ex?.n || '').toLowerCase()
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c_-]/g, ' ').replace(/\s+/g, ' ').trim();

  if (['0662', '2881', 'push_up', 'push-up', 'push up', 'pushup', 'شنا'].includes(normId) ||
      /\bpush ?ups?\b|^شنا(?:\s|$)/.test(normName)) return pushUpRule;
  for (const rule of Object.values(rules)) {
    if (rule.id === normId || rule.aliases.includes(normId)) return rule;
  }
  if (/\bfront (?:[a-z]+ )?raises?\b|نشر (?:از )?جلو/.test(normName) &&
      !/\b(?:leg|hip|calf)\b/.test(normName)) return rules.front_raise;
  if (/\b(?:lateral|side) (?:[a-z]+ )?raises?\b|نشر (?:از )?(?:جانب|طرفین|بغل)/.test(normName) &&
      !/\b(?:leg|hip|rear|front|lying|plank|over|landmine)\b|خمیده|خوابیده/.test(normName)) return rules.lateral_raise;
  if (/side bends?|lateral (flexion|bend)|خم شدن به پهلو|خمش جانبی/.test(normName)) return rules.side_bend;
  if (/shoulder press|overhead press|military press|پرس\s*(?:سر\s*شانه|شانه)/.test(normName)) return rules.shoulder_press;
  if (/bench press|پرس\s*سینه/.test(normName)) return rules.bench_press;
  if (/deadlift|ددلیفت|دد لیفت|\brdl\b/.test(normName)) return rules.deadlift;
  if (/squat|اسکات|اسکوات/.test(normName) &&
      !/\b(?:split|hack|jump|jumping|pulse|pistol|single leg|lunge)\b|جهشی|پالسی|تپانچه|تک پا/.test(normName)) return rules.squat;
  if (/\b(?:triceps?|tricep)\b.*\b(?:extension|pushdown|pressdown|kickback|skull ?crusher)\b|\bdips?\b|پشت\s*بازو|پارالل/.test(normName)) return rules.triceps_extension;
  if (/\b(?:leg|knee) extension\b|جلو\s*پا/.test(normName)) return rules.leg_extension;
  if (/\b(?:leg|hamstring|nordic) curl\b|پشت\s*پا/.test(normName)) return rules.leg_curl;
  if (/\b(?:crunch(?:es)?|sit ?ups?|v ?ups?|leg raises?|knee raises?)\b|کرانچ|دراز\s*نشست|زیر\s*شکم/.test(normName) && !/\b(?:side bend|plank)\b/.test(normName)) return rules.crunch;
  if (/\bshrugs?\b|شراگ|کول/.test(normName)) return rules.shrug;
  if (/\b(?:pull[- ]?ups?|chin[- ]?ups?)\b|بارفیکس/.test(normName)) return rules.pull_up;
  if (/\b(?:lat(?:eral)? pulldown|cable pulldown)\b|زیر\s*بغل سیم/.test(normName)) return rules.lat_pulldown;
  if (/\bcalf raises?\b|ساق پا/.test(normName)) return rules.calf_raise;
  if (/\bhip thrusts?\b|هیپ تراست/.test(normName)) return rules.hip_thrust;
  if (/\blunges?\b|لانج|لانگز/.test(normName)) return rules.lunge;
  if (/bent ?over row|barbell row|زیر\s*بغل هالتر|زیر\s*بغل دمبل خم/.test(normName)) return rules.barbell_row;
  if (/bicep|hammer curl|barbell curl|dumbbell curl|cable curl|جلو\s*بازو/.test(normName) && !/leg curl|wrist curl/.test(normName)) return rules.bicep_curl;
  return null;
}
