import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { GLP1_ONBOARDING_DRUGS } from '../../lib/glp1/glp1-onboarding.js'

export const RECEIVED_DRUGS = GLP1_ONBOARDING_DRUGS.filter(drug => drug.id !== 'other')
export const COURSE_WEEK_PRESETS = [4, 8, 12, 16, 24]
export const PEN_DOSE_PRESETS = [4, 6, 8, 15]
export const PANEL = 'card flex flex-col gap-3 p-4 sm:p-5'
export const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
export const PRIMARY = `${ACTION} bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50`
export const SECONDARY = `${ACTION} bg-(--surface-2) text-(--label) hover:bg-(--surface-3)`
export const INPUT = 'mt-1.5 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs font-bold text-(--label)'
export const choice = selected => `${SECONDARY} ${selected ? 'ring-2 ring-inset ring-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300' : ''}`

export const formatDate = value => {
  const date = new Date(value?.length === 10 ? `${value}T12:00:00` : value)
  return value && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
}

export function CollapsibleChoiceRow({ label, valueLabel, open, onToggle, children }) {
  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-(--surface-2) px-3 py-2 text-xs font-bold text-(--label) transition-colors hover:bg-(--surface-3) focus-visible:outline-2 focus-visible:outline-blue-500"
      >
        <span className="text-(--label-2)">{label}</span>
        <span className="flex items-center gap-1.5 font-black text-(--label)">
          <span>{valueLabel}</span>
          <Icon
            name="chevronDown"
            size={16}
            aria-hidden="true"
            className={`shrink-0 text-(--label-2) transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  )
}

