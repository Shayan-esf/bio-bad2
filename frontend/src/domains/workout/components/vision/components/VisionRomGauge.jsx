/**
 * frontend/src/domains/workout/components/vision/components/VisionRomGauge.jsx
 * High-contrast, distance-readable vertical Range-of-Motion (ROM) meter overlaid on
 * the camera viewfinder so the athlete sees in real time how far to push/lower and
 * when they hit the green target zone to reverse the rep.
 */

import { t, useLang } from '@shared/lib/i18n/i18n.js';

export default function VisionRomGauge({ romPct = 0, state = 'IDLE', hasFault = false, poseVisible = false, isTimed = false }) {
  useLang();
  const clamped = poseVisible ? Math.max(0, Math.min(100, Math.round(romPct || 0))) : 0;
  if (isTimed) {
    const holding = poseVisible && state === 'HOLDING';
    const paused = poseVisible && state === 'PAUSED';
    return (
      <div
        data-testid="vision-rom-gauge"
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-[54%] z-10 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/50 px-2 py-2.5 shadow-xl backdrop-blur-xl"
      >
        <span dir="ltr" className={`text-xs font-black tabular-nums ${holding ? 'text-emerald-300' : paused ? 'text-amber-300' : 'text-white'}`}>
          {`${clamped}%`}
        </span>
        <div className="relative h-[clamp(54px,16dvh,144px)] w-3.5 overflow-hidden rounded-full bg-white/10">
          <div
            className={`absolute inset-x-0 bottom-0 rounded-full transition-[height,background-color] duration-150 ${
              holding ? 'bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.75)]' : paused ? 'bg-amber-400' : 'bg-sky-400'
            }`}
            style={{ height: `${clamped}%` }}
          />
        </div>
        <span className={`max-w-14 truncate text-[10px] font-bold ${holding ? 'text-emerald-300' : paused ? 'text-amber-300' : 'text-slate-300'}`}>
          {holding ? t('Holding ✓') : paused ? t('Adjust') : t('Ready')}
        </span>
      </div>
    );
  }

  const hitTarget = poseVisible && (state === 'INFLECTION' || clamped >= 80);
  const barColor = hasFault || state === 'REJECTED' ? 'bg-amber-400' : hitTarget ? 'bg-emerald-400' : 'bg-sky-400';

  return (
    <div
      data-testid="vision-rom-gauge"
      aria-hidden="true"
      className="pointer-events-none absolute end-3 top-[54%] z-10 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/50 px-2 py-2.5 shadow-xl backdrop-blur-xl"
    >
      <span className="text-[11px] font-bold text-slate-200">{t('ROM')}</span>
      <div className="relative h-[clamp(54px,16dvh,144px)] w-3 rounded-full bg-white/15">
        <div className="relative size-full overflow-hidden rounded-full">
          {/* Live reactive fill rising from bottom */}
          <div
            className={`absolute inset-x-0 bottom-0 rounded-full transition-[height,background-color] duration-75 ${barColor}`}
            style={{ height: `${clamped}%` }}
          />
        </div>
        {/* 80% acceptance threshold marker */}
        <span
          data-testid="vision-rom-threshold"
          className={`absolute -inset-x-1 bottom-[80%] h-0.5 rounded-full transition-colors ${hitTarget ? 'bg-emerald-300 shadow-[0_0_6px_rgba(110,231,183,0.9)]' : 'bg-white/80'}`}
        />
      </div>

      <span dir="ltr" className={`text-xs font-black tabular-nums ${hitTarget ? 'text-emerald-300' : 'text-white'}`}>
        {`${clamped}%`}
      </span>
      <span dir="ltr" className="text-[9px] font-bold text-slate-300/80">
        80%+
      </span>
    </div>
  );
}
