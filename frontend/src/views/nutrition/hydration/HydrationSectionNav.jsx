import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

const TABS = [
  { id: 'today', labelFa: 'امروز', labelEn: 'Today', icon: 'drop' },
  { id: 'trends', labelFa: 'روند', labelEn: 'Trends', icon: 'chart' },
  { id: 'settings', labelFa: 'تنظیمات', labelEn: 'Settings', icon: 'gear' },
]

export default function HydrationSectionNav({ active, onSelect, isFa = true }) {
  return (
    <nav
      aria-label={t("Hydration sections")}
      className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-sky-500/[0.08] p-1.5"
    >
      {TABS.map(({ id, labelFa, labelEn, icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-controls="hydration-tab-panel"
            onClick={() => onSelect(id)}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
              isActive
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-(--label-2) hover:bg-sky-500/10'
            }`}
          >
            <Icon name={icon} size={15} />
            {isFa ? labelFa : labelEn}
          </button>
        )
      })}
    </nav>
  )
}
