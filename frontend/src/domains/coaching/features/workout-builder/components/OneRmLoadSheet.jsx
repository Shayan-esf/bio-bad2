import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const PRESETS = [65, 70, 75, 80, 85, 90]

export function oneRmLoadKg(baseOneRm, pct) {
  return Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
}

export default function OneRmLoadSheet({ calc, onApply, close }) {
  const baseOneRm = Number(calc?.baseOneRm) || 0

  return (
    <div className="text-start">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3">
        <div className="min-w-0">
          <h2 className="m-0 truncate text-sm font-extrabold text-[var(--label)]">
            بار هدف از روی درصد ۱RM
          </h2>
          <p className="m-0 mt-0.5 truncate text-xs text-[var(--label-3)]">{calc?.exName}</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--surface-2)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-xs">
        <span className="text-[var(--label-3)]">پایه ۱RM تخمینی این حرکت</span>
        <span className="font-mono font-black text-[var(--label)]">
          {toPersianDigits(baseOneRm)} کیلوگرم
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {PRESETS.map(pct => (
          <button
            key={pct}
            type="button"
            onClick={() => {
              onApply(pct, oneRmLoadKg(baseOneRm, pct))
              close()
            }}
            className="cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2 text-center transition-colors hover:border-[color-mix(in_oklab,var(--purple)_45%,transparent)]"
          >
            <span className="block text-[11px] font-black text-[var(--label)]">{toPersianDigits(pct)}٪</span>
            <span className="mt-0.5 block font-mono text-[11px] text-[var(--label-2)]">
              {toPersianDigits(oneRmLoadKg(baseOneRm, pct))}kg
            </span>
          </button>
        ))}
      </div>

      <p className="m-0 mt-3 text-[11px] leading-relaxed text-[var(--label-3)]">
        وزن به نزدیک‌ترین ۲/۵ کیلوگرم گرد می‌شود و در فیلد «بار هدف» همین حرکت نوشته می‌شود.
      </p>
    </div>
  )
}
