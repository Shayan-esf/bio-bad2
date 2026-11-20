import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

// Shared editable list for the shop taxonomy: the admin renames ids/titles in place and the same
// list is what the coach product form reads, so nothing is duplicated in client code.
export default function OptionListEditor({
  items = [],
  onChange,
  idPlaceholder = 'vitamins',
  labelPlaceholder = 'ویتامین‌ها',
  addLabel = 'افزودن',
  emptyHint = ''
}) {
  const rows = Array.isArray(items) ? items : []
  const [draft, setDraft] = React.useState({ id: '', label: '' })

  const rename = (id, label) => onChange(rows.map(row => (row.id === id ? { ...row, label } : row)))
  const remove = id => onChange(rows.filter(row => row.id !== id))
  const add = () => {
    const id = draft.id.trim()
    const label = draft.label.trim()
    if (!id || !label || rows.some(row => row.id === id)) return
    onChange([...rows, { id, label }])
    setDraft({ id: '', label: '' })
  }

  return (
    <div>
      {rows.length > 0 ? (
        <div className="space-y-1.5">
          {rows.map(row => (
            <div key={row.id} className="flex items-center gap-2">
              <span
                className="shrink-0 rounded-lg bg-[var(--surface-2)] px-2 py-1 text-[9.5px] font-bold text-[var(--label-3)]"
                dir="ltr"
              >
                {row.id}
              </span>
              <input
                type="text"
                value={row.label}
                onChange={e => rename(row.id, e.target.value)}
                aria-label={`عنوان ${row.id}`}
                className="h-9 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11.5px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
              />
              <button
                type="button"
                onClick={() => remove(row.id)}
                aria-label={`حذف ${row.label || row.id}`}
                className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[var(--label-3)]"
              >
                <Icon name="trash" size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        emptyHint && <p className="text-[10px] font-medium text-[var(--label-3)]">{emptyHint}</p>
      )}

      <div className="mt-2.5 flex items-end gap-2 border-t border-[var(--border)] pt-2.5">
        <div className="w-32 shrink-0">
          <span className="block text-[10px] font-bold text-[var(--label-2)]">شناسه</span>
          <input
            type="text"
            dir="ltr"
            value={draft.id}
            onChange={e => setDraft(prev => ({ ...prev, id: e.target.value }))}
            placeholder={idPlaceholder}
            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
          />
        </div>
        <div className="flex-1">
          <span className="block text-[10px] font-bold text-[var(--label-2)]">عنوان</span>
          <input
            type="text"
            value={draft.label}
            onChange={e => setDraft(prev => ({ ...prev, label: e.target.value }))}
            placeholder={labelPlaceholder}
            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!draft.id.trim() || !draft.label.trim()}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[10.5px] font-black text-[var(--label-2)] disabled:opacity-40"
        >
          <Icon name="plus" size={12} />
          <span>{addLabel}</span>
        </button>
      </div>
    </div>
  )
}
