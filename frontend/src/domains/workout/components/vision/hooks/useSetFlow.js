import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';

export function useSetFlow({ restSec, currentSetIdx, sets, singleSet, feedbackMode, onCompleteSet, reviewing }) {
  const [repFlash, setRepFlash] = useState(null);
  const flashTimerRef = useRef(null);

  // Rest-timer state
  const [phase, setPhase] = useState('workout'); // 'workout' | 'rest' | 'done'
  const [restRemaining, setRestRemaining] = useState(restSec);
  const [currentSet, setCurrentSet] = useState(currentSetIdx);
  const [nextSet, setNextSet] = useState(-1);
  const finishedIndex = useRef(-1);
  const finishTimer = useRef(null);
  const [finishing, setFinishing] = useState(false);
  const restIntervalRef = useRef(null);

  // Summary of the set just finished (shown during rest and on the finish card)
  const [lastSummary, setLastSummary] = useState(null);
  const pending = useRef(null);
  const commitSet = useCallback(() => {
    pending.current = null;
  }, []);

  const correctReps = delta => {
    const summary = pending.current;
    if (!summary) return;
    const correctedReps = Math.min(999, Math.max(1, (summary.correctedReps ?? summary.completedReps) + delta));
    const repCorrectionDelta = correctedReps - (summary.completedReps ?? 0);
    pending.current = { ...summary, correctedReps, repCorrectionDelta };
    setLastSummary(pending.current);
    const hasNext = nextSet >= 0;
    onCompleteSet?.(
      pending.current,
      currentSet,
      summary.side ? { hasNext, side: summary.side, updateOnly: true } : { hasNext, updateOnly: true },
    );
  };

  // ── cleanup ───────────────────────────────────────────────────────
  useEffect(() => () => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    clearTimeout(finishTimer.current);
  }, []);

  const stopRestCountdown = useCallback(() => {
    clearInterval(restIntervalRef.current);
  }, []);

  // ── rest countdown ────────────────────────────────────────────────
  const skipRest = useCallback(() => {
    if (nextSet < 0) return;
    stopRestCountdown();
    commitSet(true);
    setRepFlash(null);
    setCurrentSet(nextSet);
    setPhase('workout');
  }, [nextSet, stopRestCountdown, commitSet]);

  const advanceRef = useRef(skipRest);
  useEffect(() => { advanceRef.current = reviewing ? null : skipRest; }, [skipRest, reviewing]);
  useEffect(() => {
    if (phase !== 'rest' || restSec <= 0) return;
    const deadline = Date.now() + restSec * 1000;
    restIntervalRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRestRemaining(remaining);
      if (remaining === 0) advanceRef.current?.();
    }, 250);
    return stopRestCountdown;
  }, [phase, restSec, stopRestCountdown]);

  // ── rep handlers ──────────────────────────────────────────────────
  const handleRepComplete = useCallback((repData, count) => {
    const isClean = repData.isCleanHighRom && !repData.tempoCue && !repData.isSlowing;
    if (feedbackMode === 'coach') voiceCoach.announceRep(count, isClean);
    else if (feedbackMode === 'quiet') voiceCoach.announceRepTone?.(isClean);
    setRepFlash('full');
    if (feedbackMode === 'coach') navigator.vibrate?.(25);
    clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setRepFlash(null), 600);
  }, [feedbackMode]);

  const handleSetFinished = useCallback((summary, pulse = false) => {
    if (phase !== 'workout' || finishedIndex.current === currentSet || summary.completedReps < 1) return;
    finishedIndex.current = currentSet;
    voiceCoach.announceSetFinished(summary.completedReps, summary.isTimed);
    pending.current = summary;
    setLastSummary(summary);
    const upcoming = singleSet ? -1 : sets.findIndex((set, index) => index > currentSet && !set.done);
    // Auto-tick the completed set immediately in the workout card instead of waiting for rest/exit.
    onCompleteSet?.(
      summary,
      currentSet,
      summary.side ? { hasNext: upcoming >= 0, side: summary.side } : { hasNext: upcoming >= 0 },
    );
    const advance = () => {
      setFinishing(false);
      setNextSet(upcoming);
      setRestRemaining(restSec);
      setPhase(upcoming < 0 ? 'done' : 'rest');
    };
    if (!pulse) return advance();
    setFinishing(true);
    finishTimer.current = setTimeout(advance, 480);
  }, [phase, currentSet, sets, singleSet, restSec, onCompleteSet]);

  return {
    finishing,
    phase,
    currentSet,
    nextSet,
    restRemaining,
    lastSummary,
    repFlash,
    handleRepComplete,
    handleSetFinished,
    skipRest,
    commitSet,
    correctReps,
  };
}
