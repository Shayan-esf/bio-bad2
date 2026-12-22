import { FSM_STATES } from './rep-counter-fsm.js';

export function evaluateIsometricHoldFrame({
  rule,
  upright,
  angle,
  holdRef,
  countingEnabled,
  targetReps,
  now,
  onSetFinished,
  smoothed,
  activeSide,
  jointsFor,
  currentFps,
  orientation,
  orientationHint,
  symmetry,
  gesture,
}) {
  const minA = rule.thresholds?.minAngle ?? 145;
  const maxA = rule.thresholds?.maxAngle ?? 185;
  const isHolding = !upright && angle >= minA && angle <= maxA;
  const h = holdRef.current;
  const activeCounting = countingEnabled && !h.completed;
  if (activeCounting && h.lastTick != null) {
    const dt = Math.min(250, Math.max(0, now - h.lastTick));
    h.totalMs += dt;
    if (isHolding) h.ms += dt;
  }
  h.lastTick = activeCounting ? now : null;
  const holdSec = Math.floor(h.ms / 1000);
  const holdPct = targetReps > 0 ? Math.min(100, Math.round((holdSec / targetReps) * 100)) : (isHolding ? 100 : 0);
  const holdFaults = activeCounting && !isHolding ? ['formBreak'] : [];

  if (activeCounting && targetReps > 0 && h.ms >= targetReps * 1000 && !h.completed) {
    h.completed = true;
    const stability = h.totalMs > 0 ? Math.round((h.ms / h.totalMs) * 100) : 100;
    onSetFinished?.({
      isTimed: true,
      completedSec: targetReps,
      completedReps: targetReps,
      targetSec: targetReps,
      targetReps,
      validReps: 1,
      partialReps: 0,
      averageRomPct: stability,
      formScore: stability,
      reps: [],
    });
  }

  return {
    landmarks: smoothed,
    activeJoints: activeSide ? jointsFor(activeSide) : null,
    currentAngle: angle,
    romPct: holdPct,
    holdSec,
    isHolding,
    state: !activeCounting ? FSM_STATES.IDLE : (isHolding ? 'HOLDING' : 'PAUSED'),
    fps: currentFps,
    activeFaults: holdFaults,
    poseVisible: true,
    orientation,
    orientationHint,
    symmetry,
    gesture,
    patternMismatch: false,
    patternValidation: { isMatch: true, score: 1 },
  };
}
