import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const fa = toPersianDigits

const TONES = {
  amber: {
    iconBg: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    badge: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  emerald: {
    iconBg: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  violet: {
    iconBg: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
    badge: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  sky: {
    iconBg: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    badge: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  purple: {
    iconBg: 'bg-purple-500/12 text-purple-600 dark:text-purple-400',
    badge: 'border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-300',
  },
}

export default function ProgramBankGroup({
  title,
  subtitle,
  icon = 'layers',
  badgeText,
  badgeTone = 'amber',
  count = 0,
  action = null,
  bare = false,
  children,
}) {
  const tone = TONES[badgeTone] || TONES.amber

  return (
    <section className={bare ? 'space-y-3' : 'space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-2.5 sm:p-3.5 shadow-xs'}>
      <div
        className={`flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between ${
          bare ? '' : 'border-b border-[var(--sep)]/70 pb-3'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3">
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-2xl ${tone.iconBg}`}>
            <Icon name={icon} size={18} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="m-0 text-sm font-black text-[var(--label)] leading-snug">
                {title}
              </h3>
              {badgeText && (
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${tone.badge}`}>
                  {badgeText}
                </span>
              )}
              <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                {fa(count)} مورد
              </span>
            </div>
            {subtitle && (
              <p className="m-0 mt-0.5 text-[11px] leading-4 text-[var(--label-3)]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {action && (
          <div className="self-end sm:self-auto shrink-0">
            {action}
          </div>
        )}
      </div>

      <div className={bare ? '' : 'pt-1'}>
        {children}
      </div>
    </section>
  )
}
