import { useStore } from '@store/core/useStore.js'
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ExerciseViewToggle({ className = '' }) {
  const cards = useStore(s => s.S.exerciseView === 'cards')
  const update = useStore(s => s.update)
  return (
    <button
      type="button"
      className={`iconbtn ex-view-btn ${cards ? 'on' : ''} ${className}`}
      aria-label={t('Cards')}
      aria-pressed={cards}
      onClick={() => update(s => { s.exerciseView = cards ? 'list' : 'cards' })}
    >
      <Icon name="grid" />
    </button>
  )
}
