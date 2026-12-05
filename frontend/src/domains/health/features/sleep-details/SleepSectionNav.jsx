import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

const TABS = [
  { id: 'today', labelFa: 'امروز', labelEn: 'Today', icon: 'moon' },
  { id: 'trends', labelFa: 'روند', labelEn: 'Trends', icon: 'chart' },
  { id: 'settings', labelFa: 'تنظیمات', labelEn: 'Settings', icon: 'gear' },
]

export default function SleepSectionNav({ active, onSelect }) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <nav
      aria-label={isFa ? 'بخش‌های پنجره خواب' : 'Sleep window sections'}
      className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-purple-500/[0.08] p-1.5"
    >
      {TABS.map(({ id, labelFa, labelEn, icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            aria-controls="sleep-tab-panel"
            onClick={() => onSelect(id)}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors focus-visible:outline-2 focus-visible:outline-purple-500 ${
              isActive
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-[var(--label-2)] hover:bg-purple-500/10'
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
