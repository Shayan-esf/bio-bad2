import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';

/**
 * The multi-set flow of the vision coach: cue pill, rep flash, rest countdown, and the
 * callbacks the pose tracker is wired to. `poseDataRef` is filled by the caller from the
 * tracker's own output, which is why the manual "ثبت ست" read lives here and not there.
 */
export function useSetFlow({ restSec, currentSetIdx, totalSets, targetReps, exerciseName, onCompleteSet }) {
  // Cue pill state
  const [latestCue, setLatestCue] = useState(null);
  const cueTimerRef = useRef(null);

  // Rep flash: 'full' | 'partial' | null
  const [repFlash, setRepFlash] = useState(null);

  // Rest-timer state
  const [phase, setPhase] = useState('workout'); // 'workout' | 'rest' | 'done'
  const [restRemaining, setRestRemaining] = useState(restSec);
  const [currentSet, setCurrentSet] = useState(currentSetIdx);
  const restIntervalRef = useRef(null);

  // Summary of the set just finished (shown during rest and on the finish card)
  const [lastSummary, setLastSummary] = useState(null);

  // ── cleanup ───────────────────────────────────────────────────────
  useEffect(() => () => {
    if (cueTimerRef.current) clearTimeout(cueTimerRef.current);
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
  const startRest = useCallback((summary) => {
    setLastSummary(summary);
    setPhase('rest');
    setRestRemaining(restSec);
    restIntervalRef.current = setInterval(() => {
      setRestRemaining(prev => {
        if (prev <= 1) {
          clearInterval(restIntervalRef.current);
          setPhase('workout');
          setCurrentSet(s => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [restSec]);

  const skipRest = useCallback(() => {
    clearInterval(restIntervalRef.current);
    setPhase('workout');
    setCurrentSet(s => s + 1);
  }, []);

  // ── rep handlers ──────────────────────────────────────────────────
  const handleRepComplete = useCallback((repData, count) => {
    const isClean = repData.isCleanHighRom || repData.status === 'PERFECT';
    const isPartial = repData.status === 'PARTIAL' || !repData.isFullRom;

    voiceCoach.announceRep(count, isClean);

    if (isClean) {
      setRepFlash('full');
      showCue('تکرار بی‌نقص با دامنه کامل! 🔥', 'success');
    } else if (isPartial) {
      setRepFlash('partial');
      voiceCoach.announcePartialRep();
      showCue('تکرار ناقص (دامنه ناکافی) ⚠️', 'warning');
    } else {
      setRepFlash('full');
      showCue('دامنه کامل شد! ✓', 'success');
    }
    setTimeout(() => setRepFlash(null), 600);
  }, [showCue]);

  const handleFault = useCallback((faultId, faultMeta) => {
    const cue = faultMeta?.cueFa || 'فرم را اصلاح کنید';
    voiceCoach.announceFault(cue);
    showCue(cue, 'error');
  }, [showCue]);

  const handleTypeMismatch = useCallback((validation) => {
    voiceCoach.announceTypeMismatch(exerciseName);
    showCue(`مغایرت حرکت! لطفاً ${exerciseName || 'حرکت برنامه‌ریزی‌شده'} را اجرا کنید`, 'error');
  }, [exerciseName, showCue]);

  const handleSetFinished = useCallback((summary) => {
    voiceCoach.announceSetFinished(summary.completedReps);
    setLastSummary(summary);
    const isLastSet = currentSet >= totalSets - 1;
    if (isLastSet) {
      setPhase('done');
      onCompleteSet?.(summary, currentSet);
    } else {
      onCompleteSet?.(summary, currentSet);
      startRest(summary);
    }
  }, [currentSet, totalSets, onCompleteSet, startRest]);

  // Manual "ثبت ست" — reads the pose data the caller mirrors into this ref
  const poseDataRef = useRef(null);
  const handleManualComplete = useCallback(() => {
    const pd = poseDataRef.current;
    handleSetFinished({
      completedReps: pd?.repCount ?? 0,
      targetReps,
      averageRomPct: pd?.romPct ?? 0,
      tempo: { avgEccentricSec: 2.0, avgConcentricSec: 1.0 },
      reps: [],
    });
  }, [handleSetFinished, targetReps]);

  return {
    phase,
    currentSet,
    restRemaining,
    lastSummary,
    repFlash,
    latestCue,
    poseDataRef,
    handleRepComplete,
    handleFault,
    handleTypeMismatch,
    handleSetFinished,
    handleManualComplete,
    skipRest,
    stopRestCountdown,
  };
}
