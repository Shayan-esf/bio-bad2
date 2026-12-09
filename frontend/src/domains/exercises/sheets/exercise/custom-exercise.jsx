import { useRef, useState } from 'react'

import { useStore } from '@store/core/useStore.js'

import { EXIDX, BODYPARTS, allExercises } from '@domains/exercises/lib/exercises.js'

import { ALL_EQUIPMENT } from '@domains/exercises/lib/equipment.js'

import { uid } from '@shared/lib/i18n/format.js'

import { cleanupSg } from '@domains/workout/lib/history/history.js'




import { t } from '@shared/lib/i18n/i18n.js'


import { CustomMediaField } from '@domains/media/index.js'

import { mediaOf, normalizeMediaRef, cleanUrl } from '@domains/media/lib/media-refs.js'

import { syncMedia } from '@domains/media/lib/media-sync.js'




import Icon from '@shared/ui/Icon.jsx'

import { Button, MultiSelectRow } from '@shared/ui/controls.jsx'






import { exerciseMuscleSnapshot, MUSCLES, MUSCLE_NAME, normalizeMuscleGroups, hasExplicitMuscleMetadata, inMuscleOrder } from '@domains/exercises/lib/muscles.js'











import { useSheetKeyboard } from '@shared/hooks/use-sheet-keyboard.js'





import { confirmSheet } from '@app/sheets.jsx'

import { useUI } from '@store/ui/useUI.js'


const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

const COMMON_EQUIPMENT_COUNT = 8

const splitLines = str => String(str || '').split('\n').map(s => s.trim()).filter(Boolean)

export function CustomExForm({ existing, prefill, onDone, close }) {
  const nameRef = useRef(null)
  const onNameFocus = useSheetKeyboard(nameRef)
  const [n, setN] = useState(existing ? existing.n : (prefill || ''))
  const [bp, setBp] = useState(existing ? existing.bp : '')
  const [eq, setEq] = useState(existing ? (existing.eq || '') : '')
  const [showAllEq, setShowAllEq] = useState(false)
  const storedEq = existing && typeof existing.eq === 'string' && existing.eq && !ALL_EQUIPMENT.includes(existing.eq) ? existing.eq : null
  const [desc, setDesc] = useState(existing ? (existing.desc || '') : '')
  const [stepsText, setStepsText] = useState(() => (
    Array.isArray(existing?.instructions) ? existing.instructions.join('\n')
      : Array.isArray(existing?.st) ? existing.st.join('\n')
      : ''
  ))
  const [tempo, setTempo] = useState(existing?.tempo || '')
  const [rest, setRest] = useState(existing?.rest ? String(existing.rest) : '')
  const [cuesText, setCuesText] = useState(() => (Array.isArray(existing?.cues) ? existing.cues.join('\n') : ''))
  const [mistakesText, setMistakesText] = useState(() => (Array.isArray(existing?.mistakes) ? existing.mistakes.join('\n') : ''))
  const [media, setMedia] = useState(() => mediaOf(existing))
  // Whether this form changed the media at all. An edit that did not touch it writes back what the
  // exercise had, byte for byte: a ref from a newer version of the app (a codec or type this one
  // does not know) reads as nothing here, and re-normalizing it on a rename would delete it on
  // every device.
  const [mediaTouched, setMediaTouched] = useState(false)
  const [url, setUrl] = useState(existing && typeof existing.url === 'string' ? existing.url : '')
  const onMedia = patch => {
    if ('media' in patch) { setMedia(patch.media); setMediaTouched(true) }
    if ('url' in patch) setUrl(patch.url)
  }
  const [primaries, setPrimaries] = useState(() => {
    if (existing && Array.isArray(existing.primaries) && existing.primaries.length) return [...existing.primaries]
    if (existing?.bp === 'cardio') return ['cardiovascular system']
    const norm = hasExplicitMuscleMetadata(existing || {}) ? normalizeMuscleGroups(existing || {}) : []
    return norm.length ? [norm[0]] : []
  })
  const [secondaries, setSecondaries] = useState(() => {
    if (existing && Array.isArray(existing.primaries) && existing.primaries.length) return [...(existing.secondaries || [])]
    const norm = hasExplicitMuscleMetadata(existing || {}) ? normalizeMuscleGroups(existing || {}) : []
    return norm.slice(1)
  })
  // Every primary chip this sheet saw a tap on, in that order. `primaries` alone cannot say what the
  // user reached for first: an existing exercise seeds it in the map's order, because that is how the
  // muscles are stored. The taps are the only record of the user's own order, and they decide the
  // target when the one the exercise had is un-ticked.
  const [primaryTaps, setPrimaryTaps] = useState([])
  const togglePrimary = value => {
    setPrimaryTaps(current => [...current, value])
    setPrimaries(current => current.includes(value) ? current.filter(m => m !== value) : [...current, value])
  }
  const toggleSecondary = value => setSecondaries(current => current.includes(value) ? current.filter(m => m !== value) : [...current, value])

  const commonEquipment = ALL_EQUIPMENT.slice(0, COMMON_EQUIPMENT_COUNT)
  const visibleEquipment = showAllEq
    ? ALL_EQUIPMENT
    : (eq && ALL_EQUIPMENT.includes(eq) && !commonEquipment.includes(eq) ? [...commonEquipment, eq] : commonEquipment)
  const hiddenEqCount = Math.max(0, ALL_EQUIPMENT.length - visibleEquipment.length)

  const advancedCount = [
    primaries.length > 0 && bp !== 'cardio',
    secondaries.length > 0,
    desc.trim().length > 0,
    stepsText.trim().length > 0,
    tempo.trim().length > 0,
    Number(rest) > 0,
    cuesText.trim().length > 0,
    mistakesText.trim().length > 0,
    !!media || url.trim().length > 0,
  ].filter(Boolean).length

  const save = () => {
    const name = n.trim()
    if (!name) { toast(t('Give it a name')); return }
    if (!bp) { toast(t('Pick a body part')); return }
    if (!eq) { toast(t('Pick equipment')); return }
    // An exercise kept under its own name is not a duplicate, even when the catalogue has one
    // spelled the same (an imported "trap bar deadlift"): only a new or changed name is checked.
    const renamed = !existing || name.toLowerCase() !== String(existing.n || '').trim().toLowerCase()
    const dup = renamed && allExercises(S()).find(e => e.n.toLowerCase() === name.toLowerCase() && e.id !== (existing || {}).id)
    if (dup) { toast(t('“{0}” already exists', dup.n)); return }
    const d = desc.trim().slice(0, 1000)
    const instructions = splitLines(stepsText)
    const tempoVal = tempo.trim().slice(0, 24)
    const restNum = parseInt(rest, 10)
    const restVal = Number.isFinite(restNum) && restNum > 0 ? Math.min(600, restNum) : 0
    const cues = splitLines(cuesText)
    const mistakes = splitLines(mistakesText)
    // An empty field removes the link; anything else has to be a web address.
    const link = url.trim() ? cleanUrl(url) : null
    if (url.trim() && !link) { toast(t('That link is not a web address')); return }
    const keepMedia = !!existing && !mediaTouched
    const ref = keepMedia ? null : normalizeMediaRef(media)
    // Stored in the map's order, not the order the chips were tapped in — the tags on the exercise
    // used to shuffle with every edit.
    const prim = bp === 'cardio' ? ['cardiovascular system'] : inMuscleOrder(primaries)
    const sm = inMuscleOrder(secondaries.filter(m => !prim.includes(m)))
    const groups = [...prim, ...sm]
    // The one-word target (the library row, the picker, the Muscles view) is not the sorted list's
    // head — a hip thrust with Traps as an extra primary is not a Traps exercise. It is the primary
    // tapped first, and an edit keeps the exercise's target as long as that muscle is still a primary.
    // Once that muscle is gone the next answer is the first one tapped here that survived — a tap that
    // only turned a chip off says nothing and is skipped with it. The sorted list is the last resort,
    // for the user who drops the target and adds nothing in its place.
    const tg = (existing && prim.includes(existing.tg)) ? existing.tg : (primaryTaps.find(m => prim.includes(m)) || prim[0] || '')
    let id = existing && existing.id
    const extra = c => {
      if (!keepMedia) { if (ref) c.media = ref; else delete c.media }
      if (link) c.url = link; else delete c.url
      if (instructions.length) c.instructions = instructions; else delete c.instructions
      if (tempoVal) c.tempo = tempoVal; else delete c.tempo
      if (restVal > 0) c.rest = restVal; else delete c.rest
      if (cues.length) c.cues = cues; else delete c.cues
      if (mistakes.length) c.mistakes = mistakes; else delete c.mistakes
    }
    if (existing) update(s => { const c = (s.customEx || []).find(x => x.id === id); if (c) {
      c.n = name; c.bp = bp; c.desc = d; c.tg = tg; c.sm = sm; c.muscleGroups = groups; c.primaries = prim; c.secondaries = sm; c.eq = eq
      extra(c)
    } })
    else {
      id = 'c' + uid()
      update(s => { const c = { id, n: name, bp, desc: d, tg, sm, muscleGroups: groups, primaries: prim, secondaries: sm, eq, custom: true }; extra(c); (s.customEx = s.customEx || []).push(c) })
    }
    // The file goes to the server now rather than after the state's own debounce: another device
    // that sees the reference first shows a tile until it arrives.
    if (ref) syncMedia({ force: true })
    close()
    toast(existing ? t('Saved') : t('“{0}” created', name))
    onDone && onDone(EXIDX[id])
  }
  return <div className="cex-form">
    <h3>{existing ? t('Edit custom exercise') : t('Create your own exercise')}</h3>
    <div className="muted small cex-subtitle">{t('Name it and pick a body part. It works just like any other exercise.')}</div>

    <div className="cex-field">
      <label className="cex-label" htmlFor="cex-name-input">{t('Exercise name')}</label>
      <input id="cex-name-input" ref={nameRef} className="input" placeholder={t('Exercise name')} maxLength={80} value={n} onFocus={onNameFocus} onChange={e => setN(e.target.value)} />
    </div>

    <div className="cex-field">
      <div className="cex-label">{t('Body part')}</div>
      <div className="cex-chips-wrap">
        {BODYPARTS.map(b => <button key={b} type="button" className={'chip' + (bp === b ? ' on' : '')} onClick={() => setBp(b)}>{t(b)}</button>)}
      </div>
      {bp === 'cardio' && (
        <div className="cex-info-note">
          <Icon name="figureRun" size={14} />
          <span>{t('Cardio exercises log time + speed instead of weight × reps.')}</span>
        </div>
      )}
    </div>

    <div className="cex-field">
      <div className="cex-label">{t('Equipment')}</div>
      <div className="cex-chips-wrap">
        {visibleEquipment.map(k => (<button key={k} type="button" className={'chip' + (eq === k ? ' on' : '')} onClick={() => setEq(k)}>{t(k)}</button>))}
        {/* An imported exercise can carry equipment the list does not have (`custom` from a CSV or
            Hevy import). It stays a chip of its own, picked, so Save does not stop on "Pick equipment". */}
        {storedEq && <button key={storedEq} type="button" className={'chip' + (eq === storedEq ? ' on' : '')} onClick={() => setEq(storedEq)}>{t(storedEq)}</button>}
        {hiddenEqCount > 0 && (
          <button type="button" className="chip cex-more-chip" onClick={() => setShowAllEq(true)}>+{hiddenEqCount}</button>
        )}
        {showAllEq && ALL_EQUIPMENT.length > COMMON_EQUIPMENT_COUNT && (
          <button type="button" className="chip cex-more-chip" onClick={() => setShowAllEq(false)}>{t('Show less')}</button>
        )}
      </div>
    </div>

    <details className="cex-adv">
      <summary className="cex-adv-summary">
        <span className="cex-adv-title">
          <Icon name="sliders" size={16} />
          <span>{t('Advanced')}</span>
          {advancedCount > 0 && <span className="cex-adv-badge">{advancedCount}</span>}
        </span>
        <Icon name="chevronDown" size={16} className="cex-adv-chev" />
      </summary>
      <div className="cex-adv-body">
        {bp && (
          <div className="cex-subfield">
            <div className="cex-label">{t('Muscles')}</div>
            <div className="cex-muscle-rows">
              {bp !== 'cardio' && <MultiSelectRow title={t('Primary muscle groups')} sheetTitle={t('Primary muscle groups')}
                values={primaries}
                options={MUSCLES.map(m => ({ value: m, label: t(MUSCLE_NAME[m]) }))}
                onToggle={togglePrimary} noneLabel={t('No explicit muscle group')} doneLabel={t('Done')} />
              }
              <MultiSelectRow title={t('Additional muscle groups')} sheetTitle={t('Additional muscle groups')}
                values={secondaries}
                options={MUSCLES.filter(m => !primaries.includes(m)).map(m => ({ value: m, label: t(MUSCLE_NAME[m]) }))}
                onToggle={toggleSecondary} noneLabel={t('No explicit muscle group')} doneLabel={t('Done')} />
            </div>
          </div>
        )}

        <div className="cex-subfield">
          <label className="cex-label" htmlFor="cex-desc-input">{t('Description (optional)')}</label>
          <textarea id="cex-desc-input" className="input cex-textarea" rows={3} maxLength={1000}
            placeholder={t('Description (optional): setup, cues, anything you want to remember')}
            value={desc} onChange={e => setDesc(e.target.value)} />
        </div>

        <div className="cex-subfield">
          <label className="cex-label" htmlFor="cex-steps-input">{t('How to (optional)')}</label>
          <textarea id="cex-steps-input" className="input cex-textarea" rows={3} maxLength={1500}
            placeholder={t('One step per line')}
            value={stepsText} onChange={e => setStepsText(e.target.value)} />
        </div>

        <div className="cex-param-grid">
          <div className="cex-subfield">
            <label className="cex-label" htmlFor="cex-tempo-input">{t('Tempo (optional)')}</label>
            <input id="cex-tempo-input" className="input" dir="ltr" maxLength={24} placeholder="3-1-1-0"
              value={tempo} onChange={e => setTempo(e.target.value)} />
          </div>
          <div className="cex-subfield">
            <label className="cex-label" htmlFor="cex-rest-input">{t('Default rest (seconds)')}</label>
            <input id="cex-rest-input" className="input" type="number" inputMode="numeric" min={0} max={600} placeholder="90"
              value={rest} onChange={e => setRest(e.target.value)} />
          </div>
        </div>

        <div className="cex-subfield">
          <label className="cex-label" htmlFor="cex-cues-input">{t('Form cues (optional)')}</label>
          <textarea id="cex-cues-input" className="input cex-textarea" rows={2} maxLength={1000}
            placeholder={t('One cue per line')}
            value={cuesText} onChange={e => setCuesText(e.target.value)} />
        </div>

        <div className="cex-subfield">
          <label className="cex-label" htmlFor="cex-mistakes-input">{t('Common mistakes (optional)')}</label>
          <textarea id="cex-mistakes-input" className="input cex-textarea" rows={2} maxLength={1000}
            placeholder={t('One mistake per line')}
            value={mistakesText} onChange={e => setMistakesText(e.target.value)} />
        </div>

        <div className="cex-subfield">
          <div className="cex-label">{t('Demo & reference')}</div>
          <CustomMediaField media={media} url={url} onChange={onMedia} />
        </div>
      </div>
    </details>

    <div className="cex-actions">
      <Button variant="primary" onClick={save}>{existing ? t('Save') : t('Create exercise')}</Button>
      {existing && <Button variant="danger" icon="trash" onClick={() => { close(); deleteCustomEx(existing) }}>{t('Delete exercise')}</Button>}
    </div>
  </div>
}

export const customExSheet = (existing, onDone, prefill) => ui().openSheet(close => <CustomExForm existing={existing} prefill={prefill} onDone={onDone} close={close} />)

export function deleteCustomEx(ex, afterDelete) {
  if (S().active?.entries.some(e => e.id === ex.id)) { toast(t('Finish your current workout first')); return }
  confirmSheet({
    title: t('Delete “{0}”?', ex.n),
    message: t('It will be removed from your routines. Already-logged workouts keep their sets.'),
    confirmText: t('Delete'), danger: true,
    onConfirm: () => {
      update(s => {
        // Keep display and muscle metadata in history before the custom catalogue row disappears.
        const snapshot = exerciseMuscleSnapshot(ex)
        s.workouts.forEach(w => w.entries.forEach(e => {
          if (e.id !== ex.id) return
          e.n = ex.n
          if (!e.muscleSnapshot || !Object.keys(e.muscleSnapshot).length) e.muscleSnapshot = snapshot
        }))
        s.customEx = (s.customEx || []).filter(x => x.id !== ex.id)
        s.routines.forEach(r => { r.ex = r.ex.filter(e => e.id !== ex.id); cleanupSg(r.ex) })
        delete s.exWeights[ex.id]
        s.favEx = (s.favEx || []).filter(id => id !== ex.id)
      })
      toast(t('Exercise deleted'))
      afterDelete && afterDelete()
    }
  })
}
