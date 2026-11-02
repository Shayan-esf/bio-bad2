import Icon from '@shared/ui/Icon.jsx';
import { Button } from '@shared/ui/controls.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import PoseCanvas from '../PoseCanvas.jsx';

export default function VisionViewfinder({
  videoRef,
  facingMode,
  poseData,
  rule,
  activeJoints,
  focus,
  isModelLoading,
  error,
  isCameraActive,
  onRetryCamera,
  showGuide,
  onOpenGuide,
  onCloseGuide,
  exerciseName,
  repFlash,
  latestCue,
}) {
  return (
    // ── Viewport ──
    <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
      <video
        ref={videoRef}
        className={`w-full h-full object-cover${facingMode === 'user' ? ' [transform:scaleX(-1)]' : ''}`}
        playsInline muted autoPlay
      />
      <PoseCanvas
        landmarks={poseData.landmarks}
        currentAngle={poseData.currentAngle}
        targetAngle={rule?.thresholds?.fullRom || null}
        activeJoints={activeJoints}
        focus={focus}
        mirrored={facingMode === 'user'}
        hasFault={poseData.activeFaults.length > 0}
        videoRef={videoRef}
      />

      {/* Viewfinder corners — a frame that says "the camera is measuring this" */}
      <div className="pointer-events-none absolute inset-3 z-10">
        <span className="absolute start-0 top-0 w-6 h-6 rounded-ss-lg border-s-2 border-t-2 border-white/45" />
        <span className="absolute end-0 top-0 w-6 h-6 rounded-se-lg border-e-2 border-t-2 border-white/45" />
        <span className="absolute start-0 bottom-0 w-6 h-6 rounded-es-lg border-s-2 border-b-2 border-white/45" />
        <span className="absolute end-0 bottom-0 w-6 h-6 rounded-ee-lg border-e-2 border-b-2 border-white/45" />
      </div>

      {/* Rep feedback ring: the whole frame confirms the rep, no need to read the HUD */}
      <div className={`pointer-events-none absolute inset-0 z-10 transition-[box-shadow] duration-300 ${
        repFlash === 'full' ? 'shadow-[inset_0_0_0_3px_rgba(16,185,129,0.7)]'
          : repFlash === 'partial' ? 'shadow-[inset_0_0_0_3px_rgba(245,158,11,0.7)]'
          : 'shadow-[inset_0_0_0_0_rgba(0,0,0,0)]'
      }`} />

      {/* Vignette so the telemetry band never fights the video for contrast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 z-[5]
        bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

      {/* Loading overlay */}
      {isModelLoading && (
        <div className="absolute inset-0 bg-black/[0.78] backdrop-blur-sm flex flex-col items-center justify-center gap-3.5 text-slate-200 text-sm text-center px-6 z-30">
          <span className="w-10 h-10 rounded-full border-[3px] border-white/10 border-t-sky-400 animate-spin" />
          <span>{t('در حال راه‌اندازی مدل هوش مصنوعی بینایی...')}</span>
          <span className="text-[11.5px] text-slate-400 max-w-[260px] leading-relaxed">
            🔒 مدل روی دستگاه شما اجرا می‌شود — هیچ تصویری به سرور ارسال نمی‌شود
          </span>
        </div>
      )}

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 bg-red-950/88 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-white text-sm px-6 text-center z-30">
          <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/[0.12] text-red-300
            border border-white/[0.14]">
            <Icon name="warning" size={22} />
          </span>
          <span className="max-w-[300px] leading-relaxed">{error}</span>
          <Button size="sm" onClick={onRetryCamera}>{t('تلاش مجدد')}</Button>
        </div>
      )}

      {/* Program-constrained validation: Type Mismatch alert banner */}
      {(poseData.patternMismatch || poseData.state === 'REJECTED') && (
        <div className="absolute top-3 left-3 right-3 z-30 rounded-2xl p-3
          bg-rose-600/95 text-white shadow-xl shadow-rose-950/40 border border-white/20
          flex items-center gap-3">
          <span className="grid place-items-center w-8 h-8 rounded-xl bg-white/20 shrink-0">
            <Icon name="warning" size={18} />
          </span>
          <div className="flex flex-col min-w-0">
            <span className="text-[12px] font-black leading-tight">مغایرت حرکت با برنامه!</span>
            <span className="text-[11px] text-white/90 leading-tight">
              لطفاً حرکت <strong>{exerciseName || 'برنامه‌ریزی‌شده'}</strong> را اجرا کنید. شمارش متوقف شد.
            </span>
          </div>
        </div>
      )}

      {/* Biomechanical Structure Guide Overlay */}
      {showGuide && (
        <div className="absolute inset-4 z-40 rounded-2xl p-4 overflow-y-auto
          bg-slate-950/92 backdrop-blur-md text-white border border-white/15 shadow-2xl animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="grid place-items-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400">
                <Icon name="sparkles" size={16} />
              </span>
              <h3 className="text-[14px] font-black">ساختار بیومکانیک حرکت</h3>
            </div>
            <button type="button" onClick={onCloseGuide}
              className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20">
              <Icon name="xmark" size={14} />
            </button>
          </div>

          <div className="mt-3 space-y-2.5 text-[12px] leading-relaxed">
            <div className="rounded-xl bg-white/[0.05] p-2.5">
              <span className="text-[10.5px] font-bold text-sky-400 block mb-1">مفاصل درگیر اصلی:</span>
              <p className="text-slate-200">
                {(rule?.patternSignature?.primaryJoints || [rule?.primaryJoint || 'مفصل اصلی']).join(' ، ')}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.05] p-2.5">
              <span className="text-[10.5px] font-bold text-emerald-400 block mb-1">زاویه شروع و دامنه کامل:</span>
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>حالت شروع: {rule?.thresholds?.readyAngle || 165}°</span>
                <span>عمق کامل (ROM 100%): {rule?.thresholds?.fullRom || 85}°</span>
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.05] p-2.5">
              <span className="text-[10.5px] font-bold text-amber-400 block mb-1">مفاصل ممنوعه (تشخیص مغایرت):</span>
              <p className="text-slate-300 text-[11.5px]">
                {(rule?.patternSignature?.forbiddenDominantJoints || []).join(' ، ') || 'ندارد'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Weak Detection / Amplitude Guidance Banner */}
      {!isModelLoading && !error && isCameraActive && poseData.poseVisible && poseData.patternValidation?.detectionQuality === 'WEAK_DETECTION' && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl px-3 py-2
          bg-sky-500/90 text-white shadow-lg backdrop-blur-sm border border-white/20
          flex items-center justify-between text-[11.5px] font-bold">
          <span>نوسان کم یا تشخیص ضعیف — دامنه حرکت را عمیق‌تر کنید</span>
          <button
            type="button"
            onClick={onOpenGuide}
            className="px-2 py-0.5 rounded-lg bg-white/20 text-[10.5px] hover:bg-white/30"
          >
            راهنما
          </button>
        </div>
      )}

      {/* Clean High-ROM Indicator */}
      {!isModelLoading && !error && isCameraActive && poseData.patternValidation?.detectionQuality === 'CLEAN_HIGH_ROM' && (
        <div className="absolute top-14 left-3 z-20 rounded-full px-2.5 py-1
          bg-emerald-500/85 text-white text-[10px] font-black shadow-md flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          دامنه و فرم استاندارد ✓
        </div>
      )}

      {/* Framing hint: the joints this movement is measured from are out of frame, so
          nothing can be counted no matter how many reps are performed. */}
      {!isModelLoading && !error && isCameraActive && poseData.poseVisible === false && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl px-3 py-2 text-center
          text-[12px] font-bold leading-relaxed
          bg-amber-400/95 text-amber-950 shadow-lg shadow-amber-500/20">
          {focus === 'trunk'
            ? 'برای شمارش، از سر تا لگن باید توی کادر باشه'
            : 'زانو/آرنج و مفصل‌های اطراف باید توی کادر باشن'}
        </div>
      )}

      {/* Cue pill */}
      {latestCue && (
        <div className={`absolute top-4 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full text-[12.5px] font-black
          backdrop-blur-md z-20 whitespace-nowrap shadow-lg
          animate-[fadeDown_0.22s_ease-out]
          ${latestCue.type === 'success' ? 'bg-emerald-500/90 text-white shadow-emerald-500/30' :
            latestCue.type === 'warning' ? 'bg-amber-400/92 text-amber-950 shadow-amber-500/25' :
            'bg-red-500/92 text-white shadow-red-500/35'}`}>
          {latestCue.text}
        </div>
      )}
    </div>
  );
}
