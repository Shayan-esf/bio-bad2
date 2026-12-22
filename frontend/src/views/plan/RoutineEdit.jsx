import RoutineIllustration, { ROUTINE_ILLUSTRATIONS } from '@shared/ui/RoutineIllustration.jsx'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { activeProfile, exAvailable } from '@domains/exercises/lib/equipment.js'
import { uid, exerciseNameText, weekOrder, weekStartOf, SATURDAY, DAYS, DAYN } from '@shared/lib/i18n/format.js'
import { t, tn, baseLang, getLang, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { supersetUnits, moveRoutineEntry, cleanupSg, exLine, defaultConfig } from '@domains/workout/lib/history/history.js'
import { Thumb } from '@domains/media/components/Media.jsx'
import { glyphPicker, exercisePicker, exConfigSheet, confirmSheet, supersetSheet, startFlow } from '@app/sheets.jsx'
import { supersetMeta, setSupersetMeta } from '@domains/workout/lib/superset-meta.js'
import { estimateRoutineDuration, fmtRest } from '@domains/workout/lib/progression/duration.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { Button, Row, SelectRow, Switch, TextField } from '@shared/ui/controls.jsx'
import SwipeRow from '@shared/ui/SwipeRow.jsx'
import { workoutControls } from '@domains/workout/lib/workout-controls.js'
import { copyRoutine, deleteRoutine, replaceSlotExercise } from '@domains/workout/lib/routines.js'
import { planPrintHTML, printPlan } from '@domains/workout/lib/plan-share.js'
import { MOBILE, printHtml } from '@app/lib/mobile.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { POLICIES_FOR, POLICY_NAME, POLICY_DESC } from '@domains/workout/lib/progression/progression.js'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { loadOfRoutine, rankOf, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { reorderRoutineUnit } from '@domains/workout/lib/routine-edit.js'
import { removeRoutineExercise, undoRemoveRoutineExercise } from './lib/routine-remove.js'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { buildRoutineShareCard } from '@domains/plan/lib/plan-share-card.js'

import { ROUTINE_COLORS, FA_DAY_INITIAL, RoutineGroupSheet } from './RoutineGroupSheet.jsx'
import { ROUTINE_LONG_PRESS_MS, ROUTINE_DRAG_SLOP, useRoutineReorder } from './useRoutineReorder.js'

export { ROUTINE_LONG_PRESS_MS, ROUTINE_DRAG_SLOP, reorderRoutineUnit, removeRoutineExercise, undoRemoveRoutineExercise }

export default function RoutineEdit() {
  const nav = useNavigate()
  const { id } = useParams()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const share = useShareCard()
  const r = S.routines.find(x => x.id === id)
  useEffect(() => { if (!r) nav('/plan') }, [!!r])
  // Editing here has no explicit "save" — every field change persists immediately. A single
  // auto-backup on the way out (not per keystroke) covers the whole editing session, deletion
  // included: this still unmounts after the delete button navigates away.
  useEffect(() => () => useStore.getState().autoBackupNow(), [])
  const edit = fn => update(s => { fn(s.routines.find(x => x.id === id).ex) })
  const reorder = useRoutineReorder(r, r?.ex || [], (sourceIndex, targetSlot) => {
    edit(exercises => { reorderRoutineUnit(exercises, sourceIndex, targetSlot) })
  })
  if (!r) return null
  // The arrows move one exercise (#377): inside its superset, out of it at the edge, and past a
  // whole neighbouring unit otherwise (lib/history/history.js moveRoutineEntry). Drag moves supersets whole.
  const move = (i, dir) => {
    // Guard before update so a stale/boundary activation cannot trigger persistence or cleanup.
    if (!moveRoutineEntry(r.ex, i, dir)) return
    edit(ex => {
      const reordered = moveRoutineEntry(ex, i, dir)
      if (!reordered) return
      ex.splice(0, ex.length, ...reordered)
      cleanupSg(ex)
    })
  }
  // Replace (#110): the picker chooses what goes into slot `i`, and the slot keeps its sets, reps,
  // weight and the rest (lib/workout/routines.js replaceSlotExercise). "+" on a picker row replaces at
  // once; tapping the row opens the new exercise's settings at those numbers first, the way the
  // add flow does. One pick and the picker closes — it is a chooser here, not a stack you keep
  // adding from. A slot that is no longer the exercise the sheet was opened on is left alone.
  const replace = i => {
    const openedOn = r.ex[i]?.id
    const commit = (ex, fn) => {
      picker.close()
      let done = false
      edit(x => { if (x[i] && x[i].id === openedOn) { x[i] = fn(x[i]); done = true } })
      if (done) toast(t('Replaced with “{0}”', exerciseNameText(ex)))
    }
    const picker = exercisePicker((ex, quick) => {
      // The slot and the history as they are now, not as this render saw them: a sync can land
      // while the picker is open, and the new exercise's weight comes from its own sessions.
      const live = useStore.getState().S
      const slot = live.routines.find(x => x.id === id)?.ex[i]
      if (!slot || slot.id !== openedOn) { picker.close(); return }
      // "+" on the exercise that is already in the slot: nothing to replace, and no toast that
      // says something was.
      if (quick && ex.id === openedOn) { picker.close(); return }
      if (quick) { commit(ex, current => replaceSlotExercise(current, ex.id, live, id)); return }
      const next = replaceSlotExercise(slot, ex.id, live, id)
      exConfigSheet(ex, next, cfg => commit(ex, current => ({ id: ex.id, sg: current.sg, ...cfg })), null, r, null, null, t('Replace'))
    }, { title: t('Replace exercise'), like: openedOn })
  }
  // This routine on paper (#282): the weekly printout's page for one session, through the same
  // two print paths — the browser's print dialog (→ Save as PDF) on the web, the native Print
  // plugin in the app, where the WebView has no window.print().
  const printRoutine = () => {
    const owner = useStore.getState().user?.name || ''
    // Android's print manager refuses a job without a name. The editor never leaves a name blank,
    // but a routine that arrived from an import or another client may have none.
    if (MOBILE) printHtml(planPrintHTML(S, owner, { routineId: id }), r.name || t('Routine')).catch(() => { /* dismissed */ })
    else printPlan(S, owner, { routineId: id })
  }
  const toggleLink = i => edit(ex => {
    if (i < 1) return
    const cur = ex[i], prev = ex[i - 1]
    if (cur.sg && prev.sg && cur.sg === prev.sg) delete cur.sg
    else { const gid = prev.sg || ('sg' + uid()); prev.sg = gid; cur.sg = gid }
    cleanupSg(ex)
  })

  const addExercise = () => exercisePicker((ex, quick) => {
    if (quick) {
      edit(x => x.push({ id: ex.id, ...defaultConfig(ex.id) }))
      toast(t('“{0}” added to {1}', exerciseNameText(ex), r.name))
    } else {
      exConfigSheet(ex, null, cfg => edit(x => { x.push({ id: ex.id, ...cfg }) }), null, r)
    }
  })

  const units = supersetUnits(r.ex)
  const unitFirst = new Set(units.filter(u => u.length > 1).map(u => u[0]))
  // Each superset gets a letter and each member its place in the round (A1, A2, B1…), so the
  // order you do them in reads off the list (#293).
  const ssPos = new Map()
  units.filter(u => u.length > 1).forEach((u, k) => u.forEach((idx, n) => ssPos.set(idx, String.fromCharCode(65 + (k % 26)) + (n + 1))))
  const unitOf = new Map(units.flatMap(u => u.map(idx => [idx, u])))
  const editSuperset = i => {
    const sg = r.ex[i]?.sg
    if (!sg) return
    supersetSheet(supersetMeta(r.ex, unitOf.get(i)), meta => edit(ex => { setSupersetMeta(ex, sg, meta) }))
  }
  const inSS = new Set(units.filter(u => u.length > 1).flat())
  const profile = activeProfile(S)
  const missingCount = profile ? r.ex.filter(e => !exAvailable(S, exOr(e.id))).length : 0
  const swipe = workoutControls(S).swipeSets
  const totalSets = r.ex.reduce((sum, e) => sum + (Number(e.sets) || 0), 0)
  const isDeload = r.excludeFromProgression === true
  const isFa = baseLang(getLang()) === 'fa'
  const activeColor = r.color || 'mint'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const dayOrder = weekOrder(ws)

  const toggleDay = day => update(s => {
    s.week = s.week || {}
    const ids = [].concat(s.week[day] || [])
    if (ids.includes(id)) {
      const next = ids.filter(rid => rid !== id)
      if (next.length) s.week[day] = next
      else delete s.week[day]
    } else {
      s.week[day] = [...ids, id]
    }
  })

  const duplicateRoutine = () => {
    const copy = copyRoutine(r, t('Copy'))
    update(s => { s.routines.push(copy) })
    nav('/plan/r/' + copy.id)
  }

  const confirmDeleteRoutine = () => confirmSheet({
    title: t('Delete routine?'), message: t('“{0}” and its exercises will be removed.', r.name), confirmText: t('Delete'), danger: true,
    onConfirm: () => {
      update(s => { deleteRoutine(s, id) })
      nav('/plan')
    }
  })

  const openUgcShare = () => {
    const load = loadOfRoutine(r)
    const { worked } = rankOf(load)
    const workedNames = worked.map(m => t(MUSCLE_NAME[m]))
    const scheduledDays = dayOrder
      .filter(d => [].concat(S.week?.[d] || []).includes(id))
      .map(d => t(DAYN[d]))
    const exercises = r.ex.map(item => ({ name: exerciseNameText(exOr(item.id)) }))
    share.open(buildRoutineShareCard({
      routine: r,
      exercises,
      workedMuscles: workedNames,
      scheduledDays,
      isFa,
      athleteName: user?.name || '',
    }))
  }

  const openGroupPicker = () => {
    const existing = (S.routines || []).map(x => x.group).filter(Boolean)
    useUI.getState().openSheet(close => (
      <RoutineGroupSheet
        current={r.group || ''}
        existing={existing}
        isFa={isFa}
        onSelect={next => update(s => {
          const routine = s.routines.find(x => x.id === id)
          if (!routine) return
          if (next) routine.group = next
          else delete routine.group
        })}
        close={close}
      />
    ))
  }

  const durationMinutes = estimateRoutineDuration(r.ex, S?.restSec || 90)
  const durationLabel = isFa ? `حدود ${toPersianDigits(String(durationMinutes))} دقیقه` : `About ${durationMinutes} min`

  return <div className="narrow routine-edit-page" data-routine-color={activeColor}>
    <PageHeader
      icon="dumbbell"
      iconColor="blue"
      title={
        <input
          className="input routine-title-input"
          defaultValue={r.name}
          aria-label={t('Routine name')}
          onChange={e => update(s => { s.routines.find(x => x.id === id).name = e.target.value.trim() || t('Routine') })}
        />
      }
      onBack={() => nav('/plan')}
      onShare={r.ex.length ? openUgcShare : undefined}
      shareTitle={t("Share")}
      actions={
        <button
          type="button"
          className="iconbtn routine-glyph-btn"
          aria-label={t('Pick an icon')}
          title={t('Pick an icon')}
          onClick={() => glyphPicker(r.emoji, g => update(s => { s.routines.find(x => x.id === id).emoji = g }))}
        >
          {ROUTINE_ILLUSTRATIONS.includes(glyphOf(r.emoji)) ? <RoutineIllustration name={glyphOf(r.emoji)} size={25} /> : <Icon name={glyphOf(r.emoji)} />}
        </button>
      }
    />

    <div className="routine-meta-card">
      <div className="routine-color-row" role="radiogroup" aria-label={t("Routine color")}>
        {ROUTINE_COLORS.map(c => {
          const selected = activeColor === c.id
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={isFa ? c.labelFa : c.labelEn}
              title={isFa ? c.labelFa : c.labelEn}
              className={'routine-color-dot' + (selected ? ' is-selected' : '')}
              style={{ '--swatch': c.hex }}
              onClick={() => update(s => { s.routines.find(x => x.id === id).color = c.id })}
            />
          )
        })}
      </div>

      <div className="routine-schedule-block">
        <div className="routine-meta-label">{t("Schedule")}</div>
        <div className="routine-days-row" role="group" aria-label={t("Schedule")}>
          {dayOrder.map(d => {
            const active = [].concat(S.week?.[d] || []).includes(id)
            const shortLabel = isFa ? FA_DAY_INITIAL[d] : t(DAYS[d]).slice(0, 1)
            return (
              <button
                key={d}
                type="button"
                className={'routine-day-pill' + (active ? ' is-active' : '')}
                aria-label={t(DAYN[d])}
                title={t(DAYN[d])}
                aria-pressed={active}
                onClick={() => toggleDay(d)}
              >
                {shortLabel}
              </button>
            )
          })}
        </div>
      </div>

      <button type="button" className="routine-group-row" onClick={openGroupPicker}>
        <span className="routine-group-lead">
          <span className="routine-group-ico"><IllustratedIcon name="folder" size={24} /></span>
          <span className="routine-group-title">{t("Group")}</span>
        </span>
        <span className="routine-group-trail">
          <span className={'routine-group-val' + (r.group ? '' : ' is-empty')}>
            {r.group || (t("None"))}
          </span>
          <Icon name="chevronLeft" className="routine-group-chev" />
        </span>
      </button>
    </div>

    <div className="routine-hero-panel">
      <div className="routine-summary-pills" aria-label={t('Routine summary')}>
        <span className="routine-summary-pill">
          <IllustratedIcon name="workoutExercises" size={20} />
          <span>{tn('{0} exercise', '{0} exercises', r.ex.length)}</span>
        </span>
        {totalSets > 0 && (
          <span className="routine-summary-pill">
            <IllustratedIcon name="workoutSets" size={20} />
            <span>{tn('{0} set', '{0} sets', totalSets)}</span>
          </span>
        )}
        {durationMinutes > 0 && (
          <span className="routine-summary-pill">
            <IllustratedIcon name="workoutDuration" size={20} />
            <span>{durationLabel}</span>
          </span>
        )}
        {isDeload && (
          <span className="routine-summary-pill is-deload">
            <IllustratedIcon name="workoutDeload" size={20} />
            <span>{t('Deload routine')}</span>
          </span>
        )}
        <Button size="sm" variant="tinted" className="routine-add-btn" onClick={addExercise}>{t('Add exercise')}</Button>
      </div>

      <Button
        variant="primary"
        icon="play"
        disabled={!r.ex.length}
        onClick={() => startFlow([r.id])}
        className="routine-start-btn"
      >
        {t('Start workout')}
      </Button>
    </div>

    <div className={'sect-b routine-prog-card' + (isDeload ? ' is-deload' : '')}>
      <SelectRow iconNode={<IllustratedIcon name="workoutProgression" size={26} />} iconTint="var(--brand-blue)" title={t('Progression')} sheetTitle={t('Progression')}
        value={r.prog || 'linear'} onChange={v => update(s => { s.routines.find(x => x.id === id).prog = v })}
        options={POLICIES_FOR.reps.map(p => ({ value: p, label: t(POLICY_NAME[p]), subtitle: t(POLICY_DESC[p]) }))} />
      {/* Two controls that read alike and are not (issue #294). Progression picks how this
          routine's own targets move, and "No automatic progression" keeps them where they are.
          This switch decides whether the routine's workouts count at all: a deload routine's
          sessions open at its own numbers and are never the baseline the next regular session
          progresses from (session-start.js, history.js entryExcluded). */}
      <Row iconNode={<IllustratedIcon name="workoutDeload" size={26} />} iconTint="var(--orange)" title={t('Deload routine')}
        subtitle={t('Its workouts do not count toward progression. They still show in history and statistics.')}>
        <Switch checked={isDeload} onChange={v => update(s => {
          const routine = s.routines.find(x => x.id === id)
          if (v) routine.excludeFromProgression = true
          else delete routine.excludeFromProgression
        })} />
      </Row>
    </div>
    <div className={'small dim routine-prog-note' + (isDeload ? ' is-deload' : '')}>
      <Icon name={isDeload ? 'info' : 'sparkles'} className="routine-prog-note-ico" aria-hidden="true" />
      <span>{isDeload
        ? t('A deload routine opens at the numbers set here, so the progression above does not apply to it.') + ' ' + t('The next regular target continues from the last included workout.')
        : t(POLICY_DESC[r.prog || 'linear'] || POLICY_DESC.linear) + ' ' + t('Applies to every exercise in this routine that does not set its own rule.')}</span>
    </div>

    {missingCount > 0 && <div className="card routine-warn-card">
      <div className="routine-warn-inner">
        <CardIcon name="warning" tone="amber" size="sm" />
        <div className="small routine-warn-text">{t('{0} of {1} exercises need equipment outside "{2}"', missingCount, r.ex.length, profile.name)}</div>
      </div>
    </div>}
    <p className="routine-ex-subtitle">
      {isFa
        ? 'تعداد ست و وزنهٔ هر حرکت را انتخاب کنید؛ جلسهٔ تمرین با همین مقادیر آماده باز می‌شود.'
        : 'Pick how many sets you want of each one. The workout opens with them ready.'}
    </p>
    {r.ex.length ? <div ref={reorder.listRef} onClickCapture={reorder.onClickCapture}
      className={'list routine-list' + (reorder.drag ? ' is-reordering' : '')}>{r.ex.map((e, i) => {
      // An unresolvable id is shown rather than skipped — hiding it left an entry you
      // could neither see nor delete, but that still turned up in the workout.
      const ex = exOr(e.id)
      const noEquip = profile && !exAvailable(S, ex)
      const linkedPrev = i > 0 && e.sg && r.ex[i - 1].sg === e.sg
      // At a superset's edge an arrow takes the exercise out of it rather than past a neighbour.
      const leavesUp = inSS.has(i) && !linkedPrev
      const leavesDown = inSS.has(i) && r.ex[i + 1]?.sg !== e.sg
      const isDragging = reorder.drag && i >= reorder.drag.first && i <= reorder.drag.last
      const removeHere = () => removeRoutineExercise(id, i)
      // A tap anywhere on the row opens the exercise's sheet; its Remove is the keyboard's way
      // to take it out. The row itself is no button (it holds the link and Move buttons, which a
      // screen reader would lose inside one): the name is, a real <button> a click bubbles up
      // from. The long press treats it as the row (data-row-open, useRoutineReorder).
      const itemMetrics = exLine(e, S.unit, speedUnitOf(S))
      const formattedMetrics = isFa ? toPersianDigits(itemMetrics) : itemMetrics
      const metricParts = formattedMetrics.split(' · ').filter(Boolean)
      const primaryMetric = metricParts[0] || formattedMetrics
      const extraMetrics = metricParts.slice(1)
      const restBadge = e.restSec > 0 ? (isFa ? toPersianDigits(fmtRest(e.restSec)) : fmtRest(e.restSec)) : null
      const indexBadge = isFa ? toPersianDigits(String(i + 1)) : String(i + 1)

      const item = <div className={'item routine-ex-card' + (inSS.has(i) ? ' in-ss' : '')} onClick={() => {
          exConfigSheet(ex, e, cfg => edit(x => { x[i] = { id: x[i].id, sg: x[i].sg, ...(x[i].sg ? { sgName: x[i].sgName, sgRest: x[i].sgRest } : {}), ...cfg }; cleanupSg(x) }), removeHere, r, null, () => replace(i))
        }}>
          <div className="routine-ex-main">
            {/* Shown on pointer devices only (index.css .routine-grip); the Move buttons and the
                long press stay the way in for a keyboard and a finger. */}
            <span className="routine-grip" data-drag-handle aria-hidden="true" title={t('Reorder exercises')}><Icon name="grip" /></span>

            <div className="routine-ex-thumb-wrap">
              <Thumb ex={ex} />
              {ssPos.has(i)
                ? <span className="ss-pos routine-ex-badge is-ss" aria-label={t('Superset position {0}', ssPos.get(i))}>{ssPos.get(i)}</span>
                : <span className="routine-ex-badge" aria-hidden="true">{indexBadge}</span>}
            </div>

            <button type="button" className="grow item-open" data-row-open>
              <span className="routine-ex-title-row">
                <span className={`tt ${exerciseNameClass(ex)}`}>{exerciseNameFor(ex)}</span>
                {noEquip && (
                  <span className="tag routine-equip-tag" title={t('Needs {0}, which isn’t in your active profile', t(ex.eq))}>
                    <Icon name="warning" />
                  </span>
                )}
              </span>

              <span className="routine-ex-meta">
                <span className="ss routine-ex-pill is-volume">{primaryMetric}</span>
                {extraMetrics.map((part, idx) => (
                  <span key={idx} className="routine-ex-pill">{part}</span>
                ))}
                {restBadge && (
                  <span className="routine-ex-pill is-rest">
                    <IllustratedIcon name="workoutDuration" size={20} />
                    <span>{restBadge}</span>
                  </span>
                )}
              </span>
            </button>

            <div className="routine-row-ctrls">
              {i > 0 && <button type="button" className={'iconbtn routine-link-btn' + (linkedPrev ? ' on-ss' : '')} title={t('Superset with exercise above')} aria-label={t('Superset with exercise above')} aria-pressed={!!linkedPrev} onClick={ev => { ev.stopPropagation(); toggleLink(i) }}><Icon name="link" /></button>}
              <div className="routine-move-group">
                <button type="button" className="iconbtn routine-move-btn" aria-label={t('Move up')} title={leavesUp ? t('Move out of the superset') : t('Move up')} disabled={!moveRoutineEntry(r.ex, i, -1)} onClick={ev => { ev.stopPropagation(); move(i, -1) }}><Icon name="chevronUp" /></button>
                <button type="button" className="iconbtn routine-move-btn" aria-label={t('Move down')} title={leavesDown ? t('Move out of the superset') : t('Move down')} disabled={!moveRoutineEntry(r.ex, i, 1)} onClick={ev => { ev.stopPropagation(); move(i, 1) }}><Icon name="chevronDown" /></button>
              </div>
            </div>
          </div>

          {e.note && (
            <div className="routine-ex-note">
              <Icon name="editNote" className="routine-ex-note-ico" aria-hidden="true" />
              <span>{isFa ? toPersianDigits(e.note) : e.note}</span>
            </div>
          )}
        </div>
      return <div key={i} data-routine-row data-ex-index={i}
        className={'routine-drag-row' + (isDragging ? ' is-dragging' : '')}
        style={isDragging ? { transform: `translate3d(0, ${reorder.drag.deltaY}px, 0)` } : undefined}>
        {unitFirst.has(i) && (() => {
          const meta = supersetMeta(r.ex, unitOf.get(i))
          return <button type="button" className="ss-label ss-label-btn" onClick={() => editSuperset(i)} title={t('Name and rest of this superset')}>
            <Icon name="link" /><span className="ss-label-name">{meta.name || t('Superset')}</span>
            {meta.rest > 0 && <span className="dim">· {t('{0} rest after each round', fmtRest(meta.rest))}</span>}
            <Icon name="pencil" />
          </button>
        })()}
        {/* Swipe (v1.3.11, Settings → Swipe actions): toward the start takes the exercise out,
            with an Undo; nothing on the other side. The long press still picks the row up to
            reorder it (a press that has lifted keeps the swipe out), and the row's sheet keeps
            Remove for a keyboard. Rows are keyed by index, so the row shuts when the count changes. */}
        {swipe
          ? <SwipeRow className="swrow-item" deleteLabel={t('Remove')} deleteIcon="minus" closeKey={r.ex.length}
            canSwipe={() => !reorder.lifted()} onDelete={removeHere}>{item}</SwipeRow>
          : item}
      </div>
    })}{reorder.drag && <div className="routine-drop-indicator" data-testid="routine-drop-indicator"
      aria-hidden="true" style={{ top: `${reorder.drag.indicatorTop}px` }} />}</div> : <div className="empty routine-empty-card">
      <CardIcon name="dumbbell" tone="slate" size="lg" className="routine-empty-ico" />
      <p className="routine-empty-text">{t('No exercises yet. Add your first one!')}</p>
    </div>}

    {r.ex.length >= 2 && (
      <div className="small dim routine-superset-tip">
        <Icon name="link" className="routine-superset-tip-ico" aria-hidden="true" />
        <span>{t('Tap the link button on an exercise to superset it with the one above. You’ll do them back-to-back.')}</span>
      </div>
    )}

    {/* Coverage of the routine as planned, so a gap shows up while you're building it
        rather than after a month of training around it. */}
    {r.ex.length > 0 && (() => {
      const load = loadOfRoutine(r)
      const { worked } = rankOf(load)
      return <section className="card routine-muscle-card">
        <div className="routine-muscle-head">
          <div className="routine-muscle-title-group">
            <CardIcon name="flame" tone="mint" size="md" />
            <div className="routine-muscle-heading">
              <h2>{t('What this session hits')}</h2>
            </div>
          </div>
          {worked.length > 0 && (
            <span className="routine-muscle-count">{worked.length}</span>
          )}
        </div>
        <div className="routine-bodymap-stage">
          <BodyMap load={load} body={S.body} />
        </div>
        {worked.length > 0 && (
          <div className="mchips routine-mchips">
            {worked.slice(0, 6).map((m, idx) => (
              <span key={m} className={'mchip' + (idx < 2 ? ' is-primary' : '')}>{t(MUSCLE_NAME[m])}</span>
            ))}
          </div>
        )}
      </section>
    })()}

    <footer className="routine-footer-actions">
      <div className="routine-secondary-actions">
        <Button
          variant="tinted"
          icon="copy"
          className="routine-action-btn"
          onClick={duplicateRoutine}
        >
          {t('Copy routine')}
        </Button>
        <Button
          variant="tinted"
          icon="printer"
          className="routine-action-btn"
          disabled={!r.ex.length}
          onClick={printRoutine}
        >
          {t('Print / Save as PDF')}
        </Button>
      </div>

      <div className="routine-danger-zone">
        <Button
          variant="danger"
          icon="trash"
          className="routine-delete-btn"
          onClick={confirmDeleteRoutine}
        >
          {t('Delete routine')}
        </Button>
      </div>
    </footer>

    <ShareCardStudio {...share.studioProps} />
  </div>
}

