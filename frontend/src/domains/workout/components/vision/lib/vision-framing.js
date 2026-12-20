/**
 * Derives the minimal body section (key joints, bone connections, silhouette guide,
 * and practical framing data) for a vision rule or target muscle group so the camera
 * overlay never demands or draws the full body when only one segment is measured.
 */

import { dateLocale, t } from '@shared/lib/i18n/i18n.js';

const fmt = value => new Intl.NumberFormat(dateLocale(), { maximumFractionDigits: 1 }).format(value);

const FULL_CONNECTIONS = [
  [11, 12],
  [11, 13], [13, 15],
  [12, 14], [14, 16],
  [11, 23], [12, 24],
  [23, 24],
  [23, 25], [25, 27],
  [24, 26], [26, 28],
];

const ALL_BODY_JOINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

const ARM_MUSCLES = new Set(['biceps', 'triceps', 'forearm']);
const UPPER_MUSCLES = new Set(['chest', 'deltoids', 'trapezius', 'upper-back', 'lower-back', 'abs', 'obliques', 'serratus']);
const CALF_MUSCLES = new Set(['calves', 'tibialis']);
const LOWER_MUSCLES = new Set(['gluteal', 'quadriceps', 'hamstring', 'adductors', 'hip-flexors', 'calves', 'tibialis']);

const SILHOUETTES = {
  arms: [
    { circle: 0.065, from: [0.5, 0.22] },
    { from: [0.30, 0.36], to: [0.70, 0.36] },
    { from: [0.30, 0.36], to: [0.22, 0.57] },
    { from: [0.22, 0.57], to: [0.20, 0.78] },
    { from: [0.70, 0.36], to: [0.78, 0.57] },
    { from: [0.78, 0.57], to: [0.80, 0.78] },
  ],
  shoulder: [
    { from: [0.32, 0.22], to: [0.68, 0.22] },
    { from: [0.32, 0.22], to: [0.38, 0.72] },
    { from: [0.68, 0.22], to: [0.62, 0.72] },
    { from: [0.38, 0.72], to: [0.62, 0.72] },
    { from: [0.32, 0.22], to: [0.20, 0.48] },
    { from: [0.68, 0.22], to: [0.80, 0.48] },
  ],
  trunk: [
    { from: [0.30, 0.22], to: [0.70, 0.22] },
    { from: [0.30, 0.22], to: [0.37, 0.76] },
    { from: [0.70, 0.22], to: [0.63, 0.76] },
    { from: [0.37, 0.76], to: [0.63, 0.76] },
  ],
  hip_knee: [
    { from: [0.34, 0.16], to: [0.66, 0.16] },
    { from: [0.34, 0.16], to: [0.39, 0.52] },
    { from: [0.66, 0.16], to: [0.61, 0.52] },
    { from: [0.39, 0.52], to: [0.61, 0.52] },
    { from: [0.39, 0.52], to: [0.36, 0.86] },
    { from: [0.61, 0.52], to: [0.64, 0.86] },
  ],
  lower: [
    { from: [0.36, 0.16], to: [0.64, 0.16] },
    { from: [0.36, 0.16], to: [0.34, 0.52] },
    { from: [0.34, 0.52], to: [0.33, 0.86] },
    { from: [0.64, 0.16], to: [0.66, 0.52] },
    { from: [0.66, 0.52], to: [0.67, 0.86] },
  ],
  calves: [
    { from: [0.38, 0.20], to: [0.36, 0.80] },
    { from: [0.62, 0.20], to: [0.64, 0.80] },
    { circle: 0.045, from: [0.38, 0.20] },
    { circle: 0.045, from: [0.62, 0.20] },
  ],
  body_line: [
    { circle: 0.045, from: [0.22, 0.42] },
    { from: [0.28, 0.46], to: [0.56, 0.48] },
    { from: [0.56, 0.48], to: [0.84, 0.52] },
  ],
  squat: [
    { from: [0.35, 0.12], to: [0.65, 0.12] },
    { from: [0.35, 0.12], to: [0.39, 0.42] },
    { from: [0.65, 0.12], to: [0.61, 0.42] },
    { from: [0.39, 0.42], to: [0.61, 0.42] },
    { from: [0.39, 0.42], to: [0.37, 0.66] },
    { from: [0.37, 0.66], to: [0.36, 0.90] },
    { from: [0.61, 0.42], to: [0.63, 0.66] },
    { from: [0.63, 0.66], to: [0.64, 0.90] },
  ],
  full: [
    { circle: 0.045, from: [0.5, 0.08] },
    { from: [0.38, 0.18], to: [0.62, 0.18] },
    { from: [0.38, 0.18], to: [0.42, 0.45] },
    { from: [0.62, 0.18], to: [0.58, 0.45] },
    { from: [0.42, 0.45], to: [0.58, 0.45] },
    { from: [0.38, 0.18], to: [0.28, 0.33] },
    { from: [0.28, 0.33], to: [0.24, 0.48] },
    { from: [0.62, 0.18], to: [0.72, 0.33] },
    { from: [0.72, 0.33], to: [0.76, 0.48] },
    { from: [0.42, 0.45], to: [0.40, 0.68] },
    { from: [0.40, 0.68], to: [0.39, 0.90] },
    { from: [0.58, 0.45], to: [0.60, 0.68] },
    { from: [0.60, 0.68], to: [0.61, 0.90] },
  ],
};

function pairsForSide(left, right, lockedSide) {
  if (lockedSide === 'left' || lockedSide === 'L') return left;
  if (lockedSide === 'right' || lockedSide === 'R') return right;
  return [...left, ...right];
}

function uniqueJoints(connections) {
  return [...new Set(connections.flat())];
}

function scopeFromMuscles(primary = []) {
  if (!primary?.length) return 'full';
  if (primary.every(m => ARM_MUSCLES.has(m))) return 'arms';
  if (primary.every(m => CALF_MUSCLES.has(m))) return 'calves';
  if (primary.every(m => LOWER_MUSCLES.has(m))) return 'lower';
  if (primary.every(m => UPPER_MUSCLES.has(m))) return 'trunk';
  if (primary.every(m => ARM_MUSCLES.has(m) || UPPER_MUSCLES.has(m))) return 'shoulder';
  return 'full';
}

function buildScope(rule, primary, side) {
  const lockedSide = rule?.lockedSide || side || null;
  const id = rule?.id;
  const metric = rule?.metric;
  const leftChain = rule?.angleJoints?.left;
  const rightChain = rule?.angleJoints?.right;

  if (metric === 'overlay') {
    const scope = scopeFromMuscles(primary);
    if (scope === 'arms') {
      const connections = pairsForSide([[11, 13], [13, 15]], [[12, 14], [14, 16]], lockedSide);
      return { scope, connections, partLabel: t('shoulder, elbow, and wrist'), hint: t('Keep only the working arm and shoulder in frame.') };
    }
    if (scope === 'calves') {
      const connections = pairsForSide([[25, 27]], [[26, 28]], lockedSide);
      return { scope, connections, partLabel: t('knee to ankle'), hint: t('Keep only your calves and ankles in frame.') };
    }
    if (scope === 'lower') {
      const connections = pairsForSide([[23, 25], [25, 27]], [[24, 26], [26, 28]], lockedSide);
      return { scope, connections, partLabel: t('hip to ankle'), hint: t('Keep only your lower body (hip to ankle) in frame.') };
    }
    if (scope === 'trunk') {
      return {
        scope,
        connections: [[11, 12], [11, 23], [12, 24], [23, 24]],
        partLabel: t('torso (shoulder to hip)'),
        hint: t('Keep only your torso (shoulder to hip) in frame.'),
      };
    }
    if (scope === 'shoulder') {
      const connections = pairsForSide([[11, 23], [11, 13]], [[12, 24], [12, 14]], lockedSide);
      return { scope, connections, partLabel: t('torso and arm'), hint: t('Keep only your shoulder, arm, and hip in frame.') };
    }
    return { scope: 'full', connections: FULL_CONNECTIONS, partLabel: t('working body part'), hint: t('Keep the working body part in frame.') };
  }

  if (id === 'push_up') {
    const connections = pairsForSide(
      [[11, 13], [13, 15], [11, 23], [23, 27]],
      [[12, 14], [14, 16], [12, 24], [24, 28]],
      lockedSide,
    );
    return { scope: 'body_line', connections, partLabel: t('arm, hip, and ankle'), hint: rule?.framingHint ? t(rule.framingHint) : t('Show your arm, shoulder, hip, and ankle from the side.') };
  }

  if (id === 'squat') {
    const connections = pairsForSide(
      [[11, 23], [23, 25], [25, 27]],
      [[12, 24], [24, 26], [26, 28]],
      lockedSide,
    );
    return { scope: 'squat', connections, partLabel: t('shoulder, hip, knee, and ankle'), hint: rule?.framingHint ? t(rule.framingHint) : t('Keep your shoulder, hip, knee, and ankle in frame from the side.') };
  }

  if (metric === 'trunkTilt' || rule?.focus === 'trunk') {
    return {
      scope: 'trunk',
      connections: [[11, 12], [11, 23], [12, 24], [23, 24]],
      partLabel: t('shoulders and hips'),
      hint: rule?.framingHint ? t(rule.framingHint) : t('Keep only your shoulders and hips inside the frame.'),
    };
  }

  if (leftChain?.length === 3 && rightChain?.length === 3) {
    const key = leftChain.join(',');
    const connections = pairsForSide(
      [[leftChain[0], leftChain[1]], [leftChain[1], leftChain[2]]],
      [[rightChain[0], rightChain[1]], [rightChain[1], rightChain[2]]],
      lockedSide,
    );
    if (key === '11,13,15') {
      return { scope: 'arms', connections, partLabel: t('shoulder, elbow, and wrist'), hint: rule?.framingHint ? t(rule.framingHint) : t('Keep only your shoulder, elbow, and wrist in frame; legs are not needed.') };
    }
    if (key === '23,11,13') {
      return { scope: 'shoulder', connections, partLabel: t('hip, shoulder, and elbow'), hint: rule?.framingHint ? t(rule.framingHint) : t('Keep only your hip, shoulder, and elbow in frame; legs are not needed.') };
    }
    if (key === '11,23,25') {
      return { scope: 'hip_knee', connections, partLabel: t('shoulder, hip, and knee'), hint: rule?.framingHint ? t(rule.framingHint) : t('Keep only your shoulder, hip, and knee in frame.') };
    }
    if (key === '23,25,27') {
      return { scope: 'lower', connections, partLabel: t('hip, knee, and ankle'), hint: rule?.framingHint ? t(rule.framingHint) : t('Keep only your hip, knee, and ankle in frame.') };
    }
    if (key === '11,23,27') {
      return { scope: 'body_line', connections, partLabel: t('shoulder, hip, and ankle'), hint: rule?.framingHint ? t(rule.framingHint) : t('Show your shoulder, hip, and ankle in a straight line from the side.') };
    }
  }

  return {
    scope: 'full',
    connections: FULL_CONNECTIONS,
    partLabel: t('working joint'),
    hint: rule?.framingHint ? t(rule.framingHint) : t('Keep the working joint and both sides of it inside the frame.'),
  };
}

export function getVisionFraming(rule = null, primary = [], side = null) {
  const { scope, connections, partLabel, hint } = buildScope(rule, primary, side);
  const joints = uniqueJoints(connections);
  const silhouette = SILHOUETTES[scope] || SILHOUETTES.full;
  const orientationLabel = rule?.preferredOrientation === 'side'
    ? t('Side view')
    : rule?.preferredOrientation === 'front'
      ? t('Front view')
      : null;

  const targetChip = (() => {
    if (!rule || rule.metric === 'overlay') return null;
    const fullRom = rule.thresholds?.fullRom;
    if (rule.metric === 'isometricHold') {
      if (rule.id === 'plank' || rule.id === 'side_plank') return t('Target: straight line');
      return Number.isFinite(fullRom) ? t('Target angle: {0}°', fmt(fullRom)) : null;
    }
    if (rule.metric === 'trunkTilt') {
      return Number.isFinite(fullRom) ? t('Target range: up to {0}°', fmt(fullRom)) : null;
    }
    if (Number.isFinite(fullRom)) {
      return t('Target angle: {0}°', fmt(fullRom));
    }
    return null;
  })();

  const tempoChip = rule?.metric !== 'overlay' && rule?.metric !== 'isometricHold' && Number.isFinite(rule?.tempo?.idealLowerSec)
    ? t('Lower {0}s', fmt(rule.tempo.idealLowerSec))
    : null;

  const chips = [
    t('Only {0}', partLabel),
    orientationLabel,
    targetChip,
    tempoChip,
  ].filter(Boolean).slice(0, 3);

  return {
    scope,
    joints: joints.length ? joints : ALL_BODY_JOINTS,
    connections,
    silhouette,
    partLabel,
    framingHint: hint,
    orientationLabel,
    targetChip,
    tempoChip,
    chips,
  };
}
