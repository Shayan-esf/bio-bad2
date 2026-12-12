import { useUI } from '@store/ui/useUI.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { ShareWorkoutImage } from '@domains/workout/sheets/detail-sheets.jsx'

const ui = () => useUI.getState()

/* Celebratory CTA Action Buttons (Done + Share Image) */
export function FinishActions({ close, w, isFa }) {
  const challenge = w.challenge
  return (
    <div className="finish-bottom-action">
      <div className="finish-actions-row">
        <Button
          variant="primary"
          icon="check"
          onClick={() => closeThenNav(close, challenge ? '/thirty-day-challenges' : '/home', challenge ? { state: { challengeRunId: challenge.runId } } : undefined)}
          className="finish-hero-done-btn"
        >
          {challenge ? (isFa ? 'بازگشت به چالش' : 'Back to challenge') : (isFa ? 'بازگشت به امروز' : 'Back to Today')}
        </Button>
        <button
          type="button"
          className="btn tinted finish-share-btn"
          onClick={() => ui().openSheet(c2 => <ShareWorkoutImage w={w} nameOf={entry => exerciseNameFor(exOr(entry.id)) || entry.n || entry.id} close={c2} />)}
          title={isFa ? 'اشتراک‌گذاری خلاصه تمرین' : t('Share as image')}
        >
          <Icon name="share" />
          <span>{isFa ? 'اشتراک' : t('Share')}</span>
        </button>
      </div>
    </div>
  )
}
