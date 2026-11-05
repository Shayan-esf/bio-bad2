import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CoachTraineePickerSheet({ trainees = [], selectedId, onSelect, close }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim()
    if (!needle) return trainees
    return trainees.filter(t => t.name?.includes(needle) || t.phone?.includes(needle))
  }, [query, trainees])

  return (
    <div className="text-start">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3">
        <h2 className="m-0 text-sm font-extrabold text-[var(--label)]">تغییر شاگرد</h2>
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--surface-2)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>

      <label className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
        <Icon name="search" size={14} className="shrink-0 text-[var(--label-3)]" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="جستجوی نام یا شماره شاگرد"
          className="w-full min-w-0 border-0 bg-transparent text-xs font-bold text-[var(--label)] outline-none placeholder:text-[var(--label-3)]"
        />
      </label>

      <div className="mt-2 flex flex-col gap-1">
        {filtered.map(trainee => {
          const isActive = trainee.id === selectedId
          return (
            <button
              key={trainee.id}
              type="button"
              onClick={() => {
                onSelect(trainee.id)
                close()
              }}
              className={`dossier-sheet-row${isActive ? ' is-active' : ''}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[11px] font-black text-[var(--label-2)]">
                {trainee.initials || 'ش'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{trainee.name}</span>
                <span className="mt-0.5 block text-[10.5px] font-semibold text-[var(--label-3)]">
                  {trainee.membershipTier === 'private' ? 'خصوصی' : 'نیمه‌خصوصی'}
                </span>
              </span>
              {isActive && <Icon name="check" size={14} className="dossier-sheet-check" />}
            </button>
          )
        })}

        {filtered.length === 0 && (
          <p className="m-0 py-3 text-center text-[11px] font-bold text-[var(--label-3)]">
            شاگردی با این نام پیدا نشد.
          </p>
        )}
      </div>
    </div>
  )
}
