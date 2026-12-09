import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export function FinishFeelCard({ isFa, FEEL_ITEMS, feel, selectFeel }) {
  return (
    <section className="workout-recap-card finish-feel-card">
      <header className="workout-recap-heading">
        <h3>{isFa ? 'حست از تمرین' : t('Workout Feel')}</h3>
        <span className="small muted" role="status">{feel ? (isFa ? 'ثبت شد' : 'Saved') : t('Optional')}</span>
      </header>
      <div className="finish-feel-grid">
        {FEEL_ITEMS.map(item => {
          const active = feel === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`finish-feel-btn ${active ? 'active' : ''}`}
              onClick={() => selectFeel(item.id)}
              aria-pressed={active}
            >
              <Icon name={item.icon} />
              <span className="finish-feel-label">{item.label}</span>
              {active && <Icon name="check" className="finish-feel-check" />}
            </button>
          )
        })}
      </div>
    </section>
  )
}
