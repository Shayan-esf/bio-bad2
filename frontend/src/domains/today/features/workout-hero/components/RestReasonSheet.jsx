import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, dateLocale, getLang, t } from '@shared/lib/i18n/i18n.js'
import { DAYS } from '@shared/lib/i18n/format.js'
import { dayNoteOf, withDayNote } from '@domains/workout/lib/day-notes.js'
import { dayOverrideSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { HeaderIconBadge } from '@shared/ui/PageHeader.jsx'

export const REST_REASONS = [
  {
    id: 'sick',
    tone: 'rose',
    icon: 'thermometer',
    fa: 'بیماری',
    en: 'Illness',
    faHint: 'دوره نقاهت و استراحت',
    enHint: 'Recovery & rest',
    activeRow: 'bg-rose-500/[0.08] dark:bg-rose-400/[0.12]',
    checkBg: 'bg-rose-500 text-white',
  },
  {
    id: 'travel',
    tone: 'blue',
    icon: 'plane',
    fa: 'سفر',
    en: 'Travel',
    faHint: 'دوری از باشگاه',
    enHint: 'Away from gym',
    activeRow: 'bg-sky-500/[0.08] dark:bg-sky-400/[0.12]',
    checkBg: 'bg-sky-500 text-white',
  },
  {
    id: 'injured',
    tone: 'amber',
    icon: 'bandage',
    fa: 'آسیب‌دیدگی',
    en: 'Injury',
    faHint: 'مراقبت از بدن',
    enHint: 'Protecting joints',
    activeRow: 'bg-amber-500/[0.08] dark:bg-amber-400/[0.12]',
    checkBg: 'bg-amber-500 text-white',
  },
  {
    id: 'rest',
    tone: 'indigo',
    icon: 'bed',
    fa: 'استراحت',
    en: 'Rest',
    faHint: 'ریکاوری عضلات',
    enHint: 'Scheduled recovery',
    activeRow: 'bg-indigo-500/[0.08] dark:bg-indigo-400/[0.12]',
    checkBg: 'bg-indigo-500 text-white',
  },
]

export function getRestReasonMeta(tag) {
  if (!tag) return null
  return REST_REASONS.find(r => r.id === tag) || null
}

function formatSheetDate(iso, isFa) {
  try {
    const d = new Date(iso + 'T12:00:00')
    const weekday = t(DAYS[d.getDay()])
    const datePart = d.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'long' })
    return isFa ? `${weekday}، ${datePart}` : `${weekday}, ${datePart}`
  } catch {
    return iso
  }
}

export function RestReasonSheet({ iso, close }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const isFa = baseLang(getLang()) === 'fa'
  const existing = dayNoteOf(S, iso)
  const activeTag = existing?.tag || null
  const activeReason = getRestReasonMeta(activeTag)

  const choose = tagId => {
    const nextTag = activeTag === tagId ? null : tagId
    update(s => {
      const nextNote = nextTag
        ? { ...(existing || {}), tag: nextTag }
        : existing
          ? { ...existing, tag: null }
          : null
      s.dayNotes = withDayNote(s.dayNotes, iso, nextNote)
    })
    close()
    const reason = getRestReasonMeta(nextTag)
    useUI.getState().toast(
      reason
        ? (isFa ? `دلیل استراحت ثبت شد: ${reason.fa}` : `Rest reason saved: ${reason.en}`)
        : (isFa ? 'دلیل استراحت حذف شد' : 'Rest reason cleared')
    )
  }

  const handleReplaceWithWorkout = () => {
    close()
    dayOverrideSheet(iso)
  }

  return (
    <div className="px-0.5 pb-1">
      {/* Compact single-row header */}
      <div className="mb-3 flex items-center gap-3 text-start">
        <HeaderIconBadge name={activeReason ? activeReason.icon : 'shieldCheck'} tone={activeReason?.tone || 'blue'} size="md" />
        <h3 className="m-0 min-w-0 truncate text-base font-black tracking-tight text-[var(--label)]">
          {formatSheetDate(iso, isFa)}
        </h3>
      </div>

      {/* Single-row list of rest reasons */}
      <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[var(--surface-2)]/75 divide-y divide-black/[0.06] dark:border-white/[0.08] dark:bg-white/[0.045] dark:divide-white/[0.07]">
        {REST_REASONS.map(reason => {
          const isSelected = activeTag === reason.id
          return (
            <button
              key={reason.id}
              type="button"
              onClick={() => choose(reason.id)}
              aria-pressed={isSelected}
              className={`flex w-full cursor-pointer items-center justify-between gap-3 border-0 px-3.5 py-2.5 text-start transition-colors active:scale-[0.995] ${
                isSelected
                  ? reason.activeRow
                  : 'bg-transparent hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <HeaderIconBadge name={reason.icon} tone={reason.tone} size="sm" />

                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="truncate text-[13.5px] font-extrabold text-[var(--label)]">
                    {isFa ? reason.fa : reason.en}
                  </span>
                  <span className="truncate text-[11px] font-medium text-[var(--label-3)]">
                    {isFa ? reason.faHint : reason.enHint}
                  </span>
                </span>
              </span>

              {isSelected ? (
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full shadow-2xs ${reason.checkBg}`}>
                  <Icon name="check" style={{ fontSize: 11 }} />
                </span>
              ) : (
                <span className="h-4 w-4 shrink-0 rounded-full border border-black/15 dark:border-white/15" />
              )}
            </button>
          )
        })}
      </div>

      {/* Replace Day with Another Day's Workout */}
      <button
        type="button"
        onClick={handleReplaceWithWorkout}
        className="mt-2.5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] px-3.5 py-2.5 text-start transition-all duration-150 hover:bg-blue-500/[0.11] active:scale-[0.99] dark:border-blue-400/20 dark:bg-blue-400/[0.08] dark:hover:bg-blue-400/[0.13]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <HeaderIconBadge name="swap" tone="blue" size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-extrabold text-[var(--label)]">
              {isFa ? 'جایگزینی با برنامه تمرینی روز دیگر' : 'Swap with another workout'}
            </span>
          </span>
        </span>

        <Icon
          name={isFa ? 'chevronLeft' : 'chevronRight'}
          style={{ fontSize: 14 }}
          className="shrink-0 text-[var(--label-3)]"
        />
      </button>

      {activeTag && (
        <button
          type="button"
          onClick={() => choose(activeTag)}
          className="mt-2 w-full cursor-pointer rounded-full border-0 bg-transparent py-1.5 text-xs font-bold text-[var(--label-3)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
        >
          {isFa ? 'حذف دلیل استراحت ثبت‌شده' : 'Clear rest reason'}
        </button>
      )}
    </div>
  )
}

export function openRestReasonSheet(iso) {
  useUI.getState().openSheet(close => <RestReasonSheet iso={iso} close={close} />)
}
