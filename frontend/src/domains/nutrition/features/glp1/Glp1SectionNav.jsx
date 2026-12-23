import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

const SECTIONS = [
  { id: 'today', label: 'امروز', icon: 'pill' },
  { id: 'trends', label: 'روند', icon: 'chart' },
  { id: 'settings', label: 'تنظیمات', icon: 'gear' },
]

export default function Glp1SectionNav({ active, onSelect }) {
  return (
    <nav
      aria-label="بخش‌های همیار"
      className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-blue-500/[0.07] p-1.5"
    >
      {SECTIONS.map(({ id, label, icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-controls="glp1-section"
            onClick={() => onSelect(id)}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 ${
              isActive
                ? 'bg-blue-700 text-white shadow-sm'
                : 'text-(--label-2) hover:bg-blue-500/10'
            }`}
          >
            <IllustratedIcon name={icon} size={18} className="shrink-0" />
            {label}
          </button>
        )
      })}
    </nav>
  )
}
