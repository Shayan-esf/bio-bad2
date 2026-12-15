import { useId } from 'react';

const W = 220;
const PLAYHEAD_X = 166;
const WAVE_TOP = 6;
const WAVE_BOTTOM = 54;
const WAVE_H = WAVE_BOTTOM - WAVE_TOP;
const TARGET_ZONE_Y = WAVE_BOTTOM - 0.8 * WAVE_H; // 80-100% ROM target zone
const MAX_POINTS = 56;
const IDEAL_CYCLE = 44; // ~3.2s ideal rep cycle

// Ideal up-and-down tempo guide wave: smooth rise -> brief peak squeeze -> slow controlled lower.
function buildGhostPath(phaseOffset = 0) {
  const pts = [];
  for (let x = 0; x <= W; x += 2) {
    const shifted = (((x + phaseOffset) % IDEAL_CYCLE) + IDEAL_CYCLE) % IDEAL_CYCLE;
    const u = shifted / IDEAL_CYCLE;
    let level = 0;
    if (u < 0.28) {
      const p = u / 0.28;
      level = 0.5 - 0.5 * Math.cos(Math.PI * p);
    } else if (u < 0.40) {
      level = 1;
    } else if (u < 0.94) {
      const p = (u - 0.40) / 0.54;
      level = 0.5 + 0.5 * Math.cos(Math.PI * p);
    }
    const y = WAVE_BOTTOM - level * WAVE_H;
    pts.push(`${x === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const PACE_META = {
  fast_drop: {
    label: 'آروم‌تر پایین بیار!',
    badge: 'text-rose-200',
    dot: 'bg-rose-400 animate-pulse',
    card: 'border-rose-400/60 bg-rose-950/45 shadow-[0_0_18px_rgba(244,63,94,0.22)]',
    stroke: '#fb7185',
  },
  fast_lift: {
    label: 'پرتابی نزن · آروم‌تر',
    badge: 'text-amber-200',
    dot: 'bg-amber-400 animate-pulse',
    card: 'border-amber-400/55 bg-amber-950/35',
    stroke: '#fbbf24',
  },
  short_rom: {
    label: 'کم رفتی · تا بالا ببر',
    badge: 'text-amber-200',
    dot: 'bg-amber-400',
    card: 'border-amber-400/45 bg-amber-950/30',
    stroke: '#fbbf24',
  },
  squeeze: {
    label: 'عالی! مکث کوتاه',
    badge: 'text-emerald-200',
    dot: 'bg-emerald-400',
    card: 'border-emerald-400/55 bg-emerald-950/40 shadow-[0_0_16px_rgba(52,211,153,0.22)]',
    stroke: '#34d399',
  },
  lowering: {
    label: 'پایین · کنترل‌شده ✓',
    badge: 'text-emerald-200',
    dot: 'bg-emerald-400',
    card: 'border-emerald-400/40 bg-slate-950/50',
    stroke: '#34d399',
  },
  lifting: {
    label: 'بالا ببر ▲',
    badge: 'text-cyan-200',
    dot: 'bg-cyan-400',
    card: 'border-sky-300/35 bg-slate-950/50',
    stroke: '#22d3ee',
  },
  slowing: {
    label: 'افت سرعت · فرم رو نگه دار',
    badge: 'text-amber-200',
    dot: 'bg-amber-400',
    card: 'border-amber-400/45 bg-amber-950/30',
    stroke: '#fbbf24',
  },
  paused: {
    label: 'مکث وسط ست · حفظ شد',
    badge: 'text-sky-200',
    dot: 'bg-sky-400 animate-pulse',
    card: 'border-sky-400/45 bg-sky-950/40',
    stroke: '#38bdf8',
  },
  idle: {
    label: 'با موج سبز هماهنگ شو',
    badge: 'text-slate-200',
    dot: 'bg-slate-400',
    card: 'border-white/15 bg-slate-950/50',
    stroke: '#22d3ee',
  },
};

function countCleanStreak(repQualities) {
  if (!Array.isArray(repQualities) || !repQualities.length) return 0;
  let streak = 0;
  for (let i = repQualities.length - 1; i >= 0; i--) {
    if (repQualities[i] === 'perfect') streak++;
    else break;
  }
  return streak;
}

export default function VisionTempoWave({ poseData }) {
  const gradId = useId();
  const {
    poseVisible = false,
    romPct = 0,
    speedMps = 0,
    paceStatus = 'idle',
    phaseElapsedSec = 0,
    idealLowerSec = 2.0,
    waveSamples = [],
    lastRep = null,
    isPaused = false,
    pauseSec = 0,
    repQualities = [],
  } = poseData || {};

  const samples = Array.isArray(waveSamples) ? waveSamples : [];
  const isFastLift = paceStatus === 'lifting' && Number(speedMps || 0) > 1.05;
  const isShortRom = paceStatus === 'idle' && lastRep && lastRep.isFullRom === false;
  const effectiveStatus = isPaused
    ? 'paused'
    : paceStatus === 'fast_drop'
      ? 'fast_drop'
      : isFastLift
        ? 'fast_lift'
        : (paceStatus === 'idle' && lastRep?.isFastReturn)
          ? 'fast_drop'
          : (paceStatus === 'idle' && lastRep?.isSlowing)
            ? 'slowing'
            : isShortRom
              ? 'short_rom'
              : paceStatus;

  const meta = PACE_META[effectiveStatus] || PACE_META.idle;
  const statusLabel = !poseVisible
    ? 'در کادر بایست'
    : effectiveStatus === 'paused'
      ? `مکث وسط ست · ${pauseSec}ث`
      : meta.label;

  const streak = countCleanStreak(repQualities);
  const inTargetZone = poseVisible && romPct >= 80;
  const isLoweringActive = poseVisible && (effectiveStatus === 'lowering' || effectiveStatus === 'fast_drop') && phaseElapsedSec > 0;

  const stepX = PLAYHEAD_X / Math.max(1, MAX_POINTS - 1);
  const offsetX = PLAYHEAD_X - Math.max(0, samples.length - 1) * stepX;

  const coords = samples.map((s, idx) => ({
    x: offsetX + idx * stepX,
    y: WAVE_BOTTOM - (Math.min(100, Math.max(0, s.rom ?? 0)) / 100) * WAVE_H,
    dir: s.dir || 'hold',
    speed: s.speed ?? 0,
    fast: Boolean(s.fast),
  }));

  const linePath = coords.length > 1
    ? coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    : '';
  const areaPath = coords.length > 1
    ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${WAVE_BOTTOM} L${coords[0].x.toFixed(1)},${WAVE_BOTTOM} Z`
    : '';

  const headY = coords.length
    ? coords[coords.length - 1].y
    : WAVE_BOTTOM - (Math.min(100, Math.max(0, romPct)) / 100) * WAVE_H;
  const headX = coords.length ? coords[coords.length - 1].x : PLAYHEAD_X;
  const ghostPath = buildGhostPath(samples.length * stepX);
  const activeStroke = inTargetZone ? '#34d399' : meta.stroke;

  if (!poseVisible) {
    return (
      <div
        data-testid="vision-tempo-wave"
        data-pace="waiting"
        className="col-span-2 flex min-h-[74px] flex-col items-center justify-center gap-1 rounded-2xl border border-white/15 bg-slate-950/50 px-3 py-2 text-center shadow-lg backdrop-blur-xl"
      >
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-black text-slate-200">
          <span className="size-2 rounded-full bg-sky-400 animate-pulse" />
          {'در کادر بایست'}
        </span>
        <span className="text-[10.5px] leading-snug text-slate-400">بعد از تشخیص بدن، با موج سبز هماهنگ شو</span>
      </div>
    );
  }

  return (
    <div
      data-testid="vision-tempo-wave"
      data-pace={effectiveStatus}
      className={`col-span-2 flex flex-col justify-between overflow-hidden rounded-2xl border px-2.5 py-1.5 shadow-lg backdrop-blur-xl transition-all duration-200 ${meta.card}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 truncate text-[11.5px] font-black leading-tight ${meta.badge}`}>
          <span className={`size-2 shrink-0 rounded-full ${meta.dot}`} />
          <span className="truncate">{statusLabel}</span>
        </span>
        {isLoweringActive ? (
          <span
            dir="ltr"
            data-testid="vision-phase-timer"
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black tabular-nums ${
              effectiveStatus === 'fast_drop'
                ? 'border-rose-300/40 bg-rose-500/20 text-rose-200'
                : 'border-emerald-300/40 bg-emerald-500/20 text-emerald-200'
            }`}
          >
            ↓ {phaseElapsedSec.toFixed(1)}/{idealLowerSec.toFixed(1)}s
          </span>
        ) : streak >= 2 && (
          <span
            data-testid="vision-streak-badge"
            className="shrink-0 rounded-full border border-emerald-300/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black tabular-nums text-emerald-200"
          >
            {streak}× عالی
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${WAVE_BOTTOM + 4}`}
        className="mt-1 h-[54px] w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={activeStroke} stopOpacity="0.38" />
            <stop offset="100%" stopColor={activeStroke} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Top green target zone (peak ROM) */}
        <rect
          x="0"
          y={WAVE_TOP}
          width={W}
          height={TARGET_ZONE_Y - WAVE_TOP}
          rx="3"
          fill={inTargetZone ? 'rgba(52,211,153,0.28)' : 'rgba(52,211,153,0.10)'}
        />
        <line
          x1="0"
          y1={TARGET_ZONE_Y}
          x2={W}
          y2={TARGET_ZONE_Y}
          stroke={inTargetZone ? 'rgba(52,211,153,0.75)' : 'rgba(52,211,153,0.28)'}
          strokeWidth={inTargetZone ? '1.2' : '0.8'}
          strokeDasharray="3 3"
        />
        <line x1="0" y1={WAVE_BOTTOM} x2={W} y2={WAVE_BOTTOM} stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />

        {/* Ideal up-and-down pacer curve */}
        <path
          d={ghostPath}
          fill="none"
          stroke="rgba(226,232,240,0.28)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* User's live up-and-down wave */}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={activeStroke}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Highlight fast-drop or overspeed segments directly on the wave */}
        {coords.map((p, i) => {
          if (i === 0) return null;
          const prev = coords[i - 1];
          if (p.fast) {
            return (
              <line
                key={i}
                x1={prev.x}
                y1={prev.y}
                x2={p.x}
                y2={p.y}
                stroke="#fb7185"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            );
          }
          if (p.dir === 'up' && p.speed > 1.05) {
            return (
              <line
                key={i}
                x1={prev.x}
                y1={prev.y}
                x2={p.x}
                y2={p.y}
                stroke="#fbbf24"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          }
          return null;
        })}

        {/* Vertical playhead */}
        <line
          x1={PLAYHEAD_X}
          y1={WAVE_TOP - 2}
          x2={PLAYHEAD_X}
          y2={WAVE_BOTTOM + 2}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.2"
        />

        {/* Live glowing wave cursor */}
        {poseVisible && (
          <>
            <circle
              cx={headX}
              cy={headY}
              r="7.5"
              fill={effectiveStatus === 'fast_drop' ? 'rgba(251,113,133,0.32)' : inTargetZone ? 'rgba(52,211,153,0.32)' : 'rgba(34,211,238,0.25)'}
            />
            <circle
              data-testid="vision-pace-puck"
              cx={headX}
              cy={headY}
              r="4.2"
              fill={activeStroke}
              stroke="#020617"
              strokeWidth="1.5"
            />
          </>
        )}
      </svg>
    </div>
  );
}
