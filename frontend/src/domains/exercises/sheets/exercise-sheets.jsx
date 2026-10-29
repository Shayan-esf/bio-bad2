// Moved verbatim out of src/app/sheets.jsx (P4). Catalogue detail, history, picker, custom exercises, equipment and per-exercise config.
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { EXIDX, BODYPARTS, isCardio, isBodyweightEq, allExercises, equipmentOf, smOf, searchExercises, similarExercises, exOr, isAssisted, isCustomEx, figureOf, isMachineExercise } from '@domains/exercises/lib/exercises.js'
import { activeProfile, exAvailable, ALL_EQUIPMENT, newProfile, profileEquipment, ACC_V, equipmentIcon } from '@domains/exercises/lib/equipment.js'
import { fmtDate, fmtNum, fmtPlate, exerciseNameText, fmtVol, uid, exCount } from '@shared/lib/i18n/format.js'
import { lastEntryFor, bestWeightFor, buildSets, setLabel, defaultConfig, cleanupSg, modeOf, EFFORT, capEffort, stepEffort, isBw, isPerSide, sideReps, applyIntensifierPlan, MAX_PLANNED_WARMUPS } from '@domains/workout/lib/history/history.js'
import { usesBar, defaultBarWeight, hasBarOverride, isNoBar } from '@domains/workout/lib/bar.js'
import { PLATE_SIZES, pairsOf, ownsPlates, withPlatePairs, withStandardPlates, withLoadKind, loadKindFor, baseWeightFor, dropGrid } from '@domains/workout/lib/plates.js'
import { toScale, rirOf, EFFORT_PRESETS, effortColor } from '@domains/workout/lib/progression/effort.js'
import { t, tn, instrFor, instrTranslated, descFor, exerciseNameFor, exerciseNameClass, getLang, useLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { nav } from '@app/lib/nav.js'
import { Media, Thumb, CustomMediaField } from '@domains/media/index.js'
import { mediaOf, normalizeMediaRef, cleanUrl } from '@domains/media/lib/media-refs.js'
import { syncMedia } from '@domains/media/lib/media-sync.js'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { durationSheet } from '@shared/ui/DurationWheel.jsx'
import { REST_MAX, fmtRest } from '@domains/workout/lib/progression/duration.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Switch, Segmented, SelectRow, Row, TextField, NumberField, MultiSelectRow, Stepper } from '@shared/ui/controls.jsx'
import { glyphOf, GLYPH_GROUPS, DEFAULT_GLYPH } from '@app/lib/glyphs.js'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import MuscleExplorer from '@domains/exercises/components/MuscleExplorer.jsx'
import ExerciseViewToggle from '@domains/exercises/components/ExerciseViewToggle.jsx'
import { sameMuscleFirst, swapMuscleOf, getSmartExerciseSwaps, getSwapReasonBadge } from '@domains/exercises/lib/similar-exercises.js'
import { exerciseMuscleSnapshot, MUSCLES, MUSCLE_NAME, muscleWeightsOf, normalizeMuscleGroups, hasExplicitMuscleMetadata, inMuscleOrder, canonicalMuscle } from '@domains/exercises/lib/muscles.js'
import { estimate1RM, best1RM, REP_CAP, formulaOf, FORMULA_NAMES } from '@domains/workout/lib/progression/onerm.js'
import { exerciseHistory } from '@domains/exercises/lib/exercise-history.js'
import { isBellEx, dbLoadOf, dbLoadFor, withDbLoad, withMeaning, historyAs, currentDbLoad, isOneArm, ownedWeightsFor, dumbbellsOf, withDumbbells, presetWeights, cleanWeights } from '@domains/exercises/lib/dumbbells.js'
import { policyFor, defaultIncrement, POLICIES_FOR, POLICY_NAME, POLICY_DESC, MAX_BW_SETS, MAX_TRIPLE_SETS, weightIncrement } from '@domains/workout/lib/progression/progression.js'
import { normalizeRepRange } from '@domains/workout/lib/progression/rep-range.js'
import { isBackoff, backoffWeights } from '@domains/workout/lib/progression/backoff.js'
import { isPyramid, normalizePyramid, normalizePyramidRest, normalizePyramidWeight, pyramidFromFlat, flatFromPyramid, pyramidLabel, PYRAMID_MAX, MAX_PYRAMID_SETS, PYRAMID_PRESETS } from '@domains/workout/lib/progression/pyramid.js'
import { speedUnitOf, toSpeed, fromSpeed } from '@domains/workout/lib/progression/speed.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { swapActiveExercise } from '@domains/workout/lib/active-exercise-swap.js'
import { useSheetKeyboard, useRevealActiveChip, tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { useAutoMore } from '@shared/hooks/use-auto-more.js'
import { isFav, toggleFav, sortFavouritesFirst } from '@domains/exercises/lib/favourites.js'
import { buildPlannedEntry, builtOutOfProgression } from '@domains/workout/lib/session-start.js'
import { sessionHistory } from '@domains/workout/lib/history/backfill.js'
import { confirmSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export function BarWeightEditor({ ex, cfg, extra }) {
  const st = useStore(s => s.S)
  const bar = usesBar(ex)
  const ctx = { ...(cfg || {}), id: ex.id }
  const kind = loadKindFor(st, ctx)
  const explicit = hasBarOverride(st, ex.id)
  const noBar = bar && isNoBar(st, ex.id)
  const def = defaultBarWeight(ex.eq, st.unit)
  const base = baseWeightFor(st, ex)
  // The kinds a pick would only be restating. With a `cfg` there is one: the same default the
  // rows derive. Without one the equipment decides — and for body-weight equipment that answer
  // ('single', the load being whatever you hang on) is not the one a routine logging the total
  // derives ('none', bodyweight: false), so the segment sits lit on a kind the rows do not use
  // and the pick that would fix it is the only way to say so: both readings are consulted, and
  // it is stored unless it is the default under either. Everything else keeps the plain rule —
  // a dumbbell's cfg-less 'none' is what a dumbbell row derives, and storing it would freeze
  // 'none' onto the exercise everywhere, override the 'single' an added-weight entry derives,
  // and leave no pick that takes the key off again.
  const defaults = cfg ? [loadKindFor(null, ctx)]
    : isBodyweightEq(ex.id) ? [true, false].map(b => loadKindFor(null, { id: ex.id, bodyweight: b }))
    : [loadKindFor(null, ctx)]
  // Picking what the equipment already implies puts the exercise back on it (a stamped null,
  // lib/workout/plates.js), so a later change of the equipment's own default still reaches it.
  const setKind = k => update(s => {
    s.loadKind = withLoadKind(s.loadKind, ex.id, defaults.every(d => d === k) ? null : k)
  })
  const setBar = v => update(s => {
    s.barWeights = s.barWeights || {}
    const n = Math.max(0, Math.round((v || 0) * 100) / 100)
    if (n > 0) s.barWeights[ex.id] = n; else delete s.barWeights[ex.id]
  })
  // "No bar" is a stored 0, which is a different thing from no entry at all: a counterbalanced
  // Smith carriage weighs nothing in your hands, so the plate math and the drop-set steps must
  // start from what you logged (issue #138). Clearing it goes back to the bar type's default.
  const setNoBar = on => update(s => {
    s.barWeights = s.barWeights || {}
    if (on) s.barWeights[ex.id] = 0; else delete s.barWeights[ex.id]
  })
  return <>
    <Segmented className="seg-inline" value={kind} onChange={setKind}
      options={[{ value: 'pairs', label: t('Per side') }, { value: 'single', label: t('Single stack') }, { value: 'none', label: t('Off') }]} />
    <div className="small dim" style={{ margin: '8px 0 12px' }}>
      {kind === 'pairs' ? t('Plates split over both sides of a bar.')
        : kind === 'single' ? t('One stack: a belt, a landmine, a plate-loaded machine, a sled.')
          : t('No plate line under the sets.')}
    </div>
    {kind !== 'none' && <>
      {bar && <div className="list menu-list" style={{ marginBottom: 6 }}>
        <Row icon="barbell" title={t('No bar')} subtitle={t('The weight you log is all plates.')}>
          <Switch checked={noBar} onChange={setNoBar} />
        </Row>
      </div>}
      {!noBar && <div className="row cfgrow" style={{ marginBottom: 6 }}>
        <Stepper label={bar ? t('Bar ({0})', st.unit) : t('Base weight ({0})', st.unit)} value={base} step={2.5} onChange={setBar} />
      </div>}
      <div className="small dim" style={{ marginBottom: 18 }}>
        {noBar ? t('Plates are counted from 0. Turn this off for the default ({0}).', fmtNum(def) + ' ' + st.unit)
          : bar ? (explicit ? t('Set to 0 to go back to the default ({0}).', fmtNum(def) + ' ' + st.unit) : t('Default for this bar type.'))
            : t('The machine or sled itself, before any plate goes on. 0 if it is all plates.')}
        {extra ? ' ' + extra : ''}
      </div>
    </>}
  </>
}

export function DbLoadPicker({ ex, cfg, value, onChange }) {
  const one = isOneArm({ ...(cfg || {}), id: ex.id })
  return <>
    <Segmented className="seg-inline" value={value} onChange={onChange}
      options={[{ value: 'as', label: t('As entered') }, { value: 'each', label: t('Each') }, { value: 'total', label: t('Both') }]} />
    <div className="small dim" style={{ margin: '8px 0 18px' }}>
      {value === 'each' ? (one ? t('The weight of the one you hold. One arm, so it counts once.') : t('The weight of one, so 20 means 20 in each hand. Volume counts both.'))
        : value === 'total' ? t('Both together, so 40 means two 20s.')
          : t('Counted as you type it, the way it always was.')}
    </div>
  </>
}

export function BarWeightSheet({ exId, cfg, close }) {
  const ex = exOr(exId)
  return <>
    <h3>{t('Plate loading')}</h3>
    <div className={`muted small ${exerciseNameClass(ex)}`} style={{ marginBottom: 12 }}>{exerciseNameFor(ex)}</div>
    <BarWeightEditor ex={ex} cfg={cfg} extra={t('Applies to this exercise everywhere, not just this plan.')} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const barWeightSheet = (exId, cfg) => ui().openSheet(close => <BarWeightSheet exId={exId} cfg={cfg} close={close} />)

export function PlateInventorySheet({ close }) {
  const st = useStore(s => s.S)
  const unit = st.unit === 'lb' ? 'lb' : 'kg'
  const own = ownsPlates(st)
  const setPairs = (w, n) => update(s => { s.plates = withPlatePairs(s, w, n) })
  const reset = () => update(s => { s.plates = withStandardPlates(s) })
  return <>
    <h3>{t('Plates')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t('Pairs of each size you own. Every set row loads from this list, so a home gym with one pair of 45s is never told to use two.')}
    </div>
    {PLATE_SIZES[unit].map(w => (
      <div className="row cfgrow" key={w} style={{ marginBottom: 6 }}>
        <Stepper label={fmtPlate(w) + ' ' + unit} value={pairsOf(st, w)} step={1} decimal={false} unit={t('pairs')} onChange={n => setPairs(w, n)} />
      </div>
    ))}
    <div className="small dim" style={{ margin: '4px 0 14px' }}>
      {own ? t('Your own list for {0}.', unit) : t('The standard set, plenty of each. Change any count to make it yours.')}
    </div>
    {own && <Button onClick={reset} style={{ marginBottom: 8 }}>{t('Back to the standard set')}</Button>}
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const plateInventorySheet = () => ui().openSheet(close => <PlateInventorySheet close={close} />)

export function DumbbellInventorySheet({ close }) {
  const st = useStore(s => s.S)
  const unit = st.unit === 'lb' ? 'lb' : 'kg'
  const list = dumbbellsOf(st)
  const [draft, setDraft] = useState(null)
  const save = ws => update(s => { s.dumbbells = withDumbbells(s, ws) })
  const preset = presetWeights(unit)
  const add = () => {
    const w = cleanWeights([draft])[0]
    if (!w) { toast(t('Enter a valid weight')); return }
    save([...list, w])
    setDraft(null)
  }
  return <>
    <h3>{t('Dumbbells')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t('The weights you own, one bell each. Progression, deloads, warm-ups and the + and − buttons of dumbbell lifts land only on these.')}
    </div>
    {list.length > 0
      ? <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible', touchAction: 'auto', marginBottom: 12 }}>
        {list.map(w => <button key={w} className="chip on nocap" aria-label={t('Remove {0}', fmtPlate(w) + ' ' + unit)}
          onClick={() => save(list.filter(x => x !== w))}>{fmtPlate(w)} <Icon name="xmark" /></button>)}
      </div>
      : <div className="small dim" style={{ marginBottom: 12 }}>{t('No list yet, so dumbbell lifts step by their increment as usual.')}</div>}
    <div className="row" style={{ gap: 8, marginBottom: 12 }}>
      <NumberField className="input" decimal value={draft ?? ''} onChange={v => setDraft(v)}
        aria-label={t('Weight ({0})', unit)} placeholder={t('Weight ({0})', unit)} onKeyDown={e => { if (e.key === 'Enter') add() }} />
      <Button icon="plus" onClick={add} style={{ flex: '0 0 auto', width: 'auto' }}>{t('Add')}</Button>
    </div>
    <Button onClick={() => save(preset)} style={{ marginBottom: 8 }}>
      {t('Fill in {0} to {1} {2}, every {3}', fmtPlate(preset[0]), fmtPlate(preset.at(-1)), unit, fmtPlate(preset[1] - preset[0]))}
    </Button>
    {list.length > 0 && <Button variant="danger" onClick={() => save([])} style={{ marginBottom: 8 }}>{t('Clear the list')}</Button>}
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const dumbbellInventorySheet = () => ui().openSheet(close => <DumbbellInventorySheet close={close} />)

export function OneRM({ ex }) {
  const st = useStore(s => s.S)
  const best = best1RM(st, ex.id)
  const [w, setW] = useState(best ? best.w : (st.exWeights[ex.id] || {}).w || 20)
  const [r, setR] = useState(best ? best.r : 5)
  const est = estimate1RM(w, r, formulaOf(st))
  return <>
    <h4 className="sec">{t('Estimated 1RM')}</h4>
    {best && <div className="small" style={{ marginBottom: 8 }}>
      {t('From your log:')} <b className="accent">{fmtNum(best.est)} {st.unit}</b>
      <span className="dim"> · {t('{0} × {1} on {2}', fmtNum(best.w) + ' ' + st.unit, best.r, fmtDate(best.d, true))}</span>
    </div>}
    <div className="row cfgrow" style={{ marginBottom: 10 }}>
      <Stepper label={t('Weight ({0})', st.unit)} value={w} step={2.5} onChange={setW} />
      <Stepper label={t('Reps')} value={r} step={1} decimal={false} onChange={setR} />
    </div>
    <div className="row between" style={{ marginBottom: 4 }}>
      <span className="muted small">{t('Estimate')}</span>
      <b className="accent" style={{ fontSize: 20 }}>{est === null ? '–' : fmtNum(est) + ' ' + st.unit}</b>
    </div>
    <div className="small dim">{est === null
      ? t('Enter a weight and 1–{0} reps. Beyond that it’s basically guesswork.', REP_CAP)
      : formulaOf(st) === 'weighted'
        ? t('A blend of seven formulas: calculated from one set, not a tested max.')
        : t('{0} formula: calculated from one set, not a tested max.', FORMULA_NAMES[formulaOf(st)])}</div>
  </>
}

export const trainedBy = ex => { const weights = muscleWeightsOf(ex); return slug => weights[slug] !== 0 }

export function detailTags(ex) {
  const seen = new Set()
  const out = []
  const add = (label, extra) => {
    const k = String(label || '').trim().toLocaleLowerCase()
    if (!k || seen.has(k)) return false
    seen.add(k)
    out.push({ key: out.length, label, ...extra })
    return true
  }
  add(t(ex.bp), { acc: true })
  if (ex.bp === 'cardio') add(t(MUSCLE_NAME['cardiovascular system']), { icon: 'figureStrength' })
  else for (const s of (ex.primaries?.length ? ex.primaries : (ex.tg ? [ex.tg] : [])).filter(trainedBy(ex))) add(t(MUSCLE_NAME[s] || s), { icon: 'figureStrength' })
  add(t(ex.eq), { icon: 'kettlebell' })
  let helpers = 0
  for (const s of (ex.secondaries?.length ? ex.secondaries : smOf(ex)).filter(trainedBy(ex))) {
    if (helpers >= 3) break
    if (add(t(MUSCLE_NAME[s] || s))) helpers++
  }
  return out
}

export function ExerciseDetail({ ex, close }) {
  useLang() // the description and steps arrive in their own chunk the first time a sheet asks
  const isFa = baseLang(getLang()) === 'fa'
  const st = useStore(s => s.S)
  const last = lastEntryFor(st, ex.id)
  const best = bestWeightFor(st, ex.id, currentDbLoad(st, ex.id))
  const fav = isFav(st, ex.id)
  const flipFav = () => {
    let on = false
    update(s => { on = toggleFav(s, ex.id) })
    toast(on ? t('Added to favourites') : t('Removed from favourites'))
  }

  const primaryMuscles = useMemo(() => {
    const list = ex.primaries?.length ? ex.primaries : (ex.tg ? [ex.tg] : (ex.bp ? [ex.bp] : []))
    return list.filter(Boolean)
  }, [ex])

  const secondaryMuscles = useMemo(() => {
    const priSlugs = primaryMuscles.map(canonicalMuscle).filter(Boolean)
    const raw = ex.secondaries?.length ? ex.secondaries : smOf(ex)
    const list = Array.isArray(raw) ? raw : (raw ? [raw] : [])
    return list.filter(m => {
      const slug = canonicalMuscle(m)
      return slug && !priSlugs.includes(slug)
    })
  }, [ex, primaryMuscles])

  const muscleLoad = useMemo(() => {
    const load = {}
    primaryMuscles.forEach(m => {
      const slug = canonicalMuscle(m)
      if (slug) load[slug] = 10
    })
    secondaryMuscles.forEach(m => {
      const slug = canonicalMuscle(m)
      if (slug && !load[slug]) load[slug] = 2
    })
    return load
  }, [primaryMuscles, secondaryMuscles])

  const similarExs = useMemo(() => {
    const all = allExercises(st)
    let list = sameMuscleFirst(all, ex)
    if (list.length < 4 && ex.bp) {
      const bpList = all.filter(e => e && e.id !== ex.id && e.bp === ex.bp && !list.some(s => s.id === e.id))
      list = [...list, ...bpList]
    }
    return list.slice(0, 6)
  }, [st, ex])

  const isUserPersonalCustom = (st?.customEx || []).some(c => c && c.id === ex?.id)
  const isAdminAdded = !isUserPersonalCustom && !!(ex?.adminAdded || ex?.createdBy || ex?.source === 'admin' || ex?.custom)

  return <>
    <div className="exdetail-header">
      <div className="exdetail-header-text">
        <h3 className={'exdetail-name ' + exerciseNameClass(ex)}>{exerciseNameFor(ex, false)}</h3>
        {ex?.n && exerciseNameFor(ex, false).toLowerCase() !== ex.n.toLowerCase() && (
          <div className="exdetail-sub capitalize">
            <span dir="ltr">{ex.n}</span>
          </div>
        )}
        {isAdminAdded && (
          <div className="exdetail-admin-badge">
            <Icon name="crown" size={13} />
            <span>{isFa ? 'اضافه شده توسط ادمین' : 'Added by Admin'}</span>
          </div>
        )}
      </div>
      <button
        className={'iconbtn fav-btn exdetail-fav-btn' + (fav ? ' on active' : '')}
        aria-pressed={fav}
        aria-label={fav ? t('Remove from favourites') : t('Add to favourites')}
        onClick={flipFav}
      >
        <Icon name={fav ? 'bookmarkFill' : 'bookmark'} />
      </button>
    </div>

    <Media ex={ex} />

    <div className="exdetail-tags">
      {detailTags(ex).map(tg => (
        <span key={tg.key} className={'tag exdetail-tag' + (tg.acc ? ' acc primary' : '')}>
          {tg.icon && <Icon name={tg.icon} size={13} />}
          <span>{tg.label}</span>
        </span>
      ))}
    </div>

    {descFor(ex) && <div className="exdetail-note">{descFor(ex)}</div>}

    {(best > 0 || last) && (
      <div className="exdetail-pr-card">
        <div className="exdetail-pr-card-header">
          <div className="exdetail-pr-trophy">
            <Icon name="trophy" size={15} />
          </div>
          <div className="exdetail-pr-title">
            <span>{isFa ? 'رکورد و عملکرد اخیر' : 'Records & Performance'}</span>
          </div>
          {best > 0 && (
            <div className="exdetail-pr-val">
              <span className="exdetail-pr-num">{fmtNum(best)}</span>
              <span className="exdetail-pr-unit">{st.unit}</span>
            </div>
          )}
        </div>
        {last && (
          <div className="exdetail-pr-last">
            <div className="exdetail-pr-last-date">
              <Icon name="clock" size={12} />
              <span>{t('last')} {fmtDate(last.d)}</span>
            </div>
            <div className="exdetail-pr-last-sets">
              {last.sets.map(s => setLabel(ex.id, s, last.target, speedUnitOf(st))).join(' · ')}
            </div>
          </div>
        )}
      </div>
    )}

    <div className="exdetail-actions">
      <Button
        variant="primary"
        icon="plus"
        className="exdetail-action-primary"
        onClick={() => addToRoutineSheet(ex)}
      >
        {t('Add to my plan')}
      </Button>
      {last && (
        <Button
          icon="history"
          className="exdetail-action-history"
          onClick={() => exerciseHistorySheet(ex.id)}
        >
          {t('History')}
        </Button>
      )}
    </div>

    {isCustomEx(ex) && (
      <div className="exdetail-custom-actions">
        <Button icon="pencil" style={{ flex: 1 }} onClick={() => { close(); customExSheet(ex) }}>{t('Edit')}</Button>
        <Button variant="danger" icon="trash" style={{ flex: 1 }} onClick={() => deleteCustomEx(ex, close)}>{t('Delete')}</Button>
      </div>
    )}

    {modeOf({ id: ex.id }) === 'reps' && <>
      <h4 className="sec">{t('Plate loading')}</h4>
      <BarWeightEditor ex={ex} extra={t('You still log the total weight. This only feeds the plate line under each set.')} />
    </>}

    {/* The exercise's own default meaning of its weight (S.dbLoad), stamped like the loading
        above. A routine can still pick its own on the exercise's settings. */}
    {isBellEx(ex) && <>
      <h4 className="sec">{t('Weight means')}</h4>
      <DbLoadPicker ex={ex} value={dbLoadFor(st, ex.id)}
        onChange={v => update(s => { s.dbLoad = withDbLoad(s.dbLoad, ex.id, v) })} />
    </>}

    {/* No one-rep max on an assistance machine: the load is the help you were given, so the
        calculator would answer "your 1RM is 23 kg" about a number that gets smaller as you get
        stronger (issue #232). Cardio has none for the same kind of reason. */}
    {!isCardio(ex) && !isAssisted(ex) && <OneRM ex={ex} />}

    {/* Exact muscle targeting section matching anatomical breakdown */}
    {(primaryMuscles.length > 0 || secondaryMuscles.length > 0) && (
      <div className="ex-muscle-section">
        <div className="ex-muscle-header">
          <Icon name="figureStrength" size={17} />
          <h4 className="sec" style={{ margin: 0 }}>{t('Muscles')}</h4>
        </div>
        <div className="ex-bodymap-wrap">
          <BodyMap
            load={muscleLoad}
            thresholds={[{ at: 1, level: 2 }, { at: 10, level: 4 }]}
            body={figureOf(st)}
            className="ex-bodymap"
          />
        </div>
        <div className="ex-muscle-breakdown">
          {primaryMuscles.length > 0 && (
            <div className="ex-muscle-group primary">
              <div className="ex-muscle-heading">
                <span className="ex-muscle-dot primary" />
                <span className="ex-muscle-title">{t('Primary target')}</span>
              </div>
              <div className="ex-muscle-chips">
                {primaryMuscles.map((m, i) => {
                  const slug = canonicalMuscle(m)
                  const name = t(MUSCLE_NAME[slug] || MUSCLE_NAME[m] || m)
                  const rawEn = MUSCLE_NAME[slug] || m
                  return (
                    <div key={i} className="ex-muscle-chip primary">
                      <span className="ex-muscle-name">{name}</span>
                      {getLang() === 'fa' && rawEn && rawEn.toLowerCase() !== name.toLowerCase() && (
                        <span className="ex-muscle-en" dir="ltr">{rawEn}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
          {secondaryMuscles.length > 0 && (
            <div className="ex-muscle-group secondary">
              <div className="ex-muscle-heading">
                <span className="ex-muscle-dot secondary" />
                <span className="ex-muscle-title">{t('Also trains')}</span>
              </div>
              <div className="ex-muscle-chips">
                {secondaryMuscles.map((m, i) => {
                  const slug = canonicalMuscle(m)
                  const name = t(MUSCLE_NAME[slug] || MUSCLE_NAME[m] || m)
                  const rawEn = MUSCLE_NAME[slug] || m
                  return (
                    <div key={i} className="ex-muscle-chip secondary">
                      <span className="ex-muscle-name">{name}</span>
                      {getLang() === 'fa' && rawEn && rawEn.toLowerCase() !== name.toLowerCase() && (
                        <span className="ex-muscle-en" dir="ltr">{rawEn}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    )}

    {instrFor(ex).length > 0 && (
      <div className="exdetail-steps-section">
        <h4 className="sec" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '18px 0 10px' }}>
          <Icon name="sparkles" size={16} />
          <span>{t('How to')}</span>
          {getLang() !== 'en' && !instrTranslated(ex) && (
            <span className="dim" style={{ fontSize: 11, fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
              · {t('instructions in English')}
            </span>
          )}
        </h4>
        <ol className="exdetail-steps-list steps-list">
          {instrFor(ex).map((s, i) => (
            <li key={i} className="exdetail-step-item">
              <span className="exdetail-step-badge">{isFa ? toPersianDigits(i + 1) : (i + 1)}</span>
              <span className="exdetail-step-text">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    )}

    {/* Parameters: Tempo & Rest */}
    {(ex.tempo || ex.rest) && (
      <div className="exdetail-params-grid">
        {ex.tempo && (
          <div className="exdetail-param-tile">
            <div className="exdetail-param-icon tempo">
              <Icon name="speedometer" size={16} />
            </div>
            <div className="exdetail-param-body">
              <div className="exdetail-param-label">{isFa ? 'ریتم و تمپو (Tempo)' : 'Tempo'}</div>
              <div className="exdetail-param-value" dir="ltr">{ex.tempo}</div>
            </div>
          </div>
        )}
        {ex.rest && (
          <div className="exdetail-param-tile">
            <div className="exdetail-param-icon rest">
              <Icon name="hourglass" size={16} />
            </div>
            <div className="exdetail-param-body">
              <div className="exdetail-param-label">{isFa ? 'زمان استراحت پیشنهادی' : 'Default Rest'}</div>
              <div className="exdetail-param-value">
                {isFa ? `${toPersianDigits(ex.rest)} ثانیه` : `${ex.rest}s`}
              </div>
            </div>
          </div>
        )}
      </div>
    )}

    {/* Coaching cues */}
    {(() => {
      const cuesList = Array.isArray(ex.cues) ? ex.cues : (isFa ? ex.cues?.fa : (ex.cues?.en || ex.cues?.fa)) || []
      return cuesList.length > 0 && (
        <div className="exdetail-cues-section">
          <h4 className="sec" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '14px 0 8px' }}>
            <Icon name="sparkles" size={15} style={{ color: 'var(--green, #10b981)' }} />
            <span>{isFa ? 'نکات کلیدی اجرا (Form Cues)' : 'Form Cues'}</span>
          </h4>
          <div className="exdetail-cues-list">
            {cuesList.map((cue, i) => (
              <div key={i} className="exdetail-cue-card good">
                <span className="exdetail-cue-icon good">
                  <Icon name="check" size={12} />
                </span>
                <span className="exdetail-cue-text">{cue}</span>
              </div>
            ))}
          </div>
        </div>
      )
    })()}

    {/* Common mistakes */}
    {(() => {
      const mistakesList = Array.isArray(ex.mistakes) ? ex.mistakes : (isFa ? ex.mistakes?.fa : (ex.mistakes?.en || ex.mistakes?.fa)) || []
      return mistakesList.length > 0 && (
        <div className="exdetail-cues-section">
          <h4 className="sec" style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '14px 0 8px' }}>
            <Icon name="alert" size={15} style={{ color: 'var(--red, #ef4444)' }} />
            <span>{isFa ? 'اشتباهات رایج (Common Mistakes)' : 'Common Mistakes'}</span>
          </h4>
          <div className="exdetail-cues-list">
            {mistakesList.map((mis, i) => (
              <div key={i} className="exdetail-cue-card warn">
                <span className="exdetail-cue-icon warn">
                  <Icon name="xmark" size={12} />
                </span>
                <span className="exdetail-cue-text">{mis}</span>
              </div>
            ))}
          </div>
        </div>
      )
    })()}

    {/* Source / Guide Reference URL */}
    {ex.url && (
      <div style={{ margin: '14px 0 8px' }}>
        <a
          href={ex.url}
          target="_blank"
          rel="noopener noreferrer"
          className="exdetail-ref-link"
        >
          <Icon name="link" size={14} />
          <span>{isFa ? 'مشاهده ویدیوی مرجع و راهنما' : 'View Reference Guide'}</span>
          <Icon name="external" size={12} />
        </a>
      </div>
    )}

    {/* Similar Exercises Cards Section */}
    {similarExs.length > 0 && (
      <div className="ex-similar-section">
        <h4 className="sec">{t('Similar exercises')}</h4>
        <div className="similar-cards-grid">
          {similarExs.map(item => (
            <div key={item.id} className="similar-card" {...tappable(() => { close(); exerciseDetailSheet(item) })}>
              <div className="similar-card-thumb">
                <Thumb ex={item} />
              </div>
              <div className="similar-card-info">
                <div className={`similar-card-name ${exerciseNameClass(item)}`}>{exerciseNameFor(item)}</div>
                <div className="similar-card-sub">{t(MUSCLE_NAME[item.tg] || item.tg || item.bp)} · {t(item.eq)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* The catalogue is community-edited (catalogue/README.md): a wrong muscle, a clumsy step or a
        missing translation is one tap from an issue that already names the exercise. */}
    {!isCustomEx(ex) && !ex.missing && <a className="small dim exfix-link" target="_blank" rel="noopener"
      href={'https://github.com/DuarteSantos8/openGym/issues/new?template=exercise.yml&exercise=' + encodeURIComponent(ex.id + ', ' + ex.n)}>
      <Icon name="pencil" /> {t('Suggest a fix for this exercise')}</a>}
  </>
}

export const exerciseDetailSheet = ex => ui().openSheet(close => <ExerciseDetail ex={ex} close={close} />)

export function ExerciseHistory({ exId }) {
  const st = useStore(s => s.S)
  const ex = exOr(exId)
  const h = useMemo(() => exerciseHistory(st, exId), [st.workouts, exId])
  const [curve, setCurve] = useState('top')
  const onE1 = curve === 'e1rm' && h.e1rmPoints.length > 0
  const unit = h.metric === 'weight' ? st.unit : h.metric === 'reps' ? t('reps') : h.metric === 'sec' ? 's' : t('min')
  const e1Best = useMemo(() => Math.max(0, ...h.e1rmPoints.map(p => p.y)), [h])
  if (!h.total) return <>
    <h3 className={exerciseNameClass(ex)}>{exerciseNameFor(ex)}</h3>
    <div className="empty"><div className="ico"><Icon name="history" /></div>{t('No sessions logged yet')}</div>
  </>
  const tail = s => [
    s.volume > 0 && t('Volume') + ' ' + fmtVol(s.volume, st.unit),
    s.e1rm != null && t('Est. 1RM') + ' ' + fmtNum(s.e1rm) + ' ' + st.unit,
  ].filter(Boolean).join(' · ')
  return <>
    <h3 className={exerciseNameClass(ex)} style={{ marginBottom: 2 }}>{exerciseNameFor(ex)}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>{t('Exercise history')} · {tn('{0} session', '{0} sessions', h.total)}</div>
    {/* Only reps work with a load produces an estimate, so the toggle is absent for the rest. */}
    {h.e1rmPoints.length > 0 && h.metric === 'weight' && <Segmented className="seg-range" value={curve} onChange={setCurve}
      options={[{ value: 'top', label: t('Top set') }, { value: 'e1rm', label: t('Est. 1RM') }]} />}
    <div className="chart" style={{ marginTop: 8 }}>
      <LineChart points={onE1 ? h.e1rmPoints : h.points} h={140} unit={onE1 ? st.unit : unit} color="var(--blue)" />
    </div>
    <div className="small row" style={{ margin: '6px 0 4px', gap: 5 }}>
      <Icon name="trophy" style={{ fontSize: 14, color: 'var(--yellow)' }} />
      {t('Best:')} <b className="accent">{fmtNum(onE1 ? e1Best : h.best)} {onE1 ? st.unit : unit}</b>
    </div>
    <h4 className="sec">{h.sessions.length < h.total ? t('Last {0} sessions', h.sessions.length) : t('Sessions')}</h4>
    <div className="list">
      {h.sessions.map(s => <div key={s.id} className="item" style={{ alignItems: 'flex-start' }}>
        <div className="grow">
          <div className="tt">{fmtDate(s.d, true)} {s.pr && <span className="pr"><Icon name="trophy" />PR</span>}</div>
          <div className="ss">{s.sets.map(x => setLabel(exId, x, s.target, speedUnitOf(st))).join('  ·  ')}</div>
          {tail(s) && <div className="small dim" style={{ marginTop: 3 }}>{tail(s)}</div>}
        </div>
        {s.value != null && s.value > 0 && <b className="accent nocap" style={{ whiteSpace: 'nowrap' }}>{fmtNum(s.value)} {unit}</b>}
      </div>)}
    </div>
  </>
}

export const exerciseHistorySheet = exId => ui().openSheet(close => <ExerciseHistory exId={exId} close={close} />)

export function AddToRoutine({ ex, close }) {
  const st = useStore(s => s.S)
  const pick = rid => {
    close()
    const isNew = rid === '_new'
    exConfigSheet(ex, null, cfg => {
      update(s => {
        let r = isNew ? { id: uid(), name: t('New routine'), emoji: DEFAULT_GLYPH, ex: [] } : s.routines.find(x => x.id === rid)
        if (isNew) s.routines.push(r)
        if (r) r.ex.push({ id: ex.id, ...cfg })
      })
      const r = isNew ? S().routines[S().routines.length - 1] : st.routines.find(x => x.id === rid)
      toast(t('“{0}” added to {1}', exerciseNameText(ex), r ? r.name : t('routine')))
      if (isNew && r) nav('/plan/r/' + r.id)
    }, null, isNew ? null : st.routines.find(x => x.id === rid))
  }
  return <>
    <h3 className={exerciseNameClass(ex)}>{t('Add “{0}”', exerciseNameFor(ex))}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Pick a routine. Sets, reps and weight come next.')}</div>
    <div className="list">
      {st.routines.map(r => <div key={r.id} className="item" {...tappable(() => pick(r.id))}>
        <span className="lrow-i"><Icon name={glyphOf(r.emoji)} /></span>
        <div className="grow"><div className="tt">{r.name}</div><div className="ss">{exCount(r.ex.length)}</div></div>
        {r.ex.some(e => e.id === ex.id) && <span className="tag">{t('already in')}</span>}<Icon name="plus" className="chev" />
      </div>)}
      <div className="item" {...tappable(() => pick('_new'))}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="plusCircle" /></span>
        <div className="grow"><div className="tt">{t('New routine')}</div><div className="ss">{t('Create one and start with this exercise')}</div></div><Icon name="plus" className="chev" /></div>
    </div>
  </>
}

export const addToRoutineSheet = ex => ui().openSheet(close => <AddToRoutine ex={ex} close={close} />)

export function CustomExForm({ existing, prefill, onDone, close }) {
  const nameRef = useRef(null)
  const onNameFocus = useSheetKeyboard(nameRef)
  const [n, setN] = useState(existing ? existing.n : (prefill || ''))
  const [bp, setBp] = useState(existing ? existing.bp : '')
  const [eq, setEq] = useState(existing ? (existing.eq || '') : '')
  const storedEq = existing && typeof existing.eq === 'string' && existing.eq && !ALL_EQUIPMENT.includes(existing.eq) ? existing.eq : null
  const [desc, setDesc] = useState(existing ? (existing.desc || '') : '')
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
  return <>
    <h3>{existing ? t('Edit custom exercise') : t('Create your own exercise')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Name it and pick a body part. It works just like any other exercise.')}</div>
    <input ref={nameRef} className="input" placeholder={t('Exercise name')} maxLength={80} value={n} onFocus={onNameFocus} onChange={e => setN(e.target.value)} />
    <div className="chips" style={{ margin: '12px 0' }}>
      {BODYPARTS.map(b => <button key={b} className={'chip' + (bp === b ? ' on' : '')} onClick={() => setBp(b)}>{t(b)}</button>)}
    </div>
    <div className="chips" style={{ margin: '12px 0' }}>
      {ALL_EQUIPMENT.map(k => (<button key={k} className={'chip' + (eq === k ? ' on' : '')} onClick={() => setEq(k)}>{t(k)}</button>))}
      {/* An imported exercise can carry equipment the list does not have (`custom` from a CSV or
          Hevy import). It stays a chip of its own, picked, so Save does not stop on "Pick equipment". */}
      {storedEq && <button key={storedEq} className={'chip' + (eq === storedEq ? ' on' : '')} onClick={() => setEq(storedEq)}>{t(storedEq)}</button>}
    </div>
    {bp && <>
      {bp !== 'cardio' && <MultiSelectRow title={t('Primary muscle groups')} sheetTitle={t('Primary muscle groups')}
        values={primaries}
        options={MUSCLES.map(m => ({ value: m, label: t(MUSCLE_NAME[m]) }))}
        onToggle={togglePrimary} noneLabel={t('No explicit muscle group')} doneLabel={t('Done')} />
      }
      <MultiSelectRow title={t('Additional muscle groups')} sheetTitle={t('Additional muscle groups')}
        values={secondaries}
        options={MUSCLES.filter(m => !primaries.includes(m)).map(m => ({ value: m, label: t(MUSCLE_NAME[m]) }))}
        onToggle={toggleSecondary} noneLabel={t('No explicit muscle group')} doneLabel={t('Done')} />
    </>}
    {bp === 'cardio' && <div className="small dim row" style={{ marginBottom: 10, gap: 5 }}><Icon name="figureRun" style={{ fontSize: 13 }} />{t('Cardio exercises log time + speed instead of weight × reps.')}</div>}
    <textarea className="input" rows={4} maxLength={1000} placeholder={t('Description (optional): setup, cues, anything you want to remember')}
      value={desc} onChange={e => setDesc(e.target.value)} />
    <CustomMediaField media={media} url={url} onChange={onMedia} />
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={save}>{existing ? t('Save') : t('Create exercise')}</Button>
    {existing && <><div style={{ height: 8 }} /><Button variant="danger" icon="trash" onClick={() => { close(); deleteCustomEx(existing) }}>{t('Delete exercise')}</Button></>}
  </>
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

export function SmartSwapPanel({ likeEx, all, onPick, hasSearch }) {
  if (hasSearch || !likeEx) return null
  const isFa = baseLang(getLang()) === 'fa'
  const [swapReason, setSwapReason] = useState('all') // 'all' | 'busy' | 'joint'
  const [smartEq, setSmartEq] = useState('all') // 'all' | 'dumbbell' | 'cable' | 'bodyweight' | 'machine' | 'barbell'

  const smartSwaps = useMemo(() => {
    return getSmartExerciseSwaps(all, likeEx, {
      reason: swapReason,
      eqFilter: smartEq,
      limit: 4,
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
        <div className="smart-swap-hero-header">
          <div className="smart-swap-badge">
            <Icon name="swap" style={{ fontSize: 12 }} />
            <span>{isFa ? 'تعویض هوشمند در باشگاه' : 'Smart In-Gym Swap'}</span>
          </div>
          <span className="smart-swap-sub-title">
            {isFa ? 'الگوی بیومکانیک و فعال‌سازی عضلانی یکسان' : 'Biomechanical & muscle match'}
          </span>
        </div>

        <div className="smart-swap-current-card">
          <div className="smart-swap-current-info">
            <span className="smart-swap-current-dim">{isFa ? 'حرکت فعلی:' : 'Current exercise:'}</span>
            <span className={'tt ' + exerciseNameClass(likeEx)} style={{ fontWeight: 700, fontSize: 13.5 }}>
              {exerciseNameFor(likeEx)}
            </span>
          </div>
          <div className="smart-swap-current-tags">
            <span className="smart-swap-pill-tag accent">
              <Icon name="figureStrength" style={{ fontSize: 11 }} />
              <span>{t(MUSCLE_NAME[likeEx.tg] || likeEx.tg || likeEx.bp)}</span>
            </span>
            {likeEx.eq && (
              <span className="smart-swap-pill-tag">
                {t(likeEx.eq)}
              </span>
            )}
          </div>
        </div>

        <div className="smart-swap-triggers-row">
          <button
            type="button"
            className={`smart-trigger-btn busy ${swapReason === 'busy' ? 'active' : ''}`}
            onClick={() => setSwapReason(r => r === 'busy' ? 'all' : 'busy')}
          >
            <div className="smart-trigger-icon-wrap busy">
              <Icon name="bolt" />
            </div>
            <div className="smart-trigger-text">
              <span className="smart-trigger-title">{isFa ? 'دستگاه اشغال است' : 'Machine Busy'}</span>
              <span className="smart-trigger-desc">{isFa ? 'دمبل، کابل یا وزن بدن فوری' : 'Free kit alternative'}</span>
            </div>
          </button>

          <button
            type="button"
            className={`smart-trigger-btn joint ${swapReason === 'joint' ? 'active' : ''}`}
            onClick={() => setSwapReason(r => r === 'joint' ? 'all' : 'joint')}
          >
            <div className="smart-trigger-icon-wrap joint">
              <Icon name="heart" />
            </div>
            <div className="smart-trigger-text">
              <span className="smart-trigger-title">{isFa ? 'درد یا فشار مفاصل' : 'Joint Discomfort'}</span>
              <span className="smart-trigger-desc">{isFa ? 'مسیر ایمن و آزاد مفاصل' : 'Joint-friendly angle'}</span>
            </div>
          </button>
        </div>

        <div className="smart-swap-eq-section">
          <span className="smart-swap-eq-label">
            <Icon name="kettlebell" style={{ fontSize: 11.5, opacity: 0.7 }} />
            <span>{isFa ? 'تجهیزات در دسترس شما در باشگاه:' : 'Available equipment:'}</span>
          </span>
          <div className="smart-swap-eq-strip">
            {EQ_ITEMS.map(item => (
              <button
                key={item.id}
                type="button"
                className={`smart-swap-eq-btn ${smartEq === item.id ? 'active' : ''}`}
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
            <Icon name="sparkles" style={{ color: 'var(--acc, #10b981)', fontSize: 13 }} />
            <span>
              {swapReason === 'busy'
                ? (isFa ? 'پیشنهادهای آماده برای شروع سریع (بدون معطلی):' : 'Ready alternatives (no waiting):')
                : swapReason === 'joint'
                  ? (isFa ? 'حرکات سازگار با مفاصل با درگیری عضلانی مشابه:' : 'Joint-friendly movements with same muscle stimulus:')
                  : (isFa ? 'حرکات پیشنهادی با الگوی بیومکانیک مکمل:' : 'Top biomechanically matched options:')}
            </span>
          </div>

          <div className="smart-swap-cards-list">
            {smartSwaps.map(alt => {
              const badge = getSwapReasonBadge(likeEx, alt, swapReason, isFa)
              return (
                <div key={alt.id} className="smart-swap-card">
                  <div className="smart-swap-card-main">
                    <Thumb ex={alt} />
                    <div className="smart-swap-card-info">
                      <div className="smart-swap-card-title-row">
                        <span className={'tt ' + exerciseNameClass(alt)} style={{ fontWeight: 700, fontSize: 13.5 }}>
                          {exerciseNameFor(alt)}
                        </span>
                      </div>
                      <div className="smart-swap-card-sub">
                        <span>{t(MUSCLE_NAME[alt.tg] || alt.tg || alt.bp)}</span>
                        <span className="dot-sep">·</span>
                        <span className="eq-label">{t(alt.eq)}</span>
                      </div>
                      <div className="smart-swap-rationale-pill">
                        <Icon name="check" style={{ fontSize: 9.5 }} />
                        <span>{badge}</span>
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
                      <span>{isFa ? 'جایگزینی آنی' : 'Instant Swap'}</span>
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
              )
            })}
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
      {showAll ? t('Showing all equipment') : t('Showing what you have in "{0}"', profile.name)}
      <button className="chip nocap" style={{ marginInlineStart: 'auto', padding: '3px 10px', fontSize: 12 }} onClick={() => setShowAll(v => !v)}>
        {showAll ? t('Filter by "{0}"', profile.name) : t('Show all equipment')}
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

export function swapActiveWorkoutExercise(index) {
  const active = S().active
  if (!active?.entries?.[index]) return

  // The "+" on a picker row commits with the default config, exactly as it does in the add
  // flows; tapping the row still opens the config sheet first.
  // Worded for the session, not the routine: a swap changes today's workout only.
  const picker = exercisePicker((ex, quick) => quick ? swapTo(ex, defaultConfig(ex.id)) : exConfigSheet(ex, null, cfg => swapTo(ex, cfg), null, null, null, null, t('Use in this workout')), { title: t('Swap exercise'), like: active.entries[index].id })
  function swapTo(ex, cfg) {
    // The picker is a chooser here, not a stack you keep adding from: one swap, then back to
    // the workout. (The add flow deliberately leaves it open.)
    picker.close()
    const full = { ...cfg, id: ex.id }
    const st = S()
    const current = st.active?.entries?.[index]
    if (!current) return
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
    const replacement = {
      id: ex.id,
      ...built,
      ...(current.rid ? { rid: current.rid } : {}),
      // A slot kept out of progression stays out once swapped. Replaced in place the entry keeps
      // it anyway; inserted beside logged sets, the replacement would otherwise count as a
      // regular session of the new exercise. Only a deload or rehab slot is built without a
      // prescription (above): one kept out by hand keeps the marker and its Undo on the card,
      // and an Undo must leave numbers that are right to count.
      ...(current.noProg === true ? { noProg: true } : {}),
    }

    const apply = options => {
      // A timed callback closes over entry/set indexes. Invalidate it, and the current rest,
      // before the selected occurrence can be replaced or a new entry shifts those indexes.
      ui().stopWork()
      ui().stopRest()
      update(state => { swapActiveExercise(state.active, index, replacement, options) }, true)
    }
    const logged = (current.sets || []).some(set => set.done === true)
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

export function EquipmentProfileSheet({ profile, close }) {
  const update = useStore(s => s.update)
  const nameRef = useRef(null)
  const [checked, setChecked] = useState(new Set(profile ? profileEquipment(profile) : []))
  const [q, setQ] = useState('')

  const toggle = k => setChecked(s => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })
  const selectAll = () => setChecked(new Set(ALL_EQUIPMENT))
  const clearAll = () => setChecked(new Set())

  const filteredList = useMemo(() => {
    const search = q.trim().toLowerCase()
    if (!search) return ALL_EQUIPMENT
    return ALL_EQUIPMENT.filter(k => {
      const translated = t(k).toLowerCase()
      return k.toLowerCase().includes(search) || translated.includes(search)
    })
  }, [q])

  const save = () => {
    const name = (nameRef.current.value || '').trim()
    if (!name) { return }
    update(s => {
      s.equipProfiles = s.equipProfiles || []
      const equipment = [...checked]
      if (profile) {
        const p = s.equipProfiles.find(x => x.id === profile.id)
        if (p) { p.name = name; p.equipment = equipment; p.accV = ACC_V }
      } else {
        const p = newProfile(name); p.equipment = equipment
        s.equipProfiles.push(p)
        if (!s.activeEquipId) s.activeEquipId = p.id
      }
    })
    close()
  }

  return <>
    <h3>{profile ? t('Edit profile') : t('New equipment profile')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t('Name it after where you train (like "Home" or "Gym"), then tick what you’ve got there.')}
    </div>
    <TextField ref={nameRef} defaultValue={profile?.name || ''} placeholder={t('Profile name')} maxLength={40} />

    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, marginBottom: 8 }}>
      <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--label-2)' }}>
        {t('Equipment')} ({fmtNum(checked.size)} / {fmtNum(ALL_EQUIPMENT.length)})
      </span>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button
          type="button"
          onClick={selectAll}
          style={{ fontSize: 12, fontWeight: 600, color: 'var(--acc)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          {t('Select all')}
        </button>
        <span style={{ color: 'var(--border-hairline)', fontSize: 11 }}>•</span>
        <button
          type="button"
          onClick={clearAll}
          style={{ fontSize: 12, fontWeight: 600, color: 'var(--dim)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          {t('Clear')}
        </button>
      </div>
    </div>

    <div style={{ position: 'relative', marginBottom: 10 }}>
      <input
        className="input filter-search-input"
        style={{ width: '100%', height: 38, fontSize: 13, paddingInlineStart: 34, paddingInlineEnd: q ? 32 : 12, borderRadius: 12, background: 'var(--surface-2)' }}
        placeholder={t('Search…')}
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      <Icon name="magnifier" style={{ position: 'absolute', insetInlineStart: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.5, pointerEvents: 'none', fontSize: 15 }} />
      {q && (
        <button
          type="button"
          onClick={() => setQ('')}
          aria-label={t('Clear')}
          style={{ position: 'absolute', insetInlineEnd: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: 'var(--dim)', display: 'flex' }}
        >
          <Icon name="xmark" style={{ fontSize: 13 }} />
        </button>
      )}
    </div>

    <div
      className="filter-items-list equip-sheet-list"
      data-nodrag
      style={{
        maxHeight: 'min(360px, 44vh)',
        overflowY: 'auto',
        padding: 4,
        borderRadius: 14,
        background: 'var(--surface-2)',
        border: '1px solid var(--border-hairline)',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {filteredList.length === 0 ? (
        <div className="muted small" style={{ textAlign: 'center', padding: '24px 0' }}>
          {t('No equipment found.')}
        </div>
      ) : (
        filteredList.map(k => {
          const on = checked.has(k)
          return (
            <div
              key={k}
              className={'filter-item-row' + (on ? ' selected' : '')}
              onClick={() => toggle(k)}
              role="checkbox"
              aria-checked={on}
              tabIndex={0}
            >
              <div className="filter-item-thumb">
                <Icon name={equipmentIcon(k)} />
              </div>
              <div className="filter-item-content">
                <div className="filter-item-name">{t(k)}</div>
                <div className="filter-item-sub capitalize">{k}</div>
              </div>
              <div className={'filter-checkbox' + (on ? ' checked' : '')}>
                {on && <Icon name="check" />}
              </div>
            </div>
          )
        })
      )}
    </div>

    <div className="dim small" style={{ marginTop: 10, lineHeight: 1.4 }}>
      {t('Body-weight exercises are always available, unless they need a pull-up bar or a bench.')}
    </div>
    <div style={{ height: 14 }} /><Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const equipmentProfileSheet = profile => ui().openSheet(close => <EquipmentProfileSheet profile={profile} close={close} />)

export const progressionStepOf = (c, mode, ex, unit) =>
  c.inc >= 0 ? c.inc : (mode === 'time' ? 5 : defaultIncrement(ex.id, unit))

export const progressionStepIsValid = (step, policy, backoff = false) =>
  (policy === 'off' && !backoff) || (Number.isFinite(step) && step > 0)

export const backoffOffered = (c, mode, ex, bw) => mode === 'reps' && !bw && !isAssisted({ ...c, id: ex.id })
  && !(Array.isArray(c.pyramid) && c.pyramid.length) && c.intensifier?.type !== 'restpause'

export const climbsRange = policy => policy === 'double' || policy === 'triple'

export const setsMaxOf = c => Math.max(Math.max(1, Math.round(c.sets) || 1), Math.min(MAX_TRIPLE_SETS, Math.round(c.setsMax) || 0))

export function ProgressionFields({ ex, mode, c, setC, routine, unit, perSide, bw }) {
  // Triple progression adds sets and then load. Bodyweight work with nothing added already climbs
  // reps and then sets on its own (the rep ceiling below), and has no load to finish the cycle
  // with, so it is not offered there.
  const options = (POLICIES_FOR[mode] || ['off']).filter(p => p !== 'triple' || !bw || c.weight > 0 || c.prog === 'triple')
  if (options.length < 2) return null
  const inherited = policyFor({ id: ex.id }, routine, mode)
  const active = policyFor({ ...c, id: ex.id }, routine, mode)
  const inc = progressionStepOf(c, mode, ex, unit)
  const canBackoff = backoffOffered(c, mode, ex, bw)
  const backoff = canBackoff && c.backoff === true
  const invalid = !progressionStepIsValid(inc, active, backoff)
  // "26 → 24 → 22 kg": what the sets will open at, from the weight and step typed above.
  const preview = backoff && c.weight > 0 && inc > 0
    ? backoffWeights(c.weight, Math.max(1, Math.round(c.sets) || 1), inc).map(fmtNum).join(' → ') + ' ' + unit
    : ''
  const stride = mode === 'reps' && perSide ? 2 : 1
  const range = climbsRange(active) ? normalizeRepRange(c.reps, c.repsMin, stride) : null
  const epleyEligible = mode === 'reps' && !isBw({ ...c, id: ex.id }) && (active === 'linear' || climbsRange(active))
  // What is typed is shown as typed, 0 for an emptied field included: shown as the default 90
  // instead, the field could not be emptied to type a new percentage.
  const deloadPercent = Math.round((c.deloadFactor != null && Number.isFinite(Number(c.deloadFactor)) ? Number(c.deloadFactor) : 0.9) * 100)
  const setRule = v => setC(x => {
    const next = { ...x, prog: v || undefined }
    // Greyskull's final set is taken to failure by design, so choosing it here switches "Last set
    // to failure" on too, unless it was already decided. Only the sheet's draft: nothing is
    // written until Save, and a plan saved before stays what it was.
    if (v === 'greyskull' && next.lastToFailure == null) next.lastToFailure = true
    const picked = policyFor({ ...next, id: ex.id }, routine, mode)
    // Triple progression opens with room for two more sets, the usual 3 to 5.
    if (picked === 'triple' && !(next.setsMax > 0)) next.setsMax = Math.min(MAX_TRIPLE_SETS, Math.max(1, Math.round(next.sets) || 1) + 2)
    return climbsRange(picked)
      ? { ...next, ...normalizeRepRange(next.reps, next.repsMin, stride) }
      : next
  })
  return <>
    <h4 className="sec">{t('Progression')}</h4>
    <div className="sect-b" style={{ marginBottom: 8 }}>
      <SelectRow title={t('Rule')} sheetTitle={t('Progression')} value={c.prog || ''} onChange={setRule}
        options={[{ value: '', label: t('Follow the routine ({0})', t(POLICY_NAME[inherited])) },
          ...options.map(p => ({ value: p, label: t(POLICY_NAME[p]) }))]} />
    </div>
    <div className="small dim" style={{ marginBottom: active === 'off' ? 18 : 10 }}>{t(POLICY_DESC[active])}</div>
    {/* Double progression on a weighted exercise fills this row with four steppers; `cfgrow-4`
        lets it wrap into two pairs on phones, where four abreast left the inputs a few px wide. */}
    {(active !== 'off' || backoff) && <div className={'row cfgrow' + ((active === 'double' && epleyEligible) || active === 'triple' ? ' cfgrow-4' : '')} style={{ marginBottom: 18 }}>
      <Stepper label={mode === 'time' ? t('Step (seconds)') : t('Step ({0})', unit)} value={inc}
        step={mode === 'time' ? 5 : 1.25} decimal={mode !== 'time'} invalid={invalid} className={invalid ? 'invalid' : ''}
        onChange={v => setC(x => ({ ...x, inc: v }))} />
      {climbsRange(active) && <>
        {/* The draft stays as typed: normalising on every keystroke turned "12" into 92 (the
            "1" was pulled above the lower bound first). Save and the engine normalise anyway. */}
        <Stepper label={t('Reps from')} value={c.repsMin ?? range.repsMin} step={stride} decimal={false}
          onChange={v => setC(x => ({ ...x, repsMin: v }))} />
        <Stepper label={t('Reps up to')} value={c.reps ?? range.reps} step={stride} decimal={false}
          onChange={v => setC(x => ({ ...x, reps: v }))} />
      </>}
      {/* Where triple progression stops adding sets; the Sets above are where it starts. */}
      {active === 'triple' && <Stepper label={t('Sets up to')} value={c.setsMax ?? setsMaxOf(c)} step={1} decimal={false}
        onChange={v => setC(x => ({ ...x, setsMax: v }))} />}
      {epleyEligible && <Stepper label={t('Deload 1RM (%)')} value={deloadPercent} step={5} min={50} max={95} decimal={false}
        onChange={v => setC(x => ({ ...x, deloadFactor: Number(v) / 100 }))} />}
    </div>}
    {invalid && <div className="small" role="alert" style={{ color: 'var(--red)', marginTop: -10, marginBottom: 18 }}>
      {t('Enter a positive step to use this progression rule.')}
    </div>}
    {/* Off by default and only written when on, so every plan saved before it stays the shape
        it was. The step is the one above: the gear's own increment, set once per exercise. */}
    {canBackoff && <>
      <div className="sect-b" style={{ marginBottom: 8 }}>
        <Row icon="steps" iconTint="var(--acc)" title={t('Back-off sets')}
          subtitle={t('Each set one step lighter than the one before. The weight above is the first set.')}>
          <Switch checked={backoff} onChange={v => setC(x => ({ ...x, backoff: v || undefined }))} />
        </Row>
      </div>
      <div className="small dim" style={{ marginBottom: 18 }}>
        {backoff
          ? (preview ? t('Sets open at {0}. The first set goes up when every set reaches its reps, and the rest follow it.', preview) : t('The first set goes up when every set reaches its reps, and the rest follow it.'))
          : t('All sets at the same weight.')}
      </div>
    </>}
  </>
}

export const intensifierToSave = x => (x.type === 'dropset'
  ? { ...x, count: Math.max(1, Math.round(x.count) || 0), pct: Math.max(5, Number(x.pct) || 0) }
  : x.type === 'restpause'
    ? { ...x, totalReps: Math.max(1, Math.round(x.totalReps) || 0), restSec: Math.max(5, Number(x.restSec) || 0) }
    : x)

export function ExConfig({ ex, existing, onSave, onDelete, onReplace, close, routine, initial, saveLabel }) {
  const st = useStore(s => s.S)
  const cardio = isCardio(ex.id)
  const speedUnit = speedUnitOf(st)
  const seed = existing || initial || defaultConfig(ex.id)
  const [c, setC] = useState(() => {
    const cfg = { ...seed }
    // A session's target carries the meaning of its dumbbell weight as a stamp (lib/exercise/dumbbells.js);
    // one that only repeats the exercise's own default is not the slot's choice, so it is not kept.
    if (cfg.dbLoad != null && dbLoadOf(cfg.dbLoad) === dbLoadFor(st, ex.id)) delete cfg.dbLoad
    return climbsRange(policyFor({ ...cfg, id: ex.id }, routine, modeOf({ ...cfg, id: ex.id })))
      ? { ...cfg, ...normalizeRepRange(cfg.reps, cfg.repsMin, isPerSide(cfg) ? 2 : 1) }
      : cfg
  })
  // Cardio keeps its own duration+speed form; the reps/time choice (issue #16) is offered for
  // everything else, which is where the gap was — planks, hangs, wall sits, loaded carries.
  const mode = cardio ? 'cardio' : modeOf({ ...c, id: ex.id })
  // Both default from the dataset and are then whatever the config says — see isBw.
  const bw = !cardio && isBw({ ...c, id: ex.id })
  const perSide = isPerSide(c)
  // Pyramid sets: one rep target per set, in place of the flat Sets × Reps (CONTEXT.md).
  const pyramid = mode === 'reps' && isPyramid({ ...c, mode })
  const setPyramidAt = (i, v) => setC(x => ({ ...x, pyramid: x.pyramid.map((p, j) => (j === i ? v : p)) }))
  const progressionPolicy =policyFor({ ...c, id: ex.id }, routine, mode)
  const progressionStepInvalid = !progressionStepIsValid(progressionStepOf(c, mode, ex, st.unit), progressionPolicy, c.backoff === true && backoffOffered(c, mode, ex, bw))
  const activePolicy = policyFor({ ...c, id: ex.id }, routine, mode)
  // Both climb a range: the flat Reps stepper gives way to "Reps from" / "Reps up to".
  const ranged = mode === 'reps' && climbsRange(activePolicy)
  const triple = mode === 'reps' && activePolicy === 'triple'
  // Keep whatever the other mode already had (sets, weight) and fill only what is missing.
  const setMode = m => setC(x => {
    const next = { ...defaultConfig(ex.id, m), ...x, mode: m }
    return m === 'reps' && climbsRange(policyFor({ ...next, id: ex.id }, routine, 'reps'))
      ? { ...next, ...normalizeRepRange(next.reps, next.repsMin, isPerSide(next) ? 2 : 1) }
      : next
  })
  const save = () => {
    if (progressionStepInvalid) return
    close()
    const sets = Math.max(1, Math.round(c.sets) || (cardio ? 1 : 3))
    // Only carry progression settings that differ from the inherited default, so a plan file
    // stays readable and "follow the routine" keeps meaning exactly that.
    const prog = {}
    if (c.prog) prog.prog = c.prog
    if (c.inc > 0) prog.inc = c.inc
    // Epley deloading is configurable per occurrence, but the default stays omitted so older
    // plans retain their compact shape and keep the existing 90% behaviour.
    if (mode === 'reps' && !bw && (activePolicy === 'linear' || climbsRange(activePolicy))) {
      const deloadFactor = Math.max(0.5, Math.min(0.95, Number(c.deloadFactor) || 0.9))
      if (deloadFactor !== 0.9) prog.deloadFactor = deloadFactor
    }
    // Written only when it differs from what the dataset already says, so a barbell config
    // stays exactly the shape it was before these flags existed.
    // `bodyweight` is true of a hold as much as of a set of reps. `side` used to be dropped on
    // switching to Time too — a timed hold has no rep count to split — but "per side" does not
    // have to mean splitting: for a hold it means doing the whole thing once per side, so the
    // flag now survives the switch and buildWorkSets doubles the planned sets instead.
    const flags = {}
    if (bw !== isBodyweightEq(ex.id)) flags.bodyweight = bw
    // Free text, e.g. a pyramid's per-set loading ("bar only, +1 plate/side each set") — the
    // sets/reps/weight fields are one flat target and have no room for that on their own.
    // Mode-independent, so it is spread in below rather than folded into `flags`.
    const note = (c.note || '').trim().slice(0, 500)
    const withNote = note ? { note } : {}
    // Only written when there are any, so a plan that never asked for warm-ups keeps the exact
    // shape it had — and reads back as 0 either way (buildSets).
    const warmupSets = Math.max(0, Math.min(MAX_PLANNED_WARMUPS, Math.round(c.warmupSets) || 0))
    const withWarmups = warmupSets ? { warmupSets } : {}
    // Per-exercise rest (issue #10): written only when a positive value was set, so 0 keeps
    // inheriting the global rest timer and a config that never touched it stays the shape it
    // was. Mode-independent — a heavy triple, a plank and a cardio interval all rest.
    const restSec = Math.max(0, Math.round(c.restSec) || 0)
    const withRest = restSec ? { restSec } : {}
    // What a dumbbell weight means in this slot (lib/exercise/dumbbells.js): written only when the slot
    // picked its own, so every other config stays the shape it was.
    const dbLoad = isBellEx(ex) && !bw ? dbLoadOf(c.dbLoad) : null
    const withMeant = dbLoad ? { dbLoad } : {}
    // "Last set to failure": written only when on, so a plan that never asked keeps its shape.
    const withFailure = c.lastToFailure === true ? { lastToFailure: true } : {}
    if (cardio) {
      const min = Math.max(1, Math.round(c.min) || 20)
      const isMach = isMachineExercise(ex, c) && !/treadmill|\brun\b|running|\bjog|sprint/i.test(ex?.n || '')
      if (isMach || c.level != null) {
        onSave({ sets, min, level: Math.max(1, Math.round(c.level) || 1), speed: Math.max(0, c.speed || 8), ...withNote, ...withRest })
      } else {
        onSave({ sets, min, speed: Math.max(0, c.speed || 8), ...withNote, ...withRest })
      }
    }
    else if (mode === 'time') {
      const isMach = isMachineExercise(ex, c)
      const min = c.min != null ? Math.max(1, Math.round(c.min)) : (c.sec ? Math.round(c.sec / 60) : 10)
      const sec = isMach ? min * 60 : Math.max(1, Math.round(c.sec) || 45)
      const level = c.level != null ? Math.max(1, Math.round(c.level)) : (c.weight != null ? c.weight : 1)
      const weight = isMach ? level : Math.max(0, c.weight || 0)
      const extraMach = isMach ? { min, level } : (c.level != null ? { level } : {})
      onSave({ sets, mode: 'time', sec, min, weight, level, ...extraMach, ...flags, ...(perSide ? { side: true } : {}), ...prog, ...withNote, ...withWarmups, ...withRest, ...withMeant, ...withFailure })
    }
    else {
      // A unilateral target is stored even: the split has to divide, and a typed 15 would
      // otherwise plan seven reps on one side and eight on the other, every session.
      const typed = Math.max(1, Math.round(c.reps) || 10)
      const stride = perSide ? 2 : 1
      let reps = perSide ? Math.ceil(typed / stride) * stride : typed
      let range = null
      if (ranged) {
        range = normalizeRepRange(reps, c.repsMin, stride)
        reps = range.reps
      }
      const out = { sets, mode: 'reps', reps, weight: Math.max(0, c.weight || 0), ...flags, ...(perSide ? { side: true } : {}), ...prog, ...withNote, ...withWarmups, ...withRest, ...withMeant }
      // The list is the prescription; sets and reps follow it, so everything that reads the
      // flat target (a config sheet reopened with the toggle off, older builds) still makes sense.
      const list = pyramid ? normalizePyramid(c.pyramid, stride) : []
      if (list.length) Object.assign(out, flatFromPyramid(list), { pyramid: list })
      const pyramidRest = list.length ? normalizePyramidRest(c.pyramidRest, list.length) : []
      if (pyramidRest.length) out.pyramidRest = pyramidRest
      const pyramidWeight = list.length && !bw ? normalizePyramidWeight(c.pyramidWeight, list.length) : []
      if (pyramidWeight.length) out.pyramidWeight = pyramidWeight
      if (ranged) out.repsMin = range.repsMin
      // Triple progression's set ceiling, written only when it is above the starting sets: at the
      // same number it would add nothing, and the plan keeps the shape it had.
      if (triple && !list.length && setsMaxOf(c) > sets) out.setsMax = setsMaxOf(c)
      // A ceiling below the working reps would tell you to add a set on day one.
      if (bw && !(out.weight > 0) && c.repsMax > 0) out.repsMax = Math.max(reps, Math.round(c.repsMax))
      // Every set in this exercise becomes a drop-set/rest-pause (buildSets stamps the rows) —
      // decided here, in the plan, not re-decided live each time you train it.
      if (!list.length && c.intensifier && c.intensifier.type) out.intensifier = intensifierToSave(c.intensifier)
      // Back-off sets: written only when on, and only where the sheet offered them.
      if (c.backoff === true && backoffOffered(out, 'reps', ex, bw) && isBackoff({ ...out, backoff: true })) out.backoff = true
      // A pyramid has its own Max set for this, so the flag is not offered (or kept) there.
      if (!list.length) Object.assign(out, withFailure)
      onSave(out)
    }
  }
  return <>
    <h3 className={exerciseNameClass(ex)}>{exerciseNameFor(ex)}</h3>
    <Media ex={ex} />
    {/* The same tags the exercise detail sheet shows, secondaries included: choosing what goes
        into a plan is exactly when "what else does this hit" matters, and until now that was
        only visible from the Exercises tab, after the fact. Custom exercises and the newer
        metadata name muscles by the map's ids ("forearm", "gluteal"), which only MUSCLE_NAME
        turns into a translatable label. */}
    <div className="row" style={{ gap: 6, flexWrap: 'wrap', margin: '10px 0 14px' }}>
      {cardio && <span className="tag acc"><Icon name="figureRun" />{t('Cardio')}</span>}
      <span className="tag">{t(MUSCLE_NAME[ex.tg] || ex.tg || ex.bp)}</span><span className="tag">{t(ex.eq)}</span>
      {!cardio && (ex.secondaries?.length ? ex.secondaries : smOf(ex)).filter(trainedBy(ex)).slice(0, 3)
        .map((s, i) => <span key={i} className="tag dim">{t(MUSCLE_NAME[s] || s)}</span>)}
    </div>
    {descFor(ex) && <div className="exnote">{descFor(ex)}</div>}
    {!cardio && <div style={{ marginBottom: 14 }}>
      <Segmented className="seg-range" value={mode} onChange={setMode}
        options={[{ value: 'reps', label: t('Reps') }, { value: 'time', label: t('Time') }]} />
    </div>}
    <div className="row cfgrow" style={{ marginBottom: mode === 'time' ? 8 : 18 }}>
      {cardio ? <>
        <Stepper label={t('Intervals')} value={c.sets} step={1} decimal={false} onChange={v => setC(x => ({ ...x, sets: v }))} />
        <Stepper label={t('Minutes')} value={c.min} step={1} decimal={false} onChange={v => setC(x => ({ ...x, min: v }))} />
        {isMachineExercise(ex, c) && !/treadmill|\brun\b|running|\bjog|sprint/i.test(ex?.n || '') ? (
          <Stepper label={t('Level')} value={c.level ?? 1} step={1} decimal={false} onChange={v => setC(x => ({ ...x, level: v }))} />
        ) : (
          <Stepper label={speedUnit === 'mph' ? t('Speed (mph)') : t('Speed (km/h)')} value={toSpeed(c.speed, speedUnit)} step={0.5}
            onChange={v => setC(x => ({ ...x, speed: fromSpeed(v, speedUnit) }))} />
        )}
      </> : mode === 'time' ? <>
        <Stepper label={t('Sets')} value={c.sets} step={1} decimal={false} onChange={v => setC(x => ({ ...x, sets: v }))} />
        {isMachineExercise(ex, c) ? <>
          <Stepper label={t('Minutes')} value={c.min ?? (c.sec ? Math.round(c.sec / 60) : 10)} step={1} decimal={false} onChange={v => setC(x => ({ ...x, min: v, sec: v * 60 }))} />
          <Stepper label={t('Level')} value={c.level ?? c.weight ?? 1} step={1} decimal={false} onChange={v => setC(x => ({ ...x, level: v, weight: v }))} />
        </> : <>
          <Stepper label={t('Seconds')} value={c.sec} step={5} decimal={false} onChange={v => setC(x => ({ ...x, sec: v }))} />
          {!bw && <Stepper label={t('Weight ({0})', st.unit)} value={c.weight} step={2.5} onChange={v => setC(x => ({ ...x, weight: v }))} />}
        </>}
      </> : <>
        {/* Rest-pause always trains as exactly two rows — a warm-up at this rep count, then one
            rest-pause work set — so "Sets" has nothing left to mean and only invites a mismatch. */}
        {c.intensifier?.type !== 'restpause' && !pyramid &&
          <Stepper label={triple ? t('Sets from') : t('Sets')} value={c.sets} step={1} decimal={false} onChange={v => setC(x => ({ ...x, sets: v }))} />}
        {!ranged && !pyramid && <Stepper label={t('Reps')} value={c.reps} step={perSide ? 2 : 1} decimal={false} onChange={v => setC(x => ({ ...x, reps: v }))} />}
        {/* On bodyweight work the weight stepper is the click #32 is about, so it is not here
            until there is a belt to describe — see the added-weight row below. */}
        {!bw && !pyramid && <Stepper label={t('Weight ({0})', st.unit)} value={c.weight} step={2.5} onChange={v => setC(x => ({ ...x, weight: v }))} />}
      </>}
    </div>
    {/* Pyramid sets: a row per set, each with its own reps or Max, rest and weight. A set left
        at 0 weight starts from that same set last time (buildSets). */}
    {pyramid && <div style={{ marginTop: -10, marginBottom: 18 }}>
      {/* Presets replace the list (and its rests and weights) in one tap; the sheet is not saved
          until Save. */}
      <div className="chips" style={{ marginBottom: 10 }}>
        {PYRAMID_PRESETS.map((preset, k) => <button key={k} type="button" className="chip"
          onClick={() => setC(x => ({ ...x, pyramid: [...preset], pyramidRest: undefined, pyramidWeight: undefined }))}>{pyramidLabel(preset)}</button>)}
      </div>
      {c.pyramid.map((p, i) => <div key={i} style={{ marginBottom: 10 }}>
        <div className="row cfgrow" style={{ marginBottom: 4 }}>
          {p === PYRAMID_MAX
            ? <div className="small"><strong>{t('Set {0}', i + 1)}</strong> · {t('Max: as many reps as you can')}</div>
            : <Stepper label={t('Set {0}', i + 1)} value={p} step={perSide ? 2 : 1} min={1} decimal={false} onChange={v => setPyramidAt(i, v)} />}
          <Stepper label={t('Rest (s)')} value={(c.pyramidRest || [])[i] || 0} step={15} decimal={false}
            onChange={v => setC(x => {
              const rest = Array.from({ length: x.pyramid.length }, (_, j) => (x.pyramidRest || [])[j] || 0)
              rest[i] = v
              return { ...x, pyramidRest: rest }
            })} />
        </div>
        {/* Bodyweight work has its one "Added" load below instead. */}
        {!bw && <div className="row cfgrow" style={{ marginBottom: 4 }}>
          <Stepper label={t('Weight ({0})', st.unit)} value={(c.pyramidWeight || [])[i] || 0} step={2.5}
            onChange={v => setC(x => {
              const weight = Array.from({ length: x.pyramid.length }, (_, j) => (x.pyramidWeight || [])[j] || 0)
              weight[i] = v
              return { ...x, pyramidWeight: weight }
            })} />
        </div>}
        <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
          <Button size="sm" variant={p === PYRAMID_MAX ? 'primary' : 'plain'} aria-pressed={p === PYRAMID_MAX}
            onClick={() => setPyramidAt(i, p === PYRAMID_MAX ? (c.reps || 10) : PYRAMID_MAX)}>{t('Max')}</Button>
          {c.pyramid.length > 1 && <Button size="sm" icon="trash" aria-label={t('Remove set')} title={t('Remove set')}
            onClick={() => setC(x => ({ ...x, pyramid: x.pyramid.filter((_, j) => j !== i), pyramidRest: x.pyramidRest?.filter((_, j) => j !== i), pyramidWeight: x.pyramidWeight?.filter((_, j) => j !== i) }))} />}
        </div>
      </div>)}
      <Button size="sm" icon="plus" disabled={c.pyramid.length >= MAX_PYRAMID_SETS}
        onClick={() => setC(x => ({
          ...x,
          pyramid: [...x.pyramid, x.pyramid[x.pyramid.length - 1]],
          // The new set copies the last one's rest too, like its target.
          pyramidRest: x.pyramidRest?.length ? [...x.pyramid.map((_, j) => x.pyramidRest[j] || 0), x.pyramidRest[x.pyramid.length - 1] || 0] : x.pyramidRest,
          pyramidWeight: x.pyramidWeight?.length ? [...x.pyramid.map((_, j) => x.pyramidWeight[j] || 0), x.pyramidWeight[x.pyramid.length - 1] || 0] : x.pyramidWeight,
        }))}>{t('Add set')}</Button>
      <div className="small dim" style={{ marginTop: 8 }}>{t('A set left at 0 rest uses the exercise’s rest.')}</div>
      {!bw && <div className="small dim" style={{ marginTop: 4 }}>{t('A set left at 0 weight starts from that set’s weight last time.')}</div>}
    </div>}
    {c.intensifier?.type === 'restpause' && <div className="small dim" style={{ marginTop: -10, marginBottom: 18 }}>
      {t('Rest-pause always trains as one warm-up set at this rep count, then one rest-pause work set. "Sets" isn’t used here.')}
    </div>}
    {/* Planned warm-ups: the session used to start at the work weight and you added every
        warm-up by hand, every time. Rest-pause is excluded because it builds its own warm-up
        row, and cardio because an interval plan has no load to ramp. */}
    {!cardio && c.intensifier?.type !== 'restpause' && <>
      <div className="row cfgrow" style={{ marginBottom: 6 }}>
        <Stepper label={t('Warm-up sets')} value={c.warmupSets || 0} step={1} decimal={false}
          onChange={v => setC(x => ({ ...x, warmupSets: Math.max(0, Math.min(MAX_PLANNED_WARMUPS, Math.round(v) || 0)) }))} />
      </div>
      <div className="small dim" style={{ marginBottom: 18 }}>
        {(c.warmupSets || 0) > 0
          ? t('Added before your work sets and left out of volume, records and progression. Each one closes half the gap to the work weight, never below the bar on a barbell lift, and you can still change any of them mid-session.')
          : t('Ramp-up sets added before the work sets, so you do not have to add them by hand each session.')}
      </div>
    </>}
    {mode === 'time' && !bw && <div className="small dim" style={{ marginBottom: 18 }}>
      {t('A timer runs while you hold the set. Leave the weight at 0 for bodyweight holds.')}
    </div>}
    {/* Per-exercise rest (issue #10). Its own full-width row, like the other steppers with an
        explanation under them, and outside every mode branch because a heavy triple, a plank
        and a cardio interval all rest — they just do not all want the same break. */}
    {/* On the same wheel as the default rest timer (v1.3.11): 0:00 is "no rest of its own", so
        the default applies, and the row says which default that is. */}
    <div className="sect-b cfg-rest" style={{ marginBottom: 6 }}>
      <Row icon="timer" iconTint="var(--orange)" title={t('Rest for this exercise')} accessory="chevron"
        value={c.restSec > 0 ? fmtRest(c.restSec) : t('Default ({0})', fmtRest(st.restSec))}
        onClick={() => durationSheet({
          title: t('Rest for this exercise'), value: c.restSec > 0 ? c.restSec : 0, max: REST_MAX,
          off: t('Default ({0})', fmtRest(st.restSec)),
          footer: t('Rest after each set of this exercise. 0:00 means your default rest.'),
          onDone: v => setC(x => ({ ...x, restSec: v })),
        })} />
    </div>
    <div className="small dim" style={{ marginBottom: 18 }}>
      {t('Rest after each set of this exercise. 0:00 means your default rest.')}
    </div>
    {/* ---------- bodyweight + per side (issues #31/#32/#33) ---------- */}
    {!cardio && <div className="sect-b" style={{ marginBottom: 8 }}>
      <Row icon="figureStrength" iconTint="var(--acc)" title={t('Bodyweight')}
        subtitle={bw ? (mode === 'time' ? t('No weight to enter. Just time the hold.') : t('No weight to enter. Just log the reps.')) : t('Ask for a weight on every set.')}>
        <Switch checked={bw} onChange={v => setC(x => ({ ...x, bodyweight: v, weight: v ? 0 : x.weight }))} />
      </Row>
      {mode !== 'cardio' && <Row icon="sides" iconTint="var(--blue)" title={t('Per side')}
        subtitle={mode === 'time'
          ? (perSide
            ? tn('{0} set becomes {1}: one on each side, {2}s held every time.', '{0} sets become {1}: one on each side, {2}s held every time.', c.sets || 0, (c.sets || 0) * 2, c.sec || 0)
            : t('For side planks, single-arm holds and the like. Trains each side on its own.'))
          : (perSide ? t('You still log the total: {0} is {1} per side.', c.reps || 0, fmtNum(sideReps(c.reps))) : t('For lunges, single-arm rows and the like.'))}>
        {/* Reps: turning it on rounds the target up to an even number, since half of an odd total
            is a rep one side does not get. Time: nothing to round — a hold's whole duration
            happens twice, so only the flag changes (buildWorkSets doubles the planned sets). */}
        <Switch checked={perSide} onChange={v => setC(x => {
          if (mode === 'time') return { ...x, side: v || undefined }
          const next = { ...x, side: v || undefined, reps: v ? Math.ceil((x.reps || 0) / 2) * 2 : x.reps }
          return climbsRange(policyFor({ ...next, id: ex.id }, routine, 'reps'))
            ? { ...next, ...normalizeRepRange(next.reps, next.repsMin, v ? 2 : 1) }
            : next
        })} />
      </Row>}
      {/* Off keeps the list as `pyramidDraft`, so a stray tap does not lose it before Save
          (save writes neither field unless the toggle is on). */}
      {/* The last work set of every session is marked as taken to failure, like Greyskull's
          final AMRAP set (workout-model isFailureSet, history.js applyFailurePlan). A pyramid
          already has its Max set for that. */}
      {!pyramid && <Row icon="gauge" iconTint="var(--purple)" title={t('Last set to failure')}
        subtitle={c.lastToFailure ? t('The last set goes until nothing is left, and counts as all-out effort unless you rate it.') : t('Plan the final set as an all-out one.')}>
        <Switch checked={c.lastToFailure === true} onChange={v => setC(x => ({ ...x, lastToFailure: v || undefined }))} />
      </Row>}
      {mode === 'reps' && <Row icon="steps" iconTint="var(--acc)" title={t('Pyramid sets')}
        subtitle={t('A different rep target for each set, e.g. 12 · 8 · 6 · Max · 12.')}>
        <Switch checked={pyramid} onChange={v => setC(x => (v
          ? { ...x, pyramid: x.pyramidDraft || pyramidFromFlat(x), intensifier: undefined }
          : { ...x, ...flatFromPyramid(x.pyramid), pyramidDraft: x.pyramid, pyramid: undefined }))} />
      </Row>}
    </div>}
    {/* A stepper is too wide to sit in a list row next to a label — it squeezes the text to
        one word per line — so added weight gets the same full-width treatment as sets and
        reps, with its explanation underneath. */}
    {bw && <>
      <div className="row cfgrow" style={{ marginBottom: 8 }}>
        <Stepper label={t('Added ({0})', st.unit)} value={c.weight || 0} step={2.5}
          onChange={v => setC(x => ({ ...x, weight: v }))} />
      </div>
      <div className="small dim" style={{ marginBottom: 18 }}>
        {t('For dips or pull-ups with a belt. Progression then follows the weight.')}
      </div>
    </>}
    {/* The rep ceiling only means something when there is no load to add instead. */}
    {mode === 'reps' && bw && !(c.weight > 0) && <div className="row cfgrow" style={{ marginBottom: 18 }}>
      <Stepper label={t('Top of the range')} value={c.repsMax || 0} step={1} decimal={false}
        onChange={v => setC(x => ({ ...x, repsMax: v }))} />
    </div>}
    {mode === 'reps' && bw && !(c.weight > 0) && <div className="small dim" style={{ marginTop: -10, marginBottom: 18 }}>
      {c.repsMax > 0
        ? t('Reps climb to {0}, then a set is added and the reps start over. At {1} sets it asks you to add weight instead.', c.repsMax, MAX_BW_SETS)
        : t('Reps climb by one whenever every set was clean. Set a ceiling to add sets instead of reps forever.')}
    </div>}
    {/* A pyramid already shapes every set; a drop-set or rest-pause would reshape them again. */}
    {mode === 'reps' && !pyramid && <>
      <h4 className="sec">{t('Drop-set / rest-pause')}</h4>
      <div className="sect-b" style={{ marginBottom: 8 }}>
        <SelectRow title={t('Intensifier')} sheetTitle={t('Intensifier')} value={c.intensifier?.type || ''}
          onChange={v => setC(x => ({
            ...x,
            intensifier: !v ? undefined : v === 'dropset'
              ? { type: 'dropset', count: x.intensifier?.count || 1, pct: x.intensifier?.pct || 20 }
              // The activation set's own reps are whatever "Reps" above already says — a
              // rest-pause plan only adds two new numbers: the total extra reps wanted past
              // it, and the rest between the bursts that total gets split into.
              : { type: 'restpause', totalReps: x.intensifier?.totalReps || x.reps || 8, restSec: x.intensifier?.restSec || st.restPauseSec || 15 },
          }))}
          options={[
            { value: '', label: t('None') },
            { value: 'dropset', label: t('Drop-set') },
            { value: 'restpause', label: t('Rest-pause') },
          ]} />
      </div>
      {c.intensifier?.type === 'dropset' && <div className="row cfgrow" style={{ marginBottom: 8 }}>
        <Stepper label={t('Drops')} value={c.intensifier.count} step={1} min={1} decimal={false}
          onChange={v => setC(x => ({ ...x, intensifier: { ...x.intensifier, count: v } }))} />
        <Stepper label={t('Weight drop (%)')} value={c.intensifier.pct} step={5} min={5} decimal={false}
          onChange={v => setC(x => ({ ...x, intensifier: { ...x.intensifier, pct: v } }))} />
      </div>}
      {c.intensifier?.type === 'restpause' && <div className="row cfgrow" style={{ marginBottom: 8 }}>
        <Stepper label={t('Rest-pause reps')} value={c.intensifier.totalReps} step={1} min={1} decimal={false}
          onChange={v => setC(x => ({ ...x, intensifier: { ...x.intensifier, totalReps: v } }))} />
        <Stepper label={t('Rest (s)')} value={c.intensifier.restSec} step={5} min={5} decimal={false}
          onChange={v => setC(x => ({ ...x, intensifier: { ...x.intensifier, restSec: v } }))} />
      </div>}
      {c.intensifier?.type && <div className="small dim" style={{ marginTop: -2, marginBottom: 18 }}>
        {c.intensifier.type === 'dropset'
          ? t('Every set becomes a drop-set: after the main set, {0} drop(s) with no rest, each about {1}% lighter.', c.intensifier.count, c.intensifier.pct)
          : t('Every set becomes rest-pause: {0} reps to start, then {1} more split into short bursts, {2}s rest before each, roughly halving each time.', c.reps || 0, c.intensifier.totalReps, c.intensifier.restSec)}
      </div>}
    </>}
    {/* What a dumbbell weight means, for this routine's slot (cfg.dbLoad). Picking what the
        exercise already means drops the key, so the slot follows the exercise's default again. */}
    {isBellEx(ex) && !bw && mode !== 'cardio' && <>
      <h4 className="sec">{t('Weight means')}</h4>
      <DbLoadPicker ex={ex} cfg={c} value={dbLoadFor(st, { ...c, id: ex.id })}
        onChange={v => setC(x => ({ ...x, dbLoad: v === dbLoadFor(st, ex.id) ? undefined : v }))} />
    </>}
    {/* How the weight is plate-loaded and what the bar weighs — per exercise, not per plan, so
        it sits apart from the config fields above and writes straight to S.barWeights/S.loadKind. */}
    {mode === 'reps' && <>
      <h4 className="sec">{t('Plate loading')}</h4>
      <BarWeightEditor ex={ex} cfg={c} extra={t('Applies to this exercise everywhere, not just this plan.')} />
    </>}
    {pyramid
      ? <div className="small dim" style={{ marginBottom: 18 }}>{t('Weight is up to you: pyramid sets are not progressed automatically.')}</div>
      : <ProgressionFields ex={ex} mode={mode} c={c} setC={setC} routine={routine} unit={st.unit} perSide={perSide} bw={bw} />}
    <textarea className="input" rows={3} maxLength={500} style={{ marginBottom: 18 }}
      placeholder={t('Note (optional): loading cues, "bar only, then +1 plate/side each set", anything worth remembering')}
      value={c.note || ''} onChange={e => setC(x => ({ ...x, note: e.target.value }))} />
    {/* What saving does, when it is neither of the two usual things: the routine editor's
        Replace (#110) seeds this sheet with the slot it replaces, and saving puts the exercise
        into that slot. */}
    <Button variant="primary" disabled={progressionStepInvalid} onClick={save}>{saveLabel || (existing ? t('Save') : t('Add to routine'))}</Button>
    {isCustomEx(ex) && <><div style={{ height: 8 }} /><Button icon="pencil" onClick={() => { close(); customExSheet(ex) }}>{t('Edit or delete this exercise')}</Button></>}
    {/* The routine editor's counterpart to a workout's Swap (#110): another exercise in this
        slot, with the slot's sets, reps, weight, rule and note kept (lib/workout/routines.js). What was
        changed on this sheet and not saved is left behind, as closing it would. */}
    {onReplace && <><div style={{ height: 8 }} /><Button icon="swap" onClick={() => { close(); onReplace() }}>{t('Replace exercise')}</Button></>}
    {onDelete && <><div style={{ height: 8 }} /><Button variant="danger" onClick={() => { close(); onDelete() }}>{t('Remove from routine')}</Button></>}
  </>
}

export const exConfigSheet = (ex, existing, onSave, onDelete, routine, initial, onReplace, saveLabel) => ui().openSheet(close => <ExConfig ex={ex} existing={existing} initial={initial} onSave={onSave} onDelete={onDelete} onReplace={onReplace} routine={routine} saveLabel={saveLabel} close={close} />)

export const glyphPicker = (current, onPick) => {
  const cur = glyphOf(current)
  return ui().openSheet(close => <>
    <h3>{t('Pick an icon')}</h3>
    {GLYPH_GROUPS.map(g => (
      <div key={g.key} style={{ marginBottom: 14 }}>
        <div className="sect-t" style={{ padding: '0 2px 7px' }}>{t(g.key)}</div>
        <div className="glyph-grid">
          {g.items.map(n => (
            <button key={n} className={'glyph-cell' + (n === cur ? ' on' : '')}
              onClick={() => { close(); onPick(n) }} aria-label={n}>
              <Icon name={n} />
            </button>
          ))}
        </div>
      </div>
    ))}
    <div style={{ height: 4 }} />
  </>)
}

export function EffortPicker({ kind, value, onPick, close }) {
  // Local mirror so the ticked preset and the exact field track typing live.
  const [v, setV] = useState(value ?? null)
  // The exact field used to write through on every change, and onPick concludes the set (issue
  // #64): it ticks the set, beeps and starts the rest. Since stepEffort(kind, null, 1) returns
  // the band's minimum, one tap of + — or typing the `1` of `10` — was a committed rating, fired
  // under the sheet you were still typing into, and on the last set of the last exercise it
  // stacked workoutCompleteSheet on top of the picker. So typing moves the mirror only, and the
  // rating is written once, when the sheet goes away: Done, the backdrop, a swipe or Escape all
  // unmount this. A preset row still commits on the spot, which is what makes it one tap.
  const typed = useRef(value ?? null)
  const done = useRef(false)
  const set = nv => { typed.current = nv; setV(nv) }
  useEffect(() => () => {
    if (done.current) return
    if (typed.current !== (value ?? null)) onPick(typed.current)
  }, [])
  // `v` is in the profile's own scale (whatever sits on the set: s.rir or s.rpe). Compare in
  // RIR so the tick lands on the right preset on either scale, and so a typed RPE colours the
  // same as the RIR it equals.
  const curRir = rirOf(kind === 'rpe' ? { rpe: v } : { rir: v })
  const curColor = effortColor(curRir)
  const commit = nv => { done.current = true; close(); onPick(nv) }
  const pick = rir => commit(toScale(kind, rir))
  const hd = EFFORT[kind].hd
  // Same list the ⋯ menus use: a tinted square with the value where the icon goes, the sentence
  // as the row title, a tick on the current one. The exact field is the app's own stepper,
  // tinted like the logged cell in the set row, so the sheet and the row read as one thing.
  return <>
    <h3 style={{ marginBottom: 2 }}>{t('How hard was that set?')}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>{t('Tap how many reps you had left, or type an exact {0}.', hd)}</div>
    <div className="list menu-list effpick">
      {EFFORT_PRESETS.map(p => {
        const label = fmtNum(toScale(kind, p.rir)) + (p.tail ? '+' : '')
        const on = curRir != null && curRir === p.rir
        return <div key={p.rir} className={'item menu-item' + (on ? ' on' : '')} style={{ '--bc': p.color }}
          {...tappable(() => pick(p.rir))}>
          <span className="lrow-i effpick-n">{label}</span>
          <div className="grow"><div className="tt">{t(p.feel)}</div></div>
          <span className={'menu-on' + (on ? ' is-on' : '')}><Icon name="check" /></span>
        </div>
      })}
      <div className="item menu-item effpick-free">
        <div className="grow"><div className="tt">{t('Exact {0}', hd)}</div></div>
        <div className="stp effcell-stp"
          style={curColor ? { color: curColor, background: `color-mix(in srgb, ${curColor} 20%, var(--surface-2))` } : undefined}>
          <button aria-label={t('Decrease')} onClick={() => set(stepEffort(kind, v, -1))}><Icon name="minus" /></button>
          <span className="val"><NumberField decimal nullable value={v ?? ''} placeholder="–"
            onChange={nv => set(capEffort(kind, nv))} /></span>
          <button aria-label={t('Increase')} onClick={() => set(stepEffort(kind, v, 1))}><Icon name="plus" /></button>
        </div>
      </div>
    </div>
    {v != null && <>
      <div style={{ height: 10 }} />
      {/* Only after the exact field has moved the value off what is stored: the preset rows
          close themselves, so this row exists for the one path that does not. */}
      {v !== (value ?? null) && <Button icon="check" onClick={() => commit(v)}>{t('Done')}</Button>}
      <Button variant="ghost" className="dim" icon="xmark" onClick={() => commit(null)}>{t('Clear rating')}</Button>
    </>}
    <div style={{ height: 4 }} />
  </>
}

export const effortPickerSheet = (kind, value, onPick) =>
  ui().openSheet(close => <EffortPicker kind={kind} value={value} onPick={onPick} close={close} />)
