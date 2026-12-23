import { t } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

const TABS = [
  { id: 'today', labelFa: 'امروز', labelEn: 'Today', icon: 'coffee' },
  { id: 'trends', labelFa: 'روند', labelEn: 'Trends', icon: 'chart' },
  { id: 'settings', labelFa: 'تنظیمات', labelEn: 'Settings', icon: 'gear' },
]

export default function CaffeineSectionNav({ active, onSelect, isFa = true }) {
  return (
    <nav
      aria-label={t("Caffeine sections")}
      className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#A77450]/[0.09] p-1.5"
    >
      {TABS.map(({ id, labelFa, labelEn, icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-controls="caffeine-tab-panel"
            onClick={() => onSelect(id)}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors focus-visible:outline-2 focus-visible:outline-[#A77450] ${
              isActive
                ? 'bg-[#A77450] text-white shadow-sm'
                : 'text-(--label-2) hover:bg-[#A77450]/12'
            }`}
          >
            <IllustratedIcon name={icon} size={18} className="shrink-0" />
            {isFa ? labelFa : labelEn}
          </button>
        )
      })}
    </nav>
  )
}
