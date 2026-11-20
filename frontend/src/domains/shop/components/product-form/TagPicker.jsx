import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

// Only tags the admin defined are selectable; the coach cannot invent a tag that the storefront
// does not know about.
export default function TagPicker({ options = [], value = [], onChange, emptyHint = '' }) {
  const selected = Array.isArray(value) ? value : []
  const selectedIds = new Set(selected.map(tag => tag?.id).filter(Boolean))
  const list = Array.isArray(options) ? options : []

  if (list.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--border)] p-2.5 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
        {emptyHint || 'هنوز برچسبی تعریف نشده است؛ مدیر می‌تواند از تنظیمات فروشگاه برچسب اضافه کند.'}
      </p>
    )
  }

  const toggle = tag => {
    if (selectedIds.has(tag.id)) {
      onChange(selected.filter(item => item?.id !== tag.id))
    } else {
      onChange([...selected, { id: tag.id, label: tag.label }])
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map(tag => {
        const active = selectedIds.has(tag.id)
        return (
          <button
            key={tag.id}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(tag)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
              active
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
            }`}
          >
            {active ? <Icon name="check" size={10} /> : <Icon name="tag" size={10} />}
            <span>{tag.label}</span>
          </button>
        )
      })}
    </div>
  )
}
