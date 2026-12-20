import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePoseTracker } from '@domains/workout/lib/vision/usePoseTracker.js';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';
import { isSideSet } from '@domains/workout/lib/workout-model.js';
import { t, useLang } from '@shared/lib/i18n/i18n.js';
import { useSetFlow } from './hooks/useSetFlow.js';
import { DEFAULT_REST_SEC } from './lib/vision-chrome.js';
import VisionHeader from './components/VisionHeader.jsx';
import VisionViewfinder from './components/VisionViewfinder.jsx';
import VisionLiveCoachPanel from './components/VisionLiveCoachPanel.jsx';
import VisionRestScreen from './components/VisionRestScreen.jsx';
import VisionDoneScreen from './components/VisionDoneScreen.jsx';
import { ClipEditor, ClipReview, useClipAlbum } from './components/VisionClips.jsx';
import { curlSide, muscleTargets, resolveAthleteProfile, visibleTargets } from './lib/muscle-overlay.js';
import { useVisionRecording } from './hooks/useVisionRecording.js';

const OVERLAY_RULE = {
  metric: 'overlay',
  framingHint: 'Keep the working body part in frame so the muscle overlay aligns.',
  startHint: 'Start recording, then tap Stop recording when done. Log your set from the workout screen.',
};

export default function VisionCoachModal({
  rule, exerciseName = '', referenceClip, sets, defaultTarget, currentSetIdx, restSec = DEFAULT_REST_SEC,
  singleSet = false, onCompleteSet, onClose, exercise,
}) {
  useLang();
  const dialog = useRef(null);
  const titleId = useId();
  const restGradId = useId();
  const [facingMode, setFacingMode] = useState('user');
  const [feedbackMode, setFeedbackMode] = useState('quiet');
  const [readySet, setReadySet] = useState(-1);
  const [countdown, setCountdown] = useState(null);
  const [paused, setPaused] = useState(false);
  const [lostTracking, setLostTracking] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const targets = useMemo(() => muscleTargets(exercise || {}), [exercise]);
  const album = useClipAlbum();
  const athleteProfile = useMemo(
    () => album.profile || resolveAthleteProfile({ body: album.body }),
    [album.profile, album.body],
  );
  const bodyType = athleteProfile.body;
  const showSecondary = false;
  const [sessionId, setSessionId] = useState(() => Date.now());
  const muscles = visibleTargets(targets);
  const overlayOnly = !rule && muscles.length > 0;
  const corrections = useRef(new Map());

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    voiceCoach.setEnabled(feedbackMode !== 'mute', feedbackMode === 'coach');
    return () => voiceCoach.setEnabled(false);
  }, [feedbackMode]);

  const {
    phase, finishing, currentSet, nextSet, restRemaining, lastSummary, repFlash,
    handleRepComplete, handleSetFinished, skipRest, commitSet, correctReps,
  } = useSetFlow({ restSec, currentSetIdx, sets, singleSet, feedbackMode, onCompleteSet, reviewing });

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
    if (overlayOnly) return OVERLAY_RULE;
    if (!rule || !activeSide) return rule;
    return { ...rule, lockedSide: activeSide === 'L' ? 'left' : 'right' };
  }, [rule, activeSide, overlayOnly]);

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
  const clipId = sessionId + '-' + currentSet + '-' + activeSide;
  const onTrackerSetFinished = summary => {
    if (summary.completedReps < 1) return;
    if (isSideRow && activeSide === 'L' && !currentRow?.sides?.R?.done) {
      recording.stop(summary, recording.armed);
      onCompleteSet?.(summary, currentSet, { hasNext: true, side: 'L' });
      voiceCoach.announceSetFinished?.(summary.completedReps, summary.isTimed);
      voiceCoach.speak?.(t('Now switch to the right side'), true);
      setSidePhase('R');
      return;
    }
    recording.stop(summary);
    recording.onRep();
    handleSetFinished(activeSide ? { ...summary, side: activeSide } : summary,
      targets.primary.length > 0 && poseData.poseVisible);
  };
  const {
    videoRef, isModelLoading, isCameraStarting, actualFacingMode, isCameraActive, error,
    poseData, startCamera, finishSet,
  } = usePoseTracker({
    rule: effectiveRule, targetReps, facingMode, athleteProfile, setIndex: isSideRow ? `${currentSet}-${activeSide}` : currentSet,
    onRepComplete: (rep, count) => {
      recording.onRep();
      handleRepComplete(rep, count);
    },
    onSetFinished: onTrackerSetFinished,
    enabled: phase === 'workout' && !reviewing,
    countingEnabled: !overlayOnly && !paused && readySet === currentSet && !showGuide && !finishing,
  });

  const ready = readySet === currentSet;
  const title = exerciseName || rule?.name || '';
  const [movingArm, setMovingArm] = useState(null);
  const trackCurl = !activeSide && targets.primary.includes('biceps') && rule?.primaryJoint === 'elbow';
  useEffect(() => {
    if (!trackCurl) return;
    const video = videoRef?.current;
    const aspect = video?.videoHeight ? video.videoWidth / video.videoHeight : 1;
    setMovingArm(previous => curlSide(poseData, aspect, previous));
  }, [poseData, trackCurl, videoRef]);
  const overlaySide = trackCurl ? movingArm : activeSide;
  const recording = useVisionRecording({
    overlaySide,
    videoRef, active: isCameraActive, ready: ready && !showGuide && !finishing, pose: poseData,
    mirrored: actualFacingMode === 'user', targets, side: activeSide, title, index: currentSet,
    addClip: clip => album.addClip({
      ...clip, id: clipId, referenceClip, body: bodyType, athleteProfile, showSecondary,
      summary: corrections.current.get(clipId) || clip.summary,
    }),
  });
  useEffect(() => {
    if (!lastSummary || phase === 'workout') return;
    corrections.current.set(clipId, lastSummary);
    album.setClips(list => list.map(clip => clip.id === clipId ? { ...clip, summary: lastSummary } : clip));
  }, [lastSummary, phase, clipId, album.setClips]);
  const current = { ...targets, id: clipId, title, index: currentSet, side: activeSide,
    summary: overlayOnly ? { overlayOnly: true } : lastSummary };
  const closeEditor = () => {
    setReviewing(false);
    if (overlayOnly) setSessionId(Date.now());
  };
  const endClip = () => {
    recording.stop(current.summary);
    setReadySet(-1);
    setReviewing(true);
  };
  const review = <>
    {recording.error && <p role="alert" className="text-xs text-amber-300">{recording.error}</p>}
    {recording.saving ? <p role="status">{t('Saving clip…')}</p> :
      <ClipReview album={album} current={current} onOpen={() => setReviewing(true)} />}
    {reviewing && !recording.saving && <ClipEditor album={album} current={current} onClose={closeEditor} />}
  </>;
  const visible = isCameraActive && poseData.poseVisible;
  const prevStateRef = useRef(poseData.state);
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = poseData.state;
    if (phase === 'workout' && ready && poseData.state === 'INFLECTION' && prev !== 'INFLECTION') {
      voiceCoach.announceFullRom?.();
    }
  }, [phase, ready, poseData.state]);
  const canStart = overlayOnly ? recording.armed && isCameraActive : visible;
  useEffect(() => {
    if (phase !== 'workout' || ready || !canStart || showGuide) { setCountdown(null); return; }
    setCountdown(3);
    const timers = [1, 2, 3].map(second => setTimeout(() => {
      setCountdown(3 - second || null);
      if (second === 3) {
        setReadySet(currentSet);
        voiceCoach.announceFullRom();
        voiceCoach.speak(t('Begin'));
      }
    }, second * 1000));
    return () => timers.forEach(clearTimeout);
  }, [phase, ready, canStart, showGuide, currentSet]);
  useEffect(() => {
    if (overlayOnly || phase !== 'workout' || !ready || visible || showGuide) { setLostTracking(false); return; }
    const timer = setTimeout(() => setLostTracking(true), 500);
    return () => clearTimeout(timer);
  }, [phase, ready, visible, showGuide, overlayOnly]);
  const closeCoach = () => {
    if (overlayOnly && recording.seconds !== null) return endClip();
    commitSet();
    onClose?.();
  };

  const focus = rule?.focus || 'joint';
  useEffect(() => { setPaused(false); }, [currentSet, activeSide]);

  return createPortal(
    <dialog
      ref={dialog}
      data-vision-coach=""
      data-swipe-ignore=""
      data-no-tab-swipe=""
      aria-label={t('BioPad Vision Coach')}
      aria-labelledby={phase === 'workout' ? titleId : undefined}
      onCancel={event => { event.preventDefault(); closeCoach(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-auto border-0 bg-slate-950 p-0 text-slate-50 backdrop:bg-slate-950"
    >
      {phase === 'rest' ? (
        <VisionRestScreen
          restGradId={restGradId} currentSet={currentSet} nextSet={nextSet} totalSets={sets.length}
          targetReps={repsFor(nextSet)} restSec={restSec} restRemaining={restRemaining}
          lastSummary={lastSummary} onCorrectReps={correctReps} onSkipRest={skipRest} onExit={closeCoach}
        >{review}</VisionRestScreen>
      ) : phase === 'done' ? (
        <VisionDoneScreen lastSummary={lastSummary} onCorrectReps={correctReps} onClose={closeCoach}>{review}</VisionDoneScreen>
      ) : (
        <div className="vision-workout mx-auto flex h-full w-full max-w-[640px] flex-col overflow-y-auto overscroll-contain bg-slate-950 sm:border-x sm:border-white/10">
          <VisionHeader
            overlayOnly={overlayOnly}
            recording={recording.armed}
            titleId={titleId} exerciseName={exerciseName || rule?.name} sets={sets}
            currentSet={currentSet}
            showGuide={showGuide} feedbackMode={feedbackMode}
            canTrack={Boolean(effectiveRule)}
            onToggleGuide={() => setShowGuide(value => !value)}
            onToggleVoice={() => {
              const next = feedbackMode === 'quiet' ? 'coach' : feedbackMode === 'coach' ? 'mute' : 'quiet';
              setFeedbackMode(next);
              if (next !== 'mute') {
                voiceCoach.setEnabled(true, next === 'coach');
                voiceCoach.unlock?.();
                voiceCoach.announceFullRom?.();
              }
            }}
            onClose={closeCoach}
          />
          {finishing && <p role="status" className="py-3 text-center font-bold text-emerald-300">{t('Set {0} completed', currentSet + 1)}</p>}
          {!overlayOnly && recording.error && <p role="alert" className="pt-1 text-center text-xs text-amber-300">{recording.error}</p>}
          <VisionViewfinder
            primary={muscles} secondary={[]}
            hasSecondary={false}
            showSecondary={false}
            side={overlaySide} pulse={recording.pulse} body={bodyType} athleteProfile={athleteProfile}
            videoRef={videoRef} facingMode={actualFacingMode} poseData={poseData} rule={effectiveRule}
            cameraSwitchDisabled={recording.armed || finishing || reviewing}
            onSwitchCamera={() => {
              if (recording.armed || finishing || reviewing || isCameraStarting || isModelLoading) return;
              setReadySet(-1);
              setCountdown(null);
              setFacingMode(value => value === 'user' ? 'environment' : 'user');
            }}
            activeJoints={poseData.activeJoints || effectiveRule?.angleJoints?.left} focus={focus}
            isModelLoading={isModelLoading} isCameraStarting={isCameraStarting} error={error}
            isCameraActive={isCameraActive} onRetryCamera={startCamera} showGuide={showGuide}
            onCloseGuide={() => setShowGuide(false)} exerciseName={exerciseName}
            repFlash={repFlash} onClose={closeCoach}
            countdown={countdown} ready={ready && !paused} lostTracking={lostTracking} referenceClip={referenceClip}
            recordControl={effectiveRule && !finishing ? {
              supported: recording.supported,
              armed: recording.armed,
              seconds: recording.seconds,
              overlayOnly,
              disabled: overlayOnly && (!isCameraActive || reviewing || showGuide),
              onToggle: overlayOnly && recording.seconds !== null ? endClip : recording.toggle,
            } : null}
          />
          {rule && !showGuide && <VisionLiveCoachPanel
            key={clipId} rule={effectiveRule} ready={ready} paused={paused}
            onPause={() => setPaused(value => !value)} feedbackMode={feedbackMode}
            poseData={poseData} targetReps={targetReps} repFlash={repFlash}
            activeSide={activeSide} lostTracking={lostTracking} finishing={finishing}
            cameraActive={isCameraActive} onManualComplete={finishSet}
          />}
          {overlayOnly && <footer className="flex shrink-0 flex-col items-center gap-3 px-4 pb-[max(1rem,var(--sab,0px))] text-center text-xs text-slate-300">
            <p>{t('Muscle overlay without auto-counting · Log your set from the workout screen.')}</p>
            {isSideRow && <button type="button" disabled={recording.armed} className="min-h-11 rounded-xl bg-white/10 px-4 font-bold"
              onClick={() => setSidePhase(activeSide === 'L' ? 'R' : 'L')}>
              {activeSide === 'L' ? t('Left side') : t('Right side')} · {t('Switch side')}
            </button>}
            {!recording.armed && review}
          </footer>}
        </div>
      )}
    </dialog>,
    document.body,
  );
}
