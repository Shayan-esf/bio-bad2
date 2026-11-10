import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export function FinishFeelCard({ isFa, FEEL_ITEMS, feel, selectFeel }) {
  return (
    <div className="finish-card finish-feel-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini peach">
          <Icon name="bolt" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{isFa ? 'کیفیت و احساس تمرین' : t('Workout Feel')}</div>
          <div className="finish-card-sub">
            {isFa ? 'بازخورد بدنی بعد از اتمام جلسه' : 'How was your intensity and energy today?'}
          </div>
        </div>
      </div>
      <div className="finish-feel-grid">
        {FEEL_ITEMS.map(item => {
          const active = feel === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`finish-feel-btn ${item.tone} ${active ? 'active' : ''}`}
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
    </div>
  )
}
