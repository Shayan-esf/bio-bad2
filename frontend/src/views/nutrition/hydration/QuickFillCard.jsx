import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextField, Button } from '@shared/ui/controls.jsx'
import { QUICK_WATER_SIZES } from '@domains/nutrition/lib/hydration/hydration-model.js'

// The 1-tap fill grid plus the custom-ml entry. The amount typed here belongs to this card only;
// a successful log — from a quick tap or from the custom input — collapses it back to the grid.
export function QuickFillCard({ hyd, isFa, onAddWater, onUndo }) {
  const [customAmount, setCustomAmount] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)

  const add = (amount, type) => {
    const val = Number(amount)
    if (!val || val <= 0) return
    onAddWater(val, type)
    setCustomAmount('')
    setShowCustomInput(false)
  }

  return (
    <div className="card" style={{ padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
            {isFa ? 'ثبت سریع نوشیدن آب' : 'Quick Log Water'}
          </h3>
          <div className="muted small" style={{ marginTop: 2 }}>
            {isFa ? 'یک لمس برای افزودن حجم مصرف‌شده' : 'Tap to add logged amount'}
          </div>
        </div>

        {hyd.logs.length > 0 && (
          <button
            type="button"
            onClick={onUndo}
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              borderRadius: 'var(--r-sm)',
              padding: '4px 10px',
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--label)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Icon name="arrowPath" style={{ fontSize: 12 }} />
            <span>{isFa ? 'لغو آخرین ثبت' : 'Undo last'}</span>
          </button>
        )}
      </div>

      {/* 4 Standard Size Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
        {QUICK_WATER_SIZES.map(sz => (
          <button
            key={sz.id}
            type="button"
            onClick={() => add(sz.ml, sz.id)}
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              borderRadius: 'var(--r-card)',
              padding: '12px 6px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              transition: 'transform 0.1s ease',
            }}
            onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.95)' }}
            onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'color-mix(in srgb, var(--blue) 15%, transparent)',
                color: 'var(--blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
              }}
            >
              <Icon name={sz.icon === 'bottle' ? 'drop' : sz.icon} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
              +{toPersianDigits(sz.ml)}
            </span>
            <span className="muted small" style={{ fontSize: 10 }}>
              {isFa ? sz.labelFa : sz.labelEn}
            </span>
          </button>
        ))}
      </div>

      {/* Custom ml Input Toggle */}
      {!showCustomInput ? (
        <button
          type="button"
          onClick={() => setShowCustomInput(true)}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: 'var(--r-sm)',
            background: 'transparent',
            border: '1px dashed var(--sep)',
            color: 'var(--label-muted)',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="plus" />
          <span>{isFa ? 'ورود مقدار دلخواه دیگر (میلی‌لیتر)' : 'Enter custom amount (ml)'}</span>
        </button>
      ) : (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <TextField
            type="number"
            placeholder={isFa ? 'مثلاً ۳۵۰' : 'e.g. 350'}
            value={customAmount}
            onChange={e => setCustomAmount(e.target.value)}
            style={{ flex: 1 }}
            autoFocus
          />
          <Button
            variant="primary"
            onClick={() => add(customAmount, 'custom')}
            disabled={!Number(customAmount) || Number(customAmount) <= 0}
          >
            {isFa ? 'افزودن' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={() => setShowCustomInput(false)}>
            {isFa ? 'انصراف' : 'Cancel'}
          </Button>
        </div>
      )}
    </div>
  )
}
