import Icon from '@shared/ui/Icon.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { DOSSIER_GROUPS, DOSSIER_TABS } from '../../components/dossier/dossier-tabs.js'

export default function DossierAllSectionsSheet({ activeSub, onSelect, close }) {
  return (
    <SheetShell title="همه بخش‌های پرونده" icon="list" onClose={close}>
      {DOSSIER_GROUPS.map(group => {
        const tabs = DOSSIER_TABS.filter(tab => tab.group === group.id)
        if (tabs.length === 0) return null

        return (
          <section key={group.id} className="dossier-sheet-group">
            <h3 className="dossier-sheet-group-label">{group.label}</h3>
            <div className="dossier-sheet-list">
              {tabs.map(tab => {
                const isActive = tab.id === activeSub
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onSelect(tab.id)
                      close()
                    }}
                    title={tab.fullLabel}
                    aria-current={isActive ? 'page' : undefined}
                    className={`dossier-sheet-row${isActive ? ' is-active' : ''}`}
                  >
                    <Icon name={tab.icon} size={15} className="shrink-0 text-[var(--label-3)]" />
                    <span className="min-w-0 flex-1">{tab.label}</span>
                    {isActive && <Icon name="check" size={14} className="dossier-sheet-check" />}
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
    </SheetShell>
  )
}
