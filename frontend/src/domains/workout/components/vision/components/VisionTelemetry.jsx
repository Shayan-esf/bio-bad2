import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import { TILE } from '../lib/vision-chrome.js';

export default function VisionTelemetry({
  phaseMeta, phaseLabel, poseData, targetReps, repPct, repFlash, angleLabel, activeSide = null, isTimed = false, onManualComplete,
}) {
  const { repCount, holdSec = 0, isHolding = false, romPct, currentAngle, poseVisible } = poseData;
  const displayCount = isTimed ? holdSec : repCount;
  const pct = isTimed ? romPct : repPct;
  return (
    <footer className="shrink-0 px-4 pb-[calc(0.75rem_+_var(--sab,0px))] pt-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-slate-200">
          <span className={`size-1.5 rounded-full ${phaseMeta.dot}`} />{phaseLabel}
        </span>
        {activeSide && (
          <span className="inline-flex items-center rounded-full bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-300">
            {activeSide === 'L' ? 'سمت چپ' : 'سمت راست'}
          </span>
        )}
      </div>
      {targetReps > 0 && <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" role="progressbar"
        aria-label={t('پیشرفت ست')} aria-valuenow={pct}>
        <div className="h-full rounded-full bg-sky-400 transition-[width]" style={{ width: `${pct}%` }} />
      </div>}
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        <div className={TILE}>
          <span className="text-[11px] font-semibold text-slate-300">{isTimed ? 'زمان (ثانیه)' : 'تکرار'}</span>
          <div dir="ltr" className="flex items-baseline gap-1 tabular-nums">
            <strong className={`text-2xl leading-none ${repFlash === 'partial' ? 'text-amber-300' : 'text-sky-300'}`}>{displayCount}</strong>
            {targetReps > 0 && <span className="text-xs text-slate-400">/ {targetReps}</span>}
          </div>
        </div>
        <div className={TILE}>
          <span className="text-[11px] font-semibold text-slate-300">{isTimed ? 'وضعیت فرم' : 'دامنه حرکت'}</span>
          <strong dir="ltr" className={`text-2xl leading-none tabular-nums ${isTimed ? (isHolding ? 'text-emerald-300' : 'text-amber-300') : 'text-slate-100'}`}>
            {!poseVisible ? '—' : isTimed ? (isHolding ? 'صحیح' : 'اصلاح') : `${romPct}%`}
          </strong>
        </div>
        <div className={TILE}>
          <span className="text-[11px] font-semibold text-slate-300">{angleLabel}</span>
          <strong dir="ltr" className="text-2xl leading-none tabular-nums text-slate-100">{poseVisible && currentAngle != null ? `${currentAngle}°` : '—'}</strong>
        </div>
      </div>
      <button type="button" onClick={onManualComplete} disabled={!displayCount}
        className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-400 text-sm font-bold text-slate-950 hover:bg-sky-300 disabled:bg-white/10 disabled:text-slate-400">
        <Icon name="check" size={16} />
        {displayCount ? (isTimed ? t('ثبت ست ({0} ثانیه)', displayCount) : t('ثبت ست ({0} تکرار)', displayCount)) : t('ثبت ست')}
      </button>
    </footer>
  );
}
