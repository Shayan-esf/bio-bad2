import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { DOSSIER_TABS } from './dossier-tabs.js'

export default function DossierSubTabsBar({ dossierSubTab, setDossierSubTab }) {
  return (
    <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)]">
          بخش‌های پرونده ورزشی شاگرد (برای جابجایی افقی بکشید):
        </span>
      </div>

      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold overflow-x-auto scrollbar-none snap-x">
        {DOSSIER_TABS.map(tab => {
          const isActive = dossierSubTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDossierSubTab(tab.id)}
              className={`shrink-0 snap-start py-2 px-3 sm:px-3.5 rounded-lg sm:rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 text-xs ${
                isActive
                  ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black border border-[var(--sep)] ring-2 ring-amber-500/30'
                  : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)]/50'
              }`}
              title={tab.fullLabel}
            >
              <Icon name={tab.icon} size={14} className={isActive ? 'text-amber-500' : 'text-[var(--label-3)]'} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}