/**
 * frontend/src/domains/workout/lib/vision/vision-catalog.js
 * Lazy loader for the pre-extracted 6,500+ exercise vision catalog (`models/vision-catalog.json`)
 * and dynamic biomechanical rule builder for any exercise ID.
 */

import { LANDMARK_INDEXES } from './rules.js';

const CATALOG_URL = 'models/vision-catalog.json';

const JOINT_EXPAND = {
  k: 'knee',
  h: 'hip',
  e: 'elbow',
  s: 'shoulder',
  t: 'trunk',
};

const JOINT_SPEC = {
  knee: {
    metric: 'jointAngle',
    bilateral: true,
    angleLabel: 'زاویه زانو',
    framingHint: 'لگن، زانو و مچ پا را داخل کادر نگه دار.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE, LANDMARK_INDEXES.LEFT_ANKLE],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE, LANDMARK_INDEXES.RIGHT_ANKLE],
    },
  },
  hip: {
    metric: 'jointAngle',
    bilateral: true,
    angleLabel: 'زاویه لگن',
    framingHint: 'شانه، لگن و زانو را داخل کادر نگه دار.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_KNEE],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_KNEE],
    },
  },
  elbow: {
    metric: 'jointAngle',
    bilateral: true,
    angleLabel: 'زاویه آرنج',
    framingHint: 'شانه، آرنج و مچ دست را داخل کادر نگه دار.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW, LANDMARK_INDEXES.LEFT_WRIST],
      right: [LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW, LANDMARK_INDEXES.RIGHT_WRIST],
    },
  },
  shoulder: {
    metric: 'jointAngle',
    bilateral: true,
    angleLabel: 'زاویه شانه',
    framingHint: 'لگن، شانه و آرنج را داخل کادر نگه دار.',
    angleJoints: {
      left: [LANDMARK_INDEXES.LEFT_HIP, LANDMARK_INDEXES.LEFT_SHOULDER, LANDMARK_INDEXES.LEFT_ELBOW],
      right: [LANDMARK_INDEXES.RIGHT_HIP, LANDMARK_INDEXES.RIGHT_SHOULDER, LANDMARK_INDEXES.RIGHT_ELBOW],
    },
  },
  trunk: {
    metric: 'trunkTilt',
    bilateral: false,
    calibrated: true,
    focus: 'trunk',
    angleLabel: 'شیب تنه',
    framingHint: 'شانه‌ها و لگن را داخل کادر نگه دار.',
    angleJoints: null,
  },
};

let catalogCache = null;
let catalogPromise = null;

/**
 * Lazily fetch and cache the pre-extracted exercise vision catalog from static assets.
 * Zero bytes added to startup JS bundle; works offline via Capacitor / Service Worker.
 */
export function loadVisionCatalog() {
  if (catalogCache) return Promise.resolve(catalogCache);
  if (catalogPromise) return catalogPromise;
  if (typeof fetch !== 'function') {
    catalogCache = {};
    return Promise.resolve(catalogCache);
  }
  catalogPromise = fetch(CATALOG_URL)
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      catalogCache = data?.entries && typeof data.entries === 'object' ? data.entries : {};
      return catalogCache;
    })
    .catch(() => {
      catalogCache = {};
      return catalogCache;
    });
  return catalogPromise;
}

export function getCachedVisionCatalog() {
  return catalogCache;
}

export function __setVisionCatalogForTest(entries) {
  catalogCache = entries;
  catalogPromise = entries ? Promise.resolve(entries) : null;
}

/**
 * Build a complete biomechanical tracking rule from a compact pre-extracted catalog entry.
 * @param {string} exerciseId
 * @param {{ j: string, d: 0|1, r: number, f: number, o?: string, fb?: string[], c?: number[] }} entry
 * @param {string} [exerciseName]
 */
export function buildRuleFromCatalogEntry(exerciseId, entry, exerciseName = '') {
  if (!entry || !JOINT_EXPAND[entry.j]) return null;
  const primaryJoint = JOINT_EXPAND[entry.j];
  const spec = JOINT_SPEC[primaryJoint];
  if (!spec) return null;

  const readyAngle = Number(entry.r);
  const fullRom = Number(entry.f);
  const span = Math.abs(readyAngle - fullRom);
  if (!Number.isFinite(readyAngle) || !Number.isFinite(fullRom) || span < 15) return null;

  const decreasing = entry.d === 1 || readyAngle > fullRom;
  const dir = decreasing ? -1 : 1;

  const startEccentric = Math.round(readyAngle + dir * Math.max(8, span * 0.16));
  const parallelRom = Math.round(readyAngle + dir * (span * 0.82));
  const partialCutoff = Math.round(readyAngle + dir * (span * 0.45));
  const lockoutAngle = Math.round(readyAngle + dir * Math.max(4, span * 0.08));
  const orientation = entry.o === 's' ? 'side' : 'front';
  const forbidden = Array.isArray(entry.fb)
    ? entry.fb.map(code => JOINT_EXPAND[code]).filter(j => j && j !== primaryJoint)
    : [];

  return {
    id: `auto_${exerciseId}`,
    source: 'catalog',
    exerciseId: String(exerciseId),
    name: exerciseName || String(exerciseId),
    primaryJoint,
    bilateral: spec.bilateral,
    metric: spec.metric,
    calibrated: Boolean(spec.calibrated),
    focus: spec.focus || 'joint',
    preferredOrientation: orientation,
    angleLabel: spec.angleLabel,
    framingHint: spec.framingHint,
    angleJoints: spec.angleJoints,
    thresholds: {
      readyAngle,
      startEccentric,
      fullRom,
      parallelRom,
      partialCutoff,
      lockoutAngle,
    },
    minAngleSwing: Math.max(12, Math.round(span * 0.35)),
    minEccentricMs: 250,
    patternSignature: {
      primaryJoints: [primaryJoint],
      forbiddenDominantJoints: forbidden,
    },
    referenceProfile: {
      clipId: String(exerciseId),
      orientation,
      minAngle: Math.min(readyAngle, fullRom),
      maxAngle: Math.max(readyAngle, fullRom),
      normalizedCurve: Array.isArray(entry.c) ? entry.c : [],
    },
  };
}

/**
 * Resolve the best vision rule for any exercise:
 * - If a hand-tuned rule exists (with custom fault detectors), overlay this specific
 *   exercise's pre-extracted clip curve when available.
 * - Otherwise dynamically build a full rule from the pre-extracted 6,500+ exercise catalog.
 */
export function resolveVisionRuleForExercise({ id, name, ex, handTunedRule, catalog }) {
  const normId = String(id || '').trim();
  const entry = catalog?.[normId] || (ex?.femaleVariant ? catalog?.[String(ex.femaleVariant)] : null);

  if (handTunedRule) {
    if (entry && Array.isArray(entry.c) && entry.c.length >= 6) {
      return {
        ...handTunedRule,
        referenceProfile: {
          ...(handTunedRule.referenceProfile || {}),
          clipId: normId || handTunedRule.referenceProfile?.clipId,
          orientation: entry.o === 's' ? 'side' : 'front',
          minAngle: Math.min(entry.r, entry.f),
          maxAngle: Math.max(entry.r, entry.f),
          normalizedCurve: entry.c,
        },
      };
    }
    return handTunedRule;
  }

  if (entry) {
    return buildRuleFromCatalogEntry(normId, entry, name);
  }
  return null;
}
