import { useState } from 'react';
import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import PoseCanvas from '../PoseCanvas.jsx';
import VisionRomGauge from './VisionRomGauge.jsx';

const action = 'min-h-11 rounded-xl bg-sky-400 px-5 text-sm font-bold text-slate-950 hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-sky-200';

export default function VisionViewfinder({
  videoRef, facingMode, poseData, rule, activeJoints, focus, isModelLoading, isCameraStarting,
  error, isCameraActive, onRetryCamera, showGuide, onCloseGuide, exerciseName, repFlash, latestCue, onClose, countdown, ready, lostTracking, referenceClip,
}) {
  const [failedClip, setFailedClip] = useState(null);
  const [showPip, setShowPip] = useState(true);
  const clip = /^[a-z0-9_-]+\.mp4$/i.test(referenceClip || '') ? referenceClip : null;
  const hasClip = Boolean(clip && failedClip !== clip);
  const mirrored = facingMode === 'user';
  const busy = isCameraStarting || isModelLoading;
  const framingHint = rule?.framingHint || (focus === 'trunk'
    ? 'شانه‌ها و لگن را داخل کادر نگه دار.'
    : 'مفصل درگیر و دو سمت آن را داخل کادر نگه دار.');
  const phaseGuideHint = poseData.state === 'INFLECTION'
    ? 'به اوج رسیدی — حالا کنترل‌شده به سمت خط پایین برگردان.'
    : poseData.state === 'CONCENTRIC'
      ? 'تا محدودهٔ آبی پایین برگردان تا تکرار ثبت شود.'
      : null;
  const trackingHint = !poseData.poseVisible ? (lostTracking ? `شمارش مکث کرد. ${framingHint}` : framingHint)
    : poseData.patternMismatch ? `برای ادامه، ${exerciseName || 'حرکت برنامه'} را اجرا کن.`
    : !ready ? (poseData.orientationHint || 'در کادر بمان تا شمارش شروع شود.')
    : poseData.state === 'IDLE' ? (poseData.orientationHint || rule?.startHint || 'برای شروع شمارش، به وضعیت شروع حرکت برگرد.')
    : latestCue?.text || phaseGuideHint || poseData.orientationHint;

  return (
    <div className="relative m-2 flex min-h-44 flex-1 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-slate-900 sm:m-3">
      <video ref={videoRef} className={`absolute inset-0 size-full object-contain ${mirrored ? '-scale-x-100' : ''}`} playsInline muted autoPlay />
      {isCameraActive && <>
        <PoseCanvas
          landmarks={poseData.landmarks}
          currentAngle={poseData.currentAngle}
          targetAngle={rule?.thresholds?.fullRom}
          activeJoints={activeJoints}
          focus={focus}
          mirrored={mirrored}
          hasFault={poseData.activeFaults.length > 0}
          videoRef={videoRef}
        />
        <div aria-hidden="true" className={`pointer-events-none absolute inset-3 rounded-2xl border transition-colors ${repFlash === 'full' ? 'border-emerald-400' : repFlash === 'partial' ? 'border-amber-400' : 'border-white/20'}`} />
        {rule && !showGuide && (
          <VisionRomGauge
            romPct={poseData.romPct}
            state={poseData.state}
            hasFault={(poseData.activeFaults?.length || 0) > 0}
            poseVisible={poseData.poseVisible}
            isTimed={rule.metric === 'isometricHold'}
          />
        )}
        {hasClip && !showGuide && (showPip ? (
          <div
            data-testid="vision-pip-reference"
            className={`absolute start-3 z-10 w-24 overflow-hidden rounded-2xl border border-white/20 bg-slate-950/90 shadow-lg transition-[top] sm:w-28 ${countdown > 0 ? 'top-16' : 'top-3'}`}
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
            <div className="flex items-center justify-between gap-1 px-2 py-1 text-[10px] font-bold text-slate-200">
              <span className="truncate">مرجع</span>
              <button
                type="button"
                aria-label={t('بستن ویدیو مرجع')}
                onClick={() => setShowPip(false)}
                className="grid size-5 place-items-center rounded-md bg-white/10 text-slate-200 hover:bg-white/20"
              >
                <Icon name="xmark" size={11} />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            aria-label={t('نمایش ویدیو مرجع')}
            onClick={() => setShowPip(true)}
            className={`absolute start-3 z-10 inline-flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/80 px-2.5 py-1.5 text-[11px] font-bold text-slate-100 backdrop-blur-sm hover:bg-slate-900 ${countdown > 0 ? 'top-16' : 'top-3'}`}
          >
            <Icon name="play" size={12} />
            مرجع
          </button>
        ))}
        {trackingHint && <p className="absolute inset-x-4 bottom-4 rounded-xl bg-slate-950/85 px-3 py-2 text-center text-xs font-semibold leading-relaxed text-white shadow-lg">{trackingHint}</p>}
      </>}

      {(!rule || busy || error) && (
        <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-[radial-gradient(ellipse_at_top,#18344f,#0f172a_68%)] px-5 py-5 text-center" role={error ? 'alert' : 'status'}>
          <div className="flex max-w-[290px] flex-col items-center gap-2.5">
            <span className="grid size-13 place-items-center rounded-2xl border border-sky-300/20 bg-sky-300/10 text-sky-200">
              {busy ? <span className="size-6 animate-spin rounded-full border-2 border-sky-300/25 border-t-sky-300" /> : <Icon name="camera" size={23} />}
            </span>
            <h3 className="text-base font-black text-white">
              {!rule ? 'شمارش تصویری در دسترس نیست' : error ? 'ردیابی تصویر آماده نیست' : isCameraStarting ? 'در حال باز کردن دوربین' : 'در حال آماده‌سازی تشخیص حرکت'}
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              {!rule ? 'ثبت تکرارهای این حرکت از صفحهٔ تمرین انجام می‌شود.' : error || (isCameraStarting ? 'اگر مرورگر درخواست دسترسی کرد، دوربین را مجاز کن.' : 'تصویر روی همین دستگاه پردازش می‌شود.')}
            </p>
            {(!rule || error) && <button type="button" className={action} onClick={rule ? onRetryCamera : onClose}>
              {rule ? t('تلاش مجدد') : t('بازگشت به تمرین')}
            </button>}
          </div>
        </div>
      )}

      {countdown > 0 && <div role="status" className="pointer-events-none absolute start-4 top-4 rounded-xl bg-slate-950/85 px-4 py-2 text-xl font-black text-sky-300">{countdown}</div>}
      {showGuide && rule && (
        <div className="absolute inset-3 overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/95 p-4 text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold">{t('راهنمای حرکت')}</h3>
            <button type="button" aria-label={t('بستن راهنما')} onClick={onCloseGuide} className="grid size-9 place-items-center rounded-lg bg-white/10">
              <Icon name="xmark" size={17} />
            </button>
          </div>
          {clip && failedClip !== clip && <video src={`exercise-media/clip/${clip}`} onError={() => setFailedClip(clip)} controls playsInline muted preload="none" className="mt-3 max-h-36 w-full rounded-xl bg-black object-contain" />}
          <p className="mt-3 text-xs leading-relaxed text-slate-300">{framingHint}</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{rule.startHint || 'هر تکرار را از حالت شروع آغاز کن و پس از رسیدن به انتهای دامنه، به حالت شروع برگرد.'}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-300">
            <span className="rounded-xl bg-white/5 p-3">زاویهٔ شروع <strong dir="ltr" className="mt-1 block w-fit text-base text-sky-300">{rule.thresholds.readyAngle}°</strong></span>
            <span className="rounded-xl bg-white/5 p-3">زاویهٔ هدف <strong dir="ltr" className="mt-1 block w-fit text-base text-sky-300">{rule.thresholds.fullRom}°</strong></span>
          </div>
        </div>
      )}
    </div>
  );
}
