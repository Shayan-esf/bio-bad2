import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { SearchField } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

export default function CopyPlanToTraineeSheet({
  sourceTraineeName,
  dayCount = 0,
  trainees = [],
  onCopy,
  close,
}) {
  const [query, setQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState([])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return trainees
    return trainees.filter(t =>
      `${t.name || ''} ${t.goal || ''} ${t.split || ''}`.toLowerCase().includes(q)
    )
  }, [trainees, query])

  const toggle = id => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const handleConfirm = () => {
    if (selectedIds.length === 0) return
    onCopy?.(selectedIds)
    close?.()
  }

  return (
    <SheetShell
      title="کپی برنامه به شاگرد دیگر"
      subtitle={`کپی ${toPersianDigits(dayCount)} جلسه از برنامه «${sourceTraineeName || 'شاگرد'}» بدون نیاز به ذخیره در بانک`}
      icon="users"
      onClose={close}
      footer={
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={close}
            className="min-h-11 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-4 text-[12.5px] font-black text-[#20160a] disabled:opacity-45"
          >
            <Icon name="copy" size={14} />
            <span>
              {selectedIds.length > 0
                ? `کپی برای ${toPersianDigits(selectedIds.length)} شاگرد`
                : 'شاگرد مقصد را انتخاب کنید'}
            </span>
          </button>
        </div>
      }
    >
      <div className="space-y-3" dir="rtl">
        <SearchField
          value={query}
          onChange={e => setQuery(e.target.value)}
          onClear={() => setQuery('')}
          placeholder="جستجوی نام یا هدف شاگرد..."
          aria-label="جستجوی شاگرد مقصد"
        />

        {filtered.length === 0 ? (
          <p className="m-0 py-6 text-center text-xs font-bold text-[var(--label-3)]">
            شاگردی پیدا نشد.
          </p>
        ) : (
          <div className="flex max-h-72 flex-col gap-1.5 overflow-y-auto">
            {filtered.map(t => {
              const checked = selectedIds.includes(t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggle(t.id)}
                  aria-pressed={checked}
                  className={`flex min-h-[52px] items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-start transition-colors ${
                    checked
                      ? 'border-[var(--amber)] bg-[var(--amber)]/10'
                      : 'border-[var(--sep)] bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-black text-[var(--label)]">
                      {t.name}
                    </div>
                    <div className="truncate text-[10.5px] font-semibold text-[var(--label-3)]">
                      {t.goal || 'بدون هدف'} {t.split ? `· ${t.split}` : ''}
                    </div>
                  </div>

                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                      checked
                        ? 'border-[var(--amber)] bg-[var(--amber)] text-[#20160a]'
                        : 'border-[var(--sep-strong)] bg-[var(--surface)]'
                    }`}
                    aria-hidden="true"
                  >
                    {checked && <Icon name="check" size={12} />}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </SheetShell>
  )
}
