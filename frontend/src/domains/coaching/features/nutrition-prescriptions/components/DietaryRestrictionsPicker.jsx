import React, { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import { DIETARY_RESTRICTIONS } from '../constants/dietary-restrictions.js'

export default function DietaryRestrictionsPicker({
  selectedRestrictions = ['none'],
  onChange,
  readOnly = false,
}) {
  const reduce = useReducedMotion()
  const [isExpanded, setIsExpanded] = useState(false)

  const handleToggle = id => {
    if (readOnly) return
    let next
    if (id === 'none') {
      next = ['none']
    } else {
      const filtered = selectedRestrictions.filter(item => item !== 'none')
      if (filtered.includes(id)) {
        next = filtered.filter(item => item !== id)
        if (next.length === 0) next = ['none']
      } else {
        next = [...filtered, id]
      }
    }
    onChange?.(next)
  }

  const activeObjects = DIETARY_RESTRICTIONS.filter(r => selectedRestrictions.includes(r.id))

  return (
    <DossierCard
      icon="shieldCheck"
      title="حساسیت‌های غذایی و رژیم شاگرد:"
      subtitle="سیستم هشدار تداخل هوشمند مواد غذایی با پرونده سلامت شاگرد"
      actions={
        !readOnly ? (
          <button
            type="button"
            onClick={() => setIsExpanded(v => !v)}
            aria-expanded={isExpanded}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11.5px] font-extrabold text-[var(--label-2)] transition-colors active:scale-[0.98]"
          >
            <span className="truncate">{isExpanded ? 'بستن لیست کامل' : 'انتخاب از لیست حساسیت‌ها'}</span>
            <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={13} className="shrink-0" />
          </button>
        ) : null
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {activeObjects.map(r => (
          <span
            key={r.id}
            className={`inline-flex max-w-full items-center gap-1.5 rounded-xl border py-1 ps-2.5 pe-1 text-[11px] font-bold shadow-2xs ${r.badgeClass} ${
              readOnly || r.id === 'none' ? 'pe-2.5' : ''
            }`}
            title={r.description}
          >
            <span aria-hidden="true">{r.icon}</span>
            <span className="truncate">{r.label}</span>
            {!readOnly && r.id !== 'none' && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  handleToggle(r.id)
                }}
                aria-label={`حذف ${r.label}`}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-opacity active:opacity-60"
              >
                <Icon name="xmark" size={12} />
              </button>
            )}
          </span>
        ))}
      </div>

      {isExpanded && !readOnly && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-1.5 border-t border-[var(--sep)] pt-3 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
        >
          {DIETARY_RESTRICTIONS.map(r => {
            const isSelected = selectedRestrictions.includes(r.id)
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleToggle(r.id)}
                aria-pressed={isSelected}
                className={`flex min-h-[56px] items-start gap-2 rounded-xl border p-2.5 text-start transition-colors ${
                  isSelected
                    ? `${r.badgeClass} font-bold ring-1 ring-[var(--acc)]/40`
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] active:bg-[var(--surface-3)]'
                }`}
              >
                <span className="mt-0.5 shrink-0 text-base leading-none" aria-hidden="true">{r.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1">
                    <span className="min-w-0 flex-1 truncate text-[11.5px]">{r.label}</span>
                    {isSelected && <Icon name="check" size={12} className="shrink-0" />}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[10px] font-semibold leading-4 opacity-75">
                    {r.description}
                  </span>
                </span>
              </button>
            )
          })}
        </motion.div>
      )}
    </DossierCard>
  )
}
