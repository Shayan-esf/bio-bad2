/**
 * frontend/src/components/vision/VisionCoachModal.jsx
 * Full-screen AI Vision Coach: live camera, pose skeleton, ROM gauge,
 * rep counter, FSM phase indicator, rest timer, and multi-set flow.
 * Styled entirely with Tailwind utility classes (no separate CSS file).
 *
 * Colours are written twice — once for the pearl-light app theme and once behind the
 * `dark:` variant, which index.css re-anchors to `[data-theme="dark"]` rather than to the
 * OS preference. A half-styled modal is the most visible kind: it used to be a hard-coded
 * slate-950 sheet that stayed black on the light canvas.
 *
 * The layout is three stacked bands — chrome, viewfinder, telemetry — so the athlete's eyes
 * never have to leave the camera frame to read a number. Nothing here animates on the
 * inference tick beyond the numbers themselves: this component re-renders ~30×/second, so
 * the polish is gradients, hairlines and one accent per band rather than effects.
 */

import { useEffect, useState, useMemo, useId } from 'react';
import { usePoseTracker } from '@domains/workout/lib/vision/usePoseTracker.js';
import { voiceCoach } from '@domains/workout/lib/vision/voiceCoach.js';
import { t } from '@shared/lib/i18n/i18n.js';
import { useSetFlow } from './hooks/useSetFlow.js';
import { DEFAULT_REST_SEC, OVERLAY, PHASE_META, TRUNK_PHASE_LABEL } from './lib/vision-chrome.js';
import VisionHeader from './components/VisionHeader.jsx';
import VisionViewfinder from './components/VisionViewfinder.jsx';
import VisionTelemetry from './components/VisionTelemetry.jsx';
import VisionRestScreen from './components/VisionRestScreen.jsx';
import VisionDoneScreen from './components/VisionDoneScreen.jsx';

export default function VisionCoachModal({
  rule,
  exerciseName = '',
  targetReps = 10,
  // Multi-set props
  currentSetIdx = 0,
  totalSets = 3,
  restSec = DEFAULT_REST_SEC,
  onCompleteSet,   // (summary, setIdx) => void — called when one set finishes
  onClose,
}) {
  const [facingMode, setFacingMode] = useState('user');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showGuide, setShowGuide] = useState(false);

  // Unique gradient ids: two modals (or a re-mount) must not fight over one <defs> entry.
  const romGradId = useId().replace(/:/g, '');
  const restGradId = useId().replace(/:/g, '');

  const {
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
  } = useSetFlow({ restSec, currentSetIdx, totalSets, targetReps, exerciseName, onCompleteSet });

  // ── voice ─────────────────────────────────────────────────────────
  useEffect(() => { voiceCoach.setEnabled(voiceEnabled); }, [voiceEnabled]);

  const {
    videoRef,
    isModelLoading,
    isCameraActive,
    error,
    poseData,
    startCamera,
    stopCamera,
    resetRepCounter,
  } = usePoseTracker({
    rule,
    targetReps,
    facingMode,
    onRepComplete: handleRepComplete,
    onFault: handleFault,
    onTypeMismatch: handleTypeMismatch,
    onSetFinished: handleSetFinished,
    enabled: phase === 'workout',
  });

  useEffect(() => { startCamera(); return () => stopCamera(); }, [startCamera, stopCamera]);

  // Keep poseDataRef in sync so handleManualComplete can read latest values
  useEffect(() => { poseDataRef.current = poseData; }, [poseData]);

  // Reset FSM when set advances
  useEffect(() => { resetRepCounter?.(); }, [currentSet]); // eslint-disable-line

  const toggleCamera = () => { stopCamera(); setFacingMode(m => m === 'user' ? 'environment' : 'user'); };

  const focus = rule?.focus || 'joint';
  const activeJoints = useMemo(() => {
    if (focus === 'trunk') return [23, 11, 23]; // unused in trunk mode, kept for the canvas fallback
    return rule?.angleJoints?.left || [23, 25, 27];
  }, [rule, focus]);

  const angleLabel = rule?.angleLabel || t('زاویه مفصل');
  const phase_meta = PHASE_META[poseData?.state] || PHASE_META.IDLE;
  const phaseLabel = (focus === 'trunk' && TRUNK_PHASE_LABEL[poseData?.state]) || phase_meta.label;

  const repPct = Math.min(100, Math.round(((poseData.repCount || 0) / Math.max(1, targetReps)) * 100));

  // ── REST SCREEN ───────────────────────────────────────────────────
  if (phase === 'rest') {
    return (
      <VisionRestScreen
        restGradId={restGradId}
        currentSet={currentSet}
        totalSets={totalSets}
        targetReps={targetReps}
        restSec={restSec}
        restRemaining={restRemaining}
        lastSummary={lastSummary}
        onSkipRest={skipRest}
        onExit={() => { stopRestCountdown(); onClose?.(); }}
      />
    );
  }

  // ── DONE SCREEN ───────────────────────────────────────────────────
  if (phase === 'done') {
    return (
      <VisionDoneScreen
        totalSets={totalSets}
        lastSummary={lastSummary}
        onClose={onClose}
      />
    );
  }

  // ── MAIN WORKOUT SCREEN ───────────────────────────────────────────
  return (
    <div className={OVERLAY} role="dialog" aria-modal="true">
      <div className="relative flex flex-col w-full max-w-[540px] h-[100dvh] sm:h-[92vh] sm:rounded-[26px]
        sm:border border-black/[0.06] dark:border-white/10
        bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-50 overflow-hidden
        sm:shadow-[0_32px_80px_-20px_rgba(15,23,42,0.35)] dark:sm:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)]
        ">
        <VisionHeader
          exerciseName={exerciseName}
          rule={rule}
          showGuide={showGuide}
          onToggleGuide={() => setShowGuide(g => !g)}
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled(v => !v)}
          onToggleCamera={toggleCamera}
          onClose={() => { stopCamera(); onClose?.(); }}
          currentSet={currentSet}
          totalSets={totalSets}
        />

        <VisionViewfinder
          videoRef={videoRef}
          facingMode={facingMode}
          poseData={poseData}
          rule={rule}
          activeJoints={activeJoints}
          focus={focus}
          isModelLoading={isModelLoading}
          error={error}
          isCameraActive={isCameraActive}
          onRetryCamera={startCamera}
          showGuide={showGuide}
          onOpenGuide={() => setShowGuide(true)}
          onCloseGuide={() => setShowGuide(false)}
          exerciseName={exerciseName}
          repFlash={repFlash}
          latestCue={latestCue}
        />

        <VisionTelemetry
          phaseMeta={phase_meta}
          phaseLabel={phaseLabel}
          poseData={poseData}
          targetReps={targetReps}
          repPct={repPct}
          repFlash={repFlash}
          romGradId={romGradId}
          angleLabel={angleLabel}
          onManualComplete={handleManualComplete}
        />
      </div>
    </div>
  );
}
