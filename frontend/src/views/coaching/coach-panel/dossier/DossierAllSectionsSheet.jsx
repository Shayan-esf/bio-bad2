import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import { DOSSIER_GROUPS, DOSSIER_TABS } from '../../components/dossier/dossier-tabs.js'

export default function DossierAllSectionsSheet({ activeSub, onSelect, close }) {
  const [query, setQuery] = useState('')

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return DOSSIER_GROUPS.map(group => ({
      ...group,
      tabs: DOSSIER_TABS.filter(tab => {
        if (tab.group !== group.id) return false
        if (!needle) return true
        return `${tab.label} ${tab.fullLabel} ${group.label}`.toLowerCase().includes(needle)
      }),
    })).filter(group => group.tabs.length > 0)
  }, [query])

  const pick = id => {
    onSelect(id)
    close()
  }

  return (
    <SheetShell
      title="همه بخش‌های پرونده"
      subtitle={`${toPersianDigits(DOSSIER_TABS.length)} بخش در ${toPersianDigits(DOSSIER_GROUPS.length)} گروه`}
      icon="list"
      onClose={close}
    >
      <label className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 focus-within:border-[var(--amber)]">
        <Icon name="magnifier" size={15} className="shrink-0 text-[var(--label-3)]" />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="جستجوی بخش پرونده"
          aria-label="جستجوی بخش پرونده"
          className="w-full min-w-0 border-0 bg-transparent text-[16px] font-bold text-[var(--label)] outline-none placeholder:text-[var(--label-3)] sm:text-[13px]"
        />
      </label>

      {groups.length === 0 ? (
        <DossierEmptyState icon="magnifier" title="بخشی با این عبارت پیدا نشد." />
      ) : (
        groups.map(group => (
          <section key={group.id} className="dossier-sheet-group flex flex-col gap-1">
            <h3 className="dossier-sheet-group-label sticky top-0 z-10 m-0 bg-[var(--surface)] py-1.5 text-[10.5px] font-black text-[var(--label-3)]">
              {group.label}
              <span className="ms-1.5 font-bold text-[var(--label-4)]">{toPersianDigits(group.tabs.length)}</span>
            </h3>

            <div className="dossier-sheet-list flex flex-col gap-1">
              {group.tabs.map(tab => {
                const isActive = tab.id === activeSub
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => pick(tab.id)}
                    title={tab.fullLabel}
                    aria-current={isActive ? 'page' : undefined}
                    className={`dossier-sheet-row${isActive ? ' is-active' : ''}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                        isActive
                          ? 'border-[var(--acc)]/30 bg-[var(--acc)]/12 text-[var(--acc)]'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name={tab.icon} size={16} />
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[12.5px] font-extrabold text-[var(--label)]">{tab.label}</span>
                      <span className="mt-0.5 line-clamp-1 text-[10.5px] font-semibold text-[var(--label-3)]">
                        {tab.fullLabel}
                      </span>
                    </span>

                    {isActive ? (
                      <Icon name="check" size={15} className="dossier-sheet-check shrink-0" />
                    ) : (
                      <Icon name="chevronLeft" size={14} className="shrink-0 text-[var(--label-4)]" />
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        ))
      )}
    </SheetShell>
  )
}