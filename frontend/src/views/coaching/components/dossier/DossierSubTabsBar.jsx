import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import DossierAllSectionsSheet from '../../coach-panel/dossier/DossierAllSectionsSheet.jsx'
import { PRIMARY_DOSSIER_TABS, resolveDossierTab } from './dossier-tabs.js'

export default function DossierSubTabsBar({ dossierSubTab, setDossierSubTab }) {
  const openSheet = useUI(s => s.openSheet)
  const activeTab = resolveDossierTab(dossierSubTab)
  const isPrimary = PRIMARY_DOSSIER_TABS.some(tab => tab.id === activeTab.id)

  const openAllSections = () =>
    openSheet(close => (
      <DossierAllSectionsSheet activeSub={activeTab.id} onSelect={setDossierSubTab} close={close} />
    ), { kind: 'sheet' })

  return (
    <nav className="dossier-nav" aria-label="بخش‌های پرونده">
      <div className="dossier-rail">
        {PRIMARY_DOSSIER_TABS.map(tab => {
          const isActive = tab.id === activeTab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDossierSubTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              title={tab.fullLabel}
              className={`dossier-chip${isActive ? ' is-active' : ''}`}
            >
              <Icon name={tab.icon} size={14} />
              <span>{tab.label}</span>
            </button>
          )
        })}

        <button
          type="button"
          onClick={openAllSections}
          aria-haspopup="dialog"
          aria-current={isPrimary ? undefined : 'page'}
          className={`dossier-chip${isPrimary ? '' : ' is-active'}`}
        >
          <Icon name="list" size={14} />
          <span>{isPrimary ? 'همه بخش‌ها' : `همه بخش‌ها: ${activeTab.label}`}</span>
        </button>
      </div>
    </nav>
  )
}
