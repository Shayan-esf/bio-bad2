import { evaluateSymmetry, detectRaisedSingleHand } from './biomechanics.js';

export function debounceFaults(faultSince, rawFaults, now, confirmMs) {
  const rawSet = new Set(rawFaults);
  for (const key of Array.from(faultSince.keys())) {
    if (!rawSet.has(key)) faultSince.delete(key);
  }
  const detectedFaults = [];
  for (const faultId of rawFaults) {
    if (!faultSince.has(faultId)) faultSince.set(faultId, now);
    if (now - faultSince.get(faultId) >= confirmMs) {
      detectedFaults.push(faultId);
    }
  }
  return detectedFaults;
}

export function evaluateDebouncedSymmetry({
  bilateralAngles,
  orientation,
  confidence,
  rule,
  now,
  confirmMs,
  state,
}) {
  if (bilateralAngles && orientation === 'front' && confidence('left') >= 0.75 && confidence('right') >= 0.75) {
    const rawSym = evaluateSymmetry(bilateralAngles[0], bilateralAngles[1], rule);
    if (rawSym.status !== 'balanced') {
      if (state.asymStatus !== rawSym.status) {
        state.asymStatus = rawSym.status;
        state.asymSince = now;
      }
      const confirmed = state.asymSince != null && now - state.asymSince >= confirmMs;
      return confirmed ? rawSym : { ...rawSym, status: 'balanced', hint: null };
    }
    state.asymStatus = 'balanced';
    state.asymSince = null;
    return rawSym;
  }
  state.asymStatus = 'balanced';
  state.asymSince = null;
  return null;
}

export function evaluateFinishGesture({
  rawLandmarks,
  smoothed,
  canUseGesture,
  now,
  holdMs,
  maxDrift,
  state,
  onTrigger,
}) {
  if (!canUseGesture) {
    state.gestureHold = null;
    return null;
  }
  const detected = detectRaisedSingleHand(rawLandmarks);
  if (!detected) {
    state.gestureHold = null;
    return null;
  }
  if (!state.gestureHold || state.gestureHold.side !== detected.side) {
    state.gestureHold = { side: detected.side, startAt: now, anchor: detected.point };
  } else {
    const drift = Math.hypot(
      detected.point.x - state.gestureHold.anchor.x,
      detected.point.y - state.gestureHold.anchor.y
    );
    if (drift > maxDrift) {
      state.gestureHold = { side: detected.side, startAt: now, anchor: detected.point };
    }
  }
  const progress = Math.min(1, (now - state.gestureHold.startAt) / holdMs);
  const gesture = {
    active: true,
    side: detected.side,
    point: smoothed[detected.side === 'L' ? 15 : 16] || detected.point,
    progress,
    label: 'Log set',
  };
  if (progress >= 1) {
    state.gestureTriggered = true;
    state.gestureHold = null;
    onTrigger?.();
  }
  return gesture;
}
