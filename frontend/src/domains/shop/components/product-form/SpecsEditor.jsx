import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

const ACCENT = {
  emerald: 'focus:border-emerald-500',
  purple: 'focus:border-purple-500'
}

// Key/value rows rendered on the product page as the "مشخصات فنی" table.
export default function SpecsEditor({ specs = [], onChange, accent = 'emerald', hint = '' }) {
  const rows = Array.isArray(specs) ? specs : []
  const border = ACCENT[accent] || ACCENT.emerald

  const update = (index, key, value) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)))
  const remove = index => onChange(rows.filter((_, i) => i !== index))
  const add = () => onChange([...rows, { label: '', value: '' }])

  return (
    <div className="space-y-1.5">
      {rows.map((row, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <input
            value={row.label || ''}
            onChange={e => update(index, 'label', e.target.value)}
            placeholder="عنوان (وزن)"
            aria-label={`عنوان مشخصه ${index + 1}`}
            className={`h-9 w-24 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label)] outline-hidden sm:w-28 ${border}`}
          />
          <input
            value={row.value || ''}
            onChange={e => update(index, 'value', e.target.value)}
            placeholder="مقدار (۲۲۷۰ گرم)"
            aria-label={`مقدار مشخصه ${index + 1}`}
            className={`h-9 min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--label)] outline-hidden ${border}`}
          />
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label={`حذف مشخصه ${index + 1}`}
            className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--label-3)]"
          >
            <Icon name="trash" size={12} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 rounded-xl border border-dashed border-[var(--border)] bg-transparent px-2.5 py-1.5 text-[10.5px] font-black text-[var(--label-2)]"
      >
        <Icon name="plus" size={12} />
        <span>افزودن مشخصه</span>
      </button>

      {rows.length === 0 && (
        <p className="text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
          {hint || 'هر ردیف یک سطر از جدول مشخصات فنی در صفحه کالاست؛ مثل وزن، ابعاد، جنس یا کشور سازنده.'}
        </p>
      )}
    </div>
  )
}
