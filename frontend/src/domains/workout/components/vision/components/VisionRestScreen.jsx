import VisionSetReview from './VisionSetReview.jsx';
import Icon from '@shared/ui/Icon.jsx';
import { t, useLang } from '@shared/lib/i18n/i18n.js';
import { fmtNum } from '@shared/lib/i18n/format.js';
import { CARD, OVERLAY } from '../lib/vision-chrome.js';

export default function VisionRestScreen({
  children,
  restGradId,
  currentSet,
  nextSet,
  totalSets,
  targetReps,
  restSec,
  restRemaining,
  lastSummary, onCorrectReps,
  onSkipRest,
  onExit,
}) {
  useLang();
  const pct = restSec > 0 ? Math.round((restRemaining / restSec) * 100) : 0;
  const circumference = 2 * Math.PI * 54;
  return (
    <div className={OVERLAY}>
      <div className={CARD}>
        {/* Ambient light, so the card reads as glass over the app rather than a slab */}
        <div className="pointer-events-none absolute -top-24 -right-16 w-52 h-52 rounded-full bg-sky-400/25 dark:bg-sky-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-52 h-52 rounded-full bg-emerald-400/20 dark:bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col items-center gap-5">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold
            bg-emerald-500/15 text-emerald-300">
            <Icon name="checkCircle" size={13} />
            {t('Set {0} of {1} logged', currentSet + 1, totalSets)}
          </span>

          <div className="text-center">
            <h2 className="text-[22px] font-black tracking-tight">{t('Rest')}</h2>
            <p className="mt-0.5 text-[12.5px] text-slate-300">
              {t('Next set {0} of {1}', nextSet + 1, totalSets)} · {targetReps ? t('Target {0} reps', targetReps) : t('Free reps')}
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
                className="stroke-white/10" strokeWidth="9" />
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
              <span className="text-[44px] font-black leading-none tabular-nums">{fmtNum(restRemaining)}</span>
              <span className="mt-1 text-[11px] font-semibold text-slate-300">{t('seconds')}</span>
            </div>
          </div>

          {/* Last set summary */}
          <VisionSetReview summary={lastSummary} onCorrectReps={onCorrectReps} />
          {children}

          <div className="flex w-full gap-2.5">
            <button
              onClick={onSkipRest}
              className="flex-1 h-12 rounded-2xl text-white text-[14px] font-black
                bg-gradient-to-l from-sky-600 via-sky-500 to-cyan-400
                shadow-lg shadow-sky-500/25 hover:brightness-105 active:scale-[0.99] transition
                inline-flex items-center justify-center gap-2"
            >
              {t('Save & start next set')}
              <Icon name="arrowLeft" size={17} className="ltr:rotate-180" />
            </button>
            <button
              onClick={onExit}
              className="h-12 rounded-2xl px-4 text-[13px] font-bold transition
                bg-white/10 text-slate-200 hover:bg-white/15"
            >
              {t('Save & exit')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
