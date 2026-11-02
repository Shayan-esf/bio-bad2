import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import { TILE } from '../lib/vision-chrome.js';

export default function VisionTelemetry({
  phaseMeta,
  phaseLabel,
  poseData,
  targetReps,
  repPct,
  repFlash,
  romGradId,
  angleLabel,
  onManualComplete,
}) {
  return (
    <>
      {/* ── Telemetry ── */}
      <footer className="relative flex flex-col items-stretch px-4 pb-2.5 pt-2.5
        bg-white dark:bg-slate-900/[0.97] border-t border-black/[0.06] dark:border-white/[0.08]">

        {/* Phase + set progress */}
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1
            text-[11px] font-bold transition-colors duration-200 ${phaseMeta.chip}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${phaseMeta.dot} animate-pulse`} />
            {phaseLabel}
          </span>
          <span className="text-[10.5px] font-bold tabular-nums text-slate-400 dark:text-slate-500">
            {poseData.repCount} / {targetReps}
          </span>
        </div>

        {/* Rep progress toward the target */}
        <div className="mt-2 h-1.5 rounded-full overflow-hidden bg-slate-900/[0.06] dark:bg-white/[0.08]">
          <div className="h-full rounded-full transition-[width] duration-300 ease-out
            bg-gradient-to-l from-sky-500 via-sky-400 to-cyan-300"
            style={{ width: `${repPct}%` }} />
        </div>

        {/* Stats */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {/* Rep counter */}
          <div className={TILE}>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              <Icon name="repeat" size={11} />
              تکرار
            </span>
            <div className={`flex items-baseline gap-0.5 ${repFlash === 'full' ? 'animate-[repFlashFull_0.55s_ease-out]' :
              repFlash === 'partial' ? 'animate-[repFlashPartial_0.55s_ease-out]' : ''}`}>
              <strong className="text-[34px] font-black leading-none tabular-nums
                bg-gradient-to-b from-sky-500 to-cyan-400 bg-clip-text text-transparent
                dark:from-sky-300 dark:to-cyan-200">
                {poseData.repCount}
              </strong>
              <span className="text-[13px] font-bold text-slate-400 dark:text-slate-500">/{targetReps}</span>
            </div>
          </div>

          {/* ROM gauge */}
          <div className={TILE}>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">دامنه حرکت</span>
            <svg viewBox="0 0 36 36" className="w-[52px] h-[52px] -my-0.5 drop-shadow-[0_0_8px_rgba(16,185,129,0.35)]">
              <defs>
                <linearGradient id={romGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
              <path className="fill-none stroke-slate-900/[0.08] dark:stroke-white/10 [stroke-width:3.6]"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path
                className="fill-none [stroke-width:4] [stroke-linecap:round] transition-[stroke-dasharray] duration-100"
                stroke={`url(#${romGradId})`}
                strokeDasharray={`${poseData.romPct}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <text x="18" y="20.6" textAnchor="middle"
                className="fill-slate-900 dark:fill-white font-sans text-[9px] font-black">
                {poseData.romPct}%
              </text>
            </svg>
          </div>

          {/* Angle / trunk tilt */}
          <div className={TILE}>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              <Icon name="gauge" size={11} />
              {angleLabel}
            </span>
            <strong className="text-[27px] font-black leading-none tabular-nums text-emerald-600 dark:text-emerald-400">
              {poseData.currentAngle}°
            </strong>
            <span className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">{poseData.fps} FPS</span>
          </div>
        </div>
      </footer>

      {/* ── Action bar ── */}
      <div className="px-4 pt-2 pb-[calc(0.85rem_+_var(--sab,0px))]
        bg-white dark:bg-slate-950 border-t border-black/[0.06] dark:border-white/[0.06]">
        <button
          onClick={onManualComplete}
          className="group relative w-full h-12 rounded-2xl text-white text-[14px] font-black
            bg-gradient-to-l from-sky-600 via-sky-500 to-cyan-400
            shadow-lg shadow-sky-500/25 hover:brightness-105 active:scale-[0.99] transition
            inline-flex items-center justify-center gap-2 overflow-hidden"
        >
          {/* Sheen sweep, once per hover — not per frame */}
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent
            group-hover:translate-x-full transition-transform duration-700" />
          <span className="relative grid place-items-center w-6 h-6 rounded-full bg-white/20">
            <Icon name="check" size={14} />
          </span>
          <span className="relative">{t('ثبت ست ({0} تکرار)', poseData.repCount)}</span>
        </button>
      </div>
    </>
  );
}
