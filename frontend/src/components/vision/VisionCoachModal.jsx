/**
 * frontend/src/components/vision/VisionCoachModal.jsx
 * Full-screen / Modal AI Vision Coach overlay with live camera,
 * skeleton tracking, ROM ring gauge, rep counter, and voice alerts.
 */

import { useEffect, useState, useMemo } from 'react';
import { usePoseTracker } from '../../lib/vision/usePoseTracker.js';
import { voiceCoach } from '../../lib/vision/voiceCoach.js';
import PoseCanvas from './PoseCanvas.jsx';
import Icon from '../ui/Icon.jsx';
import { Button } from '../ui/controls.jsx';
import { t } from '../../lib/i18n/i18n.js';
import './VisionCoachModal.css';

export default function VisionCoachModal({
  rule,
  exerciseName = '',
  targetReps = 10,
  currentSetIdx = 0,
  totalSets = 3,
  onCompleteSet,
  onClose,
}) {
  const [facingMode, setFacingMode] = useState('user');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [latestCue, setLatestCue] = useState(null);

  // Sync voice coach setting
  useEffect(() => {
    voiceCoach.setEnabled(voiceEnabled);
  }, [voiceEnabled]);

  const handleRepComplete = (repData, count) => {
    voiceCoach.announceRep(count);
    if (repData.isFullRom) {
      setLatestCue({ text: 'دامنه کامل شد!', type: 'success' });
    } else {
      setLatestCue({ text: 'دامنه ناقص', type: 'warning' });
    }
  };

  const handleFault = (faultId, faultMeta) => {
    const cue = faultMeta?.cueFa || 'فرم را اصلاح کنید';
    voiceCoach.announceFault(cue);
    setLatestCue({ text: cue, type: 'error' });
  };

  const handleSetFinished = summary => {
    voiceCoach.announceSetFinished(summary.completedReps);
    if (onCompleteSet) {
      onCompleteSet(summary);
    }
  };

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
    onSetFinished: handleSetFinished,
    enabled: true,
  });

  // Start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const toggleFacingMode = () => {
    stopCamera();
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };

  const activeJoints = useMemo(() => {
    return rule?.angleJoints?.left || [23, 25, 27];
  }, [rule]);

  return (
    <div className="vision-modal-backdrop" role="dialog" aria-modal="true">
      <div className="vision-modal-container">
        {/* Top Header */}
        <header className="vision-header">
          <div className="vision-header-info">
            <span className="vision-pill">
              <span className="vision-pulse-dot" />
              {t('AI Vision Coach')}
            </span>
            <h2 className="vision-title">{exerciseName || rule?.name || t('تمرین فعال')}</h2>
            <span className="vision-subtitle">
              {t('ست {0} از {1}', currentSetIdx + 1, totalSets)} · {t('هدف: {0} تکرار', targetReps)}
            </span>
          </div>

          <div className="vision-header-actions">
            <button
              type="button"
              className={`vision-icon-btn ${!voiceEnabled ? 'muted' : ''}`}
              title={voiceEnabled ? t('Mute voice') : t('Unmute voice')}
              onClick={() => setVoiceEnabled(!voiceEnabled)}
            >
              <Icon name={voiceEnabled ? 'volume' : 'volumeX'} />
            </button>

            <button
              type="button"
              className="vision-icon-btn"
              title={t('Switch camera')}
              onClick={toggleFacingMode}
            >
              <Icon name="swap" />
            </button>

            <button
              type="button"
              className="vision-icon-btn close-btn"
              title={t('Close')}
              onClick={() => {
                stopCamera();
                onClose?.();
              }}
            >
              <Icon name="xmark" />
            </button>
          </div>
        </header>

        {/* Video & Skeleton Viewport */}
        <div className="vision-viewport">
          <video
            ref={videoRef}
            className={`vision-video ${facingMode === 'user' ? 'mirror' : ''}`}
            playsInline
            muted
            autoPlay
          />

          <PoseCanvas
            landmarks={poseData.landmarks}
            currentAngle={poseData.currentAngle}
            activeJoints={activeJoints}
            hasFault={poseData.activeFaults.length > 0}
            exerciseId={rule?.id}
          />

          {isModelLoading && (
            <div className="vision-status-overlay">
              <span className="vision-spinner" />
              <span>{t('در حال راه‌اندازی مدل هوش مصنوعی بینایی...')}</span>
            </div>
          )}

          {error && (
            <div className="vision-status-overlay error">
              <Icon name="alertCircle" />
              <span>{error}</span>
              <Button size="sm" onClick={startCamera}>{t('تلاش مجدد')}</Button>
            </div>
          )}

          {/* Floating Cue Pill */}
          {latestCue && (
            <div className={`vision-cue-pill ${latestCue.type}`}>
              <span>{latestCue.text}</span>
            </div>
          )}
        </div>

        {/* Bottom HUD: Rep Counter & ROM Gauge */}
        <footer className="vision-hud">
          <div className="vision-hud-item">
            <span className="hud-label">{t('تکرار')}</span>
            <div className="hud-rep-counter">
              <strong className="rep-num">{poseData.repCount}</strong>
              <span className="rep-target">/ {targetReps}</span>
            </div>
          </div>

          {/* Circular ROM progress */}
          <div className="vision-rom-gauge">
            <svg viewBox="0 0 36 36" className="circular-chart">
              <path
                className="circle-bg"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="circle-fill"
                strokeDasharray={`${poseData.romPct}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <text x="18" y="20.35" className="circle-text">
                {poseData.romPct}%
              </text>
            </svg>
            <span className="hud-label">{t('دامنه نوسان (ROM)')}</span>
          </div>

          <div className="vision-hud-item">
            <span className="hud-label">{t('زاویه مفصل')}</span>
            <strong className="hud-angle">{poseData.currentAngle}°</strong>
            <span className="hud-sub-label">{poseData.fps} FPS</span>
          </div>
        </footer>

        {/* Action button */}
        <div className="vision-bottom-actions">
          <Button
            variant="primary"
            icon="check"
            onClick={() => {
              handleSetFinished({
                completedReps: poseData.repCount,
                targetReps,
                averageRomPct: poseData.romPct,
                tempo: { avgEccentricSec: 2.0, avgConcentricSec: 1.0 },
                reps: [],
              });
            }}
          >
            {t('ثبت ست ({0} تکرار)', poseData.repCount)}
          </Button>
        </div>
      </div>
    </div>
  );
}
