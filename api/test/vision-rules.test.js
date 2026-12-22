/* Tests for Vision Biomechanical Rules, Landmark mappings, and Fallbacks */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_RULES,
  LANDMARK_INDEXES,
  findRuleForExercise,
  loadVisionRules,
} from '../modules/vision/rules.js';

test('LANDMARK_INDEXES maps essential 33-point MediaPipe keypoints', () => {
  assert.equal(LANDMARK_INDEXES.LEFT_SHOULDER, 11);
  assert.equal(LANDMARK_INDEXES.RIGHT_SHOULDER, 12);
  assert.equal(LANDMARK_INDEXES.LEFT_ELBOW, 13);
  assert.equal(LANDMARK_INDEXES.LEFT_WRIST, 15);
  assert.equal(LANDMARK_INDEXES.LEFT_HIP, 23);
  assert.equal(LANDMARK_INDEXES.LEFT_KNEE, 25);
  assert.equal(LANDMARK_INDEXES.LEFT_ANKLE, 27);
});

test('DEFAULT_RULES contains core strength movements with ROM thresholds', () => {
  const rules = loadVisionRules();
  assert.ok(rules.squat, 'Squat rule exists');
  assert.ok(rules.bench_press, 'Bench press rule exists');
  assert.ok(rules.bicep_curl, 'Bicep curl rule exists');
  assert.ok(rules.deadlift, 'Deadlift rule exists');
  assert.ok(rules.shoulder_press, 'Shoulder press rule exists');

  // Verify squat thresholds
  assert.equal(rules.squat.primaryJoint, 'knee');
  assert.equal(rules.squat.thresholds.fullRom, 85);
  assert.ok(rules.squat.thresholds.readyAngle > rules.squat.thresholds.fullRom);
  assert.ok(rules.squat.faults.kneeValgus, 'Squat detects knee valgus');
});

test('findRuleForExercise: finds exact rule by ID', () => {
  const rule = findRuleForExercise('squat');
  assert.ok(rule);
  assert.equal(rule.id, 'squat');
  assert.equal(rule.name, 'اسکات');
});

test('findRuleForExercise: finds rule by exercise alias code', () => {
  // 0043 is barbell squat in catalog
  const rule = findRuleForExercise('0043');
  assert.ok(rule);
  assert.equal(rule.id, 'squat');

  // 0025 is bench press
  const bench = findRuleForExercise('0025');
  assert.ok(bench);
  assert.equal(bench.id, 'bench_press');
});

test('findRuleForExercise: matches by Persian or English name substring', () => {
  const curl = findRuleForExercise(null, 'جلو بازو دمبل ایستاده');
  assert.ok(curl);
  assert.equal(curl.id, 'bicep_curl');

  const deadlift = findRuleForExercise(null, 'Romanian Deadlift');
  assert.ok(deadlift);
  assert.equal(deadlift.id, 'deadlift');

  const unknown = findRuleForExercise('999999', 'حرکت ناشناخته عجیب');
  assert.equal(unknown, null);
});

test('DEFAULT_RULES covers expanded 14-movement catalog with valid patternSignatures', () => {
  const expected = [
    'squat', 'bench_press', 'bicep_curl', 'deadlift', 'shoulder_press',
    'front_raise', 'lateral_raise', 'lunge', 'barbell_row',
    'pull_up', 'lat_pulldown', 'calf_raise', 'hip_thrust', 'side_bend',
  ];
  for (const id of expected) {
    assert.ok(DEFAULT_RULES[id], `Missing rule: ${id}`);
    assert.ok(DEFAULT_RULES[id].patternSignature?.primaryJoints?.length, `Missing primaryJoints for ${id}`);
    assert.ok(DEFAULT_RULES[id].thresholds?.readyAngle != null, `Missing readyAngle for ${id}`);
    assert.ok(DEFAULT_RULES[id].thresholds?.fullRom != null, `Missing fullRom for ${id}`);
  }
});

test('findRuleForExercise matches newly added Persian and English movements', () => {
  assert.equal(findRuleForExercise(null, 'نشر از جلو دمبل')?.id, 'front_raise');
  assert.equal(findRuleForExercise(null, 'نشر از جانب دمبل')?.id, 'lateral_raise');
  assert.equal(findRuleForExercise('0612')?.id, 'lunge');
  assert.equal(findRuleForExercise(null, 'لانج دمبل')?.id, 'lunge');
  assert.equal(findRuleForExercise('0027')?.id, 'barbell_row');
  assert.equal(findRuleForExercise(null, 'زیربغل هالتر خم')?.id, 'barbell_row');
  assert.equal(findRuleForExercise('0652')?.id, 'pull_up');
  assert.equal(findRuleForExercise(null, 'بارفیکس')?.id, 'pull_up');
  assert.equal(findRuleForExercise('0150')?.id, 'lat_pulldown');
  assert.equal(findRuleForExercise(null, 'زیربغل سیم کش')?.id, 'lat_pulldown');
  assert.equal(findRuleForExercise(null, 'ساق پا ایستاده')?.id, 'calf_raise');
  assert.equal(findRuleForExercise('1060')?.id, 'hip_thrust');
  assert.equal(findRuleForExercise(null, 'هیپ تراست هالتر')?.id, 'hip_thrust');
});
