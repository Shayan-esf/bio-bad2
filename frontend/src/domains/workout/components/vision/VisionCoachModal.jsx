import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePoseTracker } from '@domains/workout/lib/vision/usePoseTracker.js';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';
import { isSideSet } from '@domains/workout/lib/workout-model.js';
import { t } from '@shared/lib/i18n/i18n.js';
import { useSetFlow } from './hooks/useSetFlow.js';
import { DEFAULT_REST_SEC, PHASE_META, TRUNK_PHASE_LABEL } from './lib/vision-chrome.js';
import VisionHeader from './components/VisionHeader.jsx';
import VisionViewfinder from './components/VisionViewfinder.jsx';
import VisionTelemetry from './components/VisionTelemetry.jsx';
import VisionRestScreen from './components/VisionRestScreen.jsx';
import VisionDoneScreen from './components/VisionDoneScreen.jsx';

export default function VisionCoachModal({
  rule, exerciseName = '', referenceClip, sets, defaultTarget, currentSetIdx, restSec = DEFAULT_REST_SEC,
  singleSet = false, onCompleteSet, onClose,
}) {
  const dialog = useRef(null);
  const titleId = useId();
  const restGradId = useId();
  const [facingMode, setFacingMode] = useState('user');
  const [feedbackMode, setFeedbackMode] = useState('quiet');
  const [readySet, setReadySet] = useState(-1);
  const [countdown, setCountdown] = useState(null);
  const [lostTracking, setLostTracking] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    voiceCoach.setEnabled(feedbackMode !== 'mute');
    return () => voiceCoach.setEnabled(false);
  }, [feedbackMode]);

  const {
    phase, currentSet, nextSet, restRemaining, lastSummary, repFlash, latestCue,
    handleRepComplete, handleFault, handleTypeMismatch, handleSetFinished, skipRest, commitSet, correctReps,
  } = useSetFlow({ restSec, currentSetIdx, sets, singleSet, exerciseName, feedbackMode, onCompleteSet });

  const currentRow = sets[currentSet];
  const isSideRow = isSideSet(currentRow);
  const [sidePhase, setSidePhase] = useState(() => (isSideRow && currentRow?.sides?.L?.done && !currentRow?.sides?.R?.done ? 'R' : 'L'));
  useEffect(() => {
    const row = sets[currentSet];
    if (isSideSet(row)) {
      setSidePhase(row.sides?.L?.done && !row.sides?.R?.done ? 'R' : 'L');
    } else {
      setSidePhase('L');
    }
  }, [currentSet, sets]);
  const activeSide = isSideRow ? sidePhase : null;

  const isTimed = rule?.metric === 'isometricHold';
  const effectiveRule = useMemo(() => {
    if (!rule || !activeSide) return rule;
    return { ...rule, lockedSide: activeSide === 'L' ? 'left' : 'right' };
  }, [rule, activeSide]);

  const repsFor = index => {
    const set = sets[index];
    if (!set) return isTimed ? 30 : 10;
    if (isSideSet(set)) {
      const sideObj = set.sides?.[activeSide || 'L'];
      if (sideObj?.max) return 0;
      const reps = Number(sideObj?.r || set.r || defaultTarget || 10);
      return Number.isFinite(reps) && reps > 0 ? Math.max(1, Math.round(reps)) : 10;
    }
    if (set?.max) return 0;
    if (isTimed) {
      const sec = Number(set?.sec || defaultTarget || 30);
      return Number.isFinite(sec) && sec > 0 ? Math.max(5, Math.round(sec)) : 30;
    }
    const reps = Number(set?.r || defaultTarget || 10);
    return Number.isFinite(reps) && reps > 0 ? Math.max(1, Math.round(reps)) : 10;
  };
  const targetReps = repsFor(currentSet);
  const onTrackerSetFinished = summary => {
    if (isSideRow && activeSide === 'L' && !currentRow?.sides?.R?.done) {
      onCompleteSet?.(summary, currentSet, { hasNext: true, side: 'L' });
      voiceCoach.announceSetFinished?.(summary.completedReps);
      voiceCoach.speak?.('حالا سمت راست', true);
      setSidePhase('R');
      return;
    }
    if (isSideRow && activeSide === 'R') {
      onCompleteSet?.(summary, currentSet, { hasNext: false, side: 'R' });
    }
    handleSetFinished(summary);
  };
  const {
    videoRef, isModelLoading, isCameraStarting, actualFacingMode, isCameraActive, error,
    poseData, startCamera, finishSet,
  } = usePoseTracker({
    rule: effectiveRule, targetReps, facingMode, setIndex: isSideRow ? `${currentSet}-${activeSide}` : currentSet,
    onRepComplete: handleRepComplete,
    onFault: handleFault,
    onTypeMismatch: handleTypeMismatch,
    onSetFinished: onTrackerSetFinished,
    enabled: phase === 'workout',
    countingEnabled: readySet === currentSet && !showGuide,
  });

  const ready = readySet === currentSet;
  const visible = isCameraActive && poseData.poseVisible;
  const prevStateRef = useRef(poseData.state);
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = poseData.state;
    if (phase === 'workout' && ready && poseData.state === 'INFLECTION' && prev !== 'INFLECTION') {
      voiceCoach.announceFullRom?.();
    }
  }, [phase, ready, poseData.state]);
  useEffect(() => {
    if (phase !== 'workout' || ready || !visible || showGuide) { setCountdown(null); return; }
    setCountdown(3);
    const timers = [1, 2, 3].map(second => setTimeout(() => {
      setCountdown(3 - second || null);
      if (second === 3) { setReadySet(currentSet); voiceCoach.announceFullRom(); voiceCoach.speak('شروع کن'); }
    }, second * 1000));
    return () => timers.forEach(clearTimeout);
  }, [phase, ready, visible, showGuide, currentSet]);
  useEffect(() => {
    if (phase !== 'workout' || !ready || visible || showGuide) { setLostTracking(false); return; }
    const timer = setTimeout(() => { setLostTracking(true); voiceCoach.announceFault('کادر دوربین را تنظیم کن'); }, 500);
    return () => clearTimeout(timer);
  }, [phase, ready, visible, showGuide]);
  const closeCoach = () => { commitSet(); onClose?.(); };

  const focus = rule?.focus || 'joint';
  const phaseMeta = PHASE_META[poseData.state] || PHASE_META.IDLE;
  const phaseLabel = (focus === 'trunk' && TRUNK_PHASE_LABEL[poseData.state]) || phaseMeta.label;
  const repPct = targetReps > 0 ? Math.min(100, Math.round(poseData.repCount / targetReps * 100)) : 0;

  return createPortal(
    <dialog
      ref={dialog}
      data-vision-coach=""
      data-swipe-ignore=""
      data-no-tab-swipe=""
      aria-label={t('مربی تصویری بیوپاد')}
      aria-labelledby={phase === 'workout' ? titleId : undefined}
      onCancel={event => { event.preventDefault(); closeCoach(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-auto border-0 bg-slate-950 p-0 text-slate-50 backdrop:bg-slate-950"
    >
      {phase === 'rest' ? (
        <VisionRestScreen
          restGradId={restGradId} currentSet={currentSet} nextSet={nextSet} totalSets={sets.length}
          targetReps={repsFor(nextSet)} restSec={restSec} restRemaining={restRemaining}
          lastSummary={lastSummary} onCorrectReps={correctReps} onSkipRest={skipRest} onExit={closeCoach}
        />
      ) : phase === 'done' ? (
        <VisionDoneScreen lastSummary={lastSummary} onCorrectReps={correctReps} onClose={closeCoach} />
      ) : (
        <div className="mx-auto flex h-full w-full max-w-[640px] flex-col overflow-y-auto overscroll-contain bg-slate-950 sm:border-x sm:border-white/10">
          <VisionHeader
            titleId={titleId} exerciseName={exerciseName || rule?.name} sets={sets}
            currentSet={currentSet} showGuide={showGuide} feedbackMode={feedbackMode}
            canTrack={Boolean(rule)} isTracking={isCameraActive && poseData.poseVisible}
            onToggleGuide={() => setShowGuide(value => !value)}
            onToggleVoice={() => setFeedbackMode(mode => mode === 'quiet' ? 'coach' : mode === 'coach' ? 'mute' : 'quiet')}
            onToggleCamera={() => setFacingMode(mode => mode === 'user' ? 'environment' : 'user')}
            onClose={closeCoach}
          />
          <VisionViewfinder
            videoRef={videoRef} facingMode={actualFacingMode} poseData={poseData} rule={effectiveRule}
            activeJoints={poseData.activeJoints || effectiveRule?.angleJoints?.left} focus={focus}
            isModelLoading={isModelLoading} isCameraStarting={isCameraStarting} error={error}
            isCameraActive={isCameraActive} onRetryCamera={startCamera} showGuide={showGuide}
            onCloseGuide={() => setShowGuide(false)} exerciseName={exerciseName}
            repFlash={repFlash} latestCue={latestCue} onClose={closeCoach}
            countdown={countdown} ready={ready} lostTracking={lostTracking} referenceClip={referenceClip}
          />
          {effectiveRule && <VisionTelemetry
            phaseMeta={phaseMeta} phaseLabel={poseData.poseVisible ? phaseLabel : 'در انتظار تصویر'}
            poseData={poseData} targetReps={targetReps} repPct={repPct} repFlash={repFlash}
            angleLabel={effectiveRule.angleLabel || t('زاویه مفصل')}
            activeSide={activeSide}
            isTimed={isTimed}
            onManualComplete={finishSet}
          />}
        </div>
      )}
    </dialog>,
    document.body,
  );
}
