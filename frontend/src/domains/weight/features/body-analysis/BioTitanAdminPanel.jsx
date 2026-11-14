import { ALL_MASCOT_STATES, MASCOT_STATES } from './lib/titan-states.js'

/**
 * Admin-only morph preview: every BioTitan state side by side, with the live one
 * flagged. Kept apart from the companion itself so the shipped UI stays lean.
 */
export default function BioTitanAdminPanel({ activeKey, calculatedKey, isFa = true, onSelect }) {
  return (
    <div className="relative z-10 mt-3 border-t border-[var(--sep)] pt-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-[10.5px] font-bold text-[var(--label-2)]">
        <span className="flex items-center gap-1.5">
          <span className="rounded border border-[var(--sep)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[9px] font-black text-[var(--label-3)]">
            {isFa ? 'پنل تست ادمین' : 'Admin test'}
          </span>
          {isFa ? 'پیش‌نمایش ۷ استیت کاراکتر' : 'Preview 7 character states'}
        </span>
        <span className="text-[9.5px] text-[var(--label-3)]">{isFa ? 'فقط ادمین' : 'Admin only'}</span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
        {ALL_MASCOT_STATES.map(key => {
          const state = MASCOT_STATES[key]
          const selected = activeKey === key
          const live = calculatedKey === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={selected}
              className={`min-h-11 cursor-pointer rounded-xl border px-2 py-1.5 text-center transition-colors ${
                selected
                  ? 'bg-[var(--surface-2)] font-black text-[var(--label)]'
                  : 'border-[var(--sep)] bg-transparent text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
              style={selected ? { borderColor: state.accent } : undefined}
            >
              <span className="block truncate text-[10px] font-bold">{isFa ? state.labelFa : state.labelEn}</span>
              {live && (
                <span className="mt-0.5 block text-[8.5px] font-bold text-[var(--status-good-text)]">
                  {isFa ? 'واقعی' : 'Live'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
