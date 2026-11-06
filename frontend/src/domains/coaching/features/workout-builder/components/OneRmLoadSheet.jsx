import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

const PRESETS = [65, 70, 75, 80, 85, 90]

export function oneRmLoadKg(baseOneRm, pct) {
  return Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
}

export default function OneRmLoadSheet({ calc, onApply, close }) {
  const baseOneRm = Number(calc?.baseOneRm) || 0

  return (
    <SheetShell
      title="بار هدف از روی درصد ۱RM"
      subtitle={calc?.exName}
      icon="dumbbell"
      onClose={close}
    >
      <div className="orm-base">
        <span className="orm-base__label">پایه ۱RM تخمینی این حرکت</span>
        <span className="orm-base__value">{toPersianDigits(baseOneRm)} کیلوگرم</span>
      </div>

      <div className="orm-grid">
        {PRESETS.map(pct => {
          const kg = oneRmLoadKg(baseOneRm, pct)
          return (
            <button
              key={pct}
              type="button"
              onClick={() => {
                onApply(pct, kg)
                close()
              }}
              className="orm-option"
            >
              <span className="orm-option__pct">{toPersianDigits(pct)}٪</span>
              <span className="orm-option__kg">{toPersianDigits(kg)} کیلو</span>
            </button>
          )
        })}
      </div>

      <p className="orm-note">
        وزن به نزدیک‌ترین ۲/۵ کیلوگرم گرد می‌شود و در فیلد «بار هدف» همین حرکت نوشته می‌شود.
      </p>
    </SheetShell>
  )
}