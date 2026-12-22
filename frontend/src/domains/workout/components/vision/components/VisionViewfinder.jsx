import { useState } from 'react';
import Icon from '@shared/ui/Icon.jsx';
import { t, useLang } from '@shared/lib/i18n/i18n.js';
import PoseCanvas from '../PoseCanvas.jsx';
import VisionRomGauge from './VisionRomGauge.jsx';
import { getVisionFraming } from '../lib/vision-framing.js';
import { detectBodyFacing, getHiddenMuscleHint } from '../lib/muscle-overlay.js';

const action = 'min-h-11 rounded-xl bg-sky-400 px-5 text-sm font-bold text-slate-950 hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-sky-200';

export default function VisionViewfinder({
  primary, secondary = [], hasSecondary = false, showSecondary = false, onToggleSecondary,
  side, pulse, body = 'male', athleteProfile = null, onToggleBody,
  videoRef, facingMode, onSwitchCamera, cameraSwitchDisabled, poseData, rule, activeJoints, focus, isModelLoading, isCameraStarting,
  error, isCameraActive, onRetryCamera, showGuide, onCloseGuide, exerciseName, repFlash, onClose, countdown, ready, lostTracking, referenceClip, recordControl,
}) {
  const [failedClip, setFailedClip] = useState(null);
  const [expandedPip, setExpandedPip] = useState(false);
  useLang();
  const fitMode = 'cover';
  const clip = /^[a-z0-9_-]+\.mp4$/i.test(referenceClip || '') ? referenceClip : null;
  const hasClip = Boolean(clip && failedClip !== clip);
  const mirrored = facingMode === 'user';
  const busy = isCameraStarting || isModelLoading;
  const overlayOnly = rule?.metric === 'overlay';
  const framing = getVisionFraming(rule, primary, side);
  const framingHint = framing.framingHint;
  const isPeak = isCameraActive && poseData.poseVisible && poseData.state === 'INFLECTION';
  const isFastDrop = isCameraActive && poseData.poseVisible && poseData.tempo?.cueCode === 'slow_down';
  const hasFault = (poseData.activeFaults?.length || 0) > 0;
  const frameTone = repFlash === 'full' || isPeak
    ? 'border-emerald-400/90 shadow-[inset_0_0_32px_rgba(52,211,153,0.34)]'
    : repFlash === 'partial' || hasFault
      ? 'border-amber-400/85 shadow-[inset_0_0_26px_rgba(251,191,36,0.28)]'
      : isFastDrop
        ? 'border-rose-400/85 shadow-[inset_0_0_28px_rgba(244,63,94,0.30)]'
        : poseData.poseVisible && ready
          ? 'border-sky-300/35'
          : 'border-white/10';
  const cornerColor = repFlash === 'full' || isPeak
    ? 'border-emerald-400'
    : isFastDrop
      ? 'border-rose-400'
      : hasFault || repFlash === 'partial'
        ? 'border-amber-400'
        : poseData.poseVisible && ready
          ? 'border-sky-400/80'
          : 'border-white/35';

  const waiting = isCameraActive && !overlayOnly && Boolean(rule) && !poseData.poseVisible && !showGuide && !busy && !error;
  const bodyFacing = isCameraActive && poseData.poseVisible ? detectBodyFacing(poseData.landmarks) : 'unknown';
  const muscleFacingHint = isCameraActive && !showGuide && !waiting ? getHiddenMuscleHint(primary, bodyFacing) : null;
  const preferredOrientation = rule?.preferredOrientation || null;
  const orientationMismatchHint = isCameraActive && !showGuide && !waiting && !overlayOnly && bodyFacing !== 'unknown'
    ? (preferredOrientation === 'side' && bodyFacing === 'front'
      ? t('Turn sideways for better tracking')
      : preferredOrientation === 'front' && (bodyFacing === 'side_left' || bodyFacing === 'side_right')
        ? t('Face the camera for better tracking')
        : null)
    : null;
  const waitingChips = framing.chips;

  return (
    <div className={`relative mt-1 flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden rounded-t-[24px] rounded-b-none border-t bg-slate-950 transition-all duration-200 ${frameTone}`}>
      <video
        ref={videoRef}
        className={`absolute inset-0 size-full ${fitMode === 'contain' ? 'object-contain' : 'object-cover'} ${mirrored ? '-scale-x-100' : ''}`}
        playsInline
        muted
        autoPlay
      />
      {isCameraActive && <>
        {/* Subtle top & bottom edge scrims so floating glass HUD stays legible over bright rooms */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-slate-950/60 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-slate-950/85 via-slate-950/40 to-transparent" />
        {/* Smart viewfinder corner reticles */}
        {!showGuide && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 z-10">
            <span className={`absolute start-0 top-0 size-5 rounded-ss-xl border-s-2 border-t-2 transition-colors duration-200 ${cornerColor}`} />
            <span className={`absolute end-0 top-0 size-5 rounded-se-xl border-e-2 border-t-2 transition-colors duration-200 ${cornerColor}`} />
            <span className={`absolute bottom-0 start-0 size-5 rounded-es-xl border-b-2 border-s-2 transition-colors duration-200 ${cornerColor}`} />
            <span className={`absolute bottom-0 end-0 size-5 rounded-ee-xl border-b-2 border-e-2 transition-colors duration-200 ${cornerColor}`} />
          </div>
        )}
        <PoseCanvas
          primary={primary} secondary={showSecondary ? secondary : []} side={side} pulse={pulse} pose={poseData} body={body} athleteProfile={athleteProfile}
          landmarks={poseData.landmarks}
          currentAngle={poseData.currentAngle}
          targetAngle={rule?.thresholds?.fullRom}
          activeJoints={activeJoints}
          rule={rule}
          focus={focus}
          mirrored={mirrored}
          fitMode={fitMode}
          hasFault={poseData.activeFaults.length > 0}
          anchorX={poseData.anchorX}
          anchorDrift={poseData.anchorDrift}
          videoRef={videoRef}
        />
        {waiting && (
          <div
            data-testid="vision-waiting-card"
            role="status"
            className="pointer-events-none absolute inset-x-4 bottom-3 z-10 mx-auto flex max-w-sm flex-col items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/65 px-4 py-3 text-center shadow-xl backdrop-blur-xl"
          >
            <span className="inline-flex items-center gap-2 text-[13px] font-black text-white">
              <span className={`size-2 rounded-full ${lostTracking ? 'bg-amber-400' : 'bg-sky-400 animate-pulse'}`} />
              {lostTracking ? t('Counting paused · Bring {0} into frame', framing.partLabel) : t('Place {0} in frame', framing.partLabel)}
            </span>
            <p className="text-[11.5px] leading-relaxed text-slate-200">{framingHint}</p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {waitingChips.map(chip => (
                <span key={chip} className="rounded-full border border-white/15 bg-white/[0.07] px-2 py-0.5 text-[10px] font-bold text-slate-200">
                  {chip}
                </span>
              ))}
            </div>
          </div>
        )}
        {orientationMismatchHint && (
          <div
            data-testid="vision-orientation-hint"
            role="status"
            className="pointer-events-none absolute inset-x-4 top-3 z-20 mx-auto w-fit rounded-full border border-amber-400/40 bg-slate-950/75 px-3 py-1 text-[11px] font-bold text-amber-200 shadow-lg backdrop-blur-md"
          >
            {orientationMismatchHint}
          </div>
        )}
        {rule && !overlayOnly && !showGuide && ready && poseData.poseVisible && (
          <VisionRomGauge
            romPct={poseData.romPct}
            state={poseData.state}
            hasFault={(poseData.activeFaults?.length || 0) > 0}
            poseVisible={poseData.poseVisible}
            isTimed={rule.metric === 'isometricHold'}
          />
        )}
        {!showGuide && (recordControl?.supported || onSwitchCamera) && (
          <div className="absolute end-3 top-3 z-10 flex items-center gap-1.5">
            {hasSecondary && onToggleSecondary && (
              <button
                type="button"
                data-testid="vision-secondary-toggle"
                aria-label={showSecondary ? t('Hide helper muscles') : t('Show helper muscles')}
                aria-pressed={showSecondary}
                onClick={onToggleSecondary}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold shadow-lg backdrop-blur-md transition ${
                  showSecondary
                    ? 'border-cyan-300/45 bg-cyan-950/65 text-cyan-200 hover:bg-cyan-950/80'
                    : 'border-white/20 bg-slate-950/65 text-slate-300 hover:bg-slate-900/85'
                }`}
              >
                <span className={`size-2 rounded-full ${showSecondary ? 'bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]' : 'bg-slate-500'}`} />
                {t('Helper')}
              </button>
            )}
            {primary?.length > 0 && onToggleBody && (
              <button
                type="button"
                data-testid="vision-body-toggle"
                aria-label={body === 'female' ? t('Muscle anatomy: Female (switch to male)') : t('Muscle anatomy: Male (switch to female)')}
                aria-pressed={body === 'female'}
                onClick={onToggleBody}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/65 px-3 text-[11px] font-bold text-slate-100 shadow-lg backdrop-blur-md transition hover:bg-slate-900/85"
              >
                <span className={`size-2 rounded-full ${body === 'female' ? 'bg-rose-400' : 'bg-sky-400'}`} />
                {body === 'female' ? t('Female') : t('Male')}
              </button>
            )}
            {onSwitchCamera && (
              <button
                type="button"
                data-testid="vision-camera-switch"
                aria-label={t('Switch camera')}
                title={t('Switch camera')}
                disabled={cameraSwitchDisabled || busy}
                onClick={onSwitchCamera}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-slate-950/65 text-white shadow-lg backdrop-blur-md transition hover:bg-slate-900/85 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-300 disabled:opacity-40"
              >
                <Icon name="cameraSwitch" size={21} />
              </button>
            )}
            {recordControl?.supported && (
              <button
                type="button"
                aria-pressed={recordControl.armed}
                aria-label={recordControl.armed
                  ? (recordControl.seconds === null
                    ? t('Cancel recording setup')
                    : (recordControl.overlayOnly ? t('Stop recording') : t('Cancel recording')))
                  : (recordControl.overlayOnly ? t('Start recording · muted') : t('Record this set · muted'))}
                disabled={recordControl.disabled}
                onClick={recordControl.onToggle}
                className={`inline-flex h-10 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-all disabled:opacity-50 ${
                  recordControl.armed
                    ? 'gap-2 border-rose-400/50 bg-slate-950/85 px-3 text-[11px] font-bold text-white'
                    : 'w-10 border-white/25 bg-slate-950/65 hover:bg-slate-900/85'
                }`}
              >
                <span className={recordControl.armed && recordControl.seconds !== null
                  ? 'size-2.5 rounded-xs bg-rose-500 animate-pulse'
                  : `size-3 rounded-full bg-rose-500 ${recordControl.armed ? 'animate-pulse' : ''}`}
                />
                {recordControl.armed ? (
                  <span>
                    {recordControl.seconds === null
                      ? t('Ready to record · Cancel')
                      : t('{0} · {1} sec', recordControl.overlayOnly ? t('Stop') : t('Cancel'), recordControl.seconds)}
                  </span>
                ) : (
                  <span className="sr-only">
                    {recordControl.overlayOnly ? t('Start recording · muted') : t('Record this set · muted')}
                  </span>
                )}
              </button>
            )}
          </div>
        )}
        {hasClip && !showGuide && (
          <div
            data-testid="vision-pip-reference"
            data-expanded={expandedPip ? 'true' : 'false'}
            className={`absolute start-3 top-3 z-10 overflow-hidden rounded-2xl border border-white/20 bg-slate-950/80 shadow-xl backdrop-blur-md transition-[width] duration-200 ${
              expandedPip ? 'w-44 sm:w-52' : 'w-20 sm:w-24'
            }`}
          >
            <video
              src={`exercise-media/clip/${clip}`}
              onError={() => setFailedClip(clip)}
              autoPlay
              loop
              muted
              playsInline
              className="aspect-square w-full bg-black object-contain"
            />
            <button
              type="button"
              aria-expanded={expandedPip}
              aria-label={expandedPip ? t('Shrink reference video') : t('Expand reference video')}
              onClick={() => setExpandedPip(value => !value)}
              className="absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full border border-white/20 bg-slate-950/75 text-slate-100 backdrop-blur-sm transition hover:bg-slate-900"
            >
              <Icon name={expandedPip ? 'minimize' : 'expand'} size={12} />
            </button>
          </div>
        )}
        {muscleFacingHint && (
          <div
            data-testid="vision-facing-hint"
            role="status"
            className="pointer-events-none absolute inset-x-4 bottom-3 z-10 flex justify-center"
          >
            <p className="inline-flex max-w-sm items-center gap-2 rounded-full border border-amber-300/35 bg-slate-950/75 px-3.5 py-2 text-center text-[11.5px] font-bold text-amber-100 shadow-lg backdrop-blur-xl">
              <span className="size-2 shrink-0 rounded-full bg-amber-400" />
              <span>{muscleFacingHint}</span>
            </p>
          </div>
        )}
        {overlayOnly && !poseData.poseVisible && (
          <p className="absolute inset-x-3.5 bottom-3.5 z-10 rounded-2xl border border-white/15 bg-slate-950/60 px-3.5 py-2 text-center text-xs font-semibold text-white shadow-lg backdrop-blur-md">
            {t('Place only {0} in frame to show muscles.', framing.partLabel)}
          </p>
        )}
      </>}

      <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10">
          {isCameraActive && !overlayOnly && !showGuide && poseData.symmetry && (
            <div className="flex justify-center px-3">
              <div
                data-testid="vision-symmetry-meter"
                dir="ltr"
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-bold shadow-md backdrop-blur-xl transition-colors ${
                  poseData.symmetry.status === 'balanced'
                    ? 'border-white/15 bg-slate-950/50 text-slate-200'
                    : 'border-amber-300/45 bg-amber-950/60 text-amber-200'
                }`}
              >
                <span className={poseData.symmetry.status === 'left_low' ? 'text-amber-300' : 'text-slate-300'}>{t('Left')}</span>
                <div className="relative h-1.5 w-20 rounded-full bg-white/15">
                  <span className="absolute left-1/2 top-1/2 h-2.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35" />
                  <span
                    className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,background-color] duration-100 ${
                      poseData.symmetry.status === 'balanced'
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                        : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                    }`}
                    style={{ left: `${50 + poseData.symmetry.balance * 42}%` }}
                  />
                </div>
                <span className={poseData.symmetry.status === 'right_low' ? 'text-amber-300' : 'text-slate-300'}>{t('Right')}</span>
              </div>
            </div>
          )}
      </div>

      {(!rule || busy || error) && (
        <div className="absolute inset-0 z-20 grid place-items-center overflow-y-auto bg-[radial-gradient(ellipse_at_top,#18344f,#0f172a_68%)] px-5 py-5 text-center" role={error ? 'alert' : 'status'}>
          <div className="flex max-w-[290px] flex-col items-center gap-2.5">
            <span className="grid size-13 place-items-center rounded-2xl border border-sky-300/20 bg-sky-300/10 text-sky-200">
              {busy ? <span className="size-6 animate-spin rounded-full border-2 border-sky-300/25 border-t-sky-300" /> : <Icon name="camera" size={23} />}
            </span>
            <h3 className="text-base font-black text-white">
              {!rule ? t('Vision counting unavailable') : error ? t('Pose tracking unavailable') : isCameraStarting ? t('Opening camera') : t('Preparing pose detection')}
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              {!rule ? t('Log reps for this exercise from the workout screen.') : error ? t(error) : (isCameraStarting ? t('Allow camera access if your browser asks.') : t('Video is processed locally on this device.'))}
            </p>
            {(!rule || error) && <button type="button" className={action} onClick={rule ? onRetryCamera : onClose}>
              {rule ? t('Retry') : t('Back to workout')}
            </button>}
          </div>
        </div>
      )}

      {countdown > 0 && (
        <div role="status" className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
          <div className="grid size-24 place-items-center rounded-full border-2 border-sky-400/60 bg-slate-950/75 text-5xl font-black tabular-nums text-sky-300 shadow-[0_0_40px_rgba(56,189,248,0.4)] backdrop-blur-md">
            {countdown}
          </div>
        </div>
      )}
      {showGuide && rule && (
        <div
          data-testid="vision-guide-sheet"
          className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/50 backdrop-blur-[2px]"
          onClick={e => { if (e.target === e.currentTarget) onCloseGuide?.(); }}
        >
          <div className="flex max-h-[82%] w-full flex-col rounded-t-[28px] border-t border-white/20 bg-slate-950/78 text-slate-100 shadow-[0_-18px_48px_rgba(2,6,23,0.75)] backdrop-blur-2xl">
            {/* Grab handle + Header */}
            <div className="shrink-0 px-4 pb-2 pt-2.5">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/25" aria-hidden="true" />
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-[14px] font-black text-white">{t('Exercise guide')}</h3>
                  {exerciseName && <p className="truncate text-[11px] font-semibold text-sky-300/90">{exerciseName}</p>}
                </div>
                <button
                  type="button"
                  aria-label={t('Close guide')}
                  onClick={onCloseGuide}
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-slate-100 transition hover:bg-white/15"
                >
                  <Icon name="xmark" size={16} />
                </button>
              </div>
            </div>

            {/* Scrollable glassy tips body */}
            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 pb-3 pt-1">
              {clip && failedClip !== clip && (
                <video
                  src={`exercise-media/clip/${clip}`}
                  onError={() => setFailedClip(clip)}
                  controls
                  playsInline
                  muted
                  preload="none"
                  className="max-h-36 w-full rounded-2xl border border-white/15 bg-black/80 object-contain"
                />
              )}

              {/* Camera framing tip */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-3 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[11.5px] font-black text-sky-300">
                  <Icon name="camera" size={14} />
                  <span>{t('Camera angle & framing')}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{framingHint}</p>
              </div>

              {/* Execution & tempo tip */}
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.08] p-3 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-black text-emerald-300">{t('Form & tempo')}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {rule.startHint ? t(rule.startHint) : t('Perform each rep with full range and lower the weight smoothly with control.')}
                </p>
                {!overlayOnly && rule.metric !== 'isometricHold' && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-200/90">
                    {t('Compare each phase duration to its target. Tap the tempo bar for form details.')}
                  </p>
                )}
              </div>

              {/* Common form faults for this exercise */}
              {!overlayOnly && rule.faults && Object.keys(rule.faults).length > 0 && (
                <div className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.08] p-3 backdrop-blur-md">
                  <span className="text-[11.5px] font-black text-amber-300">{t('Key form cues')}</span>
                  <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-200">
                    {Object.values(rule.faults).map(fault => (
                      <li key={fault.id || fault.name} className="flex items-start gap-1.5">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-400" />
                        <span>
                          <strong className="font-bold text-amber-200">{t(fault.name)}:</strong> {t(fault.cue)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Hands-free tip */}
              {!overlayOnly && (
                <div className="rounded-2xl border border-sky-400/20 bg-sky-500/[0.08] px-3 py-2.5 text-[11px] leading-relaxed text-sky-200 backdrop-blur-md">
                  <strong className="font-bold text-sky-100">{t('Hands-free set logging')}: </strong>
                  {t('After finishing your reps, hold one hand overhead for 1.6 seconds to log the set automatically.')}
                </div>
              )}
            </div>

            {/* Bottom action */}
            <div className="shrink-0 border-t border-white/10 px-4 py-2.5">
              <button
                type="button"
                onClick={onCloseGuide}
                className="flex h-10 w-full items-center justify-center rounded-xl bg-sky-400 text-xs font-black text-slate-950 transition hover:bg-sky-300 active:scale-[0.99]"
              >
                {t('Got it · Continue workout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
