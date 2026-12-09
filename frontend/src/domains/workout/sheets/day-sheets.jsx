import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
// Moved verbatim out of src/app/sheets.jsx (P4). Day override, day note, weekday assignment and a workout's date and duration editors.
import { useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { fmtDate, todayISO, exCount, DAYN } from '@shared/lib/i18n/format.js'
import { effectiveRoutineIds, NOTE_MAX, workoutDay } from '@domains/workout/lib/history/history.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { Button, Row, Stepper } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { useSheetKeyboard, tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { deriveSessionName } from '@domains/workout/lib/session-merge.js'
import { workoutsOn } from '@domains/workout/lib/history/backfill.js'
import { moveWorkout, sameWorkout, startTimeOf, durationMinOf, setWorkoutDuration, MAX_DURATION_MIN, endsInFuture } from '@domains/workout/lib/workout-date.js'
import { queueRemaining, pinState } from '@domains/sync/lib/queue.js'
import { DAY_NOTE_TAGS, DAY_NOTE_LABEL, DAY_NOTE_ICON, dayNoteOf, canNoteDay, withDayNote } from '@domains/workout/lib/day-notes.js'
import { logPastWorkoutSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'
import { chooseFixedWeek } from '@domains/workout/lib/rotation.js'
import { completedRoutineWorkoutInWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export function DayOverride({ iso, close, onSelectRoutine }) {
  const st = useStore(s => s.S)
  const dayPlan = st?.dayPlan || {}
  const routines = Array.isArray(st?.routines) ? st.routines : []
  const hasOvr = dayPlan[iso] !== undefined
  // A fulfilled pin (a coach session pinned here and since done) reads as no override, as it does
  // everywhere else — the row to clear the leftover entry stays.
  const changed = hasOvr && pinState(st, dayPlan[iso]) !== 'done'
  // The plan the day would have without its override — the weekday's routines, and in a coach
  // week the queue's session for the day in front of them, same as the Home row shows.
  const { [iso]: _ovr, ...noOvr } = dayPlan
  const weeklyNames = effectiveRoutineIds({ ...st, dayPlan: noOvr }, iso).map(id => routines.find(r => r.id === id)?.name).filter(Boolean)
  // A weekday can hold several routines; the per-date override stays single-pick, so picking
  // one here collapses a combined day to it (docs/dev/COMBINE_ROUTINES.md §8). The check marks
  // show everything currently planned for the day.
  const effIds = effectiveRoutineIds(st, iso)
  const isFa = baseLang(getLang()) === 'fa'
  // A planned day in the past with nothing logged was missed — or trained and never logged,
  // like a run you forgot to start the app for (#284). Logging it opens "Log a past workout" on
  // that date with the day's routines picked, where the time and the duration can still change.
  const missed = iso < todayISO() && effIds.length > 0 && !workoutsOn(st, iso).length
  const pastUnlogged = iso < todayISO() && !workoutsOn(st, iso).length
  const logIt = () => { close(); logPastWorkoutSheet({ iso, routineIds: effIds }) }
  // A note on a day off (#261, lib/workout/day-notes.js): offered on today and past days with nothing
  // logged, kept in view on any day that already has one. Quiet on purpose: a row, not a button.
  const note = dayNoteOf(st, iso)
  const canNote = !!note || (canNoteDay(iso) && !workoutsOn(st, iso).length)
  // The coach week's sessions still to do come first, in slot order: picking one here pins it
  // to this day — the same per-date override, read back by queueNext (lib/sync/queue.js). A session
  // already pinned to another day says so in place of its exercise count. Done sessions and
  // your own routines follow in the plain list.
  const remaining = queueRemaining(st)
  // Your own rotation's pass (its rotationId matches the saved rotation) is your loop, not a coach's week.
  const ownLoop = !!st.queue && !!st.rotation && st.queue.rotationId === st.rotation.id
  const coach = remaining.map(id => routines.find(r => r.id === id)).filter(Boolean)
  // Active pins straight from the plan (earliest day per session, today or later) — not the
  // row's 'pinned' items, which leave out the session pinned to today itself.
  const pinnedOn = Object.entries(dayPlan).filter(([d, id]) => d >= todayISO() && remaining.includes(id)).sort()
    .reduce((m, [d, id]) => (m[id] ? m : { ...m, [id]: d }), {})
  const set = v => {
    if (onSelectRoutine) {
      close()
      onSelectRoutine(v)
      return
    }
    update(s => {
      s.dayPlan = s.dayPlan || {}
      if (!v) {
        delete s.dayPlan[iso]
      } else if (v === 'rest') {
        s.dayPlan[iso] = 'rest'
      } else {
        s.dayPlan[iso] = v
        const targetWd = new Date(iso + 'T12:00:00').getDay()
        s.week = s.week || {}
        // Remove v from other weekdays in s.week so moving routine to another day cancels old day
        Object.keys(s.week).forEach(d => {
          if (Number(d) !== Number(targetWd)) {
            const remaining = [].concat(s.week[d] || []).filter(x => x !== v)
            if (remaining.length) s.week[d] = remaining
            else delete s.week[d]
          }
        })
        // Ensure target weekday in s.week has v
        const curWd = [].concat(s.week[targetWd] || [])
        if (!curWd.includes(v)) {
          s.week[targetWd] = [v]
        }
        // Clean up dayPlan overrides for other days that had v
        Object.entries(s.dayPlan).forEach(([dIso, val]) => {
          if (dIso !== iso && val === v) {
            delete s.dayPlan[dIso]
          }
        })
      }
    })
    close()
    toast(v === '' ? t('Back to weekly plan') : v === 'rest' ? t('{0} set to rest', fmtDate(iso)) : t('{0} planned for {1}', (routines.find(r => r.id === v) || {}).name, fmtDate(iso)))
  }
  const row = r => {
    const exCountNum = (r?.ex || r?.exercises || []).length
    const completedWorkout = completedRoutineWorkoutInWeek(st, r, iso)
    const isSelected = effIds.includes(r.id) || Boolean(completedWorkout)
    const isPinnedOther = pinnedOn[r.id] && pinnedOn[r.id] !== iso
    return (
      <div
        key={r.id}
        className={`item transition-all duration-150 ${completedWorkout ? 'cursor-not-allowed opacity-75' : 'cursor-pointer active:scale-[0.985]'} ${
          isSelected
            ? 'bg-emerald-500/[0.08] dark:bg-emerald-400/[0.1] border-emerald-500/50 dark:border-emerald-400/40 shadow-xs ring-1 ring-emerald-500/20'
            : 'hover:bg-[var(--surface-2)] hover:border-slate-300 dark:hover:border-white/10'
        }`}
        aria-disabled={Boolean(completedWorkout)}
        {...(completedWorkout ? {} : tappable(() => set(r.id)))}
      >
        <CardIcon
          className="lrow-i"
          name={glyphOf(r.emoji) || 'dumbbell'}
          tone={isSelected ? 'mint' : 'blue'}
          size="md"
        />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="tt font-semibold text-[15px] text-[var(--label)] leading-tight truncate">
            {r.name}
          </div>
          <div className="ss text-xs text-[var(--label-2)] mt-1">
            {completedWorkout
              ? (isFa ? `انجام‌شده · ${fmtDate(workoutDay(completedWorkout), true)}` : `Completed · ${fmtDate(workoutDay(completedWorkout), true)}`)
              : isPinnedOther ? fmtDate(pinnedOn[r.id], true) : exCount(exCountNum)}
          </div>
        </div>
        {isSelected ? (
          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white dark:bg-emerald-400 dark:text-slate-950 flex items-center justify-center flex-none shadow-xs">
            <Icon name="check" className="accent text-xs font-bold" />
          </div>
        ) : (
          <div className="w-6 h-6 flex items-center justify-center flex-none">
            <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-white/20 transition-colors" />
          </div>
        )}
      </div>
    )
  }
  if (onSelectRoutine) return <>
    <h3>{isFa ? 'انتخاب روتین تمرین' : 'Choose a workout routine'}</h3>
    {routines.length ? (
      <div className="list">{[...coach, ...routines.filter(r => !remaining.includes(r.id))].map(row)}</div>
    ) : (
      <p className="muted">{isFa ? 'هنوز روتینی برای تمرین ندارید.' : 'You have no workout routines yet.'}</p>
    )}
  </>

  return <>
    <div className="mb-4 p-3.5 rounded-2xl bg-white/70 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 shadow-xs backdrop-blur-xs">
      <div className="flex items-center gap-3">
        <CardIcon name="calendar" tone="blue" size="md" />
        <div className="min-w-0 grow">
          <h3 className="text-lg font-bold tracking-tight text-[var(--label)] m-0 leading-tight">
            {fmtDate(iso, true)}
          </h3>
          <div className="muted small text-xs text-[var(--label-2)] mt-1 flex items-center flex-wrap gap-1 leading-normal">
            <span>{t('Weekly plan:')} <strong className="font-semibold text-[var(--label)]">{weeklyNames.length ? deriveSessionName(weeklyNames) : t('Rest')}</strong></span>
            {changed && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                · {t('changed for this day')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
    {missed && (
      <div className="flex gap-2 mb-3.5">
        <Button variant="primary" onClick={logIt} className="flex-1 whitespace-nowrap shadow-xs">
          {isFa ? 'ثبت این جلسه' : t('Log this workout')}
        </Button>
        {effIds[0] && (
          <Button
            variant="secondary"
            onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
            className="flex-1 whitespace-nowrap"
          >
            {isFa ? 'ویرایش روتین' : t('Edit routine exercises')}
          </Button>
        )}
      </div>
    )}
    {!missed && pastUnlogged && (
      <div className="mb-3.5">
        <Button
          variant="secondary"
          icon="plusCircle"
          onClick={() => { close(); logPastWorkoutSheet({ iso, routineIds: [] }) }}
          className="w-full"
        >
          {isFa ? 'ثبت دستی تمرین در این روز (آزاد)' : t('Log a workout on this day')}
        </Button>
      </div>
    )}
    {canNote && <div className="day-note mb-3">
      <div
        className={`item day-note-row cursor-pointer transition-all duration-150 active:scale-[0.985] ${
          note
            ? 'bg-indigo-500/[0.06] dark:bg-indigo-400/[0.08] border-indigo-500/30 dark:border-indigo-400/30 shadow-xs'
            : 'hover:bg-[var(--surface-2)] border-dashed border-slate-300 dark:border-white/15'
        }`}
        {...tappable(() => dayNoteSheet(iso))}
      >
        <CardIcon className="lrow-i" name={note?.tag ? DAY_NOTE_ICON[note.tag] : 'note'} tone={note ? 'indigo' : 'neutral'} size="sm" />
        <div className="grow" style={{ minWidth: 0 }}>
          {note ? (
            <>
              <div className="tt font-semibold text-sm text-[var(--label)] leading-snug">
                {note.tag ? t(DAY_NOTE_LABEL[note.tag]) : t('Day note')}
              </div>
              {note.text && (
                <div className="ss text-xs text-[var(--label-2)] mt-0.5" style={{ whiteSpace: 'pre-wrap' }}>
                  {note.text}
                </div>
              )}
            </>
          ) : (
            <div className="tt text-sm font-medium text-[var(--label-2)]">
              {t('Add a note for this day')}
            </div>
          )}
        </div>
        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center flex-none text-[var(--label-3)]">
          <Icon name={note ? 'pencil' : 'plus'} className="chev text-xs" />
        </div>
      </div>
    </div>}
    {coach.length > 0 && <>
      <h4 className="sec text-[11px] font-bold uppercase tracking-wider text-[var(--label-3)] mt-3 mb-2 px-1">{ownLoop ? t('Your loop') : t('Coach week')}</h4>
      <div className="list" style={{ marginBottom: 10 }}>{coach.map(row)}</div>
    </>}
    <div className="list">
      {routines.filter(r => !remaining.includes(r.id)).map(row)}
      <div
        className={`item cursor-pointer transition-all duration-150 active:scale-[0.985] ${
          effIds.length === 0
            ? 'bg-amber-500/[0.08] dark:bg-amber-400/[0.1] border-amber-500/50 dark:border-amber-400/40 shadow-xs ring-1 ring-amber-500/20'
            : 'hover:bg-[var(--surface-2)] hover:border-slate-300 dark:hover:border-white/10'
        }`}
        {...tappable(() => set('rest'))}
      >
        <CardIcon
          className="lrow-i rest"
          name="batteryCharging"
          tone={effIds.length === 0 ? 'amber' : 'neutral'}
          size="md"
        />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="tt font-semibold text-[15px] text-[var(--label)] leading-tight">
            {t('Rest / skip this day')}
          </div>
        </div>
        {effIds.length === 0 ? (
          <div className="w-6 h-6 rounded-full bg-amber-500 text-white dark:bg-amber-400 dark:text-slate-950 flex items-center justify-center flex-none shadow-xs">
            <Icon name="check" className="accent text-xs font-bold" />
          </div>
        ) : (
          <div className="w-6 h-6 flex items-center justify-center flex-none">
            <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-white/20 transition-colors" />
          </div>
        )}
      </div>
      {hasOvr && (
        <div
          className="item cursor-pointer transition-all duration-150 hover:bg-[var(--surface-2)] active:scale-[0.985] border-dashed border-slate-300 dark:border-white/20"
          {...tappable(() => set(''))}
        >
          <CardIcon className="lrow-i" name="reset" tone="neutral" size="md" />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="tt font-semibold text-[15px] text-[var(--label-2)] leading-tight">
              {t('Back to weekly plan')}
            </div>
          </div>
          <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center flex-none text-[var(--label-3)]">
            <Icon name="chevronLeft" className="text-xs rtl:rotate-0 ltr:rotate-180" />
          </div>
        </div>
      )}
    </div>
    <div className="mt-3.5 pt-1">
      <Button
        variant="ghost"
        icon="calendar"
        onClick={() => {
          try { localStorage.setItem('gym_plan_view', 'schedule') } catch {}
          update(chooseFixedWeek)
          closeThenNav(close, '/plan?view=schedule&mode=week')
        }}
        className="w-full text-xs font-semibold py-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.06] transition-colors"
      >
        {isFa ? 'تنظیم و ویرایش برنامه هفتگی' : t('Edit weekly plan')}
      </Button>
    </div>
  </>
}

export const dayOverrideSheet = (iso, onSelectRoutine) => ui().openSheet(close => (
  <DayOverride iso={iso} close={close} onSelectRoutine={onSelectRoutine} />
))

export function DayNote({ iso, close }) {
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)
  const st = useStore(s => s.S)
  const had = dayNoteOf(st, iso)
  const [tag, setTag] = useState(had?.tag || null)
  const [text, setText] = useState(had?.text || '')
  const write = v => {
    update(s => { s.dayNotes = withDayNote(s.dayNotes, iso, v) })
    close()
  }
  const save = () => {
    const clean = text.trim().slice(0, NOTE_MAX)
    if (!tag && !clean && !had) { close(); return }
    write({ tag, text: clean })
    toast(tag || clean ? t('Noted. See you next session!') : t('Note removed'))
  }
  const remove = () => { write(null); toast(t('Note removed')) }
  return <>
    <h3>{fmtDate(iso, true)}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Life happens. Leave yourself a note, and the missed-day nudge lets this one go.')}</div>
    <div className="chips" style={{ margin: '0 0 12px' }}>
      {DAY_NOTE_TAGS.map(k => <button key={k} className={'chip nocap' + (tag === k ? ' on' : '')} aria-pressed={tag === k}
        onClick={() => setTag(tag === k ? null : k)}><Icon name={DAY_NOTE_ICON[k]} /> {t(DAY_NOTE_LABEL[k])}</button>)}
    </div>
    <textarea ref={noteRef} className="input" rows={3} maxLength={NOTE_MAX} value={text}
      placeholder={t('Anything else? (optional)')}
      onFocus={onNoteFocus} onChange={e => setText(e.target.value)} />
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
    {had && <><div style={{ height: 10 }} /><Button variant="ghost" icon="trash" onClick={remove}>{t('Remove note')}</Button></>}
  </>
}

export const dayNoteSheet = iso => ui().openSheet(close => <DayNote iso={iso} close={close} />)

export function DayAssign({ day, close }) {
  const st = useStore(s => s.S)
  const week = st?.week || {}
  const routines = Array.isArray(st?.routines) ? st.routines : []
  const cur = [].concat(week[day] || [])
  const toggle = id => update(s => {
    s.week = s.week || {}
    const ids = [].concat(s.week[day] || [])
    const willAdd = !ids.includes(id)
    if (willAdd) {
      // Remove id from any other weekday in s.week so routine moves exclusively
      Object.keys(s.week).forEach(d => {
        if (Number(d) !== Number(day)) {
          const remaining = [].concat(s.week[d] || []).filter(x => x !== id)
          if (remaining.length) s.week[d] = remaining
          else delete s.week[d]
        }
      })
      s.week[day] = [...ids, id]
    } else {
      const next = ids.filter(x => x !== id)
      if (next.length) s.week[day] = next
      else delete s.week[day]
    }
    // Clean up stale dayPlan overrides that assigned this routine
    if (s.dayPlan) {
      Object.entries(s.dayPlan).forEach(([dIso, val]) => {
        if (val === id) {
          delete s.dayPlan[dIso]
        }
      })
    }
  })
  const rest = () => {
    update(s => {
      s.week = s.week || {}
      delete s.week[day]
    })
    close()
  }
  return <>
    <h3 style={{ marginBottom: 2 }}>{t(DAYN[day])}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>{t('Pick one routine, or more to train them together.')}</div>
    <div className="list menu-list">
      <div className="item menu-item" {...tappable(rest)}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="batteryCharging" /></span><div className="grow"><div className="tt">{t('Rest day')}</div></div><span className={'menu-on' + (!cur.length ? ' is-on' : '')}><Icon name="check" /></span></div>
      {routines.map(r => {
        const on = cur.includes(r.id)
        const count = (r?.ex || r?.exercises || []).length
        return <div key={r.id} className="item menu-item" aria-pressed={on} {...tappable(() => toggle(r.id))}>
          <span className="lrow-i"><Icon name={glyphOf(r.emoji)} /></span>
          <div className="grow"><div className="tt">{r.name}</div><div className="ss">{exCount(count)}</div></div>
          <span className={'menu-on' + (on ? ' is-on' : '')}><Icon name="check" /></span>
        </div>
      })}
    </div>
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const dayAssignSheet = day => ui().openSheet(close => <DayAssign day={day} close={close} />)

export function WorkoutDateEdit({ w, onDone, close }) {
  const [date, setDate] = useState(w.d)
  const [time, setTime] = useState(startTimeOf(w))
  const today = todayISO()
  const save = () => {
    if (!date || date > today) { toast(t('Pick a day up to today')); return }
    // Nothing to do, and nothing to push: a no-op save and a workout deleted from another
    // sheet both just close.
    if (date === w.d && time === startTimeOf(w)) { close(); return }
    if (!(S().workouts || []).some(x => sameWorkout(x, w))) { close(); return }
    // It keeps its length, so the end it would have is what has to be in the past.
    if (endsInFuture(date, time, durationMinOf(w))) { toast(t('That’s still in the future. Try an earlier start.')); return }
    update(s => {
      const next = moveWorkout(s.workouts, w, date, time)
      if (next) s.workouts = next
    })
    close()
    onDone && onDone()
    toast(t('Workout moved'))
  }
  return <>
    <h3>{t('Change date & time')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('The session keeps its length. Personal records are worked out again from the new order.')}</div>
    <Row icon="calendar" title={t('Date')}>
      <PersianDateField className="timef" value={date} max={today} onChange={e => setDate(e.target.value)} /></Row>
    <Row icon="clock" title={t('Start time')}>
      <input type="time" className="timef" value={time} onChange={e => setTime(e.target.value)} /></Row>
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const workoutDateSheet = (w, onDone) => ui().openSheet(close => <WorkoutDateEdit w={w} onDone={onDone} close={close} />)

export function WorkoutDurationEdit({ w, onDone, close }) {
  const [dur, setDur] = useState(durationMinOf(w))
  // A cleared field reads as 0, and saving that made the session one minute long without a word
  // (QA 1.3.9): it is refused with the reason under the field, and the saved length stays.
  const durInvalid = !(dur >= 1)
  const durTooLong = dur > MAX_DURATION_MIN
  const save = () => {
    if (durInvalid) { toast(t('Enter how long it took (at least 1 minute).')); return }
    if (durTooLong) { toast(t('That’s more than a day. Keep it to 24 hours or less.')); return }
    let changed = false
    update(s => {
      const next = setWorkoutDuration(s.workouts, w, dur)   // at least a minute, however the field was left
      if (next) { s.workouts = next; changed = true }
    })
    close()
    if (!changed) return
    onDone && onDone()
    toast(t('Duration changed'))
  }
  return <>
    <h3>{t('Change duration')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Forgot to finish on time? Set how long the session really took. It keeps its start time and its sets.')}</div>
    {/* min 0, not 1: the stepper would put a cleared field back to 1 as it lost focus to Save. */}
    {/* No max either: one would cut a typo down to a day on blur and save that without a word. */}
    <Stepper label={t('Duration')} unit={t('min')} value={dur} step={5} min={0} decimal={false} invalid={durInvalid || durTooLong} onChange={v => setDur(Math.round(v))} />
    {durInvalid && <div className="small" style={{ color: 'var(--red)', marginTop: 6 }}>{t('Enter how long it took (at least 1 minute).')}</div>}
    {durTooLong && <div className="small" style={{ color: 'var(--red)', marginTop: 6 }}>{t('That’s more than a day. Keep it to 24 hours or less.')}</div>}
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const workoutDurationSheet = (w, onDone) => ui().openSheet(close => <WorkoutDurationEdit w={w} onDone={onDone} close={close} />)
