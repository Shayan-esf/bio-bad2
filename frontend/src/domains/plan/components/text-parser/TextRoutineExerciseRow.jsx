import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { exercisePicker } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

/* One exercise of the preview, with the two things a review needs and a routine row does not:
   what the matcher left on the line that the name does not explain («هر پا», «فلای»), and a way to
   say "that is not the lift I meant" without retyping the note. The chooser is the picker the rest
   of the app already uses, opened next to the lift it guessed. */
export default function TextRoutineExerciseRow({
  item,
  index,
  onChange,
  onRemove
}) {
  const timed = item.mode === 'time'
  const unsure = item.confidence === 'low'

  const choose = () => {
    // One pick closes the sheet again: unlike the add flow, this row is being settled, not filled.
    const picker = exercisePicker(
      ex => {
        onChange({ ...item, id: String(ex.id), name: exerciseNameText(ex) || item.name, confidence: 'high', alternatives: [] })
        picker.close()
      },
      { title: 'انتخاب حرکت', like: item.id }
    )
  }

  // The alternatives are the same bank rows under other spellings; one tap settles the row.
  const takeAlternative = alt => onChange({ ...item, id: alt.id, name: alt.name || item.name, confidence: 'high', alternatives: [] })

  return (
    <div className="flex flex-col gap-2 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 dark:text-blue-400 text-xs font-black flex items-center justify-center shrink-0">
            {toPersianDigits(index + 1)}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--label)] truncate">
              {item.name || 'حرکت ورزشی'}
            </div>
            <div className="text-[10px] text-[var(--label-3)]">
              شناسه: <span className="font-mono">{item.id}</span>
            </div>
            {item.note && (
              <div className="text-[10px] text-[var(--label-2)] mt-0.5">یادداشت خط: {item.note}</div>
            )}
            {unsure && (
              <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                نیاز به تأیید شما
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <div className="flex items-center gap-1 bg-[var(--surface-3)] px-2 py-1 rounded-xl text-xs font-bold text-[var(--label)] border border-black/5 dark:border-white/5">
            <input
              type="number"
              min="1"
              max="20"
              value={item.sets}
              onChange={e => onChange({ ...item, sets: Math.max(1, parseInt(e.target.value, 10) || 1) })}
              className="w-8 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
              aria-label="ست"
            />
            <span className="text-[var(--label-3)]">ست</span>
            <span className="text-[var(--label-3)]">×</span>
            {timed ? (
              <>
                <input
                  type="number"
                  min="5"
                  max="600"
                  step="5"
                  value={item.sec || 0}
                  onChange={e => onChange({ ...item, sec: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                  className="w-10 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
                  aria-label="ثانیه"
                />
                <span className="text-[var(--label-3)]">ثانیه</span>
              </>
            ) : (
              <>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={item.reps}
                  onChange={e => onChange({ ...item, reps: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                  className="w-9 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
                  aria-label="تکرار"
                />
                <span className="text-[var(--label-3)]">تکرار</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 bg-[var(--surface-3)] px-2 py-1 rounded-xl text-xs font-bold text-[var(--label)] border border-black/5 dark:border-white/5">
            <input
              type="number"
              min="0"
              max="500"
              step="0.5"
              value={item.weight || 0}
              onChange={e => onChange({ ...item, weight: Math.max(0, parseFloat(e.target.value) || 0) })}
              className="w-10 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
              aria-label="وزنه"
            />
            <span className="text-[var(--label-3)]">kg</span>
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 active:scale-95 transition-all border-0 bg-transparent cursor-pointer"
            aria-label="حذف حرکت"
            title="حذف حرکت"
          >
            <Icon name="trash" style={{ fontSize: 13 }} />
          </button>
        </div>
      </div>

      {/* Every row of a review can be corrected, not only the ones the matcher was unsure about: a
          lift that looked right on the second try can still be the wrong lift, and this is the last
          screen where fixing it costs nothing. */}
      <div className="flex items-center gap-1.5 flex-wrap ps-8">
        <button
          type="button"
          onClick={choose}
          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer flex items-center gap-1"
        >
          <Icon name="swap" style={{ fontSize: 11 }} />
          <span>حرکت دیگری انتخاب کنید</span>
        </button>
        {(item.alternatives || []).map(alt => (
          <button
            key={alt.id}
            type="button"
            onClick={() => takeAlternative(alt)}
            className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            {alt.name}
          </button>
        ))}
      </div>
    </div>
  )
}
