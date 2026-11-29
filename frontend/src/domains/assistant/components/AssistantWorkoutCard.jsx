import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { startFlow } from '@domains/workout/sheets/log-sheets.jsx'
import { buildCombinedEntries } from '@domains/workout/lib/session-merge.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { fmtDate, isoOf, weekDayOffset } from '@shared/lib/i18n/format.js'
import { activeWorkoutLimit, makeUpSession, shortSession, sleepAndEffort } from '../lib/workout-decisions.js'

export default function AssistantWorkoutCard({ S, today, weekStartDay, todayRoutines, doneToday, isFa }) {
  const update = useStore(s => s.update)
  const start = new Date(today + 'T12:00:00')
  start.setDate(start.getDate() - weekDayOffset(start.getDay(), weekStartDay))
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  const until = isoOf(end)
  const limit = activeWorkoutLimit(S, today)
  const [draft, setDraft] = useState(null)
  const [open, setOpen] = useState(false)
  const [confirmMove, setConfirmMove] = useState(false)
  const minutes = draft ?? limit?.minutes ?? 30
  const valid = Number.isInteger(minutes) && minutes >= 10 && minutes <= 90
  const ids = todayRoutines.map(routine => routine.id)
  const canPreview = ids.length > 0 && !doneToday && !S.active
  const preview = open && canPreview && valid
    ? shortSession(buildCombinedEntries(S, ids).entries, minutes, S.restSec) : []
  const move = makeUpSession(S, isoOf(start), today)
  const pattern = open ? sleepAndEffort(S) : null
  const tracked = S.assistantWorkoutLimit
  const weekly = tracked ? (S.workouts || []).filter(w => {
    const day = workoutDay(w)
    return day >= tracked.from && day <= today && day <= tracked.until && w.end > w.start
  }) : []
  const within = weekly.filter(w => w.end - w.start <= tracked.minutes * 60000).length
  const tr = (fa, en) => isFa ? fa : en

  function applyMove() {
    update(state => {
      const current = makeUpSession(state, isoOf(start), today)
      if (!current || current.id !== move.id || current.to !== move.to || current.from !== move.from) return
      state.dayPlan = { ...state.dayPlan, [move.from]: 'rest', [move.to]: move.id }
    })
    setConfirmMove(false)
  }

  return (
    <section className="card mb-4 space-y-3 p-4">
      <button type="button" className="flex w-full items-center justify-between gap-3 text-start font-bold"
        aria-expanded={open} onClick={() => setOpen(!open)}>
        {tr('برنامه‌ریزی با دستیار', 'Plan with BioPad')}
        <span className="muted text-sm">{open ? tr('بستن', 'Close') : tr('باز کردن', 'Open')}</span>
      </button>
      {open && (
        <div className="space-y-3">
          <label className="flex flex-wrap items-center gap-2">
            <span>{tr('زمان در دسترس (دقیقه)', 'Available minutes')}</span>
            <input className="w-20 rounded-lg border border-current/20 bg-transparent p-2"
              type="number" min="10" max="90" value={minutes} onChange={event => setDraft(event.target.valueAsNumber || '')} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={!valid} onClick={() => {
              update(state => { state.assistantWorkoutLimit = { minutes, from: limit?.from ?? today, until } })
              setDraft(null)
            }}>{limit ? tr('به‌روزرسانی سقف هفته', 'Update weekly limit') : tr('ذخیره تا پایان هفته', 'Save through this week')}</button>
            {tracked && <button type="button" className="btn" onClick={() => {
              update(state => { state.assistantWorkoutLimit = null })
              setDraft(null)
            }}>{tr('حذف سقف', 'Remove limit')}</button>}
          </div>
          {tracked && <p className="muted text-sm">
            {tr(`${within} از ${weekly.length} جلسهٔ دارای زمان در سقف ${tracked.minutes} دقیقه · تا ${fmtDate(tracked.until)}`,
              `${within} of ${weekly.length} timed sessions within ${tracked.minutes} minutes · through ${fmtDate(tracked.until)}`)}
          </p>}
          {preview.length > 0 && (
            <div className="space-y-2">
              <p className="font-semibold">{tr(`نسخهٔ کوتاه امروز برای حدود ${minutes} دقیقه`, `Today’s short session for about ${minutes} minutes`)}</p>
              <ul className="space-y-1 text-sm">
                {preview.map((entry, index) => <li key={index}>{exerciseNameFor(EXIDX[entry.id]) || entry.id} · {entry.sets.length} {tr('ست', 'sets')}</li>)}
              </ul>
              <button type="button" className="btn primary" onClick={() => startFlow(ids, (entries, state) => shortSession(entries, minutes, state.restSec))}>
                {tr('شروع نسخهٔ کوتاه', 'Start short session')}
              </button>
              <Link className="btn" to="/assistant" state={{ assistantQuestion: tr(
                `برای تمرین ${today} فقط ${minutes} دقیقه وقت دارم. با توجه به برنامهٔ امروز، آخرین تمرین و داده‌های ثبت‌شدهٔ ریکاوری بگو کدام حرکت‌ها را در اولویت بگذارم.`,
                `I have ${minutes} minutes to train on ${today}. Use my scheduled workout, recent sessions, and recorded recovery to suggest which exercises to prioritize.`,
              ) }}>{tr('بررسی با توجه به ریکاوری', 'Review with recovery data')}</Link>
            </div>
          )}
          {!preview.length && <p className="muted text-sm">{canPreview
            ? tr('برای پیش‌نمایش، ۱۰ تا ۹۰ دقیقه وارد کن و زمان کافی برای یک حرکت در نظر بگیر.', 'Enter 10–90 minutes and allow time for at least one exercise.')
            : tr('نسخهٔ کوتاه وقتی در دسترس است که تمرین امروز آمادهٔ شروع باشد.', 'A short version is available when today’s session is ready to start.')}</p>}
          {move && (
            <div className="space-y-2">
              <p>{tr('جبران جلسه', 'Make up a session')} · {S.routines.find(routine => routine.id === move.id)?.name} · {fmtDate(move.from)} → {fmtDate(move.to)}</p>
              <button type="button" className="btn" onClick={() => confirmMove ? applyMove() : setConfirmMove(true)}>
                {confirmMove ? tr('تأیید جابه‌جایی', 'Confirm move') : tr('جابه‌جایی جلسه', 'Move session')}
              </button>
              {confirmMove && <button type="button" className="btn" onClick={() => setConfirmMove(false)}>{tr('لغو', 'Cancel')}</button>}
            </div>
          )}
          {pattern && (
            <details>
              <summary>{tr('خواب و سختی تمرین', 'Sleep and reported effort')}</summary>
              <p className="muted text-sm">{tr(
                `با مرز ${pattern.pivot} دقیقه خواب، ${pattern.shorter.filter(row => row.tough).length} از ${pattern.shorter.length} روز با خواب کوتاه‌تر و ${pattern.longer.filter(row => row.tough).length} از ${pattern.longer.length} روز دیگر به‌عنوان تمرین سنگین ثبت شدند.`,
                `At a ${pattern.pivot}-minute split, you reported a tough session on ${pattern.shorter.filter(row => row.tough).length}/${pattern.shorter.length} shorter-sleep days and ${pattern.longer.filter(row => row.tough).length}/${pattern.longer.length} other days.`,
              )}</p>
              <ul className="text-sm">{[...pattern.shorter, ...pattern.longer].map(row => (
                <li key={row.day}>{fmtDate(row.day)} · {row.minutes} {tr('دقیقه خواب', 'minutes of sleep')} · {row.tough ? tr('سنگین', 'Tough') : tr('غیرسنگین', 'Not tough')}</li>
              ))}</ul>
            </details>
          )}
          {!pattern && <p className="muted text-sm">{tr(
            'برای مقایسهٔ خواب و سختی تمرین، به حداقل سه روز دارای ثبت در هر گروه خواب کوتاه‌تر و طولانی‌تر نیاز است.',
            'Comparing sleep and effort requires at least three recorded days in each of the shorter- and longer-sleep groups.',
          )}</p>}
        </div>
      )}
    </section>
  )
}
