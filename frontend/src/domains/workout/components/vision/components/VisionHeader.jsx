import Icon from '@shared/ui/Icon.jsx';
import { t } from '@shared/lib/i18n/i18n.js';

const action = 'grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400 aria-pressed:border-sky-400/40 aria-pressed:text-sky-300';

export default function VisionHeader({
  titleId, exerciseName, sets, currentSet, showGuide, feedbackMode, canTrack, isTracking,
  onToggleGuide, onToggleVoice, onToggleCamera, onClose,
}) {
  return (
    <header className="shrink-0 border-b border-white/10 bg-linear-to-b from-slate-900 to-slate-950 px-4 pb-3 pt-[calc(0.75rem_+_var(--sat,0px))]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-sky-500/15 text-sky-300">
            <Icon name="camera" size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-sky-300">{t('مربی تصویری بیوپاد')}</p>
            <h2 id={titleId} className="truncate text-base font-black leading-snug text-white sm:text-lg">{exerciseName}</h2>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {canTrack && <>
            <button type="button" className={action} aria-label={t('راهنمای حرکت')} aria-pressed={showGuide} onClick={onToggleGuide}>
              <Icon name="info" size={17} />
            </button>
            <button type="button" className={action} aria-label={`حالت صدا: ${{ quiet: 'کم‌حرف', coach: 'مربی', mute: 'بی‌صدا' }[feedbackMode]}`} title={`حالت صدا: ${{ quiet: 'کم‌حرف', coach: 'مربی', mute: 'بی‌صدا' }[feedbackMode]}`} aria-pressed={feedbackMode === 'coach'} onClick={onToggleVoice}>
              <Icon name={feedbackMode !== 'mute' ? 'volume2' : 'volumeX'} size={17} />
            </button>
            <button type="button" className={action} aria-label={t('تعویض دوربین')} onClick={onToggleCamera}>
              <Icon name="swap" size={17} />
            </button>
          </>}
          <button type="button" className={action} aria-label={t('بستن')} onClick={onClose}>
            <Icon name="xmark" size={18} />
          </button>
        </div>
      </div>
      {canTrack && (
        <div className="mt-3 flex items-center gap-3">
          <span className="shrink-0 text-xs font-bold tabular-nums text-slate-300">ست {currentSet + 1} از {sets.length}</span>
          <div className="flex flex-1 gap-1" aria-hidden="true">
            {sets.map((set, index) => <span key={index} className={`h-1 flex-1 rounded-full ${set.done ? 'bg-emerald-400/75' : index === currentSet ? 'bg-sky-400' : 'bg-white/10'}`} />)}
          </div>
          {isTracking && <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" /> ردیابی فعال
          </span>}
        </div>
      )}
    </header>
  );
}
