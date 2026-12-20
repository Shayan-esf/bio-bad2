import Icon from '@shared/ui/Icon.jsx';
import { t, useLang } from '@shared/lib/i18n/i18n.js';

const action = 'grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-slate-200 transition-colors hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-sky-400 aria-pressed:border-sky-400/50 aria-pressed:bg-sky-400/15 aria-pressed:text-sky-300';

export default function VisionHeader({
  titleId, exerciseName, sets, currentSet,
  showGuide, feedbackMode, canTrack,
  onToggleGuide, onToggleVoice, onClose, recording, overlayOnly,
}) {
  useLang();
  const modeLabel = {
    quiet: t('Quiet'),
    coach: t('Coach'),
    mute: t('Muted'),
  }[feedbackMode] || t('Quiet');
  const voiceAria = t('Sound mode: {0}', modeLabel);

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
                {overlayOnly ? t('Muscles') : t('Set {0} of {1}', currentSet + 1, sets.length)}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {canTrack && <>
            <button type="button" disabled={recording && !showGuide} className={action + ' disabled:opacity-40'} aria-label={t('Exercise guide')} aria-pressed={showGuide} onClick={onToggleGuide}>
              <Icon name="info" size={16} />
            </button>
            <button type="button" className={action} aria-label={voiceAria} title={voiceAria} aria-pressed={feedbackMode === 'coach'} onClick={onToggleVoice}>
              <Icon name={feedbackMode !== 'mute' ? 'volume2' : 'volumeX'} size={16} />
            </button>
          </>}
          <button type="button" className={action} aria-label={t('Close')} onClick={onClose}>
            <Icon name="xmark" size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
