import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

const TABS = [
  { id: 'macro', label: 'هدف نهایی', icon: 'scale', desc: 'وزن و شیب' },
  { id: 'strength', label: 'رکوردهای ۱RM', icon: 'bolt', desc: 'قدرت نسبی' },
  { id: 'measurements', label: 'سایز و چربی', icon: 'ruler', desc: 'آنتروپومتریک' },
  { id: 'habits', label: 'عادات و رژیم', icon: 'sparkles', desc: 'پروتئین و خواب' },
  { id: 'milestones', label: 'ایستگاه‌ها', icon: 'flag', desc: 'نقشه راه' },
]

export default function GoalNavigationTabs({ activeTab, onSelectTab }) {
  return (
    <div className="flex items-center gap-1.5 px-3 sm:px-6 pt-2.5 pb-2 border-b border-black/5 dark:border-white/5 bg-[var(--surface)] overflow-x-auto no-scrollbar">
      {TABS.map(t => {
        const active = activeTab === t.id
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectTab(t.id)}
            className={`py-2 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 whitespace-nowrap transition-all shrink-0 cursor-pointer ${
              active
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
            }`}
          >
            <Icon name={t.icon} size={15} />
            <span>{t.label}</span>
          </button>
        )
      })}
    </div>
  )
}
