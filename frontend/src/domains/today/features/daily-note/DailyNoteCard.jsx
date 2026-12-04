import { CardOpenButton } from '@shared/ui'
import { Link } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { dayNoteOf, withDayNote, ENERGY_LEVELS } from '../../../workout/lib/day-notes.js'

export default function DailyNoteCard({ S, todayISO: iso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const note = dayNoteOf(S, iso)
  const energy = note?.energy
  const selected = ENERGY_LEVELS.find(level => level.val === energy)
  const number = value => isFa ? toPersianDigits(value) : value

  function selectEnergy(value) {
    update(s => {
      const current = dayNoteOf(s, iso)
      const next = { ...current, energy: current?.energy === value ? null : value }
      const hasNote = next.energy || next.quality || next.soreness?.length || next.contextTags?.length || next.text?.trim()
      s.dayNotes = withDayNote(s.dayNotes, iso, hasNote ? next : null)
    })
  }

  return (
    <section data-tone="blue" className="card blue mb-4 p-4" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="flex items-center justify-between gap-2.5">
        <CardIcon name="note" tone="blue" size="md" />
        <div className="min-w-0 flex-1 text-start">
          <h3 className="text-start text-sm font-extrabold text-[var(--label)]">{isFa ? 'یادداشت و حس‌وحال روز' : 'Daily Mood & Notes'}</h3>
          <p className="mt-0.5 text-start text-xs leading-relaxed text-[var(--label-2)]">
            {note?.text?.trim()
              ? (isFa ? 'یادداشت امروز ثبت شده' : 'Today’s note is saved')
              : (isFa ? 'ثبت انرژی و یادداشت کوتاه امروز' : 'Log your energy and a short note')}
          </p>
        </div>
          <CardOpenButton
            as={Link}
            to="/daily-note"
            size="sm"
            label={isFa
              ? (note?.text?.trim() ? 'یادداشت‌ها و تاریخچه' : 'نوشتن یادداشت')
              : (note?.text?.trim() ? 'Notes and history' : 'Write a note')}
          />
      </header>

      <div role="group" aria-label={isFa ? 'امتیاز انرژی امروز' : 'Today’s energy score'} className="mt-3 min-w-0 rounded-2xl bg-blue-500/[0.06] p-3">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <p className="text-xs font-bold text-[var(--label)]">
            {isFa ? 'امروز چقدر انرژی داری؟' : 'How is your energy today?'}
          </p>
          <span role="status" className="text-xs font-semibold text-blue-700 dark:text-blue-300">
            {selected && (isFa ? `ثبت شد: ${selected.label}` : `Saved: ${selected.enLabel}`)}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {[...ENERGY_LEVELS].reverse().map(level => (
            <button
              key={level.val}
              type="button"
              onClick={() => selectEnergy(level.val)}
              aria-label={`${number(level.val)}، ${isFa ? level.label : level.enLabel}`}
              aria-pressed={energy === level.val}
              className="flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-[var(--surface-1)] text-xs font-extrabold text-[var(--label)] ring-1 ring-blue-500/10 hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500 aria-pressed:bg-blue-700 aria-pressed:text-white aria-pressed:ring-blue-700"
            >
              <Icon name={level.icon} size={15} />
              {number(level.val)}
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between gap-2 text-xs text-[var(--label-2)]" aria-hidden="true">
          <span>{isFa ? 'انرژی کم' : 'Low energy'}</span>
          <span>{isFa ? 'انرژی زیاد' : 'High energy'}</span>
        </div>
      </div>


    </section>
  )
}
