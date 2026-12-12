import { useDeferredValue, useMemo, useRef, useState } from 'react'

import { useStore } from '@store/core/useStore.js'

import { EXIDX, BODYPARTS, allExercises, equipmentOf, searchExercises, similarExercises } from '@domains/exercises/lib/exercises.js'

import { activeProfile, exAvailable } from '@domains/exercises/lib/equipment.js'

import { fmtNum, exCount, uid } from '@shared/lib/i18n/format.js'

import { buildSets, defaultConfig, modeOf, applyIntensifierPlan } from '@domains/workout/lib/history/history.js'


import { dropGrid } from '@domains/workout/lib/plates.js'


import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'


import { Thumb } from '@domains/media/index.js'






import Icon from '@shared/ui/Icon.jsx'

import { Button } from '@shared/ui/controls.jsx'



import MuscleExplorer from '@domains/exercises/components/MuscleExplorer.jsx'

import ExerciseViewToggle from '@domains/exercises/components/ExerciseViewToggle.jsx'

import { sameMuscleFirst, swapMuscleOf, getSmartExerciseSwaps } from '@domains/exercises/lib/similar-exercises.js'

import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'



import { dbLoadFor, withMeaning, historyAs, ownedWeightsFor } from '@domains/exercises/lib/dumbbells.js'

import { defaultIncrement, weightIncrement } from '@domains/workout/lib/progression/progression.js'






import { swapActiveExercise } from '@domains/workout/lib/active-exercise-swap.js'

import { useSheetKeyboard, useRevealActiveChip, tappable } from '@shared/hooks/use-sheet-keyboard.js'

import { useAutoMore } from '@shared/hooks/use-auto-more.js'

import { isFav, sortFavouritesFirst } from '@domains/exercises/lib/favourites.js'

import { buildPlannedEntry, builtOutOfProgression } from '@domains/workout/lib/session-start.js'

import { sessionHistory } from '@domains/workout/lib/history/backfill.js'

import { confirmSheet } from '@app/sheets.jsx'

import { useUI } from '@store/ui/useUI.js'


const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

import { customExSheet } from './custom-exercise.jsx'

import { exConfigSheet } from './ex-config.jsx'


export function SmartSwapPanel({ likeEx, all, onPick, hasSearch }) {
  if (hasSearch || !likeEx) return null
  const isFa = baseLang(getLang()) === 'fa'
  const [swapReason, setSwapReason] = useState('all') // 'all' | 'busy' | 'joint'
  const [smartEq, setSmartEq] = useState('all') // 'all' | 'dumbbell' | 'cable' | 'bodyweight' | 'machine' | 'barbell'

  const smartSwaps = useMemo(() => {
    return getSmartExerciseSwaps(all, likeEx, {
      reason: swapReason,
      eqFilter: smartEq,
      limit: 3,
    })
  }, [all, likeEx, swapReason, smartEq])

  const EQ_ITEMS = [
    { id: 'all', label: isFa ? 'همه' : 'All' },
    { id: 'dumbbell', label: isFa ? 'دمبل' : 'Dumbbell' },
    { id: 'cable', label: isFa ? 'کابل' : 'Cable' },
    { id: 'bodyweight', label: isFa ? 'وزن بدن' : 'Bodyweight' },
    { id: 'machine', label: isFa ? 'دستگاه' : 'Machine' },
    { id: 'barbell', label: isFa ? 'هالتر' : 'Barbell' },
  ]

  return (
    <div className="smart-swap-panel" role="region" aria-label={isFa ? 'تعویض هوشمند حرکت' : 'Smart Exercise Swap'}>
      <div className="smart-swap-hero-box">
        <div className="smart-swap-current-card">
          <div className="smart-swap-current-info">
            <span className="smart-swap-eyebrow">{isFa ? 'حرکت فعلی' : 'Current exercise'}</span>
            <span className={'tt smart-swap-current-name ' + exerciseNameClass(likeEx)}>
              {exerciseNameFor(likeEx)}
            </span>
          </div>
          <div className="smart-swap-current-tags">
            <span className="smart-swap-pill-tag">
              <span>{t(MUSCLE_NAME[likeEx.tg] || likeEx.tg || likeEx.bp)}</span>
            </span>
            {likeEx.eq && <span className="smart-swap-pill-tag">{t(likeEx.eq)}</span>}
          </div>
        </div>

        <div className="smart-swap-filter-label">{isFa ? 'دلیل تعویض (اختیاری)' : 'Reason for swapping (optional)'}</div>
        <div className="smart-swap-triggers-row" role="group" aria-label={isFa ? 'دلیل تعویض' : 'Reason for swapping'}>
          <button
            type="button"
            className={`smart-trigger-btn busy ${swapReason === 'busy' ? 'active' : ''}`}
            aria-pressed={swapReason === 'busy'}
            onClick={() => setSwapReason(r => r === 'busy' ? 'all' : 'busy')}
          >
            <Icon name="bolt" />
            <span className="smart-trigger-title">{isFa ? 'دستگاه اشغال است' : 'Machine Busy'}</span>
          </button>

          <button
            type="button"
            className={`smart-trigger-btn joint ${swapReason === 'joint' ? 'active' : ''}`}
            aria-pressed={swapReason === 'joint'}
            onClick={() => setSwapReason(r => r === 'joint' ? 'all' : 'joint')}
          >
            <Icon name="heart" />
            <span className="smart-trigger-title">{isFa ? 'درد مفاصل' : 'Joint Pain'}</span>
          </button>
        </div>

        <div className="smart-swap-eq-section">
          <span className="smart-swap-eq-label">
            <span>{isFa ? 'تجهیزات جایگزین' : 'Alternative equipment'}</span>
          </span>
          <div className="smart-swap-eq-strip">
            {EQ_ITEMS.map(item => (
              <button
                key={item.id}
                type="button"
                className={`smart-swap-eq-btn ${smartEq === item.id ? 'active' : ''}`}
                aria-pressed={smartEq === item.id}
                onClick={() => setSmartEq(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {smartSwaps.length > 0 && (
        <div className="smart-swap-suggestions">
          <div className="smart-swap-suggestions-header">
            {isFa
              ? (swapReason === 'busy' ? 'جایگزین‌های بدون معطلی' : swapReason === 'joint' ? 'حرکات مفصل‌پسند با تمرکز مشابه' : 'پیشنهاد تعویض با تمرکز مشابه')
              : (swapReason === 'busy' ? 'No-wait alternatives' : swapReason === 'joint' ? 'Joint-friendly, same stimulus' : 'Matched alternatives')}
          </div>

          <div className="smart-swap-cards-list">
            {smartSwaps.map(alt => (
              <div key={alt.id} className="smart-swap-card">
                <div className="smart-swap-card-main">
                  <Thumb ex={alt} />
                  <div className="smart-swap-card-info">
                    <span className={'tt smart-swap-card-name ' + exerciseNameClass(alt)}>
                      {exerciseNameFor(alt)}
                    </span>
                    <div className="smart-swap-card-sub">
                      <span>{t(MUSCLE_NAME[alt.tg] || alt.tg || alt.bp)}</span>
                      <span className="dot-sep">·</span>
                      <span className="eq-label">{t(alt.eq)}</span>
                    </div>
                  </div>
                </div>

                <div className="smart-swap-card-actions">
                  <button
                    type="button"
                    className="smart-swap-instant-btn"
                    onClick={() => onPick(alt, true)}
                    title={isFa ? 'جایگزینی آنی در تمرین' : 'Instant swap'}
                  >
                    <Icon name="swap" />
                    <span>{isFa ? 'تعویض' : 'Swap'}</span>
                  </button>
                  <button
                    type="button"
                    className="smart-swap-config-btn"
                    onClick={() => onPick(alt, false)}
                    title={isFa ? 'تنظیم ست‌ها و وزنه‌ها' : 'Configure sets'}
                  >
                    <Icon name="slider" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="smart-swap-catalogue-divider">
        <span className="divider-line" />
        <span className="divider-text">
          {isFa ? 'یا جستجو و انتخاب دستی از بانک حرکات' : 'Or search full catalogue'}
        </span>
        <span className="divider-line" />
      </div>
    </div>
  )
}

export function usageMap(st) {
  const u = {}
  st.routines.forEach(r => r.ex.forEach(e => { u[e.id] = (u[e.id] || 0) + 1 }))
  st.workouts.forEach(w => w.entries.forEach(e => { u[e.id] = (u[e.id] || 0) + 1 }))
  return u
}

export const SAME = '≈'

export function ExercisePicker({ onPick, title, close, like }) {
  const st = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const usage = usageMap(st)
  const [q, setQ] = useState('')
  // What a swap is away from: the picker opens on what trains the same muscle, if anything you
  // can use does, and "All" is one tap back to everything.
  const likeEx = like ? (EXIDX[like] || allExercises(st).find(e => e.id === like) || null) : null
  // A muscle nothing else trains gets no chip at all rather than one that lists nothing.
  const likeTg = swapMuscleOf(likeEx) && sameMuscleFirst(allExercises(st), likeEx).length ? swapMuscleOf(likeEx) : ''
  const [bp, setBp] = useState(() => {
    if (!likeTg) return ''
    const prof = activeProfile(st)
    return sameMuscleFirst(allExercises(st), likeEx).some(e => !prof || exAvailable(st, e)) ? SAME : ''
  })                                        // '' = all, '★' = chosen, '☆' = favourites, '≈' = same muscle, else a body part
  const [eq, setEq] = useState('')          // '' = any equipment
  const [showAll, setShowAll] = useState(false)
  const [shown, setShown] = useState(50)
  const [byMuscle, setByMuscle] = useState(false)
  const searchRef = useRef(null)
  const bpStrip = useRef(null), eqStrip = useRef(null)
  const onSearchFocus = useSheetKeyboard(searchRef)
  const moreRef = useAutoMore(() => setShown(s => s + 50))
  const all = allExercises(st)
  const profile = activeProfile(st)
  const inScope = e => bp === '★' ? usage[e.id] : bp === '☆' ? isFav(st, e.id) : (!bp || e.bp === bp)
  let base = searchExercises(bp === SAME ? sameMuscleFirst(all, likeEx) : all.filter(inScope), q)
  if (bp === '★') base = [...base].sort((a, b) => (usage[b.id] - usage[a.id]) || exerciseNameFor(a).localeCompare(exerciseNameFor(b)))
  const eqFiltered = (profile && !showAll) ? base.filter(e => exAvailable(st, e)) : base
  const eqOpts = equipmentOf(eqFiltered)
  // Drop the equipment filter if the search narrowed it away, so you never hit a dead end.
  const eqOn = eqOpts.includes(eq) ? eq : ''
  // Favourites float to the top of whatever the filters left (issue #6), the rest keeps its order.
  // On the same-muscle list the equipment order wins: what is on the same kit comes first,
  // favourites leading within each half.
  const ranked = sortFavouritesFirst(eqOn ? eqFiltered.filter(e => e.eq === eqOn) : eqFiltered, st)
  const f = bp === SAME ? sameMuscleFirst(ranked, likeEx) : ranked
  const chosenCount = Object.keys(usage).length
  const favCount = (st.favEx || []).length
  const special = bp === '★' || bp === '☆'
  // The Library's live result count (GitLab !31), for the same reason: how many are left.
  const narrowed = !!(q.trim() || bp || eqOn)
  useRevealActiveChip(bpStrip, bp)
  useRevealActiveChip(eqStrip, eqOn)
  // Close but not exact (a typo too many, most of the words, a similar name), listed under the
  // results once you have scrolled to their end, so a search almost never ends on nothing.
  // Worked out a beat behind the typing (useDeferredValue): the list itself never waits for it.
  const qLate = useDeferredValue(q)
  const similar = q.trim() && qLate === q && !special && f.length <= shown
    ? similarExercises((profile && !showAll ? all.filter(e => exAvailable(st, e)) : all).filter(e => bp === SAME || !bp || e.bp === bp), q, f, f.length ? 12 : 30)
    : []
  const pickRow = e => <div key={e.id} className="item" {...tappable(() => onPick(e))}>
        <Thumb ex={e} /><div className="grow"><div className={`tt ${exerciseNameClass(e)}`}>{isFav(st, e.id) && <Icon name="bookmarkFill" className="fav-star" />}{exerciseNameFor(e)}</div><div className="ss capitalize">{t(MUSCLE_NAME[e.tg] || e.tg || e.bp)} · {t(e.eq)}</div></div>
        {/* Accent tag = already in a routine/log ("Chosen"); the bookmark by the name = favourite. */}
        {usage[e.id] && <span className="tag acc"><Icon name="starFill" /></span>}
        {/* A "+" glyph reads as "add this now" — it used to just open the same detail sheet as
            tapping the row, so it added nothing until you'd scrolled past the sets/reps config
            and found the real button. Now it does what it looks like: adds with the default
            config right away. Tapping the row itself still opens the detail/config sheet, for
            when you want to set sets/reps before adding. */}
        <button className="iconbtn chev" aria-label={t('Add “{0}”', exerciseNameFor(e))} style={{ padding: 8, margin: -8 }}
          onClick={ev => { ev.stopPropagation(); onPick(e, true) }}><Icon name="plus" /></button>
      </div>
  if (byMuscle) return <>
    <div className="row between" style={{ marginBottom: 10 }}><h3>{title || t('Add exercise')}</h3>
      <Button size="sm" variant="ghost" onClick={() => setByMuscle(false)}>{t('All')}</Button>
    </div>
    <MuscleExplorer onPick={onPick} />
  </>

  return <>
    <div className="row between" style={{ marginBottom: 10 }}><h3>{title || t('Add exercise')}</h3>
      <Button size="sm" variant="tinted" icon="figureStrength" onClick={() => setByMuscle(true)}>{t('By muscle')}</Button>
    </div>
    {likeEx && <SmartSwapPanel likeEx={likeEx} all={all} onPick={onPick} hasSearch={!!q.trim()} />}
    {/* .picker-search is what index.css keys the keyboard-aware sheet layout on: the sheet
        lifts above the keys and the search stays put while the list scrolls under it. */}
    <div className="picker-search"><div className="search-row"><div className={'search' + (narrowed ? ' has-count' : '') + (q ? ' has-clear' : '')}><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
      <input ref={searchRef} className="input" placeholder={t('Search {0} exercises…', all.length)} value={q} onFocus={onSearchFocus} onChange={e => { setQ(e.target.value); setShown(50) }} />
      {narrowed && <span className="search-count" role="status" aria-label={exCount(f.length)}>{fmtNum(f.length)}</span>}
      {q && <button className="clear" onClick={() => { setQ(''); setShown(50) }} aria-label={t('Clear')}><Icon name="xmark" /></button>}</div>
      <ExerciseViewToggle /></div></div>
    {profile && <div className="small dim row" style={{ margin: '8px 0 2px', gap: 6, alignItems: 'center' }}>
      <Icon name="kettlebell" style={{ fontSize: 13 }} />
      {isFa ? (showAll ? 'همه تجهیزات' : profile.name) : showAll ? t('Showing all equipment') : t('Showing what you have in "{0}"', profile.name)}
      <button className="chip nocap" style={{ marginInlineStart: 'auto', padding: '3px 10px', fontSize: 12 }} onClick={() => setShowAll(v => !v)}>
        {isFa ? (showAll ? 'فقط باشگاه' : 'همه') : showAll ? t('Filter by "{0}"', profile.name) : t('Show all equipment')}
      </button>
    </div>}
    {/* Changing muscle group keeps the equipment filter: if it still has exercises under the new
        group the filter stays applied, and if not the eqOn fallback above drops it for this view
        without forgetting the choice (issue #71). The favourites/chosen chips still clear it —
        those are cross-body-part views where a stale equipment filter would be confusing. */}
    <div className="chips" ref={bpStrip} style={{ margin: eqOpts.length > 1 ? '10px 0 6px' : '10px 0' }}>
      {likeTg && <button className={'chip nocap' + (bp === SAME ? ' on' : '')} onClick={() => { setBp(SAME); setShown(50) }}><Icon name="figureStrength" style={{ fontSize: 12, display: 'inline-block', marginInlineEnd: 4, verticalAlign: '-1px' }} />{t('Same muscle: {0}', t(MUSCLE_NAME[likeTg] || likeTg))}</button>}
      {favCount > 0 && <button className={'chip' + (bp === '☆' ? ' on' : '')} onClick={() => { setBp('☆'); setEq(''); setShown(50) }}><Icon name="bookmarkFill" className="fav-star" />{t('Favourites')} ({favCount})</button>}
      {chosenCount > 0 && <button className={'chip' + (bp === '★' ? ' on' : '')} onClick={() => { setBp('★'); setEq(''); setShown(50) }}><Icon name="starFill" style={{ fontSize: 12, display: 'inline-block', marginInlineEnd: 4, verticalAlign: '-1px' }} />{t('Chosen')} ({chosenCount})</button>}
      <button className={'chip nocap' + (!bp ? ' on' : '')} onClick={() => { setBp(''); setShown(50) }}>{t('All')}</button>
      {BODYPARTS.map(b => <button key={b} className={'chip' + (bp === b ? ' on' : '')} onClick={() => { setBp(b); setShown(50) }}>{t(b)}</button>)}
    </div>
    {eqOpts.length > 1 && <div className="chips" ref={eqStrip} style={{ marginBottom: 10 }}>
      <button className={'chip nocap' + (!eqOn ? ' on' : '')} onClick={() => { setEq(''); setShown(50) }}>{t('Any equipment')}</button>
      {eqOpts.map(x => <button key={x} className={'chip' + (eqOn === x ? ' on' : '')} onClick={() => { setEq(x); setShown(50) }}>{t(x)}</button>)}
    </div>}
    <div className={'list' + (st.exerciseView === 'cards' ? ' ex-grid' : '')}>
      {!special && <div className="item ex-new" {...tappable(() => customExSheet(null, ex => onPick(ex), q.trim()))}>
        <div className="thumb thumb-x"><Icon name="plusCircle" /></div>
        <div className="grow"><div className="tt">{t('Create your own exercise')}</div><div className="ss">{t('name + body part, and a photo or video if you like')}</div></div><Icon name="plus" className="chev" />
      </div>}
      {f.slice(0, shown).map(pickRow)}
      {f.length === 0 && bp === '★' && <div className="empty">{t('Nothing picked yet. Add some exercises and they’ll show up here.')}</div>}
      {f.length === 0 && bp === '☆' && <div className="empty">{t('No favourites yet. Tap the star on an exercise to add one.')}</div>}
      {similar.length > 0 && <h4 className="sec similar-label">{f.length ? t('Similar exercises') : t('No exact match. These come close:')}</h4>}
      {similar.map(pickRow)}
    </div>
    {f.length > shown && <><div style={{ height: 8 }} /><Button ref={moreRef} onClick={() => setShown(s => s + 50)}>{t('Show more')}</Button></>}
  </>
}

export const exercisePicker = (onPick, { title, like } = {}) => ui().openSheet(close => <ExercisePicker onPick={onPick} title={title} like={like} close={close} />)

export function swapActiveWorkoutExercise(index, selection = null) {
  const active = S().active
  const original = active?.entries?.[index]
  if (!original || (selection && (active.editingWorkoutId || selection.workoutId !== active.id
    || selection.sourceId !== original.id || selection.occurrenceId !== original.occurrenceId
    || (active.cur ?? 0) !== index))) return false
  const selected = selection && allExercises(S()).find(ex => ex.id === selection.exerciseId)
  if (selection && !selected) return false
  const originalSnapshot = selection ? JSON.stringify(original) : null
  const selectionIsCurrent = current => !selection || (current?.id === active.id
    && !current.editingWorkoutId && (current.cur ?? 0) === index
    && JSON.stringify(current.entries?.[index]) === originalSnapshot)

  // The "+" on a picker row commits with the default config, exactly as it does in the add
  // flows; tapping the row still opens the config sheet first.
  // Worded for the session, not the routine: a swap changes today's workout only.
  const configure = ex => exConfigSheet(ex, null, cfg => swapTo(ex, cfg), null, null, null, null, t('Use in this workout'))
  const picker = selected ? null : exercisePicker((ex, quick) => quick ? swapTo(ex, defaultConfig(ex.id)) : configure(ex), { title: t('Swap exercise'), like: original.id })
  if (selected) configure(selected)
  return true

  function swapTo(ex, cfg) {
    // The picker is a chooser here, not a stack you keep adding from: one swap, then back to
    // the workout. (The add flow deliberately leaves it open.)
    picker?.close()
    const full = { ...cfg, id: ex.id }
    const st = S()
    const current = st.active?.entries?.[index]
    if (!current || !selectionIsCurrent(st.active)) return
    // A swap is an in-place substitution — routine identity is unchanged, so the replacement
    // keeps the slot's own `rid` and reads its prescription from that routine (not a
    // session-wide one). A slot with no `rid` is freestyle.
    const slotRoutine = current.rid ? st.routines.find(r => r.id === current.rid) : null
    const freestyle = !slotRoutine
    // Same rows the add flow builds: last time's loads and, in a planned session, the
    // prescription — swapping barbell for dumbbell bench must not start you at an empty bar.
    // Built from what came before the session's day when it is logged into the past (sessionHistory).
    const step = modeOf(full) === 'reps' ? weightIncrement(full, st.unit) : defaultIncrement(ex.id, st.unit)
    const past = sessionHistory(st)
    // A freestyle swap logs dumbbell weights the way the exercise means them now, and starts
    // from last time read in that meaning (lib/exercise/dumbbells.js), as a planned one does.
    const built = freestyle
      ? { target: withMeaning(st, cfg, ex.id), plan: null, sets: applyIntensifierPlan(buildSets(historyAs(past, ex.id, dbLoadFor(st, full)), full, { step: (modeOf(full) === 'reps' && ownedWeightsFor(st, full)) || step, preferLast: true }), full, dropGrid(st, full)) }
      : buildPlannedEntry(past, full, slotRoutine, { noProg: builtOutOfProgression(current, slotRoutine) })
    const logged = (current.sets || []).some(set => set.done === true)
    const replacement = {
      id: ex.id,
      ...built,
      ...(selection?.onApplied ? { occurrenceId: (!logged && current.occurrenceId) || uid() } : {}),
      ...(current.rid ? { rid: current.rid } : {}),
      // A slot kept out of progression stays out once swapped. Replaced in place the entry keeps
      // it anyway; inserted beside logged sets, the replacement would otherwise count as a
      // regular session of the new exercise. Only a deload or rehab slot is built without a
      // prescription (above): one kept out by hand keeps the marker and its Undo on the card,
      // and an Undo must leave numbers that are right to count.
      ...(current.noProg === true ? { noProg: true } : {}),
    }

    const apply = options => {
      if (!selectionIsCurrent(S().active)) return
      // A timed callback closes over entry/set indexes. Invalidate it, and the current rest,
      // before the selected occurrence can be replaced or a new entry shifts those indexes.
      ui().stopWork()
      ui().stopRest()
      let result
      update(state => { result = swapActiveExercise(state.active, index, replacement, options) }, true)
      if (!selection?.onApplied || !result || result.needsConfirmation) return

      const appliedWorkout = S().active
      const appliedEntry = JSON.stringify(appliedWorkout.entries[result.index])
      let undone = false
      const canUndo = workout => workout?.id === appliedWorkout.id
        && !workout.editingWorkoutId
        && JSON.stringify(workout.entries?.[result.index]) === appliedEntry
        && (!result.inserted || JSON.stringify(workout.entries?.[index]) === originalSnapshot)

      selection.onApplied({
        inserted: result.inserted,
        undo() {
          if (undone || !canUndo(S().active)) return false
          ui().stopWork()
          ui().stopRest()
          update(state => {
            const workout = state.active
            if (result.inserted) {
              workout.entries.splice(result.index, 1)
              if (workout.cur === result.index) workout.cur = index
              else if (workout.cur > result.index) workout.cur--
            } else {
              workout.entries[index] = current
            }
          }, true)
          undone = true
          return true
        },
      })
    }
    if (!logged) { apply(); return }

    if (current.sg) {
      ui().openSheet(close => <>
        <h3>{t('Swap exercise?')}</h3>
        <div className="muted small" style={{ marginBottom: 12 }}>
          {t('Logged sets stay with the original exercise. Choose where the replacement belongs.')}
        </div>
        <Button variant="primary" onClick={() => { close(); apply({ loggedConfirmed: true, groupDisposition: 'keep' }) }}>
          {t('Keep replacement in this group')}
        </Button>
        <div style={{ height: 8 }} />
        <Button variant="ghost" onClick={() => { close(); apply({ loggedConfirmed: true, groupDisposition: 'detach' }) }}>
          {t('Insert after this group')}
        </Button>
      </>)
      return
    }

    confirmSheet({
      title: t('Swap exercise?'),
      message: t('Logged sets stay with the original exercise. The replacement will be inserted afterward.'),
      confirmText: t('Continue'),
      onConfirm: () => apply({ loggedConfirmed: true })
    })
  }
}

