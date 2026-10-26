import React, { useState } from 'react'
import Icon from '../../../../../components/ui/Icon.jsx'
import { DIETARY_RESTRICTIONS } from '../constants/dietary-restrictions.js'

export default function DietaryRestrictionsPicker({
  selectedRestrictions = ['none'],
  onChange,
  readOnly = false,
}) {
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
    <div className="p-3 sm:p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5 text-xs">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base">🛡️</span>
          <div>
            <span className="font-extrabold text-[var(--label)] text-xs block">
              حساسیت‌های غذایی و رژیم شاگرد:
            </span>
            <span className="text-[10px] text-[var(--label-3)]">
              سیستم هشدار تداخل هوشمند مواد غذایی با پرونده سلامت شاگرد
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(v => !v)}
            className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
          >
            <span>{isExpanded ? 'بستن لیست کامل' : 'انتخاب از لیست حساسیت‌ها'}</span>
            <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
          </button>
        </div>
      </div>

      {/* Selected Active Badges Row */}
      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
        {activeObjects.map(r => (
          <span
            key={r.id}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-bold text-[11px] border shadow-2xs ${r.badgeClass}`}
            title={r.description}
          >
            <span>{r.icon}</span>
            <span>{r.label}</span>
            {!readOnly && r.id !== 'none' && (
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  handleToggle(r.id)
                }}
                className="hover:opacity-70 ms-1 cursor-pointer"
              >
                ✕
              </button>
            )}
          </span>
        ))}
      </div>

      {/* Expanded Interactive Picker Grid */}
      {isExpanded && !readOnly && (
        <div className="pt-2 border-t border-[var(--sep)] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 animate-[fadeIn_0.15s_ease-out]">
          {DIETARY_RESTRICTIONS.map(r => {
            const isSelected = selectedRestrictions.includes(r.id)
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleToggle(r.id)}
                className={`p-2 rounded-xl border text-start cursor-pointer transition-all flex items-start gap-2 ${
                  isSelected
                    ? `${r.badgeClass} ring-1 ring-emerald-500/40 font-bold`
                    : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500/30'
                }`}
              >
                <span className="text-base shrink-0 mt-0.5">{r.icon}</span>
                <div className="min-w-0">
                  <div className="text-[11px] truncate flex items-center justify-between">
                    <span>{r.label}</span>
                    {isSelected && <span className="text-[10px]">✓</span>}
                  </div>
                  <div className="text-[9.5px] opacity-75 line-clamp-1">
                    {r.description}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
