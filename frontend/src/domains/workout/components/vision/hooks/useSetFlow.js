import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';

/**
 * The multi-set flow of the vision coach: cue pill, rep flash, rest countdown, and the
 * callbacks the pose tracker is wired to. `poseDataRef` is filled by the caller from the
 * tracker's own output, which is why the manual "ثبت ست" read lives here and not there.
 */
export function useSetFlow({ restSec, currentSetIdx, sets, singleSet, exerciseName, feedbackMode, onCompleteSet }) {
  // Cue pill state
  const [latestCue, setLatestCue] = useState(null);
  const cueTimerRef = useRef(null);

  // Rep flash: 'full' | 'partial' | null
  const [repFlash, setRepFlash] = useState(null);
  const flashTimerRef = useRef(null);

  // Rest-timer state
  const [phase, setPhase] = useState('workout'); // 'workout' | 'rest' | 'done'
  const [restRemaining, setRestRemaining] = useState(restSec);
  const [currentSet, setCurrentSet] = useState(currentSetIdx);
  const [nextSet, setNextSet] = useState(-1);
  const finishedIndex = useRef(-1);
  const restIntervalRef = useRef(null);

  // Summary of the set just finished (shown during rest and on the finish card)
  const [lastSummary, setLastSummary] = useState(null);
  const pending = useRef(null);
  const consecutivePartial = useRef(0);
  const commitSet = useCallback((hasNext = false) => {
    if (!pending.current) return;
    const summary = pending.current;
    pending.current = null;
    onCompleteSet?.(summary, currentSet, { hasNext });
  }, [currentSet, onCompleteSet]);

  const correctReps = delta => {
    const summary = pending.current;
    if (!summary) return;
    const correctedReps = Math.min(999, Math.max(1, (summary.correctedReps ?? summary.completedReps) + delta));
    pending.current = { ...summary, correctedReps };
    setLastSummary(pending.current);
  };

  // ── cleanup ───────────────────────────────────────────────────────
  useEffect(() => () => {
    if (cueTimerRef.current) clearTimeout(cueTimerRef.current);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    if (restIntervalRef.current) clearInterval(restIntervalRef.current);
  }, []);

  // ── cue helper ────────────────────────────────────────────────────
  const showCue = useCallback((text, type) => {
    setLatestCue({ text, type });
    if (cueTimerRef.current) clearTimeout(cueTimerRef.current);
    cueTimerRef.current = setTimeout(() => setLatestCue(null), 2500);
  }, []);

  const stopRestCountdown = useCallback(() => {
    clearInterval(restIntervalRef.current);
  }, []);

  // ── rest countdown ────────────────────────────────────────────────
  const skipRest = useCallback(() => {
    if (nextSet < 0) return;
    stopRestCountdown();
    commitSet(true);
    consecutivePartial.current = 0;
    clearTimeout(cueTimerRef.current);
    setLatestCue(null);
    setRepFlash(null);
    setCurrentSet(nextSet);
    setPhase('workout');
  }, [nextSet, stopRestCountdown, commitSet]);

  const advanceRef = useRef(skipRest);
  useEffect(() => { advanceRef.current = skipRest; }, [skipRest]);
  useEffect(() => {
    if (phase !== 'rest' || restSec <= 0) return;
    const deadline = Date.now() + restSec * 1000;
    restIntervalRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRestRemaining(remaining);
      if (remaining === 0) advanceRef.current();
    }, 250);
    return stopRestCountdown;
  }, [phase, restSec, stopRestCountdown]);

  // ── rep handlers ──────────────────────────────────────────────────
  const handleRepComplete = useCallback((repData, count) => {
    const isClean = repData.isCleanHighRom || repData.status === 'PERFECT';
    const isPartial = repData.status === 'PARTIAL' || !repData.isFullRom;

    consecutivePartial.current = isPartial ? consecutivePartial.current + 1 : 0;
    if (feedbackMode === 'coach') voiceCoach.announceRep(count, isClean);
    setRepFlash(isPartial ? 'partial' : 'full');
    if (consecutivePartial.current === 2) {
      const cue = 'دامنهٔ دو تکرار کوتاه بود. حرکت را در دامنه‌ای که با کنترل انجام می‌دهی کامل کن.';
      if (feedbackMode === 'coach') voiceCoach.speak(cue, true);
      showCue(cue, 'warning');
    }
    clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setRepFlash(null), 600);
  }, [feedbackMode, showCue]);

  const handleFault = useCallback((faultId, faultMeta) => {
    const cue = faultMeta?.cueFa || 'فرم را اصلاح کنید';
    if (feedbackMode === 'coach') voiceCoach.announceFault(cue);
    showCue(cue, 'error');
  }, [feedbackMode, showCue]);

  const handleTypeMismatch = useCallback(() => {
    voiceCoach.announceTypeMismatch(exerciseName);
    showCue(`مغایرت حرکت! لطفاً ${exerciseName || 'حرکت برنامه‌ریزی‌شده'} را اجرا کنید`, 'error');
  }, [exerciseName, showCue]);

  const handleSetFinished = useCallback((summary) => {
    if (phase !== 'workout' || finishedIndex.current === currentSet || summary.completedReps < 1) return;
    finishedIndex.current = currentSet;
    voiceCoach.announceSetFinished(summary.completedReps);
    pending.current = summary;
    setLastSummary(summary);
    const upcoming = singleSet ? -1 : sets.findIndex((set, index) => index > currentSet && !set.done);
    if (upcoming < 0) {
      setPhase('done');
    } else {
      setNextSet(upcoming);
      setRestRemaining(restSec);
      setPhase('rest');
    }
  }, [phase, currentSet, sets, singleSet, restSec]);

  return {
    phase,
    currentSet,
    nextSet,
    restRemaining,
    lastSummary,
    repFlash,
    latestCue,
    handleRepComplete,
    handleFault,
    handleTypeMismatch,
    handleSetFinished,
    skipRest,
    commitSet,
    correctReps,
  };
}
