import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

const TABS = [
  { id: 'macro', label: 'وزن و سرعت', icon: 'scale' },
  { id: 'strength', label: 'قدرت ۱RM', icon: 'bolt' },
  { id: 'measurements', label: 'سایز و چربی', icon: 'ruler' },
  { id: 'habits', label: 'عادات', icon: 'sparkles' },
  { id: 'milestones', label: 'نقشه راه', icon: 'flag' },
]

export default function GoalNavigationTabs({ activeTab, onSelectTab }) {
  return (
    <div className="px-4 py-2 border-b border-black/5 dark:border-white/5 bg-[var(--surface)]">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-2xl bg-[var(--surface-sunken)]">
        {TABS.map(t => {
          const active = activeTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label-2)]'
              }`}
            >
              <Icon name={t.icon} size={13} className={active ? 'text-amber-500' : 'opacity-70'} />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
