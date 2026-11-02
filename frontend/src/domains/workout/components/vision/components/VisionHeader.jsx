import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';
import { ICON_BTN } from '../lib/vision-chrome.js';

export default function VisionHeader({
  exerciseName,
  rule,
  showGuide,
  onToggleGuide,
  voiceEnabled,
  onToggleVoice,
  onToggleCamera,
  onClose,
  currentSet,
  totalSets,
}) {
  return (
    <>
      {/* ── Header ── */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-4
        pt-[calc(0.7rem_+_var(--sat,0px))] pb-2.5
        bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl
        border-b border-black/[0.06] dark:border-white/[0.07]">

        <div className="flex items-center gap-2.5 min-w-0">
          {/* Emblem: one saturated element, everything else stays quiet */}
          <div className="relative shrink-0 grid place-items-center w-10 h-10 rounded-2xl text-white
            bg-gradient-to-br from-sky-500 via-sky-500 to-cyan-400
            shadow-lg shadow-sky-500/30">
            <Icon name="sparkles" size={20} />
            <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 rounded-full bg-emerald-400
              ring-2 ring-white dark:ring-slate-900" />
          </div>

          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[9.5px] font-black uppercase tracking-[0.12em]
              text-sky-600 dark:text-sky-400">
              AI Vision Coach
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.12] px-1.5 py-px
                text-[8.5px] font-bold tracking-normal text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                LIVE
              </span>
            </span>
            <h2 className="text-[15.5px] font-black leading-tight text-slate-900 dark:text-white truncate">
              {exerciseName || rule?.name || t('تمرین فعال')}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={onToggleGuide}
            aria-label="راهنمای ساختار حرکت"
            title="ساختار بیومکانیک و زوایای هدف"
            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-all hover:scale-105
              ${showGuide
                ? 'bg-sky-500 text-white border-sky-600 shadow-md shadow-sky-500/25'
                : 'bg-black/[0.04] border-black/[0.07] text-slate-600 hover:bg-black/[0.07] dark:bg-white/[0.06] dark:border-white/[0.1] dark:text-slate-200'}`}>
            <Icon name="info" />
          </button>
          <button type="button" onClick={onToggleVoice}
            aria-label={voiceEnabled ? t('قطع صدا') : t('پخش صدا')}
            aria-pressed={voiceEnabled}
            className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-all hover:scale-105
              ${voiceEnabled
                ? 'bg-black/[0.04] border-black/[0.07] text-slate-600 hover:bg-black/[0.07] dark:bg-white/[0.06] dark:border-white/[0.1] dark:text-slate-200 dark:hover:bg-white/[0.12]'
                : 'bg-red-500/10 border-red-500/25 text-red-500 dark:bg-red-500/[0.12] dark:text-red-400'}`}>
            <Icon name={voiceEnabled ? 'volume2' : 'volumeX'} />
          </button>
          <button type="button" onClick={onToggleCamera} aria-label={t('تعویض دوربین')}
            className={ICON_BTN}>
            <Icon name="swap" />
          </button>
          <button type="button" aria-label={t('بستن')}
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500
              flex items-center justify-center cursor-pointer hover:bg-red-500/20 hover:scale-105 transition-all
              dark:bg-red-500/[0.15] dark:border-red-500/[0.28] dark:text-red-400 dark:hover:bg-red-500/25">
            <Icon name="xmark" />
          </button>
        </div>
      </header>

      {/* Set progress rail: which set of the block is running, readable at a glance */}
      <div className="relative z-10 flex items-center gap-1.5 px-4 py-1.5
        bg-white dark:bg-slate-900/80 border-b border-black/[0.05] dark:border-white/[0.06]">
        {Array.from({ length: totalSets }, (_, i) => (
          <span key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < currentSet ? 'bg-emerald-500'
                : i === currentSet ? 'bg-gradient-to-l from-sky-500 to-cyan-400'
                : 'bg-slate-900/[0.08] dark:bg-white/10'
            }`} />
        ))}
        <span className="ms-1 shrink-0 text-[10.5px] font-bold tabular-nums text-slate-500 dark:text-slate-400">
          ست {currentSet + 1}/{totalSets}
        </span>
      </div>
    </>
  );
}
