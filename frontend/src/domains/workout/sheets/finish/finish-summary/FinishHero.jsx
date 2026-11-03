import { fmtDate } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ConfettiCanvas } from '../celebration.jsx'

export function FinishHero({ close, isFa, w, prCount, doneSets, durationStr }) {
  return <>
    {close && (
      <button
        type="button"
        className="finish-modal-close-btn"
        onClick={() => closeThenNav(close, '/home')}
        aria-label={t('Close')}
      >
        <Icon name="xmark" />
      </button>
    )}

    {/* BioPad Celebration Hero Header with Confetti */}
    <div className="finish-hero-section">
      <ConfettiCanvas />
      <div className={`finish-trophy-squircle ${prCount > 0 ? 'pr-burst' : ''}`}>
        <Icon name={prCount > 0 ? 'trophy' : (w.entries?.length ? 'dumbbell' : 'sparkles')} />
      </div>
      <div className="finish-hero-badge">
        {prCount > 0
          ? (isFa ? '🏆 جلسه رکوردشکن!' : '🏆 PR Breaker Session!')
          : w.vol > 3000
            ? (isFa ? '⚡ توان و بار فوق‌العاده' : '⚡ High Training Load')
            : doneSets > 0
              ? (isFa ? '✨ تمرین ثبت و ذخیره شد' : '✨ Session Saved')
              : (isFa ? 'جلسه به پایان رسید' : 'Workout Complete')}
      </div>
      <h2 className="finish-hero-title">{w.name || t('Workout complete!')}</h2>
      <div className="finish-hero-meta">
        <span className="finish-meta-chip">
          <Icon name="calendar" style={{ fontSize: 12, opacity: 0.7 }} />
          <span>{fmtDate(w.d, true)}</span>
        </span>
        {durationStr !== '—' && (
          <span className="finish-meta-chip">
            <Icon name="clock" style={{ fontSize: 12, opacity: 0.7 }} />
            <span>{isFa ? toPersianDigits(durationStr) : durationStr}</span>
          </span>
        )}
        {w.entries?.length > 0 && (
          <span className="finish-meta-chip">
            <Icon name="layers" style={{ fontSize: 12, opacity: 0.7 }} />
            <span>{isFa ? `${toPersianDigits(w.entries.length)} حرکت` : `${w.entries.length} exercises`}</span>
          </span>
        )}
      </div>
    </div>
  </>
}
