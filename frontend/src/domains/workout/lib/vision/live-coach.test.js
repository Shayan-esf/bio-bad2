import { expect, it, vi } from 'vitest';
import { DEFAULT_RULES, findClientVisionRule, PUSH_UP_RULE } from './rules.js';
import { RepCounterFSM } from './rep-counter-fsm.js';
import { analyzeForm, uprightDuringFloorExercise } from './VisionFormAnalyzer.js';
import { detectUserOrientation } from './biomechanics.js';
import { tempoPlan } from './VisionTempoEngine.js';

function image() {
  const points = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.98 }));
  const set = (id, x, y) => Object.assign(points[id], { x, y });
  set(11, 0.18, 0.4);
  set(12, 0.19, 0.41);
  set(23, 0.49, 0.6);
  set(24, 0.51, 0.6);
  set(27, 0.83, 0.4);
  return points;
}

it('separates the push-up body line from bench presses and ignores an occluded ankle', () => {
  expect(findClientVisionRule('0662')).toBe(PUSH_UP_RULE);
  expect(findClientVisionRule('', 'شنا سوئدی')).toBe(PUSH_UP_RULE);
  expect(findClientVisionRule('', 'push-up')).toBe(PUSH_UP_RULE);
  expect(findClientVisionRule('0025')).toBe(DEFAULT_RULES.bench_press);
  const points = image();
  const evaluate = () => analyzeForm({ rule: PUSH_UP_RULE, raw: points, geometry: points, image: points,
    side: 'left', orientation: detectUserOrientation(points), angle: 98 });
  expect(evaluate().faults).toEqual(['bodyLine']);
  points[23].y = points[24].y = 0.4;
  expect(evaluate().hipAngle).toBe(180);
  expect(evaluate().faults).toEqual([]);
  points[27].visibility = 0.4;
  expect(evaluate()).toMatchObject({ scope: null, hipAngle: null, faults: [] });
});

it('limits knee alignment and lean assessment to the appropriate views', () => {
  const points = image();
  points[28].x = 0.2;
  const evaluate = orientation => analyzeForm({ rule: DEFAULT_RULES.squat, raw: points, geometry: points,
    image: points, side: 'left', orientation, angle: 95 });
  expect(evaluate('front').faults).toEqual(['kneeValgus']);
  expect(evaluate('side_left').faults).toEqual(['excessiveForwardLean']);
  points[25].visibility = 0.3;
  expect(evaluate('front').scope).toBeNull();
  expect(evaluate('side_left').scope).toBeNull();
});

it('times descent, hold and return separately and never finishes a set on a partial', () => {
  const onSetFinished = vi.fn();
  const fsm = new RepCounterFSM(DEFAULT_RULES.squat, { targetReps: 1, onSetFinished });
  const feed = (angle, at) => fsm.update(angle, [], at, undefined, true, { scope: 'kneeValgus' });
  feed(168, 0);
  feed(140, 400);
  feed(110, 1100);
  feed(165, 1900);
  expect(fsm.partialReps).toBe(1);
  expect(onSetFinished).not.toHaveBeenCalled();
  feed(165, 2000);
  feed(145, 2400);
  feed(110, 3800);
  feed(92, 4650);
  feed(85, 5000);
  feed(85, 6000);
  feed(122, 6500);
  feed(148, 6800);
  expect(fsm.repCount).toBe(0);
  feed(166, 7000);
  expect(onSetFinished).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
    completedReps: 1, validReps: 1, partialReps: 1, formScore: 100,
  }));
  expect(fsm.repsHistory[0]).toMatchObject({ phaseSeconds: [3, 1, 1], durationSec: 5, tempoCue: null });
  expect(tempoPlan(DEFAULT_RULES.bicep_curl).labels[0]).toBe('Lift');
});

it('withholds the score if a criterion disappears and discards an abandoned cycle', () => {
  const fsm = new RepCounterFSM(DEFAULT_RULES.squat);
  const feed = (angle, i) => fsm.update(angle, [], i * 200, undefined, true, { scope: i === 4 ? null : 'kneeValgus' });
  [170, 140, 113, 90, 90, 116, 150, 165, 138, 106, 90].forEach(feed);
  expect(fsm.repsHistory[0].formScore).toBeNull();
  feed(170, 100);
  expect(fsm.repCount).toBe(1);
});

it('blocks standing arm bends during push-ups without assuming an invisible torso', () => {
  const points = image();
  expect(uprightDuringFloorExercise(PUSH_UP_RULE, points, 'left', 1)).toBe(false);
  points[23].x = points[11].x;
  expect(uprightDuringFloorExercise(PUSH_UP_RULE, points, 'left', 1)).toBe(true);
  points[23].visibility = 0.3;
  expect(uprightDuringFloorExercise(PUSH_UP_RULE, points, 'left', 1)).toBe(false);
});

it('does not combine an incomplete return with the next descent', () => {
  const fsm = new RepCounterFSM(DEFAULT_RULES.squat);
  [170, 140, 110, 90, 110, 142, 113, 90, 118, 165].forEach((a, i) => fsm.update(a, [], i * 200));
  expect(fsm.repCount).toBe(0);
  expect(fsm.partialReps).toBe(1);
});

it('gives a specific short-pause cue on a complete squat', () => {
  const fsm = new RepCounterFSM(DEFAULT_RULES.squat);
  [170, 169, 145, 130, 120, 110, 95, 85, 125, 165].forEach((a, i) => fsm.update(a, [], i * 500));
  expect(fsm.repsHistory[0]).toMatchObject({ squeezeSec: 0, tempoCue: 'Hold the pause slightly longer' });
});

it('tolerates one noisy joint estimate during the return', () => {
  const fsm = new RepCounterFSM(DEFAULT_RULES.squat);
  [170, 140, 110, 90, 110, 129, 100, 146, 165].forEach((a, i) => fsm.update(a, [], i * 140));
  expect(fsm.repCount).toBe(1);
  expect(fsm.partialReps).toBe(0);
});

it('accepts a fatigued rep reaching 80% depth and 80% return while rejecting shallower reps', () => {
  // Squat: ready=165°, full=85°, span=80° => 80% depth = 101°, 80% return = 149°.
  const fsm = new RepCounterFSM(DEFAULT_RULES.squat);
  const feed = (angles, startAt = 0) => angles.forEach((a, i) => fsm.update(a, [], startAt + i * 200));

  // Shallow attempt (105° = 75% ROM) -> still rejected
  feed([165, 145, 125, 105, 125, 155, 165], 0);
  expect(fsm.repCount).toBe(0);
  expect(fsm.partialReps).toBe(1);

  // Fatigued rep (101° = 80% depth, 149° = 80% return) -> accepted
  feed([165, 145, 122, 101, 101, 112, 130, 149], 2000);
  expect(fsm.repCount).toBe(1);
  expect(fsm.repsHistory[0].isFullRom).toBe(true);
  expect(fsm.repsHistory[0].romPct).toBe(80);
});
