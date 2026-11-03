import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CaffeineAmountFields({
  isFa,
  selectedDrinkId,
  customName,
  setCustomName,
  mgPerServing,
  setMgPerServing,
  servings,
  setServings,
}) {
  return (
    <>
      {/* Custom Name if Custom */}
      {selectedDrinkId === 'custom' && (
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
            {isFa ? 'نام نوشیدنی یا مکمل' : 'Item Name'}
          </label>
          <input
            type="text"
            value={customName}
            onChange={e => setCustomName(e.target.value)}
            placeholder={isFa ? 'مثال: قرص کافئین ۲۰۰ یا نوشابه زیرو' : 'e.g. Caffeine pill 200mg'}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>
      )}

      {/* Dosage & Servings Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        {/* Milligrams per serving */}
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
            {isFa ? 'میزان کافئین هر وعده (mg)' : 'Caffeine per Serving (mg)'}
          </label>
          <input
            type="number"
            min="0"
            max="1000"
            value={mgPerServing}
            onChange={e => setMgPerServing(Math.max(0, Number(e.target.value)))}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 14,
              fontWeight: 700,
              outline: 'none',
            }}
          />
        </div>

        {/* Servings Stepper */}
        <div>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
            {isFa ? 'تعداد وعده / شات' : 'Servings / Shots'}
          </label>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              borderRadius: 12,
              height: 42,
            }}
          >
            <button
              type="button"
              onClick={() => setServings(Math.max(0.5, servings - 0.5))}
              style={{
                width: 36,
                height: '100%',
                background: 'transparent',
                border: 'none',
                color: 'var(--label)',
                fontSize: 18,
                cursor: 'pointer',
              }}
            >
              -
            </button>
            <div style={{ flex: 1, textAlign: 'center', fontWeight: 800, fontSize: 14 }}>
              {toPersianDigits(servings)}
            </div>
            <button
              type="button"
              onClick={() => setServings(servings + 0.5)}
              style={{
                width: 36,
                height: '100%',
                background: 'transparent',
                border: 'none',
                color: 'var(--label)',
                fontSize: 18,
                cursor: 'pointer',
              }}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </>
  )
}