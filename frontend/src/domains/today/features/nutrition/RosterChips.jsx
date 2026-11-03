import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

// One chip per supplement/vitamin, so the wide tile says WHICH ones are left
// rather than only how many — the count alone was the whole tile before.
function RosterChips({ items, tone, isFa }) {
  if (!items.length) return null
  const shown = items.slice(0, isFa ? 3 : 4)
  const rest = items.length - shown.length
  return (
    <div className="flex flex-wrap items-center gap-1 mt-1.5">
      {shown.map(it => (
        <span
          key={it.id}
          className={`inline-flex items-center gap-1 max-w-[132px] px-1.5 py-0.5 rounded-md text-[9.5px] font-bold border ${
            it.taken
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
              : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-3)] border-black/5 dark:border-white/10'
          }`}
        >
          {it.taken
            ? <Icon name="check" style={{ fontSize: 8, strokeWidth: 3 }} />
            : <span className={`w-1 h-1 rounded-full shrink-0 ${tone}`} />}
          <span className="truncate">{it.name}</span>
        </span>
      ))}
      {rest > 0 && (
        <span className="text-[9.5px] font-bold text-[var(--label-3)] px-0.5">
          +{toPersianDigits(rest)}
        </span>
      )}
    </div>
  )
}

export default RosterChips