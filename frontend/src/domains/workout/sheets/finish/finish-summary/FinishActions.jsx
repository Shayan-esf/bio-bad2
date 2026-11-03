import { useUI } from '@store/ui/useUI.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { ShareWorkoutImage } from '@domains/workout/sheets/detail-sheets.jsx'

const ui = () => useUI.getState()

/* Celebratory CTA Action Buttons (Done + Share Image) */
export function FinishActions({ close, w, isFa }) {
  return (
    <div className="finish-bottom-action">
      <div className="finish-actions-row">
        <Button
          variant="primary"
          icon="check"
          onClick={() => closeThenNav(close, '/home')}
          className="finish-hero-done-btn"
        >
          {t('Nice!')}
        </Button>
        <button
          type="button"
          className="btn tinted finish-share-btn"
          onClick={() => ui().openSheet(c2 => <ShareWorkoutImage w={w} nameOf={exerciseNameFor} close={c2} />)}
          title={isFa ? 'اشتراک‌گذاری خلاصه تمرین' : t('Share as image')}
        >
          <Icon name="share" />
          <span>{isFa ? 'اشتراک‌گذاری' : t('Share')}</span>
        </button>
      </div>
    </div>
  )
}
