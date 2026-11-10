import { fmtDate } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ConfettiCanvas } from '../celebration.jsx'

export function FinishTopBar({ close, onWheel }) {
  if (!close) return null
  return (
    <div className="finish-topbar" onWheel={onWheel}>
      <button
        type="button"
        className="finish-modal-close-btn"
        onClick={() => closeThenNav(close, '/home')}
        aria-label={t('Close')}
      >
        <Icon name="xmark" />
      </button>
    </div>
  )
}

// Emoji used to double the trophy above and the Icon set everywhere else; the badge now takes
// its colour from what actually happened in the session.
function heroBadge({ prCount, vol, doneSets }) {
  if (prCount > 0) {
    return { tone: 'pr', icon: 'trophy', fa: 'جلسه رکوردشکن!', en: 'PR Breaker Session!' }
  }
  if (vol > 3000) {
    return { tone: 'load', icon: 'bolt', fa: 'توان و بار فوق‌العاده', en: 'High Training Load' }
  }
  if (doneSets > 0) {
    return { tone: 'saved', icon: 'checkCircle', fa: 'تمرین ثبت و ذخیره شد', en: 'Session Saved' }
  }
  return { tone: 'plain', icon: 'sparkles', fa: 'جلسه به پایان رسید', en: 'Workout Complete' }
}

export function FinishHero({ isFa, w, prCount, doneSets, durationStr }) {
  const badge = heroBadge({ prCount, vol: w.vol, doneSets })
  return (
    <div className="finish-hero-section">
      <ConfettiCanvas />
      <div className={`finish-trophy-squircle ${prCount > 0 ? 'pr-burst' : ''}`}>
        <Icon name={prCount > 0 ? 'trophy' : (w.entries?.length ? 'dumbbell' : 'sparkles')} />
      </div>
      <div className={`finish-hero-badge ${badge.tone}`}>
        <Icon name={badge.icon} style={{ fontSize: 11 }} />
        <span>{isFa ? badge.fa : badge.en}</span>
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
  )
}
