/**
 * frontend/src/domains/workout/components/vision/components/VisionRomGauge.jsx
 * High-contrast, distance-readable vertical Range-of-Motion (ROM) meter overlaid on
 * the camera viewfinder so the athlete sees in real time how far to push/lower and
 * when they hit the green target zone to reverse the rep.
 */

const TARGET_ZONE_PCT = 82;

export default function VisionRomGauge({ romPct = 0, state = 'IDLE', hasFault = false, poseVisible = false }) {
  const clamped = poseVisible ? Math.max(0, Math.min(100, Math.round(romPct || 0))) : 0;
  const hitTarget = poseVisible && (clamped >= TARGET_ZONE_PCT || state === 'INFLECTION');
  const isRejected = state === 'REJECTED';

  const barColor = isRejected
    ? 'bg-rose-500'
    : hasFault
      ? 'bg-amber-400'
      : hitTarget
        ? 'bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.75)]'
        : state === 'CONCENTRIC'
          ? 'bg-teal-400'
          : 'bg-sky-400';

  const statusText = !poseVisible
    ? '—'
    : isRejected
      ? 'مغایرت'
      : hitTarget
        ? 'برگرد'
        : state === 'ECCENTRIC'
          ? 'بیشتر'
          : state === 'CONCENTRIC'
            ? 'بازگشت'
            : 'شروع';

  return (
    <div
      data-testid="vision-rom-gauge"
      aria-hidden="true"
      className="pointer-events-none absolute end-3 top-1/2 z-10 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/75 px-2 py-2.5 backdrop-blur-sm"
    >
      <span
        dir="ltr"
        className={`text-xs font-black tabular-nums ${hitTarget ? 'text-emerald-300' : isRejected ? 'text-rose-300' : 'text-white'}`}
      >
        {poseVisible ? `${clamped}%` : '—'}
      </span>

      <div className="relative h-36 w-3.5 overflow-hidden rounded-full bg-white/10">
        {/* Green target zone band (82%..100%) */}
        <div
          className={`absolute inset-x-0 top-0 border-b border-dashed transition-colors ${
            hitTarget ? 'border-emerald-300 bg-emerald-400/35' : 'border-emerald-300/70 bg-emerald-400/15'
          }`}
          style={{ height: `${100 - TARGET_ZONE_PCT}%` }}
        />

        {/* Live reactive fill rising from bottom */}
        <div
          className={`absolute inset-x-0 bottom-0 rounded-full transition-[height,background-color] duration-75 ${barColor}`}
          style={{ height: `${clamped}%` }}
        />
      </div>

      <span
        className={`max-w-12 truncate text-[10px] font-bold ${
          hitTarget ? 'text-emerald-300' : isRejected ? 'text-rose-300' : 'text-slate-300'
        }`}
      >
        {statusText}
      </span>
    </div>
  );
}
