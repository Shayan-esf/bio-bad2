import { describe, it, expect } from 'vitest';
import { DEFAULT_RULES, TIMED_RULES, findClientVisionRule, findTimedVisionRule } from './rules.js';
import { buildRuleFromCatalogEntry, resolveVisionRuleForExercise } from './vision-catalog.js';
import { RepCounterFSM, FSM_STATES } from './rep-counter-fsm.js';
import {
  calculateLateralRaiseAngle,
  calculateTrunkTilt,
  checkElbowDrift,
  checkSpinalFlexion,
  matchMovementPattern,
  MovementPatternValidator,
  scoreRepAgainstReference,
  isPlausibleHumanPose,
  evaluateSymmetry,
  detectRaisedSingleHand,
  getDistanceFramingHint,
} from './biomechanics.js';

/**
 * Feed the FSM a synthetic tilt curve: `[{ t, angle }]` sampled at 100 ms. Returns the FSM
 * so the caller can assert on repCount / repsHistory.
 */
function runTilts(tilts, rule = DEFAULT_RULES.side_bend) {
  const reps = [];
  const fsm = new RepCounterFSM(rule, {
    targetReps: 0, // never auto-finish: the test drives the whole curve
    onRepComplete: rep => reps.push(rep),
  });
  let now = 1_000;
  for (const angle of tilts) {
    fsm.update(angle, [], now);
    now += 100;
  }
  return { fsm, reps };
}

/** One side bend: upright → lean → upright, sampled every 100 ms. */
function sideBend(peak, { dwell = 4, rise = 8, fall = 8, rest = 4 } = {}) {
  const up = Array.from({ length: rise }, (_, i) => (peak * (i + 1)) / rise);
  const hold = Array.from({ length: dwell }, () => peak);
  const down = Array.from({ length: fall }, (_, i) => (peak * (fall - i - 1)) / fall);
  return [0, 0, ...up, ...hold, ...down, ...Array.from({ length: rest }, () => 0)];
}

describe('side bend rule selection', () => {
  it('picks the trunk-tilt rule for the standing cable side bend (0222)', () => {
    const rule = findClientVisionRule('0222', 'cable side bend');
    expect(rule.id).toBe('side_bend');
    expect(rule.metric).toBe('trunkTilt');
  });

  it('matches the Persian name when only the name is known', () => {
    expect(findClientVisionRule('', 'خم شدن به پهلو با سیم‌کش').id).toBe('side_bend');
  });

  it('does not infer an exercise from its target body part', () => {
    const rule = findClientVisionRule('zzz', 'custom movement', { bp: 'waist', tg: 'abs' });
    expect(rule).toBeNull();
  });

  it('still maps the classic lifts to their joint rules', () => {
    expect(findClientVisionRule('0043', 'barbell squat').id).toBe('squat');
    expect(findClientVisionRule('0032', 'romanian deadlift').id).toBe('deadlift');
  });
});

describe('lateral raise tracking', () => {
  it('ignores a shallow swing and counts consecutive complete reps without a pause at the bottom', () => {
    const full = [35, 57, 84, 89, 80, 52, 18];
    const shallow = [30, 36, 40, 35, 27, 18];
    const { fsm } = runTilts([12, ...shallow, ...full, ...full], DEFAULT_RULES.lateral_raise);
    expect(fsm.repCount).toBe(2);
  });

  it('selects shoulder abduction for the catalogue and Persian names', () => {
    expect(findClientVisionRule('0334', 'dumbbell lateral raise')).toBe(DEFAULT_RULES.lateral_raise);
    expect(findClientVisionRule('', 'نشر جانب')).toBe(DEFAULT_RULES.lateral_raise);
    expect(findClientVisionRule('0070', 'barbell preacher curl')).toBe(DEFAULT_RULES.bicep_curl);
    expect(findClientVisionRule('', 'dumbbell lying rear lateral raise')).toBeNull();
  });

  it('distinguishes an outward raise from a forward lift, even when the camera is angled', () => {
    const shoulder = { x: 0, y: 0, z: 0 };
    const hip = { x: 0, y: 1, z: 0 };
    const opposite = { x: -1, y: 0, z: -1 };
    expect(calculateLateralRaiseAngle(hip, shoulder, opposite, { x: 1, y: 0, z: 1 })).toBe(90);
    expect(calculateLateralRaiseAngle(hip, shoulder, opposite, { x: -1, y: 0, z: 1 })).toBe(0);
    expect(calculateLateralRaiseAngle(hip, shoulder, opposite, hip)).toBe(0);
  });

  it('counts completed cycles, retains them across occlusion, and discards interrupted cycles', () => {
    const summaries = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.lateral_raise, {
      targetReps: 3, onSetFinished: summary => summaries.push(summary),
    });
    let now = 1000;
    const feed = angles => {
      for (const angle of angles) fsm.update(angle, [], now += 100, undefined, angle != null);
    };
    const rep = [12, 35, 57, 84, 89, 80, 52, 18];
    fsm.finishSet();
    expect(summaries).toHaveLength(0);
    feed(rep);
    feed(Array(50).fill(12));
    feed([35, 57, 84, null, 75, 43, 12]);
    expect(fsm.repCount).toBe(1);
    expect(summaries).toHaveLength(0);
    feed(rep);
    fsm.finishSet();
    fsm.finishSet();
    expect(summaries).toHaveLength(1);
    expect(summaries[0].completedReps).toBe(2);
    expect(summaries[0].reps).toHaveLength(2);
    expect(summaries[0].tempo.avgEccentricSec).toBeGreaterThan(0);
  });
});

describe('side bend rep counting', () => {
  it('counts one full rep per bend and scores it as full ROM', () => {
    const { fsm, reps } = runTilts(sideBend(32));
    expect(fsm.repCount).toBe(1);
    expect(reps[0].isFullRom).toBe(true);
    expect(reps[0].romPct).toBe(100);
  });

  it('counts alternating sides — the metric is unsigned', () => {
    const { fsm } = runTilts([...sideBend(30), ...sideBend(30), ...sideBend(30)]);
    expect(fsm.repCount).toBe(3);
  });

  it('separates a shallow bend from completed reps', () => {
    const { fsm, reps } = runTilts(sideBend(20));
    expect(fsm.repCount).toBe(0);
    expect(fsm.partialReps).toBe(1);
    expect(reps).toEqual([]);
  });

  it('ignores camera noise around the upright position', () => {
    const { fsm } = runTilts([0, 1, 2, 1, 3, 2, 4, 1, 2, 0, 3, 1, 0]);
    expect(fsm.repCount).toBe(0);
  });

  it('ignores a rep that snaps down and back in under 450 ms', () => {
    const { fsm } = runTilts([0, 33, 0, 0, 0]);
    expect(fsm.repCount).toBe(0);
  });

  it('does not double-count while the athlete holds the bend', () => {
    const { fsm } = runTilts([0, 0, ...Array.from({ length: 8 }, (_, i) => (32 * (i + 1)) / 8), ...Array.from({ length: 12 }, () => 32), ...Array.from({ length: 8 }, () => 0)]);
    expect(fsm.repCount).toBe(1);
  });

  it('learns a tilted baseline instead of reading it as a permanent bend', () => {
    // Phone propped at an angle: "upright" reads 12°. Bends still peak at the same lean.
    const { fsm, reps } = runTilts(sideBend(30).map(v => v + 12));
    expect(fsm.repCount).toBe(1);
    expect(reps[0].romPct).toBe(100);
    expect(fsm.repsHistory).toHaveLength(1);
  });

  it('shows the raw tilt while scoring on the calibrated scale', () => {
    let reported = null;
    const fsm = new RepCounterFSM(DEFAULT_RULES.side_bend, {
      targetReps: 0,
      onProgress: p => { reported = p; },
    });
    // First frames establish the 8° baseline; the HUD must still read 8°, not 0°.
    fsm.update(8, [], 1000);
    fsm.update(8, [], 1100);
    expect(reported.currentAngle).toBe(8);
    expect(reported.romPct).toBe(0);
    expect(fsm.state).toBe(FSM_STATES.READY);
  });

  it('finishes the set when the target is reached', () => {
    const summaries = [];
    let now = 1000;
    const fsm = new RepCounterFSM(DEFAULT_RULES.side_bend, {
      targetReps: 2,
      onSetFinished: s => summaries.push(s),
    });
    for (const angle of [...sideBend(30), ...sideBend(30)]) {
      fsm.update(angle, [], now);
      now += 100;
    }
    expect(summaries).toHaveLength(1);
    expect(summaries[0].completedReps).toBe(2);
  });
});

describe('trunk tilt geometry', () => {
  const pose = ({ shoulderDx = 0, hipDx = 0 } = {}) => {
    const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.99 }));
    // Hip midline at x = 0.5 (plus an offset), shoulder midline leaned by shoulderDx.
    lm[23] = { x: 0.5 + hipDx - 0.08, y: 0.6, visibility: 0.99 };
    lm[24] = { x: 0.5 + hipDx + 0.08, y: 0.6, visibility: 0.99 };
    lm[11] = { x: 0.5 + shoulderDx - 0.08, y: 0.3, visibility: 0.99 };
    lm[12] = { x: 0.5 + shoulderDx + 0.08, y: 0.3, visibility: 0.99 };
    return lm;
  };

  it('reads zero when the torso is upright', () => {
    const { tilt, confidence } = calculateTrunkTilt(pose());
    expect(tilt).toBeCloseTo(0, 0);
    expect(confidence).toBeGreaterThan(0.9);
  });

  it('reports the lean either way as a positive magnitude', () => {
    const right = calculateTrunkTilt(pose({ shoulderDx: 0.1 }));
    const left = calculateTrunkTilt(pose({ shoulderDx: -0.1 }));
    expect(right.tilt).toBeGreaterThan(10);
    expect(right.tilt).toBeCloseTo(left.tilt, 0);
    // A 0.1 horizontal shift over a 0.3 vertical torso is 18.4°.
    expect(right.tilt).toBeCloseTo(18, 0);
    expect(Math.sign(right.signedTilt)).toBe(-Math.sign(left.signedTilt));
  });

  it('ignores a hip shift that moves the whole body without leaning', () => {
    const { tilt } = calculateTrunkTilt(pose({ shoulderDx: 0.1, hipDx: 0.1 }));
    expect(tilt).toBeCloseTo(0, 0);
  });

  it('returns no confidence when the hips are out of frame', () => {
    const lm = pose();
    lm[23].visibility = 0.1;
    lm[24].visibility = 0.1;
    expect(calculateTrunkTilt(lm).confidence).toBeLessThan(0.5);
  });
});

describe('patternSignature catalog validity', () => {
  it('ensures all default rules have complete patternSignatures', () => {
    const requiredRules = ['squat', 'bench_press', 'bicep_curl', 'deadlift', 'shoulder_press', 'side_bend', 'lateral_raise'];
    for (const ruleId of requiredRules) {
      const rule = DEFAULT_RULES[ruleId];
      expect(rule).toBeDefined();
      expect(rule.patternSignature).toBeDefined();
      expect(Array.isArray(rule.patternSignature.primaryJoints)).toBe(true);
      expect(rule.patternSignature.primaryJoints.length).toBeGreaterThan(0);
      expect(Array.isArray(rule.patternSignature.forbiddenDominantJoints)).toBe(true);
    }
  });
});

describe('program-constrained pattern matching', () => {
  const squatSignature = DEFAULT_RULES.squat.patternSignature;

  it('approves motion when primary joints dominate (e.g. knee/hip excursion)', () => {
    const features = {
      angularVelocities: { knee: 45, hip: 35, elbow: 5, shoulder: 8 },
    };
    const result = matchMovementPattern(features, squatSignature);
    expect(result.isMatch).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(0.85);
  });

  it('rejects motion when forbidden joints dominate (e.g. bicep curling during squat)', () => {
    const features = {
      angularVelocities: { knee: 5, hip: 4, elbow: 65, shoulder: 25 },
    };
    const result = matchMovementPattern(features, squatSignature);
    expect(result.isMatch).toBe(false);
    expect(result.reason).toBe('forbidden_joint_dominant');
    expect(result.score).toBeLessThan(0.5);
  });

  it('sliding window validator flags mismatch and smooths intermittent noise', () => {
    const validator = new MovementPatternValidator(squatSignature, 400);
    let now = 1000;

    // First frame bicep curl motion
    const badFrame = { angularVelocities: { knee: 4, hip: 3, elbow: 55, shoulder: 20 } };
    validator.recordFrame(badFrame, now);
    now += 150;
    validator.recordFrame(badFrame, now);
    now += 150;
    const res = validator.recordFrame(badFrame, now);

    expect(res.isMatch).toBe(false);
    expect(res.score).toBeLessThan(0.5);
  });
});

describe('RepCounterFSM TYPE_MISMATCH and PARTIAL rep handling', () => {
  it('transitions to REJECTED and emits onTypeMismatch when pattern validation fails', () => {
    let mismatchEmitted = false;
    let mismatchValidation = null;

    const fsm = new RepCounterFSM(DEFAULT_RULES.squat, {
      targetReps: 5,
      onTypeMismatch: val => {
        mismatchEmitted = true;
        mismatchValidation = val;
      },
    });

    // Athlete stands ready
    fsm.update(165, [], 1000, { isMatch: true, score: 0.95 });
    expect(fsm.state).toBe(FSM_STATES.READY);

    // Athlete starts moving arm joints while knees are static -> TYPE_MISMATCH
    const patternMismatch = { isMatch: false, score: 0.25, reason: 'forbidden_joint_dominant' };
    fsm.update(140, [], 1100, patternMismatch);

    expect(fsm.state).toBe(FSM_STATES.REJECTED);
    expect(mismatchEmitted).toBe(true);
    expect(mismatchValidation.reason).toBe('forbidden_joint_dominant');

    // Continues bad movement -> rep count does NOT increment
    fsm.update(80, [], 1200, patternMismatch);
    fsm.update(165, [], 1300, patternMismatch);
    expect(fsm.repCount).toBe(0);

    // User resets to start position with valid movement -> recovers to READY
    fsm.update(168, [], 1400, { isMatch: true, score: 0.95 });
    expect(fsm.state).toBe(FSM_STATES.READY);
  });

  it('excludes a shallow squat from the target and reports the missed range', () => {
    const reps = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.squat, {
      targetReps: 5,
      onRepComplete: rep => reps.push(rep),
    });

    let now = 1000;
    // Ready
    fsm.update(165, [], now, { isMatch: true, score: 0.95 });
    now += 200;

    // Shallow squat (ROM ~ 70%, goes down to only 115 degrees instead of 85)
    fsm.update(145, [], now, { isMatch: true, score: 0.95 });
    now += 400;
    fsm.update(115, ['kneeValgus'], now, { isMatch: true, score: 0.95 });
    now += 400;
    fsm.update(165, [], now, { isMatch: true, score: 0.95 });

    expect(fsm.repCount).toBe(0);
    expect(fsm.partialReps).toBe(1);
    expect(fsm.attemptCue).toContain('Partial');
    expect(reps).toEqual([]);
  });

  it('does not infer a perfect form score from range alone', () => {
    const reps = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.squat, {
      targetReps: 5,
      onRepComplete: rep => reps.push(rep),
    });

    let now = 1000;
    fsm.update(165, [], now, { isMatch: true, score: 0.98 });
    now += 200;

    // Full deep squat down to 80 degrees (ROM > 95%) with zero faults
    fsm.update(130, [], now, { isMatch: true, score: 0.98 });
    now += 400;
    fsm.update(80, [], now, { isMatch: true, score: 0.98 });
    now += 400;
    fsm.update(165, [], now, { isMatch: true, score: 0.98 });

    expect(fsm.repCount).toBe(1);
    expect(reps).toHaveLength(1);
    expect(reps[0].status).toBe('VALID');
    expect(reps[0].isCleanHighRom).toBe(false);
    expect(reps[0].formScore).toBeNull();
  });

  it('keeps logged reps and waits for a new rep when the user returns to frame', () => {
    let setFinished = false;
    const fsm = new RepCounterFSM(DEFAULT_RULES.squat, {
      targetReps: 5,
      onSetFinished: () => { setFinished = true; },
    });

    let now = 1000;
    // Perform 1 rep
    fsm.update(165, [], now, { isMatch: true, score: 0.95 }, true);
    now += 200;
    fsm.update(145, [], now, { isMatch: true, score: 0.95 }, true);
    now += 400;
    fsm.update(80, [], now, { isMatch: true, score: 0.95 }, true);
    now += 300;
    fsm.update(165, [], now, { isMatch: true, score: 0.95 }, true);
    expect(fsm.repCount).toBe(1);

    // User steps away from camera for 5 seconds (poseVisible = false)
    for (let i = 0; i < 50; i++) {
      now += 100;
      fsm.update(165, [], now, { isMatch: true, score: 0.95 }, false);
    }
    // Set must NOT finish while off-camera
    expect(setFinished).toBe(false);

    // User returns in frame
    now += 100;
    fsm.update(165, [], now, { isMatch: true, score: 0.95 }, true);
    expect(setFinished).toBe(false);
  });
});

describe('pre-extracted reference profiles and DTW form scoring', () => {
  it('attaches pre-extracted reference clip profiles to all default rules', () => {
    for (const rule of Object.values(DEFAULT_RULES)) {
      expect(rule.referenceProfile).toBeDefined();
      expect(rule.referenceProfile.clipId).toMatch(/^\d{4}$/);
      expect(rule.referenceProfile.normalizedCurve.length).toBe(24);
      expect(rule.referenceProfile.detectedFrames).toBeGreaterThan(0);
      if (rule.referenceProfile.rawDetectedRatio >= 0.5) {
        expect(rule.referenceProfile.detectedFrames).toBeGreaterThan(20);
      }
    }
  });

  it('scores a smooth full squat rep highly against the reference clip and penalizes erratic double-bouncing', () => {
    const smoothSquat = [165, 155, 140, 120, 100, 88, 84, 92, 112, 136, 156, 165];
    const erraticSquat = [165, 120, 160, 115, 162, 85, 158, 100, 165];
    const cleanScore = scoreRepAgainstReference(smoothSquat, DEFAULT_RULES.squat.referenceProfile);
    const erraticScore = scoreRepAgainstReference(erraticSquat, DEFAULT_RULES.squat.referenceProfile);

    expect(cleanScore).not.toBeNull();
    expect(erraticScore).not.toBeNull();
    expect(cleanScore.similarity).toBeGreaterThanOrEqual(80);
    expect(erraticScore.similarity).toBeLessThan(cleanScore.similarity);
  });

  it('detects elbow drift in bicep curl and spinal flexion in deadlift', () => {
    // Clean curl: elbow hangs directly below shoulder (angle ~0°)
    expect(checkElbowDrift({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0.5, z: 0 })).toBe(false);
    // Drifting elbow swung far forward (>35°)
    expect(checkElbowDrift({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0.5, y: 0.2, z: 0 })).toBe(true);

    // Upright / safe hinge (~45° from vertical)
    expect(checkSpinalFlexion({ x: 0.5, y: -0.5, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0.6, z: 0 })).toBe(false);
    // Torso dropped past horizontal (>85° from vertical)
    expect(checkSpinalFlexion({ x: 1, y: 0.1, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0.6, z: 0 })).toBe(true);
  });

  it('flags incompleteLockout on partial shoulder press reps', () => {
    const faults = [];
    const reps = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.shoulder_press, {
      targetReps: 0,
      onFault: id => faults.push(id),
      onRepComplete: rep => reps.push(rep),
    });
    let now = 1000;
    const angles = [75, 80, 100, 120, 138, 140, 135, 110, 90, 75];
    for (const a of angles) {
      fsm.update(a, [], now, { isMatch: true, score: 0.95 });
      now += 120;
    }
    expect(reps).toEqual([]);
    expect(faults).toEqual(['incompleteLockout']);
    expect(fsm.attemptCue).toBe(DEFAULT_RULES.shoulder_press.faults.incompleteLockout.cue);
  });
});

describe('dynamic 6,500+ exercise vision catalog', () => {
  it('builds a full RepCounterFSM-compatible rule from a compact catalog entry and counts reps', () => {
    const entry = {
      j: 'e', d: 1, r: 155, f: 65, o: 'f', fb: ['k', 'h'],
      c: [0, 8, 22, 42, 66, 86, 98, 100, 96, 82, 62, 40, 22, 10, 4, 0],
    };
    const rule = buildRuleFromCatalogEntry('0022', entry, 'باربل پول‌اور');
    expect(rule).not.toBeNull();
    expect(rule.primaryJoint).toBe('elbow');
    expect(rule.thresholds.readyAngle).toBe(155);
    expect(rule.thresholds.fullRom).toBe(65);
    expect(rule.patternSignature.forbiddenDominantJoints).toEqual(['knee', 'hip']);

    const reps = [];
    const fsm = new RepCounterFSM(rule, { targetReps: 0, onRepComplete: r => reps.push(r) });
    let now = 1000;
    for (const a of [155, 145, 125, 100, 75, 65, 72, 95, 125, 150, 155]) {
      fsm.update(a, [], now, { isMatch: true, score: 0.95 });
      now += 100;
    }
    expect(reps).toHaveLength(1);
    expect(reps[0].status).toBe('VALID');
    expect(reps[0].referenceSimilarity).toBeGreaterThanOrEqual(80);
  });

  it('overlays exercise-specific catalog curve onto hand-tuned rules while preserving custom faults', () => {
    const customCurve = [0, 10, 30, 60, 90, 100, 90, 60, 30, 10, 0];
    const resolved = resolveVisionRuleForExercise({
      id: '0026',
      name: 'barbell bench squat',
      handTunedRule: DEFAULT_RULES.squat,
      catalog: { '0026': { j: 'k', d: 1, r: 165, f: 95, o: 'f', fb: ['e'], c: customCurve } },
    });
    expect(resolved.id).toBe('squat');
    expect(resolved.faults.kneeValgus).toBeDefined();
    expect(resolved.referenceProfile.clipId).toBe('0026');
    expect(resolved.referenceProfile.normalizedCurve).toEqual(customCurve);
  });

  it('counts constant-tension bicep curls at >=80% ROM without requiring full dead-straight lockout', () => {
    const reps = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.bicep_curl, {
      targetReps: 0,
      onRepComplete: r => reps.push(r),
    });
    let now = 1000;
    // Two reps: user curls to 72° (~82% ROM) and lowers only to 125° (natural tension, not 155° lockout)
    const twoCurls = [
      138, 128, 110, 90, 74, 72, 85, 108, 125,
      115, 95, 75, 70, 88, 112, 126,
    ];
    for (const a of twoCurls) {
      fsm.update(a, [], now, { isMatch: true, score: 0.95 });
      now += 120;
    }
    expect(reps).toHaveLength(2);
    expect(reps[0].isFullRom).toBe(true);
    expect(reps[1].isFullRom).toBe(true);
  });

  it('does not reject reps when the athlete overshoots past nominal peak or lockout angles', () => {
    const res = matchMovementPattern(
      { angles: { elbow: 179 }, angularVelocities: { elbow: 40, knee: 2, hip: 2 } },
      DEFAULT_RULES.bicep_curl.patternSignature,
    );
    expect(res.isMatch).toBe(true);
  });

  it('resolves alternating front raise (4341) to shoulder joint with alternating flag and counts reps', () => {
    const handTuned = findClientVisionRule('4341', 'نشر جلو تناوبی دمبل');
    expect(handTuned).toBe(DEFAULT_RULES.front_raise);

    const resolved = resolveVisionRuleForExercise({
      id: '4341',
      name: 'نشر جلو تناوبی دمبل',
      handTunedRule: handTuned,
      // Even if a noisy 2D catalog entry picked elbow, shoulder must remain the primary joint
      catalog: { '4341': { j: 'e', d: 0, r: 73, f: 107, o: 'f', c: [0, 50, 100, 50, 0] } },
    });
    expect(resolved.primaryJoint).toBe('shoulder');
    expect(resolved.angleLabel).toBe('Shoulder angle');
    expect(resolved.alternating).toBe(true);

    const reps = [];
    const fsm = new RepCounterFSM(resolved, { targetReps: 0, onRepComplete: r => reps.push(r) });
    let now = 1000;
    const twoFrontRaises = [
      18, 25, 40, 58, 74, 82, 70, 50, 32, 24,
      36, 54, 72, 84, 72, 52, 34, 22,
    ];
    for (const a of twoFrontRaises) {
      fsm.update(a, [], now, { isMatch: true, score: 0.95 });
      now += 100;
    }
    expect(reps).toHaveLength(2);
    expect(reps[0].isFullRom).toBe(true);
    expect(reps[1].isFullRom).toBe(true);
  });

  it('resolves timed/isometric rules for plank, side plank, wall sit, and dead hang', () => {
    expect(findTimedVisionRule('', 'پلانک')).toBe(TIMED_RULES.plank);
    expect(findTimedVisionRule('', 'Side Plank')).toBe(TIMED_RULES.side_plank);
    expect(findTimedVisionRule('', 'Wall Sit')).toBe(TIMED_RULES.wall_sit);
    expect(findTimedVisionRule('3297', 'Dead Hang')).toBe(TIMED_RULES.dead_hang);
    expect(TIMED_RULES.plank.metric).toBe('isometricHold');
  });
});

describe('human pose plausibility', () => {
  function blankPose() {
    return Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0.05 }));
  }

  it('accepts a standing front-facing human', () => {
    const lm = blankPose();
    lm[0] = { x: 0.5, y: 0.14, visibility: 0.92 };
    lm[11] = { x: 0.42, y: 0.28, visibility: 0.94 };
    lm[12] = { x: 0.58, y: 0.28, visibility: 0.93 };
    lm[13] = { x: 0.36, y: 0.44, visibility: 0.88 };
    lm[14] = { x: 0.64, y: 0.44, visibility: 0.87 };
    lm[23] = { x: 0.44, y: 0.56, visibility: 0.90 };
    lm[24] = { x: 0.56, y: 0.56, visibility: 0.89 };
    expect(isPlausibleHumanPose(lm)).toBe(true);
  });

  it('accepts a horizontal plank human (rotation-invariant)', () => {
    const lm = blankPose();
    lm[0] = { x: 0.18, y: 0.52, visibility: 0.88 };
    lm[11] = { x: 0.30, y: 0.54, visibility: 0.90 };
    lm[13] = { x: 0.30, y: 0.70, visibility: 0.86 };
    lm[15] = { x: 0.30, y: 0.84, visibility: 0.82 };
    lm[23] = { x: 0.58, y: 0.56, visibility: 0.85 };
    lm[25] = { x: 0.78, y: 0.58, visibility: 0.80 };
    expect(isPlausibleHumanPose(lm)).toBe(true);
  });

  it('accepts a close-up upper-body human (e.g. seated bicep curl)', () => {
    const lm = blankPose();
    lm[0] = { x: 0.50, y: 0.16, visibility: 0.92 };
    lm[2] = { x: 0.48, y: 0.14, visibility: 0.88 };
    lm[11] = { x: 0.36, y: 0.36, visibility: 0.91 };
    lm[12] = { x: 0.64, y: 0.36, visibility: 0.90 };
    lm[13] = { x: 0.32, y: 0.64, visibility: 0.85 };
    lm[14] = { x: 0.68, y: 0.64, visibility: 0.84 };
    expect(isPlausibleHumanPose(lm)).toBe(true);
  });

  it('rejects low-visibility object hallucinations and tiny/scrambled skeletons', () => {
    // Low-confidence ghost on a bottle/plant
    const weak = blankPose();
    weak[0] = { x: 0.5, y: 0.2, visibility: 0.45 };
    weak[11] = { x: 0.45, y: 0.3, visibility: 0.48 };
    weak[12] = { x: 0.55, y: 0.3, visibility: 0.47 };
    weak[23] = { x: 0.46, y: 0.55, visibility: 0.49 };
    weak[24] = { x: 0.54, y: 0.55, visibility: 0.46 };
    expect(isPlausibleHumanPose(weak)).toBe(false);

    // Tiny collapsed skeleton on a small object
    const tiny = blankPose();
    tiny[0] = { x: 0.50, y: 0.48, visibility: 0.9 };
    tiny[11] = { x: 0.49, y: 0.50, visibility: 0.9 };
    tiny[12] = { x: 0.51, y: 0.50, visibility: 0.9 };
    tiny[23] = { x: 0.49, y: 0.54, visibility: 0.9 };
    tiny[24] = { x: 0.51, y: 0.54, visibility: 0.9 };
    expect(isPlausibleHumanPose(tiny)).toBe(false);

    // Scrambled anatomy (head placed below hips)
    const scrambled = blankPose();
    scrambled[0] = { x: 0.50, y: 0.80, visibility: 0.9 };
    scrambled[11] = { x: 0.42, y: 0.28, visibility: 0.9 };
    scrambled[12] = { x: 0.58, y: 0.28, visibility: 0.9 };
    scrambled[23] = { x: 0.44, y: 0.56, visibility: 0.9 };
    scrambled[24] = { x: 0.56, y: 0.56, visibility: 0.9 };
    expect(isPlausibleHumanPose(scrambled)).toBe(false);
  });
});

describe('live bilateral symmetry and hands-free finish gesture', () => {
  it('flags meaningful left/right imbalance during active bilateral reps and stays calm at rest', () => {
    const balanced = evaluateSymmetry(74, 70, DEFAULT_RULES.lateral_raise);
    expect(balanced.status).toBe('balanced');
    expect(balanced.hint).toBeNull();

    const leftLow = evaluateSymmetry(42, 78, DEFAULT_RULES.lateral_raise);
    expect(leftLow.status).toBe('left_low');
    expect(leftLow.hint).toContain('Left side');

    const rightLow = evaluateSymmetry(80, 46, DEFAULT_RULES.lateral_raise);
    expect(rightLow.status).toBe('right_low');
    expect(rightLow.hint).toContain('Right side');

    // Near start/rest angle should not nag
    const atRest = evaluateSymmetry(12, 27, DEFAULT_RULES.lateral_raise);
    expect(atRest.status).toBe('balanced');
  });

  it('detects one hand raised high overhead while rejecting bilateral overhead lifts', () => {
    const base = () => {
      const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.1 }));
      lm[0] = { x: 0.5, y: 0.24, visibility: 0.95 };
      lm[11] = { x: 0.42, y: 0.36, visibility: 0.95 };
      lm[12] = { x: 0.58, y: 0.36, visibility: 0.95 };
      lm[23] = { x: 0.44, y: 0.64, visibility: 0.92 };
      lm[24] = { x: 0.56, y: 0.64, visibility: 0.92 };
      return lm;
    };

    // Right hand high above head, left hand down at waist → valid hands-free trigger
    const oneUp = base();
    oneUp[15] = { x: 0.40, y: 0.56, visibility: 0.92 };
    oneUp[16] = { x: 0.60, y: 0.12, visibility: 0.92 };
    expect(detectRaisedSingleHand(oneUp)?.side).toBe('R');

    // Both hands high overhead (shoulder press / pullup) → rejected
    const bothUp = base();
    bothUp[15] = { x: 0.40, y: 0.12, visibility: 0.92 };
    bothUp[16] = { x: 0.60, y: 0.12, visibility: 0.92 };
    expect(detectRaisedSingleHand(bothUp)).toBeNull();

    // Shoulder-level lateral raise → rejected
    const shoulderLevel = base();
    shoulderLevel[15] = { x: 0.22, y: 0.36, visibility: 0.92 };
    shoulderLevel[16] = { x: 0.78, y: 0.36, visibility: 0.92 };
    expect(detectRaisedSingleHand(shoulderLevel)).toBeNull();
  });

  it('gives height-calibrated distance framing hints when standing too close or too far', () => {
    const makeTorso = torsoLen => {
      const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.1 }));
      lm[11] = { x: 0.42, y: 0.2, visibility: 0.95 };
      lm[12] = { x: 0.58, y: 0.2, visibility: 0.95 };
      lm[23] = { x: 0.44, y: 0.2 + torsoLen, visibility: 0.95 };
      lm[24] = { x: 0.56, y: 0.2 + torsoLen, visibility: 0.95 };
      return lm;
    };

    expect(getDistanceFramingHint(makeTorso(0.32), { heightScale: 1 })).toBeNull();
    expect(getDistanceFramingHint(makeTorso(0.68), { heightScale: 1.12 })).toContain('back');
    expect(getDistanceFramingHint(makeTorso(0.11), { heightScale: 1 })).toContain('closer');
  });
});

describe('live tempo, velocity loss, and mid-set pause tracking', () => {
  const buildPressRep = ({ workSteps = 8, squeezeSteps = 4, returnSteps = 10, start = 75, peak = 168 } = {}) => {
    const up = Array.from({ length: workSteps }, (_, i) => Math.round(start + ((peak - start) * (i + 1)) / workSteps));
    const hold = Array.from({ length: squeezeSteps }, () => peak);
    const down = Array.from({ length: returnSteps }, (_, i) => Math.round(peak - ((peak - start) * (i + 1)) / returnSteps));
    return [start, ...up, ...hold, ...down, start];
  };

  it('measures squeeze duration, flags fast lowering, and detects fatigue slowing from rep 5', () => {
    const reps = [];
    const progressEvents = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.shoulder_press, {
      targetReps: 0,
      onRepComplete: rep => reps.push(rep),
      onProgress: p => progressEvents.push(p),
    });

    let now = 1000;
    const feed = angles => {
      for (const a of angles) {
        fsm.update(a, [], now);
        now += 100;
      }
    };

    // Reps 1-4: clean controlled baseline (~0.8s up, ~0.4s squeeze, ~1.2s down)
    for (let i = 0; i < 4; i++) {
      feed(buildPressRep({ workSteps: 8, squeezeSteps: 4, returnSteps: 12 }));
    }
    // Rep 5: fast uncontrolled drop (returnSteps=3 -> ~0.3s lowering)
    feed(buildPressRep({ workSteps: 8, squeezeSteps: 2, returnSteps: 3 }));
    // Rep 6: fatigued slow press (workSteps=16 -> ~2x baseline)
    feed(buildPressRep({ workSteps: 16, squeezeSteps: 2, returnSteps: 12 }));

    expect(reps).toHaveLength(6);
    expect(reps[0].squeezeSec).toBeGreaterThanOrEqual(0.3);
    expect(reps[0].isFastReturn).toBe(false);
    expect(reps[4].isFastReturn).toBe(true);
    expect(reps[5].isSlowing).toBe(true);
    expect(reps[5].velocityLossPct).toBeGreaterThanOrEqual(30);

    const latest = progressEvents[progressEvents.length - 1];
    expect(latest.repQualities).toHaveLength(6);
    expect(latest.repQualities[0]).toBe('valid');
    expect(latest.repQualities[4]).toBe('warn');
    expect(latest.repQualities[5]).toBe('warn');
  });

  it('detects mid-set pause and does not mark the post-pause rep as slowing', () => {
    const reps = [];
    const pauseEvents = [];
    const fsm = new RepCounterFSM(DEFAULT_RULES.shoulder_press, {
      targetReps: 0,
      onRepComplete: rep => reps.push(rep),
      onPauseChange: (paused, info) => pauseEvents.push({ paused, ...info }),
    });

    let now = 1000;
    const feed = (angles, stepMs = 100) => {
      for (const a of angles) {
        fsm.update(a, [], now);
        now += stepMs;
      }
    };

    for (let i = 0; i < 4; i++) {
      feed(buildPressRep({ workSteps: 8, squeezeSteps: 2, returnSteps: 10 }));
    }
    // Rest 5 seconds at ready position (75°) while staying in frame
    feed(Array(25).fill(75), 200);
    expect(pauseEvents.some(e => e.paused === true && e.repCount === 4)).toBe(true);

    // Resume with a slower rep after pause -> should clear pause and NOT flag slowing
    feed(buildPressRep({ workSteps: 16, squeezeSteps: 2, returnSteps: 10 }));
    expect(pauseEvents.some(e => e.paused === false)).toBe(true);
    expect(reps[4].afterPause).toBe(true);
    expect(reps[4].isSlowing).toBe(false);
  });
});



