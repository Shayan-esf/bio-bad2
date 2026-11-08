import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import DossierAllSectionsSheet from '../../coach-panel/dossier/DossierAllSectionsSheet.jsx'
import { DOSSIER_TABS, PRIMARY_DOSSIER_TABS, resolveDossierTab } from './dossier-tabs.js'

const SPRING = { type: 'spring', stiffness: 420, damping: 30 }
const TAP = { scale: 0.95 }

export default function DossierSubTabsBar({ dossierSubTab, setDossierSubTab }) {
  const openSheet = useUI(s => s.openSheet)
  const railRef = useRef(null)
  const reduce = useReducedMotion()
  const [fade, setFade] = useState({ start: false, end: false })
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

  // Fade only the edge the rail actually hides content behind. Fading the reading edge made the
  // first chip look clipped, which on a right-aligned RTL row reads as a broken layout.
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth
      const pos = Math.abs(rail.scrollLeft)
      setFade({ start: pos > 2, end: max > 2 && pos < max - 2 })
    }
    sync()
    rail.addEventListener('scroll', sync, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync)
    observer?.observe(rail)
    return () => {
      rail.removeEventListener('scroll', sync)
      observer?.disconnect()
    }
  }, [])

  return (
    <section className="dossier-tabdeck" aria-labelledby="dossier-tabdeck-title">
      <div className="dossier-tabdeck__head">
        <span className="dossier-tabdeck__glyph" aria-hidden="true">
          <Icon name="layers" size={16} />
        </span>

        <div className="dossier-tabdeck__copy">
          <h2 id="dossier-tabdeck-title" className="dossier-tabdeck__title">بخش‌های پرونده</h2>
          <p className="dossier-tabdeck__sub">
            مرکز مدیریت شاگرد · {toPersianDigits(DOSSIER_TABS.length)} بخش
          </p>
        </div>
      </div>

      <nav className="dossier-nav dossier-nav--tabs" aria-labelledby="dossier-tabdeck-title">
        <div
          className={`dossier-rail${fade.start ? ' is-fade-start' : ''}${fade.end ? ' is-fade-end' : ''}`}
          ref={railRef}
        >
          {PRIMARY_DOSSIER_TABS.map(tab => {
            const isActive = tab.id === activeTab.id
            return (
              <motion.button
                key={tab.id}
                type="button"
                data-dossier-tab={tab.id}
                onClick={() => setDossierSubTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                title={tab.fullLabel}
                whileTap={reduce ? undefined : TAP}
                transition={SPRING}
                className={`dossier-chip rounded-xl font-bold ${isActive ? 'is-active shadow-[0_8px_18px_-14px_var(--acc)]' : 'active:bg-[var(--surface-3)]'}`}
              >
                <Icon
                  name={tab.icon}
                  size={14}
                  className={isActive ? 'dossier-chip__icon is-active' : 'dossier-chip__icon'}
                />
                <span className="whitespace-nowrap">{tab.label}</span>
              </motion.button>
            )
          })}
        </div>

        <motion.button
          type="button"
          onClick={openAllSections}
          aria-haspopup="dialog"
          aria-label={`همه ${toPersianDigits(DOSSIER_TABS.length)} بخش پرونده`}
          aria-current={isPrimary ? undefined : 'page'}
          title={isPrimary ? 'همه بخش‌های پرونده' : activeTab.fullLabel}
          whileTap={reduce ? undefined : TAP}
          className={`dossier-chip dossier-all-chip ${isPrimary ? '' : 'is-active'}`}
        >
          <Icon name="list" size={14} />
          <span className="whitespace-nowrap dossier-all-chip__label">
            {isPrimary ? 'همه بخش‌ها' : activeTab.label}
            <span className="dossier-all-chip__count" aria-hidden="true">
              {toPersianDigits(DOSSIER_TABS.length)}
            </span>
          </span>
        </motion.button>
      </nav>
    </section>
  )
}

