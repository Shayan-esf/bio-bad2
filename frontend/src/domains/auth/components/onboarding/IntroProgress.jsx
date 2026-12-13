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
          className="relative h-11 flex-1 overflow-hidden rounded-full bg-transparent after:absolute after:inset-x-0 after:top-1/2 after:h-2 after:-translate-y-1/2 after:rounded-full after:bg-slate-900/[0.07] dark:after:bg-white/10 transition-colors hover:bg-slate-900/[0.12] dark:bg-white/10 dark:hover:bg-white/20"
        >
          <span
            className={`absolute z-10 start-0 top-1/2 h-2 -translate-y-1/2 rounded-full transition-all duration-500 ${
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
