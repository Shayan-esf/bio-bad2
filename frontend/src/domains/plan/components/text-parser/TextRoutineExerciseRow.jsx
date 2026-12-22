import { useState, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import { exOr, figureOf, gifSrc, imgSrc, isCustomEx, isVideoSrc } from '@domains/exercises/lib/exercises.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { Thumb, autoplayMuted } from '@domains/media/index.js'
import { exerciseDetailSheet, exercisePicker } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

/* The lift as the bank draws it, so a wrong guess is seen instead of read. The catalogue's own loop
   where the person still allows one (the same setting that hides the big clip on the workout, since
   these are the same files over the network); its still otherwise; and Thumb for a lift the person
   wrote themselves, which lives in the local media store and never in the CDN. A clip that will not
   load - offline, a lapsed session - leaves the still, like every other tile in the app (#281). */
function BankMedia({ ex }) {
  const S = useStore(s => s.S)
  const [clipFailed, setClipFailed] = useState(false)
  const figure = figureOf(S)
  const clip = isCustomEx(ex) || !ex?.gif || S.gifSize === 'off' ? null : gifSrc(ex, figure)

  if (!clip || clipFailed) return <Thumb ex={ex} />
  if (!isVideoSrc(clip)) {
    return <img className="thumb" src={clip} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setClipFailed(true)} />
  }
  return (
    <video
      className="thumb"
      src={clip}
      poster={imgSrc(ex, figure)}
      preload="metadata"
      ref={autoplayMuted}
      autoPlay
      muted
      loop
      playsInline
      disablePictureInPicture
      onError={() => setClipFailed(true)}
      aria-hidden="true"
    />
  )
}

/* One number of the row, with its name over it. The old row packed «ست × تکرار kg» into one line
   of three inputs, which read as a sentence and was edited as a puzzle; a review fixes one number
   at a time, so each gets a box of its own and room for a thumb. */
function Field({ label, value, onChange, min, max, step = 1, unit }) {
  const [draft, setDraft] = useState(String(value ?? ''))
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setDraft(String(value ?? ''))
  }, [value, focused])

  return (
    <label className="flex flex-col gap-1 items-stretch rounded-xl bg-[var(--surface-3)] border border-black/5 dark:border-white/5 px-2 py-1.5">
      <span className="text-[10px] font-bold text-[var(--label-3)] text-center">{label}</span>
      <span className="flex items-baseline justify-center gap-1">
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={focused ? draft : value}
          onFocus={() => { setFocused(true); setDraft(String(value ?? '')) }}
          onBlur={() => {
            setFocused(false)
            if (draft === '') { setDraft(String(value ?? '')); return }
            onChange(draft)
          }}
          onChange={e => {
            const raw = e.target.value
            setDraft(raw)
            if (raw !== '') onChange(raw)
          }}
          className="w-full min-w-0 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500/60 rounded font-black text-sm text-[var(--label)]"
          aria-label={label}
        />
        {unit && <span className="text-[10px] font-bold text-[var(--label-3)] shrink-0">{unit}</span>}
      </span>
    </label>
  )
}

/* One exercise of the preview, with the two things a review needs and a routine row does not:
   what the matcher left on the line that the name does not explain («هر پا», «فلای»), and a way to
   say "that is not the lift I meant" without retyping the note. The chooser is the picker the rest
   of the app already uses, opened next to the lift it guessed. */
export default function TextRoutineExerciseRow({
  item,
  index,
  onChange,
  onRemove,
  embedded = false
}) {
  const timed = item.mode === 'time'
  const unsure = item.confidence === 'low'
  // What the id resolved to, not what the line said: this screen exists to catch the difference.
  const ex = exOr(item.id)
  const custom = isCustomEx(ex)
  const muscle = MUSCLE_NAME[ex.tg] || ex.tg || ex.bp
  const bankMeta = [muscle ? t(muscle) : '', ex.eq ? t(ex.eq) : ''].filter(Boolean).join(' · ')
  const bankName = ex.missing ? '' : exerciseNameText(ex)
  // A row whose title already says what the bank row says does not need to say it twice.
  const showBankName = bankName && bankName !== item.name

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
    <div className={embedded
      ? 'flex flex-col gap-3'
      : `flex flex-col gap-3 p-3.5 rounded-2xl bg-[var(--surface-2)] border transition-all ${
        unsure ? 'border-amber-500/35' : 'border-black/8 dark:border-white/8'
      }`}>
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {ex.missing ? (
            <Thumb ex={ex} />
          ) : (
            <button
              type="button"
              onClick={() => exerciseDetailSheet(ex)}
              className="p-0 rounded-xl border-0 bg-transparent cursor-pointer block overflow-hidden"
              title={custom ? 'مشاهده حرکت خودتان' : 'مشاهده حرکت در بانک'}
            >
              <BankMedia ex={ex} />
            </button>
          )}
          <span className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-black flex items-center justify-center shadow-sm ring-2 ring-[var(--surface-2)]">
            {toPersianDigits(index + 1)}
          </span>
        </div>

        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1 text-sm font-bold leading-6 text-[var(--label)] break-words">
              {item.name || bankName || 'حرکت ورزشی'}
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="p-1.5 -mt-1 -me-1 rounded-lg text-rose-500 hover:bg-rose-500/10 active:scale-95 transition-all border-0 bg-transparent cursor-pointer shrink-0"
              aria-label="حذف حرکت"
              title="حذف حرکت"
            >
              <Icon name="trash" style={{ fontSize: 13 }} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {item.sg && !embedded && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                سوپرست
              </span>
            )}
            {unsure && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                نیاز به تأیید شما
              </span>
            )}
          </div>

          {/* The bank entry behind the id, named: «this row of your note became this lift». When the
              two disagree the person sees it here rather than after the plan is saved. */}
          {ex.missing ? (
            <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300 leading-4">
              این شناسه در بانک حرکات نیست
            </div>
          ) : (
            <div className="text-[10px] leading-4 text-[var(--label-2)]">
              <span>{custom ? 'حرکت خودتان' : 'در بانک حرکات'}</span>
              {showBankName && (
                <>
                  <span className="text-[var(--label-3)]">: </span>
                  <span className="font-bold text-[var(--label)]">{bankName}</span>
                </>
              )}
              {bankMeta && <span className="text-[var(--label-3)]"> · {bankMeta}</span>}
            </div>
          )}

          <div className="text-[10px] leading-4 text-[var(--label-3)]">
            شناسه: <span className="font-mono">{item.id}</span>
            {item.repsMin != null && item.reps != null && !timed && (
              <span> · بازه {toPersianDigits(item.repsMin)} تا {toPersianDigits(item.reps)} تکرار</span>
            )}
          </div>
          {item.note && (
            <div className="text-[10px] leading-4 text-[var(--label-2)]">یادداشت خط: {item.note}</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Field
          label="ست"
          value={item.sets}
          min={1}
          max={20}
          onChange={v => onChange({ ...item, sets: Math.max(1, parseInt(v, 10) || 1) })}
        />
        {timed ? (
          <Field
            label="ثانیه"
            value={item.sec || 0}
            min={5}
            max={3600}
            step={5}
            onChange={v => onChange({ ...item, sec: Math.max(1, parseInt(v, 10) || 1) })}
          />
        ) : (
          <Field
            label="تکرار"
            value={item.reps}
            min={1}
            max={100}
            onChange={v => onChange({ ...item, reps: Math.max(1, parseInt(v, 10) || 1) })}
          />
        )}
        <Field
          label="وزنه"
          value={item.weight || 0}
          min={0}
          max={500}
          step={0.5}
          unit="kg"
          onChange={v => onChange({ ...item, weight: Math.max(0, parseFloat(v) || 0) })}
        />
      </div>

      {/* Every row of a review can be corrected, not only the ones the matcher was unsure about: a
          lift that looked right on the second try can still be the wrong lift, and this is the last
          screen where fixing it costs nothing. */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {unsure && (
          <button
            type="button"
            onClick={() => onChange({ ...item, confidence: 'high', alternatives: [] })}
            className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer flex items-center gap-1"
          >
            <Icon name="check" style={{ fontSize: 11 }} />
            <span>تأیید همین حرکت</span>
          </button>
        )}
        <button
          type="button"
          onClick={choose}
          className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer flex items-center gap-1"
        >
          <Icon name="swap" style={{ fontSize: 12 }} />
          <span>حرکت دیگری انتخاب کنید</span>
        </button>
        {(item.alternatives || []).map(alt => (
          <button
            key={alt.id}
            type="button"
            onClick={() => takeAlternative(alt)}
            className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            {alt.name}
          </button>
        ))}
      </div>
    </div>
  )
}
