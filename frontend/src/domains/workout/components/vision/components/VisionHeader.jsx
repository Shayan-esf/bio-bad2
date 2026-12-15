import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';

const action = 'grid size-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-slate-200 transition-colors hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-sky-400 aria-pressed:border-sky-400/50 aria-pressed:bg-sky-400/15 aria-pressed:text-sky-300';

export default function VisionHeader({
  titleId, exerciseName, sets, currentSet,
  showGuide, feedbackMode, canTrack, isTracking,
  onToggleGuide, onToggleVoice, onClose, recording, overlayOnly,
}) {
  return (
    <header className="shrink-0 bg-slate-950/95 px-3.5 pb-2 pt-[calc(0.55rem_+_var(--sat,0px))]">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="truncate text-[15px] font-black leading-tight text-white sm:text-base">
              {exerciseName}
            </h2>
            {canTrack && (
              <span className="shrink-0 rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-bold tabular-nums text-slate-300">
                {overlayOnly ? 'عضلات' : `ست ${currentSet + 1} از ${sets.length}`}
              </span>
            )}
            {canTrack && isTracking && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                فعال
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {canTrack && <>
            <button type="button" disabled={recording && !showGuide} className={action + ' disabled:opacity-40'} aria-label={t('راهنمای حرکت')} aria-pressed={showGuide} onClick={onToggleGuide}>
              <Icon name="info" size={16} />
            </button>
            <button type="button" className={action} aria-label={`حالت صدا: ${{ quiet: 'کم‌حرف', coach: 'مربی', mute: 'بی‌صدا' }[feedbackMode]}`} title={`حالت صدا: ${{ quiet: 'کم‌حرف', coach: 'مربی', mute: 'بی‌صدا' }[feedbackMode]}`} aria-pressed={feedbackMode === 'coach'} onClick={onToggleVoice}>
              <Icon name={feedbackMode !== 'mute' ? 'volume2' : 'volumeX'} size={16} />
            </button>
          </>}
          <button type="button" className={action} aria-label={t('بستن')} onClick={onClose}>
            <Icon name="xmark" size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
