import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { DEFAULT_CAFFEINE_DRINKS } from '../../../nutrition/lib/caffeine/caffeine.js'

export default function CaffeineDrinkPicker({ isFa, selectedDrinkId, handleSelectDrink }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 8, display: 'block' }}>
        {t("Popular Drinks & Supplements")}
      </label>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
          gap: 8,
        }}
      >
        {DEFAULT_CAFFEINE_DRINKS.map(drink => {
          const active = drink.id === selectedDrinkId
          const isPreWorkout = drink.kind === 'pre_workout'
          return (
            <button
              key={drink.id}
              type="button"
              onClick={() => handleSelectDrink(drink)}
              style={{
                padding: '8px 10px',
                borderRadius: 12,
                border: active
                  ? '1.5px solid #A77450'
                  : '1px solid var(--sep)',
                background: active
                  ? 'rgba(167, 116, 80, 0.12)'
                  : isPreWorkout
                    ? 'rgba(217, 119, 6, 0.05)'
                    : 'var(--surface-2)',
                textAlign: 'right',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: active ? 800 : 600,
                    color: active ? '#A77450' : 'var(--label)',
                  }}
                >
                  {drink.name}
                </span>
                <Icon
                  name={isPreWorkout ? 'dumbbell' : drink.kind === 'tea' ? 'cup' : 'coffee'}
                  style={{ fontSize: 14, color: active ? '#A77450' : 'var(--label-3)' }}
                />
              </div>
              <span style={{ fontSize: 10, color: 'var(--label-2)' }}>
                {toPersianDigits(drink.mg)} mg · {drink.serving}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}