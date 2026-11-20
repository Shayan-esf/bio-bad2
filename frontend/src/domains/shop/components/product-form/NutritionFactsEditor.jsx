import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

// The nutrition table shown on the product page; rows are free-form so supplements that are not
// protein powders (creatine, vitamins, …) can describe their own macros.
export default function NutritionFactsEditor({ facts = [], onChange }) {
  const rows = Array.isArray(facts) ? facts : []

  const update = (index, key, value) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)))
  const remove = index => onChange(rows.filter((_, i) => i !== index))
  const add = () => onChange([...rows, { label: '', amount: '', unit: 'گرم' }])

  return (
    <div className="space-y-1.5">
      {rows.map((row, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <input
            value={row.label || ''}
            onChange={e => update(index, 'label', e.target.value)}
            placeholder="پروتئین"
            aria-label={`عنوان ماده ${index + 1}`}
            className="h-8 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[10.5px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
          <input
            value={row.amount || ''}
            onChange={e => update(index, 'amount', e.target.value)}
            placeholder="۲۴"
            aria-label={`مقدار ماده ${index + 1}`}
            className="h-8 w-14 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10.5px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
          <input
            value={row.unit || ''}
            onChange={e => update(index, 'unit', e.target.value)}
            placeholder="گرم"
            aria-label={`واحد ماده ${index + 1}`}
            className="h-8 w-14 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center text-[10px] font-bold text-[var(--label-2)] outline-hidden focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={() => remove(index)}
            aria-label={`حذف ماده ${index + 1}`}
            className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--label-3)]"
          >
            <Icon name="trash" size={11} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[var(--border)] px-2 py-1 text-[10px] font-black text-[var(--label-2)]"
      >
        <Icon name="plus" size={11} />
        <span>افزودن ماده</span>
      </button>
    </div>
  )
}
