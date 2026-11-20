import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// The four-part progress rail shared by the full page and the replay sheet. A segment is
// clickable (jump to that tab) and the current one carries the tab's accent.
export default function IntroProgress({ count, index, tone, onSelect }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect?.(i)}
          aria-label={`اسلاید ${toPersianDigits(i + 1)}`}
          aria-current={i === index ? 'step' : undefined}
          className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-900/[0.07] transition-colors hover:bg-slate-900/[0.12] dark:bg-white/10 dark:hover:bg-white/20"
        >
          <span
            className={`absolute inset-y-0 start-0 rounded-full transition-all duration-500 ${
              i < index
                ? 'w-full bg-slate-900/25 dark:bg-white/35'
                : i === index
                  ? `w-full ${tone.bar}`
                  : 'w-0'
            }`}
          />
        </button>
      ))}
    </div>
  )
}
