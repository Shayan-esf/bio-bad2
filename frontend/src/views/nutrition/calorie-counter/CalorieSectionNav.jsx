import Icon from '@shared/ui/Icon.jsx'

const TABS = [
  { id: 'today', label: 'امروز', icon: 'utensils' },
  { id: 'stats', label: 'آمار', icon: 'chart' },
  { id: 'settings', label: 'تنظیمات', icon: 'gear' },
]

export default function CalorieSectionNav({ active, onSelect }) {
  return (
    <nav
      aria-label="بخش‌های کالری‌شمار"
      className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-emerald-500/[0.08] p-1.5"
    >
      {TABS.map(({ id, label, icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-controls="calorie-tab-panel"
            onClick={() => onSelect(id)}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors focus-visible:outline-2 focus-visible:outline-emerald-500 ${
              isActive
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-(--label-2) hover:bg-emerald-500/10'
            }`}
          >
            <Icon name={icon} size={15} />
            {label}
          </button>
        )
      })}
    </nav>
  )
}
