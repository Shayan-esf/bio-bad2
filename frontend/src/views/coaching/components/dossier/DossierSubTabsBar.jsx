import { useEffect, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import DossierAllSectionsSheet from '../../coach-panel/dossier/DossierAllSectionsSheet.jsx'
import { DOSSIER_TABS, PRIMARY_DOSSIER_TABS, resolveDossierTab } from './dossier-tabs.js'

export default function DossierSubTabsBar({ dossierSubTab, setDossierSubTab }) {
  const openSheet = useUI(s => s.openSheet)
  const railRef = useRef(null)
  const activeTab = resolveDossierTab(dossierSubTab)
  const isPrimary = PRIMARY_DOSSIER_TABS.some(tab => tab.id === activeTab.id)

  const openAllSections = () =>
    openSheet(close => (
      <DossierAllSectionsSheet activeSub={activeTab.id} onSelect={setDossierSubTab} close={close} />
    ), { kind: 'sheet' })

  // A rail that scrolls by swipe shows only part of its chips. When the active one is off-screen
  // the bar looks like nothing is selected, so pull it into view without moving the page.
  useEffect(() => {
    const rail = railRef.current
    const chip = rail?.querySelector(`[data-dossier-tab="${activeTab.id}"]`)
    if (!rail || !chip) return
    const c = chip.getBoundingClientRect()
    const r = rail.getBoundingClientRect()
    const hiddenStart = r.left - c.left
    const hiddenEnd = c.right - r.right
    if (hiddenStart > 1) rail.scrollBy({ left: -hiddenStart, behavior: 'smooth' })
    else if (hiddenEnd > 1) rail.scrollBy({ left: hiddenEnd, behavior: 'smooth' })
  }, [activeTab.id])

  return (
    <nav className="dossier-nav dossier-nav--tabs" aria-label="بخش‌های پرونده">
      <div className="dossier-rail" ref={railRef}>
        {PRIMARY_DOSSIER_TABS.map(tab => {
          const isActive = tab.id === activeTab.id
          return (
            <button
              key={tab.id}
              type="button"
              data-dossier-tab={tab.id}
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
      </div>

      <button
        type="button"
        onClick={openAllSections}
        aria-haspopup="dialog"
        aria-label={`همه ${toPersianDigits(DOSSIER_TABS.length)} بخش پرونده`}
        aria-current={isPrimary ? undefined : 'page'}
        title={isPrimary ? 'همه بخش‌های پرونده' : activeTab.fullLabel}
        className={`dossier-chip dossier-all-chip${isPrimary ? '' : ' is-active'}`}
      >
        <Icon name="list" size={14} />
        <span>{isPrimary ? 'همه بخش‌ها' : activeTab.label}</span>
        <span className="dossier-all-chip__count" aria-hidden="true">{toPersianDigits(DOSSIER_TABS.length)}</span>
      </button>
    </nav>
  )
}
