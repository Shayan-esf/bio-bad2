import { describe, it, expect } from 'vitest';
import { DEFAULT_RULES, findClientVisionRule } from './rules.js';
import { RepCounterFSM, FSM_STATES } from './rep-counter-fsm.js';
import { calculateTrunkTilt } from './biomechanics.js';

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

  it('uses the body part for an unknown exercise instead of defaulting to squat', () => {
    const rule = findClientVisionRule('zzz', 'custom movement', { bp: 'waist', tg: 'abs' });
    expect(rule.id).toBe('side_bend');
  });

  it('still maps the classic lifts to their joint rules', () => {
    expect(findClientVisionRule('0043', 'barbell squat').id).toBe('squat');
    expect(findClientVisionRule('0032', 'romanian deadlift').id).toBe('deadlift');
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

  it('counts a shallow bend once, as a partial rep', () => {
    const { fsm, reps } = runTilts(sideBend(20));
    expect(fsm.repCount).toBe(1);
    expect(reps[0].isFullRom).toBe(false);
    expect(reps[0].romPct).toBeGreaterThan(50);
    expect(reps[0].romPct).toBeLessThan(100);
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
