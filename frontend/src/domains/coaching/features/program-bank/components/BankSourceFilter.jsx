import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const fa = toPersianDigits

const ACCENTS = {
  emerald: 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25',
  violet: 'bg-violet-600 text-white shadow-sm shadow-violet-600/25',
  indigo: 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25',
}

const OPTIONS = [
  { id: 'all', label: 'همه', icon: 'layers' },
  { id: 'public', label: 'بانک عمومی ادمین', icon: 'crown' },
  { id: 'custom', label: 'اختصاصی مربی', icon: 'pencil' },
]

/* The two halves of the diet/supplement banks: admin-published public records and the coach's
 * own customs. Counts ride the chips so the coach sees what each source holds before switching. */
export default function BankSourceFilter({
  value,
  onChange,
  publicCount = 0,
  customCount = 0,
  accent = 'emerald',
  offline = false,
}) {
  const counts = { all: publicCount + customCount, public: publicCount, custom: customCount }
  const activeClass = ACCENTS[accent] || ACCENTS.emerald

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="فیلتر منبع بانک">
        {OPTIONS.map(option => {
          const isActive = value === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={isActive}
              className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ${
                isActive
                  ? activeClass
                  : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
              }`}
            >
              <Icon name={option.icon} size={13} />
              <span>{option.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                }`}
              >
                {fa(counts[option.id])}
              </span>
            </button>
          )
        })}
      </div>
      {offline && (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-300">
          <Icon name="bolt" size={11} />
          <span>سرور در دسترس نیست؛ الگوهای پایه نمایش داده می‌شود</span>
        </span>
      )}
    </div>
  )
}