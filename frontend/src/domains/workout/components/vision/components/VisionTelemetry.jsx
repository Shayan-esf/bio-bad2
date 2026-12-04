import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import { TILE } from '../lib/vision-chrome.js';

export default function VisionTelemetry({
  phaseMeta, phaseLabel, poseData, targetReps, repPct, repFlash, angleLabel, onManualComplete,
}) {
  const { repCount, romPct, currentAngle, poseVisible } = poseData;
  return (
    <footer className="shrink-0 px-4 pb-[calc(0.75rem_+_var(--sab,0px))] pt-1.5">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-slate-200">
        <span className={`size-1.5 rounded-full ${phaseMeta.dot}`} />{phaseLabel}
      </span>
      {targetReps > 0 && <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" role="progressbar"
        aria-label={t('پیشرفت ست')} aria-valuenow={repPct}>
        <div className="h-full rounded-full bg-sky-400 transition-[width]" style={{ width: `${repPct}%` }} />
      </div>}
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        <div className={TILE}>
          <span className="text-[11px] font-semibold text-slate-300">تکرار</span>
          <div dir="ltr" className="flex items-baseline gap-1 tabular-nums">
            <strong className={`text-2xl leading-none ${repFlash === 'partial' ? 'text-amber-300' : 'text-sky-300'}`}>{repCount}</strong>
            {targetReps > 0 && <span className="text-xs text-slate-400">/ {targetReps}</span>}
          </div>
        </div>
        <div className={TILE}>
          <span className="text-[11px] font-semibold text-slate-300">دامنه حرکت</span>
          <strong dir="ltr" className="text-2xl leading-none tabular-nums text-slate-100">{poseVisible ? `${romPct}%` : '—'}</strong>
        </div>
        <div className={TILE}>
          <span className="text-[11px] font-semibold text-slate-300">{angleLabel}</span>
          <strong dir="ltr" className="text-2xl leading-none tabular-nums text-slate-100">{poseVisible && currentAngle != null ? `${currentAngle}°` : '—'}</strong>
        </div>
      </div>
      <button type="button" onClick={onManualComplete} disabled={!repCount}
        className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-400 text-sm font-bold text-slate-950 hover:bg-sky-300 disabled:bg-white/10 disabled:text-slate-400">
        <Icon name="check" size={16} />
        {repCount ? t('ثبت ست ({0} تکرار)', repCount) : t('ثبت ست')}
      </button>
    </footer>
  );
}
