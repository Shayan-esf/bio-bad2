import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';

/**
 * The multi-set flow of the vision coach: cue pill, rep flash, rest countdown, and the
 * callbacks the pose tracker is wired to. `poseDataRef` is filled by the caller from the
 * tracker's own output, which is why the manual "ثبت ست" read lives here and not there.
 */
export function useSetFlow({ restSec, currentSetIdx, sets, singleSet, exerciseName, feedbackMode, targetReps = 0, onCompleteSet, reviewing }) {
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
  const finishTimer = useRef(null);
  const [finishing, setFinishing] = useState(false);
  const restIntervalRef = useRef(null);

  // Summary of the set just finished (shown during rest and on the finish card)
  const [lastSummary, setLastSummary] = useState(null);
  const pending = useRef(null);
  const consecutivePartial = useRef(0);
  const lastTempoCueRep = useRef(-99);
  const lastSlowCueRep = useRef(-99);
  const commitSet = useCallback(() => {
    pending.current = null;
  }, []);

  const correctReps = delta => {
    const summary = pending.current;
    if (!summary) return;
    const correctedReps = Math.min(999, Math.max(1, (summary.correctedReps ?? summary.completedReps) + delta));
    pending.current = { ...summary, correctedReps };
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
    if (cueTimerRef.current) clearTimeout(cueTimerRef.current);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    clearTimeout(finishTimer.current);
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
    lastTempoCueRep.current = -99;
    lastSlowCueRep.current = -99;
    clearTimeout(cueTimerRef.current);
    setLatestCue(null);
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
    const isClean = repData.isCleanHighRom || repData.status === 'PERFECT';
    const isPartial = repData.status === 'PARTIAL' || !repData.isFullRom;

    consecutivePartial.current = isPartial ? consecutivePartial.current + 1 : 0;
    if (feedbackMode === 'coach') voiceCoach.announceRep(count, isClean);
    else if (feedbackMode === 'quiet') voiceCoach.announceRepTone?.(isClean);
    setRepFlash(isPartial ? 'partial' : 'full');

    const activeTarget = Number(sets[currentSet]?.r || targetReps || 0);
    // Prioritize coaching cues: partial streak > tempo (fast lowering) > fatigue slowing > milestones
    if (consecutivePartial.current === 2) {
      const cue = 'دامنهٔ دو تکرار کوتاه بود. حرکت را در دامنه‌ای که با کنترل انجام می‌دهی کامل کن.';
      if (feedbackMode === 'coach') voiceCoach.speak(cue, true);
      showCue(cue, 'warning');
    } else if (repData.isFastReturn && count - lastTempoCueRep.current >= 2) {
      lastTempoCueRep.current = count;
      const cue = `آروم‌تر برگرد (${repData.loweringSec}ث) · برگشت را کنترل کن`;
      if (feedbackMode === 'coach') voiceCoach.speak('آروم‌تر برگرد، کنترل کن', false);
      showCue(cue, 'warning');
    } else if (repData.isSlowing && count - lastSlowCueRep.current >= 2) {
      lastSlowCueRep.current = count;
      const left = activeTarget > 0 ? activeTarget - count : 0;
      const cue = left > 0
        ? `سرعت کم شد (${repData.velocityLossPct}٪-) · ${left} تکرار مونده، فرم را نگه دار`
        : `سرعت کم شد (${repData.velocityLossPct}٪-) · نزدیک ناتوانی، فرم را نگه دار`;
      if (feedbackMode === 'coach') voiceCoach.speak(left > 0 ? `سرعت کم شد، ${left} تکرار مونده` : 'سرعت کم شد، فرم را نگه دار', false);
      showCue(cue, 'warning');
    } else if (activeTarget >= 6) {
      const left = activeTarget - count;
      if (left === 1) {
        const cue = 'تکرار آخر!';
        if (feedbackMode === 'coach') voiceCoach.speak(cue, false);
        showCue(cue, 'info');
      } else if (left === 2) {
        const cue = 'دو تکرار مونده';
        if (feedbackMode === 'coach') voiceCoach.speak(cue, false);
        showCue(cue, 'info');
      } else if (count === Math.floor(activeTarget / 2)) {
        const cue = 'نصف ست رفت · همین ریتم را نگه دار';
        if (feedbackMode === 'coach') voiceCoach.speak('نصف ست رفت', false);
        showCue(cue, 'info');
      }
    }

    clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setRepFlash(null), 600);
  }, [feedbackMode, showCue, targetReps, sets, currentSet]);

  const handlePauseChange = useCallback((paused, info = {}) => {
    if (!paused) return;
    const cue = `مکث وسط ست · شمارش روی ${info.repCount ?? 0} حفظ شد`;
    if (feedbackMode === 'coach') voiceCoach.speak('نفس بگیر، شمارش حفظ شده', false);
    showCue(cue, 'info');
  }, [feedbackMode, showCue]);

  const handleFault = useCallback((faultId, faultMeta) => {
    const cue = faultMeta?.cueFa || 'فرم را اصلاح کنید';
    if (feedbackMode === 'coach') voiceCoach.announceFault(cue);
    else if (feedbackMode === 'quiet') voiceCoach.announceFaultTone?.();
    showCue(cue, 'error');
  }, [feedbackMode, showCue]);

  const handleTypeMismatch = useCallback(() => {
    voiceCoach.announceTypeMismatch(exerciseName);
    showCue(`مغایرت حرکت! لطفاً ${exerciseName || 'حرکت برنامه‌ریزی‌شده'} را اجرا کنید`, 'error');
  }, [exerciseName, showCue]);

  const handleSetFinished = useCallback((summary, pulse = false) => {
    if (phase !== 'workout' || finishedIndex.current === currentSet || summary.completedReps < 1) return;
    finishedIndex.current = currentSet;
    voiceCoach.announceSetFinished(summary.completedReps);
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
    latestCue,
    handleRepComplete,
    handleFault,
    handleTypeMismatch,
    handlePauseChange,
    handleSetFinished,
    skipRest,
    commitSet,
    correctReps,
  };
}
