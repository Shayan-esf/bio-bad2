import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, dateLocale, getLang, t } from '@shared/lib/i18n/i18n.js'
import { DAYS } from '@shared/lib/i18n/format.js'
import { dayNoteOf, withDayNote } from '@domains/workout/lib/day-notes.js'
import { dayOverrideSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { WeekArt } from './WeekArt.jsx'
import WorkoutChoiceSheet from '@shared/ui/WorkoutChoiceSheet.jsx'

export const REST_REASONS = [
  {
    id: 'sick',
    fa: 'بیماری',
    en: 'Illness',
    faHint: 'دوره نقاهت و استراحت',
    enHint: 'Recovery & rest',
  },
  {
    id: 'travel',
    fa: 'سفر',
    en: 'Travel',
    faHint: 'دوری از باشگاه',
    enHint: 'Away from gym',
  },
  {
    id: 'injured',
    fa: 'آسیب‌دیدگی',
    en: 'Injury',
    faHint: 'مراقبت از بدن',
    enHint: 'Protecting joints',
  },
  {
    id: 'rest',
    fa: 'استراحت',
    en: 'Rest',
    faHint: 'ریکاوری عضلات',
    enHint: 'Scheduled recovery',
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
        : (t("Rest reason cleared"))
    )
  }

  const handleReplaceWithWorkout = () => {
    close()
    dayOverrideSheet(iso)
  }

  return (
    <WorkoutChoiceSheet
      title={isFa ? 'دلیل استراحت' : 'Rest reason'}
      subtitle={formatSheetDate(iso, isFa)}
      icon={<WeekArt kind={activeReason?.id || 'bed'} size={42} />}
      tone="neutral"
      close={close}
    >
      <div className="workout-choice__reasons">
        {REST_REASONS.map(reason => {
          const isSelected = activeTag === reason.id
          return (
            <button
              key={reason.id}
              type="button"
              onClick={() => choose(reason.id)}
              aria-pressed={isSelected}
              className="workout-choice__reason"
            >
              <span className="workout-choice__reason-top">
                <WeekArt kind={reason.id} size={54} />
                {isSelected && <span className="workout-choice__check"><Icon name="check" size={13} /></span>}
              </span>
              <strong>{isFa ? reason.fa : reason.en}</strong>
              <span className="workout-choice__reason-hint">{isFa ? reason.faHint : reason.enHint}</span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={handleReplaceWithWorkout}
        className="workout-choice__swap"
      >
        <WeekArt kind="workout" size={34} />
        <span className="grow">{t("Swap with another workout")}</span>
        <Icon
          name={isFa ? 'chevronLeft' : 'chevronRight'}
          style={{ fontSize: 14 }}
          className="shrink-0"
        />
      </button>

      {activeTag && (
        <button
          type="button"
          onClick={() => choose(activeTag)}
          className="workout-choice__clear"
        >
          {t("Clear rest reason")}
        </button>
      )}
    </WorkoutChoiceSheet>
  )
}

export function openRestReasonSheet(iso) {
  useUI.getState().openSheet(close => <RestReasonSheet iso={iso} close={close} />, { cls: 'workout-choice-sheet rest-choice' })
}
