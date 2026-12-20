const loweringFirst = new Set(['squat', 'bench_press', 'push_up', 'deadlift']);

export function tempoPlan(rule) {
  const { idealLowerSec = 2, idealHoldSec = 0.4, idealWorkSec = 1 } = rule.tempo || {};
  const firstLower = (rule.loweringPhase ?? (loweringFirst.has(rule.id) ? 'first' : 'second')) === 'first';
  const neutral = rule.source === 'catalog' || rule.metric === 'trunkTilt';
  const labels = neutral ? ['Out', 'Hold', 'Back']
    : firstLower ? ['Lower', 'Hold', 'Lift'] : ['Lift', 'Hold', 'Lower'];
  return {
    labels, firstLower,
    seconds: firstLower ? [idealLowerSec, idealHoldSec, idealWorkSec] : [idealWorkSec, idealHoldSec, idealLowerSec],
  };
}

const tenths = ms => Math.round(Math.max(0, ms) / 100) / 10;

// Time spent stationary at the turn belongs to neither moving phase.
export function measureTempo(fsm, now) {
  const index = ['ECCENTRIC', 'INFLECTION', 'CONCENTRIC'].indexOf(fsm.state);
  if (index < 0) return null;
  const { plan, eccentricStartTime: start, inflectionTime: peak, concentricStartTime: back } = fsm;
  const endHold = back ? Math.max(peak, fsm.lastPeakSample ?? peak) : now;
  const actual = [tenths((index === 0 ? now : peak) - start),
    index >= 1 ? tenths(endHold - peak) : null, index === 2 ? tenths(now - endHold) : null];
  const elapsed = actual[index];
  const target = plan.seconds[index];
  const span = Math.abs(fsm.thresholds.fullRom - fsm.thresholds.readyAngle);
  const fraction = Math.min(1, Math.abs(fsm.currentMaxAngle - fsm.currentMinAngle) / Math.max(1, span));
  const progress = index === 0 ? fraction : index === 2 ? 1 - fsm.liveRom / 100 : 0;
  let cue = null;
  let cueCode = null;
  let cuePhase = null;
  if (index === 1 && elapsed < target) {
    cue = 'Hold the pause';
    cueCode = 'hold_pause';
  } else if (index === 2 && elapsed > target * 1.6) {
    cue = 'Return to start position';
    cueCode = 'return_start';
  } else if (index === 2 && actual[1] + 0.2 < plan.seconds[1] * 0.8) {
    cue = 'Hold the pause slightly longer';
    cueCode = 'longer_pause';
  } else if (index !== 1 && progress > 0.32 && elapsed + 0.15 < progress * target * 0.7) {
    cue = 'Slow down';
    cueCode = 'slow_down';
    cuePhase = plan.labels[index];
  } else if (index === 0 && elapsed > target * 1.6) {
    cue = 'Complete the range with control';
    cueCode = 'control_rom';
  }
  return { index, actual, cue, cueCode, cuePhase, elapsed, target };
}

export function tempoCorrection(plan, actual) {
  for (const i of [0, 1, 2]) {
    if (actual[i] + 0.15 < plan.seconds[i] * 0.7) {
      return i === 1 ? 'Hold the pause slightly longer' : `Slow down the ${plan.labels[i].toLowerCase()} phase`;
    }
    if (actual[i] > plan.seconds[i] * 1.6 + 0.3) return `Keep a steady ${plan.labels[i].toLowerCase()} tempo`;
  }
  return null;
}
