import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

const PRIMARY = [
  { id: 'macro', label: 'هدف اصلی', icon: 'target' },
  { id: 'habits', label: 'برنامهٔ روزانه', icon: 'calendar' },
]
const DETAILS = [
  { id: 'strength', label: 'قدرت', icon: 'bolt' },
  { id: 'measurements', label: 'اندازه‌ها', icon: 'ruler' },
  { id: 'milestones', label: 'مراحل', icon: 'flag' },
]

export default function GoalNavigationTabs({ activeTab, onSelectTab }) {
  const renderButton = item => {
    const active = activeTab === item.id
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectTab(item.id)}
        aria-current={active ? 'step' : undefined}
        className={`flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 ${active
          ? 'bg-blue-600 text-white shadow-sm'
          : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-blue-500/10'}`}
      >
        <Icon name={item.icon} size={15} />
        <span className="truncate">{item.label}</span>
      </button>
    )
  }

  return (
    <nav aria-label="بخش‌های تنظیم هدف" className="shrink-0 space-y-1.5 border-b border-black/5 bg-[var(--surface)] px-4 py-2.5 dark:border-white/10">
      <div className="grid grid-cols-2 gap-1.5">{PRIMARY.map(renderButton)}</div>
      <div className="grid grid-cols-3 gap-1.5">{DETAILS.map(renderButton)}</div>
    </nav>
  )
}
