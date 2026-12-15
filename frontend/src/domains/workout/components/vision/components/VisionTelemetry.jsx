import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import VisionTempoWave from './VisionTempoWave.jsx';

const GLASS_TILE = 'flex flex-col items-center justify-center gap-0.5 rounded-2xl border border-white/15 bg-slate-950/45 py-2 shadow-lg backdrop-blur-xl';

export default function VisionTelemetry({
  poseData, targetReps, repFlash, angleLabel, activeSide = null, isTimed = false, onManualComplete,
}) {
  const {
    repCount, holdSec = 0, isHolding = false, currentAngle, poseVisible,
  } = poseData;
  const displayCount = isTimed ? holdSec : repCount;
  const repReached = targetReps > 0 && displayCount >= targetReps;

  return (
    <footer className="w-full px-3 pb-[max(0.75rem,var(--sab,0px))] pt-0.5">
      {activeSide && (
        <div className="mb-2 flex items-center justify-center">
          <span className="inline-flex items-center rounded-full border border-sky-300/35 bg-slate-950/55 px-3 py-0.5 text-[11px] font-bold text-sky-200 backdrop-blur-md">
            {activeSide === 'L' ? 'سمت چپ' : 'سمت راست'}
          </span>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <div className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl border py-2 shadow-lg backdrop-blur-xl transition-colors ${
          repFlash === 'full' || repReached
            ? 'border-emerald-300/50 bg-emerald-950/50'
            : repFlash === 'partial'
              ? 'border-amber-300/50 bg-amber-950/50'
              : 'border-sky-300/30 bg-slate-950/50'
        }`}>
          <span className="text-[10.5px] font-semibold text-slate-200/85">{isTimed ? 'زمان (ثانیه)' : 'تکرار'}</span>
          <div dir="ltr" className="flex items-baseline gap-1 tabular-nums">
            <strong className={`text-[26px] font-black leading-none ${
              repFlash === 'partial' ? 'text-amber-300' : repReached ? 'text-emerald-300' : 'text-sky-300'
            }`}>{displayCount}</strong>
            {targetReps > 0 && <span className="text-xs font-bold text-slate-300/80">/ {targetReps}</span>}
          </div>
        </div>
        {isTimed ? (
          <>
            <div className={GLASS_TILE}>
              <span className="text-[10.5px] font-semibold text-slate-200/80">وضعیت فرم</span>
              <strong dir="ltr" className={`text-xl font-black leading-none tabular-nums ${isHolding ? 'text-emerald-300' : 'text-amber-300'}`}>
                {!poseVisible ? '—' : (isHolding ? 'صحیح' : 'اصلاح')}
              </strong>
            </div>
            <div className={GLASS_TILE}>
              <span className="text-[10.5px] font-semibold text-slate-200/80">{angleLabel}</span>
              <strong dir="ltr" className="text-xl font-black leading-none tabular-nums text-white">
                {poseVisible && currentAngle != null ? `${currentAngle}°` : '—'}
              </strong>
            </div>
          </>
        ) : (
          <VisionTempoWave poseData={poseData} />
        )}
      </div>
      <button
        type="button"
        onClick={onManualComplete}
        disabled={!displayCount}
        className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-sky-300/40 bg-linear-to-l from-sky-500/90 to-cyan-400/90 text-sm font-black text-slate-950 shadow-lg shadow-sky-500/25 backdrop-blur-md transition hover:brightness-105 active:scale-[0.99] disabled:border-white/15 disabled:bg-none disabled:bg-slate-950/45 disabled:text-slate-300/60 disabled:shadow-none"
      >
        <Icon name="check" size={16} />
        {displayCount ? (isTimed ? t('ثبت ست ({0} ثانیه)', displayCount) : t('ثبت ست ({0} تکرار)', displayCount)) : t('ثبت ست')}
      </button>
    </footer>
  );
}
