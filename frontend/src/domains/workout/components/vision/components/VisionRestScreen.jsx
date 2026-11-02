import Icon from '@shared/ui/Icon.jsx';
import { CARD, OVERLAY } from '../lib/vision-chrome.js';

export default function VisionRestScreen({
  restGradId,
  currentSet,
  totalSets,
  targetReps,
  restSec,
  restRemaining,
  lastSummary,
  onSkipRest,
  onExit,
}) {
  const pct = Math.round((restRemaining / restSec) * 100);
  const circumference = 2 * Math.PI * 54;
  return (
    <div className={OVERLAY}>
      <div className={CARD} role="dialog" aria-modal="true">
        {/* Ambient light, so the card reads as glass over the app rather than a slab */}
        <div className="pointer-events-none absolute -top-24 -right-16 w-52 h-52 rounded-full bg-sky-400/25 dark:bg-sky-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-52 h-52 rounded-full bg-emerald-400/20 dark:bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col items-center gap-5">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold
            bg-emerald-500/[0.12] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Icon name="checkCircle" size={13} />
            ست {currentSet + 1} از {totalSets} ثبت شد
          </span>

          <div className="text-center">
            <h2 className="text-[22px] font-black tracking-tight">استراحت</h2>
            <p className="mt-0.5 text-[12.5px] text-slate-500 dark:text-slate-400">
              ست بعدی: {currentSet + 2} از {totalSets} · هدف {targetReps} تکرار
            </p>
          </div>

          {/* Circular countdown */}
          <div className="relative flex items-center justify-center">
            <svg width="132" height="132" className="-rotate-90 drop-shadow-[0_0_18px_rgba(56,189,248,0.30)]">
              <defs>
                <linearGradient id={restGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
              <circle cx="66" cy="66" r="54" fill="none"
                className="stroke-slate-900/[0.07] dark:stroke-white/[0.08]" strokeWidth="9" />
              <circle
                cx="66" cy="66" r="54"
                fill="none"
                stroke={`url(#${restGradId})`}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - pct / 100)}
                style={{ transition: 'stroke-dashoffset 0.9s linear' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-[44px] font-black leading-none tabular-nums">{restRemaining}</span>
              <span className="mt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">ثانیه</span>
            </div>
          </div>

          {/* Last set summary */}
          {lastSummary && (
            <div className="grid w-full grid-cols-2 gap-2">
              <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2 text-center">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">تکرار</div>
                <div className="text-[19px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
                  {lastSummary.completedReps}
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-black/[0.04] dark:bg-white/[0.04] dark:border-white/[0.06] px-3 py-2 text-center">
                <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">دامنه حرکت</div>
                <div className="text-[19px] font-black tabular-nums text-sky-600 dark:text-sky-400">
                  {lastSummary.averageRomPct}%
                </div>
              </div>
            </div>
          )}

          <div className="flex w-full gap-2.5">
            <button
              onClick={onSkipRest}
              className="flex-1 h-12 rounded-2xl text-white text-[14px] font-black
                bg-gradient-to-l from-sky-600 via-sky-500 to-cyan-400
                shadow-lg shadow-sky-500/25 hover:brightness-105 active:scale-[0.99] transition
                inline-flex items-center justify-center gap-2"
            >
              شروع ست بعدی
              <Icon name="arrowLeft" size={17} />
            </button>
            <button
              onClick={onExit}
              className="h-12 rounded-2xl px-4 text-[13px] font-bold transition
                bg-black/[0.05] text-slate-600 hover:bg-black/[0.08]
                dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.14]"
            >
              خروج
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
