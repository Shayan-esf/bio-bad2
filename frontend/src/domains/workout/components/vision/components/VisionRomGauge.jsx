/**
 * frontend/src/domains/workout/components/vision/components/VisionRomGauge.jsx
 * High-contrast, distance-readable vertical Range-of-Motion (ROM) meter overlaid on
 * the camera viewfinder so the athlete sees in real time how far to push/lower and
 * when they hit the green target zone to reverse the rep.
 */

const TARGET_ZONE_PCT = 80;
const RETURN_ZONE_PCT = 28;

export default function VisionRomGauge({ romPct = 0, state = 'IDLE', hasFault = false, poseVisible = false, isTimed = false }) {
  const clamped = poseVisible ? Math.max(0, Math.min(100, Math.round(romPct || 0))) : 0;
  if (isTimed) {
    const holding = poseVisible && state === 'HOLDING';
    const paused = poseVisible && state === 'PAUSED';
    return (
      <div
        data-testid="vision-rom-gauge"
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-[42%] z-10 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/50 px-2 py-2.5 shadow-xl backdrop-blur-xl"
      >
        <span dir="ltr" className={`text-xs font-black tabular-nums ${holding ? 'text-emerald-300' : paused ? 'text-amber-300' : 'text-white'}`}>
          {`${clamped}%`}
        </span>
        <div className="relative h-36 w-3.5 overflow-hidden rounded-full bg-white/10">
          <div
            className={`absolute inset-x-0 bottom-0 rounded-full transition-[height,background-color] duration-150 ${
              holding ? 'bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.75)]' : paused ? 'bg-amber-400' : 'bg-sky-400'
            }`}
            style={{ height: `${clamped}%` }}
          />
        </div>
        <span className={`max-w-14 truncate text-[10px] font-bold ${holding ? 'text-emerald-300' : paused ? 'text-amber-300' : 'text-slate-300'}`}>
          {holding ? 'ثابت ✓' : paused ? 'اصلاح' : 'آماده'}
        </span>
      </div>
    );
  }

  const hitTarget = poseVisible && (clamped >= TARGET_ZONE_PCT || state === 'INFLECTION');
  const isReturning = poseVisible && state === 'CONCENTRIC';
  const hitReturn = isReturning && clamped <= RETURN_ZONE_PCT;
  const isRejected = state === 'REJECTED';

  const barColor = isRejected
    ? 'bg-rose-500'
    : hasFault
      ? 'bg-amber-400'
      : hitTarget
        ? 'bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.75)]'
        : isReturning
          ? 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.55)]'
          : 'bg-sky-400';

  const statusText = !poseVisible
    ? 'آماده'
    : isRejected
      ? 'مغایرت'
      : hitTarget
        ? 'برگرد ↓'
        : hitReturn
          ? 'ثبت ✓'
          : isReturning
            ? 'پایین ↓'
            : state === 'ECCENTRIC'
              ? 'بالا ↑'
              : 'شروع';

  const showBottomZone = poseVisible && (state === 'INFLECTION' || state === 'CONCENTRIC');
  const showTopZone = !showBottomZone;
  // The goal flag always tells the athlete where the next target is: up first, then back down.
  const goalLabel = showBottomZone ? (hitReturn ? 'ثبت ✓' : 'تا پایین') : 'تا اینجا';
  const goalArrow = showBottomZone ? '▼' : '▲';
  const goalTone = !poseVisible
    ? 'text-slate-400'
    : hitTarget || hitReturn
      ? 'text-emerald-300'
      : showBottomZone
        ? 'text-cyan-300'
        : 'text-emerald-300/90';

  return (
    <div
      data-testid="vision-rom-gauge"
      aria-hidden="true"
      className="pointer-events-none absolute end-3 top-[42%] z-10 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/50 px-2 py-2.5 shadow-xl backdrop-blur-xl"
    >
      {showTopZone && (
        <span data-testid="vision-rom-goal" className={`flex flex-col items-center text-[10px] font-black leading-tight ${goalTone}`}>
          <span aria-hidden="true">{goalArrow}</span>
          <span>{goalLabel}</span>
        </span>
      )}

      <div className="relative h-36 w-3.5 overflow-hidden rounded-full bg-white/10">
        {/* Top peak target zone (80%..100%) — shown only until peak is reached */}
        {showTopZone && (
          <div
            data-testid="vision-rom-top-zone"
            className="absolute inset-x-0 top-0 border-b-2 border-dashed border-emerald-300/80 bg-emerald-400/20 transition-colors"
            style={{ height: `${100 - TARGET_ZONE_PCT}%` }}
          />
        )}

        {/* Bottom return target zone (0%..28%) — shown only after peak is reached */}
        {showBottomZone && (
          <div
            data-testid="vision-rom-bottom-zone"
            className="absolute inset-x-0 bottom-0 border-t-2 border-dashed border-cyan-300 bg-cyan-400/35 transition-colors"
            style={{ height: `${RETURN_ZONE_PCT}%` }}
          />
        )}

        {/* Live reactive fill rising from bottom */}
        <div
          className={`absolute inset-x-0 bottom-0 rounded-full transition-[height,background-color] duration-75 ${barColor}`}
          style={{ height: `${clamped}%` }}
        />
      </div>

      {showBottomZone && (
        <span data-testid="vision-rom-goal" className={`flex flex-col items-center text-[10px] font-black leading-tight ${goalTone}`}>
          <span>{goalLabel}</span>
          <span aria-hidden="true">{goalArrow}</span>
        </span>
      )}

      <span
        dir="ltr"
        className={`text-xs font-black tabular-nums ${
          hitTarget ? 'text-emerald-300' : isReturning ? 'text-cyan-300' : isRejected ? 'text-rose-300' : 'text-white'
        }`}
      >
        {`${clamped}%`}
      </span>
      <span
        className={`max-w-14 truncate text-[10px] font-bold ${
          hitTarget ? 'text-emerald-300' : isReturning ? 'text-cyan-300' : isRejected ? 'text-rose-300' : 'text-slate-300'
        }`}
      >
        {statusText}
      </span>
    </div>
  );
}
