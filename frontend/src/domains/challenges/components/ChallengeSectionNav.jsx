import Icon from '@shared/ui/Icon.jsx'

const TABS = [
  { id: 'today', label: 'امروز', icon: 'trophy' },
  { id: 'trends', label: 'روند', icon: 'chart' },
  { id: 'settings', label: 'تنظیمات', icon: 'gear' },
]

export default function ChallengeSectionNav({ active, onSelect }) {
  return (
    <nav
      aria-label="بخش‌های چالش‌های ورزشی"
      className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-blue-500/[0.07] p-1.5"
    >
      {TABS.map(({ id, label, icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-controls="challenges-tab-panel"
            onClick={() => onSelect(id)}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 ${
              isActive
                ? 'bg-blue-700 text-white shadow-sm'
                : 'text-[var(--label-2)] hover:bg-blue-500/10'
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
