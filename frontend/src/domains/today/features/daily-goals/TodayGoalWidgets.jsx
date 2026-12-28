import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export const CARD = 'rounded-2xl p-3.5 bg-[var(--surface-sunken)] border border-blue-500/10 dark:border-blue-400/10'
export const TILE = 'rounded-xl bg-[var(--surface-1)]/70 dark:bg-black/20 border border-blue-500/10 dark:border-blue-400/10'

export function GoalEditButton({ label, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid size-8 shrink-0 place-items-center rounded-lg text-blue-700 transition-colors hover:bg-blue-500/10 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300">
      <Icon name="pencil" size={14} />
    </button>
  )
}

export function SectionHeader({ icon, title, subtitle, aside, tone = 'blue', onEdit, editLabel = '\u0648\u06cc\u0631\u0627\u06cc\u0634 \u0627\u0647\u062f\u0627\u0641' }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <CardIcon name={icon} tone={tone} size="sm" />
        <div className="min-w-0">
          <span className="block text-sm font-bold text-[var(--label)] truncate">{title}</span>
          {subtitle ? (
            <span className="block text-[11px] text-[var(--label-3)] mt-0.5 leading-snug line-clamp-2">{subtitle}</span>
          ) : null}
        </div>
      </div>
      {aside}
      {onEdit ? <GoalEditButton label={editLabel} onClick={onEdit} /> : null}
    </div>
  )
}

export function WeightStat({ label, value, highlight = false }) {
  return (
    <div className="px-1.5 text-center">
      <div className="text-[10px] font-medium text-[var(--label-3)]">{label}</div>
      <div
        className={`mt-0.5 text-sm font-black tabular-nums leading-tight ${
          highlight ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label)]'
        }`}
      >
        {value != null ? toPersianDigits(fmtNum(value)) : '–'}
        <span className="text-[9px] font-bold text-[var(--label-3)]"> کگ</span>
      </div>
    </div>
  )
}
