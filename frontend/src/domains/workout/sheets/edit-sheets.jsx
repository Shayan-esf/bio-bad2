// Moved verbatim out of src/app/sheets.jsx (P4). Note, media, rename, superset and edit-mode sheets for a logged session.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { completedWorkoutAt } from '@domains/workout/lib/finish-workout.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { nav } from '@app/lib/nav.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import { durationSheet } from '@shared/ui/DurationWheel.jsx'
import { SG_NAME_MAX } from '@domains/workout/lib/superset-meta.js'
import { REST_MAX, fmtRest } from '@domains/workout/lib/progression/duration.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Switch, Row } from '@shared/ui/controls.jsx'
import { useSheetKeyboard } from '@shared/hooks/use-sheet-keyboard.js'
import { editLeftEmpty, editedRecord, editChangesNothing } from '@domains/workout/lib/session-edit.js'
import { mediaGoesToo } from '@domains/workout/sheets/detail-sheets.jsx'
import { confirmSheet, finishWorkout } from '@app/sheets.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export function ExerciseNote({ entryIdx, close }) {
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const A = st.active
  const editing = !!A?.editingWorkoutId
  const entry = A ? A.entries[entryIdx] : null
  const ex = entry ? exOr(entry.id) : null
  const [note, setNote] = useState(entry?.note || '')
  const [pin, setPin] = useState(!!entry?.notePin)
  const [standing, setStanding] = useState(entry ? (st.exNotes?.[entry.id] || '') : '')
  useEffect(() => { if (!entry) close() }, [!entry])
  if (!entry) return null

  const save = () => {
    const today = note.trim().slice(0, NOTE_MAX)
    const always = standing.trim().slice(0, NOTE_MAX)
    update(s => {
      const e = s.active?.entries?.[entryIdx]
      if (e) {
        if (today) { e.note = today; if (pin) e.notePin = true; else delete e.notePin }
        else { delete e.note; delete e.notePin }
      }
      if (!editing) {
        s.exNotes = s.exNotes || {}
        if (always) s.exNotes[entry.id] = always
        else delete s.exNotes[entry.id]
      }
    })
    close()
  }

  return <>
    <h3 className={exerciseNameClass(ex)}>{exerciseNameFor(ex)}</h3>
    <div className="small muted" style={{ marginBottom: 6 }}>{t('This session')}</div>
    <textarea ref={noteRef} className="input" rows={3} maxLength={NOTE_MAX} value={note}
      placeholder={t('How it went, what to change. Saved with today’s workout.')}
      onFocus={onNoteFocus} onChange={e => setNote(e.target.value)} />
    <div style={{ height: 10 }} />
    <div className="sect-b">
      <Row icon="pin" iconTint="var(--yellow)" title={t('Show this next time')}
        subtitle={t('Brings it up again the next time you train this exercise.')}>
        <Switch checked={pin} onChange={setPin} disabled={!note.trim()} />
      </Row>
    </div>
    {!editing && <>
      <div style={{ height: 18 }} />
      <div className="small muted" style={{ marginBottom: 6 }}>{t('Always for this exercise')}</div>
      <textarea className="input" rows={2} maxLength={NOTE_MAX} value={standing}
        placeholder={t('Seat height, pin position, a form cue. Shown every session.')}
        onChange={e => setStanding(e.target.value)} />
    </>}
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const exerciseNoteSheet = entryIdx => ui().openSheet(close => <ExerciseNote entryIdx={entryIdx} close={close} />)

export function SetNote({ entryIdx, setIdx, close }) {
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)
  const row = useStore(s => s.S.active?.entries?.[entryIdx]?.sets?.[setIdx])
  const update = useStore(s => s.update)
  const [note, setNote] = useState(row?.note || '')

  useEffect(() => { if (!row) close() }, [!row])
  if (!row) return null

  const save = () => {
    const text = note.trim().slice(0, NOTE_MAX)
    update(s => {
      const set = s.active?.entries?.[entryIdx]?.sets?.[setIdx]
      if (!set) return
      if (text) set.note = text
      else delete set.note
    }, true)
    close()
  }

  return <>
    <h3>{t('Set note')}</h3>
    <textarea ref={noteRef} className="input" rows={4} maxLength={NOTE_MAX} value={note}
      placeholder={t('Anything specific to remember about this set.')}
      onFocus={onNoteFocus} onChange={event => setNote(event.target.value)} />
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const setNoteSheet = (entryIdx, setIdx) =>
  ui().openSheet(close => <SetNote entryIdx={entryIdx} setIdx={setIdx} close={close} />)

export function SessionNote({ close }) {
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const A = st.active
  const [note, setNote] = useState(A?.note || '')
  useEffect(() => { if (!A) close() }, [!A])
  if (!A) return null

  const save = () => {
    const text = note.trim().slice(0, NOTE_MAX)
    update(s => { if (!s.active) return; if (text) s.active.note = text; else delete s.active.note })
    close()
  }

  return <>
    <h3>{t('Session note')}</h3>
    <textarea ref={noteRef} className="input" rows={4} maxLength={NOTE_MAX} value={note}
      placeholder={t('How the session went as a whole.')}
      onFocus={onNoteFocus} onChange={e => setNote(e.target.value)} />
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const sessionNoteSheet = () => ui().openSheet(close => <SessionNote close={close} />)

export function SessionMedia({ close }) {
  const st = useStore(s => s.S)
  const A = st.active
  useEffect(() => { if (!A) close() }, [!A])
  if (!A) return null

  return (
    <div className="session-media-sheet">
      <div className="sheet-header" style={{ marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>{t('Photos & videos')}</h3>
        <p className="dim small" style={{ margin: '4px 0 0' }}>
          {t('A progress photo or a form-check video, kept with this workout.')}
        </p>
      </div>
      <WorkoutMediaSection w={A} hint />
      <div style={{ height: 16 }} />
      <Button variant="primary" onClick={close}>{t('Done')}</Button>
    </div>
  )
}

export const sessionMediaSheet = () => ui().openSheet(close => <SessionMedia close={close} />)

export function RenameWorkout({ close }) {
  const inputRef = useRef(null)
  const onFocus = useSheetKeyboard(inputRef)
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const A = st.active
  const [name, setName] = useState(A?.name || '')
  useEffect(() => { if (!A) close() }, [!A])
  if (!A) return null

  const trimmed = name.trim().slice(0, 60)
  const canSave = trimmed.length > 0

  const save = () => {
    if (!canSave) return
    update(s => {
      if (!s.active) return
      s.active.name = trimmed
      s.active.customName = true
    })
    close()
  }

  return <>
    <h3>{t('Rename workout')}</h3>
    <input ref={inputRef} className="input" type="text" autoFocus maxLength={60} value={name}
      placeholder={t('Workout title')}
      onFocus={onFocus} onChange={e => setName(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter' && canSave) save() }} />
    <div style={{ height: 18 }} />
    <Button variant="primary" disabled={!canSave} onClick={save}>{t('Save')}</Button>
  </>
}

export const renameWorkoutSheet = () => ui().openSheet(close => <RenameWorkout close={close} />)

export function SupersetSettings({ meta, onSave, close }) {
  const inputRef = useRef(null)
  const onFocus = useSheetKeyboard(inputRef)
  const [name, setName] = useState(meta.name || '')
  const [rest, setRest] = useState(meta.rest || 0)
  const save = () => { onSave({ name: name.trim().slice(0, SG_NAME_MAX), rest }); close() }
  return <>
    <h3>{t('Superset')}</h3>
    <input ref={inputRef} className="input" type="text" maxLength={SG_NAME_MAX} value={name}
      placeholder={t('Name, e.g. Arm finisher')} onFocus={onFocus} onChange={e => setName(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter') save() }} />
    <div style={{ height: 12 }} />
    <div className="list">
      <Row icon="timer" iconTint="var(--orange)" title={t('Rest after each round')}
        value={rest > 0 ? fmtRest(rest) : t('Longest exercise rest')} accessory="chevron"
        onClick={() => durationSheet({ title: t('Rest after each round'), value: rest, max: REST_MAX, off: t('Longest exercise rest'),
          footer: t('Without one, the superset rests as long as its longest exercise rest.'), onDone: setRest })} />
    </div>
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const supersetSheet = (meta, onSave) => ui().openSheet(close => <SupersetSettings meta={meta} onSave={onSave} close={close} />)

export function WorkoutComplete({ close }) {
  const clockStopped = completedWorkoutAt(useStore(s => s.S.active)) != null
  return <div style={{ textAlign: 'center', padding: '8px 0' }}>
    <div style={{
      display: 'grid', justifyItems: 'center', gap: 14, marginBottom: 16,
      padding: '26px 20px 20px', borderRadius: 24,
      background: 'color-mix(in srgb, #22c55e 9%, var(--surface))',
    }}>
      <div role="status" aria-live="polite" aria-label="همه حرکت‌ها کامل شد" style={{
        position: 'relative', width: 108, height: 108, display: 'grid', placeItems: 'center', borderRadius: '50%',
        background: 'color-mix(in srgb, #22c55e 12%, var(--surface))',
        boxShadow: '0 0 0 9px color-mix(in srgb, #22c55e 6%, transparent)',
      }}>
        <span aria-hidden="true" style={{ position: 'absolute', top: 5, right: 3, color: '#16a34a', fontSize: 22 }}>✦</span>
        <span aria-hidden="true" style={{ position: 'absolute', bottom: 8, left: 0, color: '#22c55e', fontSize: 15 }}>✦</span>
        <span aria-hidden="true" style={{ width: 76, height: 76, display: 'grid', placeItems: 'center', borderRadius: '50%', color: 'white', background: 'linear-gradient(145deg, #4ade80, #15803d)', boxShadow: '0 8px 18px rgba(22, 163, 74, .28), inset 0 1px 2px rgba(255,255,255,.35)' }}>
          <svg width="45" height="45" viewBox="0 0 48 48" fill="none"><path d="M12 24.5 20.5 33 36.5 16" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>
      <strong style={{ color: 'var(--label)', fontSize: 16 }}>همهٔ حرکت‌ها کامل شد</strong>
      <div role="progressbar" aria-label="تکمیل تمرین" aria-valuemin={0} aria-valuemax={100} aria-valuenow={100}
        style={{ width: '100%', height: 8, overflow: 'hidden', borderRadius: 999, background: 'color-mix(in srgb, #15803d 15%, var(--surface))' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 'inherit', background: '#22c55e' }} />
      </div>
    </div>
    <h3 style={{ margin: '8px 0' }}>{t("That's the whole workout!")}</h3>
    <div className="muted small" style={{ marginBottom: 16 }}>{clockStopped
      ? 'زمان تمرین ثبت شده؛ می‌توانی تمرین را ذخیره کنی یا حرکت دیگری اضافه کنی.'
      : 'با انجام همهٔ حرکت‌های این جلسه، تمرینت را کامل کردی. می‌توانی تمامش کنی یا یک حرکت دیگر اضافه کنی.'}</div>
    <Button variant="primary" icon="flag" onClick={() => { close(); finishWorkout() }}>{t('Finish workout')}</Button>
    <div style={{ height: 8 }} />
    <Button onClick={() => { close(); useUI.getState().toast(t('Keep going: tap “+ Add exercise” below')) }}>{t('Continue workout')}</Button>
  </div>
}

export const workoutCompleteSheet = () => ui().openSheet(close => <WorkoutComplete close={close} />, { kind: 'center' })

export function saveWorkoutEdits(onExit = () => nav('/history')) {
  // A save decision left open after the editor already closed (a second prompt from a route
  // exit that raced the first save) has nothing to save or delete: it only finishes leaving.
  if (!S().active?.editingWorkoutId) { onExit(); return }
  // An edit that unticked or removed every set would save a workout with nothing in it, which
  // the history would still list and count as a training day. Deleting it is what that edit
  // means; Keep editing goes back to the sets.
  if (editLeftEmpty(S().active)) {
    confirmSheet({
      title: t('Delete workout?'),
      message: t('No sets are left in this workout, so there is nothing to save. Delete it from your history?') + mediaGoesToo(editedRecord(S())),
      confirmText: t('Delete workout'), cancelText: t('Keep editing'), danger: true,
      onConfirm: () => {
        useStore.getState().deleteHistoryEdit()
        useUI.getState().stopRest()
        useUI.getState().stopWork()
        useStore.getState().autoBackupNow()
        toast(t('Workout deleted'))
        onExit()
      },
    })
    return
  }
  try {
    useStore.getState().saveHistoryEdit()
    useUI.getState().stopRest()
    useUI.getState().stopWork()
    useStore.getState().autoBackupNow()
    toast(t('Workout updated'))
    onExit()
  } catch (error) { toast(t(error.message)) }
}

export let savePrompt = null

export const promptOpen = () => !!savePrompt && useUI.getState().sheets.some(x => x.id === savePrompt.id)

export function exitWorkoutEdit(onExit = () => nav('/history')) {
  if (!S().active?.editingWorkoutId) { onExit(); return }
  if (promptOpen()) { savePrompt.onExit = onExit; return }
  const prompt = { id: null, onExit }
  const done = () => prompt.onExit()
  const leave = () => {
    // A stale prompt's Don't save must not throw away whatever is in S.active by now.
    if (!S().active?.editingWorkoutId) { done(); return }
    useStore.getState().discardHistoryEdit()
    useUI.getState().stopRest()
    useUI.getState().stopWork()
    done()
  }
  // Nothing to save: closing just closes, as it does for a workout only looked at.
  if (editChangesNothing(S())) { leave(); return }
  prompt.id = ui().openSheet(close => <>
    <h3>{t('Save workout changes?')}</h3>
    <p className="muted">{t('Save your edits to this workout, or keep the original record.')}</p>
    <Button variant="primary" onClick={() => { close(); saveWorkoutEdits(done) }}>{t('Save changes')}</Button>
    <div style={{ height: 8 }} />
    <Button onClick={() => { close(); leave() }}>{t("Don't save")}</Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{t('Keep editing')}</Button>
  </>, { kind: 'center' })?.id
  savePrompt = prompt
}
