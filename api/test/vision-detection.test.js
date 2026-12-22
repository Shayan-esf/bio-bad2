/**
 * api/test/vision-detection.test.js
 * Comprehensive automated tests for exercise movement detection,
 * joint angle trigonometry, FSM rep counting, fault detection, and error handling.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OneEuroFilter,
  LandmarkSmoother,
  calculateAngle,
  calculateRomPct,
  detectUserOrientation,
  checkKneeValgus,
  checkElbowFlare,
  checkExcessiveLean,
} from '../../frontend/src/domains/workout/lib/vision/biomechanics.js';
import { RepCounterFSM, FSM_STATES } from '../../frontend/src/domains/workout/lib/vision/rep-counter-fsm.js';
import { DEFAULT_RULES, findRuleForExercise } from '../modules/vision/rules.js';

// ── 1. Geometric & Trigonometric Vector Calculations ──────────────────────────

test('calculateAngle: accurate 90 degree right angle', () => {
  const a = { x: 0, y: 1 };
  const b = { x: 0, y: 0 }; // vertex
  const c = { x: 1, y: 0 };
  const angle = calculateAngle(a, b, c);
  assert.equal(angle, 90);
});

test('calculateAngle: accurate 180 degree straight line', () => {
  const a = { x: 0, y: 1 };
  const b = { x: 0, y: 0 }; // vertex
  const c = { x: 0, y: -1 };
  const angle = calculateAngle(a, b, c);
  assert.equal(angle, 180);
});

test('calculateAngle: accurate 45 degree angle', () => {
  const a = { x: 1, y: 1 };
  const b = { x: 0, y: 0 };
  const c = { x: 1, y: 0 };
  const angle = calculateAngle(a, b, c);
  assert.equal(angle, 45);
});

test('calculateAngle error resilience: handles missing/null points without throwing NaN', () => {
  assert.equal(calculateAngle(null, { x: 0, y: 0 }, { x: 1, y: 1 }), 0);
  assert.equal(calculateAngle({ x: 0, y: 0 }, null, { x: 1, y: 1 }), 0);
  assert.equal(calculateAngle({ x: 0, y: 0 }, { x: 1, y: 1 }, null), 0);
  // Zero magnitude vector (a == b)
  assert.equal(calculateAngle({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 }), 0);
});

test('calculateRomPct: calculates correct completion percentage', () => {
  // Squat: start at 170, full ROM at 85
  assert.equal(calculateRomPct(170, 170, 85), 0);
  assert.equal(calculateRomPct(127.5, 170, 85), 50);
  assert.equal(calculateRomPct(85, 170, 85), 100);
  assert.equal(calculateRomPct(70, 170, 85), 100); // Exceeded full ROM clamped to 100
  // Moving in opposite direction returns 0
  assert.equal(calculateRomPct(180, 170, 85), 0);
});

// ── 2. One-Euro Jitter Filter & Landmark Smoother ─────────────────────────────

test('OneEuroFilter: reduces high-frequency jitter and adapts to velocity', () => {
  const filter = new OneEuroFilter({ minCutoff: 1.0, beta: 0.007 });
  let t = 1000;

  // First sample sets initial state
  const first = filter.filter(10.0, t);
  assert.equal(first, 10.0);

  // Small noise jitter at slow speed is smoothed out
  t += 33;
  const noisy = filter.filter(10.2, t);
  assert.ok(noisy > 10.0 && noisy < 10.2, 'Small jitter should be dampened');

  // Rapid fast motion reduces filtering lag (alpha increases)
  t += 33;
  const fast = filter.filter(50.0, t);
  assert.ok(fast > 20.0, 'Fast transition adapts cutoff without huge phase-lag');
});

test('LandmarkSmoother: handles empty, null or corrupted arrays gracefully', () => {
  const smoother = new LandmarkSmoother();
  assert.equal(smoother.smooth(null), null);
  assert.deepEqual(smoother.smooth([]), []);

  const dummyLandmarks = [
    { x: 0.5, y: 0.5, z: 0 },
    null,
    { x: 0.8, y: 0.2, z: 0.1 },
  ];
  const smoothed = smoother.smooth(dummyLandmarks, 1000);
  assert.equal(smoothed.length, 3);
  assert.equal(smoothed[1], null);
  assert.ok(typeof smoothed[0].x === 'number');
});

// ── 3. Biomechanical Fault Detection Heuristics ───────────────────────────────

test('checkKneeValgus: flags knee inward cave (valgus collapse)', () => {
  // Good squat: knees aligned with ankles
  const goodLeftHip = { x: 0.45, y: 0.5 };
  const goodLeftKnee = { x: 0.40, y: 0.7 };
  const goodLeftAnkle = { x: 0.40, y: 0.9 };
  const goodRightHip = { x: 0.55, y: 0.5 };
  const goodRightKnee = { x: 0.60, y: 0.7 };
  const goodRightAnkle = { x: 0.60, y: 0.9 };

  assert.equal(
    checkKneeValgus(goodLeftHip, goodLeftKnee, goodLeftAnkle, goodRightHip, goodRightKnee, goodRightAnkle),
    false,
    'Knees tracking over ankles should not trigger valgus fault'
  );

  // Fault: Knees caving inward (knees closer than ankles)
  const valgusLeftKnee = { x: 0.47, y: 0.7 };
  const valgusRightKnee = { x: 0.53, y: 0.7 }; // distance 0.06 vs ankle distance 0.20

  assert.equal(
    checkKneeValgus(goodLeftHip, valgusLeftKnee, goodLeftAnkle, goodRightHip, valgusRightKnee, goodRightAnkle),
    true,
    'Inward caving knees must trigger kneeValgus fault'
  );
});

test('checkElbowFlare: flags flared elbows in bench press / pushup', () => {
  const hip = { x: 0.5, y: 0.8 };
  const shoulder = { x: 0.5, y: 0.4 };

  // Proper form: elbows tucked at ~45-50 degrees
  const tuckedElbow = { x: 0.65, y: 0.6 };
  assert.equal(checkElbowFlare(hip, shoulder, tuckedElbow), false);

  // Flared form: elbows flared out at 90 degrees to torso line
  const flaredElbow = { x: 0.8, y: 0.4 };
  assert.equal(checkElbowFlare(hip, shoulder, flaredElbow), true);
});

test('checkExcessiveLean: flags dangerous forward spinal tilt in squat', () => {
  const hip = { x: 0.5, y: 0.7 };

  // Upright chest (15 deg lean)
  const uprightShoulder = { x: 0.55, y: 0.3 };
  assert.equal(checkExcessiveLean(uprightShoulder, hip), false);

  // Severe forward pitch / chest collapse (60 deg lean)
  const collapsedShoulder = { x: 0.85, y: 0.5 };
  assert.equal(checkExcessiveLean(collapsedShoulder, hip), true);
});

// ── 4. Full Movement Simulation & Rep Counter FSM ─────────────────────────────

test('RepCounterFSM: detects full Squat repetition sequence', () => {
  const squatRule = DEFAULT_RULES.squat;
  let repCompleted = false;
  let completedCount = 0;
  let summaryReport = null;

  const fsm = new RepCounterFSM(squatRule, {
    targetReps: 1,
    onRepComplete: (repData, count) => {
      repCompleted = true;
      completedCount = count;
      assert.equal(repData.isFullRom, true);
      assert.ok(repData.romPct >= 95);
      assert.ok(repData.eccentricSec > 0);
      assert.ok(repData.concentricSec > 0);
    },
    onSetFinished: summary => {
      summaryReport = summary;
    },
  });

  let time = 1000;

  // Step 1: Standing ready position (168°)
  fsm.update(168, [], time);
  assert.equal(fsm.state, FSM_STATES.READY);

  // Step 2: Start descending eccentric phase (145° -> 120° -> 82°)
  time += 500;
  fsm.update(145, [], time);
  assert.equal(fsm.state, FSM_STATES.ECCENTRIC);

  time += 500;
  fsm.update(110, [], time);
  assert.equal(fsm.state, FSM_STATES.ECCENTRIC);

  // Step 3: Deep parallel inflection (80° full depth)
  time += 500;
  fsm.update(80, [], time);
  assert.equal(fsm.state, FSM_STATES.INFLECTION);

  // Step 4: Concentric ascending phase (95° -> 135°)
  time += 400;
  fsm.update(95, [], time);
  assert.equal(fsm.state, FSM_STATES.CONCENTRIC);

  time += 400;
  fsm.update(140, [], time);
  assert.equal(fsm.state, FSM_STATES.CONCENTRIC);

  // Step 5: Full lockout return (166°)
  time += 300;
  fsm.update(166, [], time);

  // Rep must be counted!
  assert.equal(repCompleted, true);
  assert.equal(completedCount, 1);
  assert.equal(fsm.repCount, 1);

  // Target was 1 rep, set should automatically finish
  assert.ok(summaryReport, 'Target reps reached, onSetFinished should fire');
  assert.equal(summaryReport.completedReps, 1);
});

test('RepCounterFSM: rejects Partial ROM attempt without inflating repCount', () => {
  const squatRule = DEFAULT_RULES.squat;
  let repDataResult = null;

  const fsm = new RepCounterFSM(squatRule, {
    targetReps: 5,
    onRepComplete: (repData) => {
      repDataResult = repData;
    },
  });

  let time = 1000;
  fsm.update(165, [], time); // Ready

  time += 400;
  fsm.update(140, [], time); // Eccentric

  // Partial rep: reverses early at 115° instead of reaching parallel/full depth
  time += 400;
  fsm.update(115, [], time);

  time += 300;
  fsm.update(130, [], time); // Reversing up early — waits in ECCENTRIC until depth or return
  assert.equal(fsm.state, FSM_STATES.ECCENTRIC);

  time += 300;
  fsm.update(145, [], time);

  time += 300;
  fsm.update(167, [], time); // Returned to lockout without hitting depth

  assert.equal(repDataResult, null, 'Shallow attempt must not count as a completed rep');
  assert.equal(fsm.repCount, 0, 'repCount stays 0 on incomplete depth');
  assert.equal(fsm.partialReps, 1, 'Incomplete attempt should be tracked in partialReps');
});

test('RepCounterFSM: detects Bench Press sequence with fault capturing', () => {
  const benchRule = DEFAULT_RULES.bench_press;
  let detectedFaults = [];

  const fsm = new RepCounterFSM(benchRule, {
    targetReps: 5,
    onFault: (faultId) => {
      detectedFaults.push(faultId);
    },
  });

  let time = 1000;
  fsm.update(170, [], time); // Arms extended lockout

  time += 500;
  // Lowering bar with elbow flaring fault
  fsm.update(130, ['elbowFlaring'], time);
  assert.equal(fsm.state, FSM_STATES.ECCENTRIC);
  assert.ok(detectedFaults.includes('elbowFlaring'));

  time += 500;
  fsm.update(72, [], time); // Chest touch inflection

  time += 500;
  fsm.update(110, [], time); // Pressing up

  time += 500;
  fsm.update(170, [], time); // Lockout

  assert.equal(fsm.repCount, 1);
  assert.ok(fsm.repsHistory[0].faults.includes('elbowFlaring'));
});

test('RepCounterFSM: flags mid-set pause after dynamic lockout pause and finishes on explicit finishSet()', () => {
  const squatRule = DEFAULT_RULES.squat;
  let finished = false;
  let paused = false;

  const fsm = new RepCounterFSM(squatRule, {
    targetReps: 10,
    onPauseChange: (isPaused) => {
      paused = isPaused;
    },
    onSetFinished: () => {
      finished = true;
    },
  });

  let time = 1000;
  // Complete 1 rep
  fsm.update(165, [], time);
  fsm.update(140, [], time += 300);
  fsm.update(80, [], time += 300);
  fsm.update(120, [], time += 300);
  fsm.update(166, [], time += 300); // 1 rep done

  assert.equal(fsm.repCount, 1);
  assert.equal(finished, false);
  assert.equal(paused, false);

  // 1 second later: still active
  fsm.update(166, [], time += 1000);
  assert.equal(paused, false);
  assert.equal(finished, false);

  // 3.6 seconds later (exceeds MIN_PAUSE_MS=3500): reports pause instead of abruptly ending set
  fsm.update(166, [], time += 3000);
  assert.equal(paused, true, 'Standing lockout past 4.0s (dynamic 3960ms threshold) should trigger mid-set pause');
  assert.equal(finished, false, 'Set should remain open until targetReps or explicit finishSet()');

  fsm.finishSet();
  assert.equal(finished, true, 'Explicit finishSet() completes the set cleanly');
});
