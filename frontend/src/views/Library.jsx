import { useDeferredValue, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { EXDB, BODYPARTS, allExercises, equipmentOf, categoriesOf, searchExercises, similarExercises } from '../lib/exercises.js'
import { MUSCLE_NAME } from '../lib/muscles.js'
import { activeProfile, exAvailable } from '../lib/equipment.js'
import { bestWeightFor } from '../lib/history.js'
import { fmtNum, exCount } from '../lib/format.js'
import { t, tn, exerciseNameFor, exerciseNameClass } from '../lib/i18n.js'
import { Thumb } from '../components/Media.jsx'
import { exerciseDetailSheet, addToRoutineSheet, customExSheet } from '../sheets.jsx'
import Icon from '../components/Icon.jsx'
import ExerciseViewToggle from '../components/ExerciseViewToggle.jsx'
import { Button } from '../components/ui.jsx'
import { tappable, useRevealActiveChip } from '../lib/use-sheet-keyboard.js'
import { useAutoMore } from '../lib/use-auto-more.js'
import { isFav, sortFavouritesFirst } from '../lib/favourites.js'

import { useDeferredValue, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { EXDB, BODYPARTS, allExercises, equipmentOf, categoriesOf, searchExercises, similarExercises } from '../lib/exercises.js'
import { MUSCLE_NAME } from '../lib/muscles.js'
import { activeProfile, exAvailable } from '../lib/equipment.js'
import { bestWeightFor } from '../lib/history.js'
import { fmtNum, exCount } from '../lib/format.js'
import { t, tn, exerciseNameFor, exerciseNameClass } from '../lib/i18n.js'
import { Thumb } from '../components/Media.jsx'
import { exerciseDetailSheet, addToRoutineSheet, customExSheet } from '../sheets.jsx'
import Icon from '../components/Icon.jsx'
import ExerciseViewToggle from '../components/ExerciseViewToggle.jsx'
import { Button } from '../components/ui.jsx'
import { tappable, useRevealActiveChip } from '../lib/use-sheet-keyboard.js'
import { useAutoMore } from '../lib/use-auto-more.js'
import { isFav, sortFavouritesFirst } from '../lib/favourites.js'
import { openExerciseFilterSheet, equipmentIcon } from '../components/ExerciseFilterSheet.jsx'

const PARETO_EQ = ['body weight', 'dumbbell', 'barbell', 'cable']

export default function Library() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [q, setQ] = useState('')
  const [bp, setBp] = useState('')
  const [eq, setEq] = useState('')
  const [cat, setCat] = useState('')
  const [advancedFilters, setAdvancedFilters] = useState({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
  const [showAll, setShowAll] = useState(false)   // ignore the active equipment profile for this session
  const [shown, setShown] = useState(40)
  const bpStrip = useRef(null)
  const moreRef = useAutoMore(() => setShown(s => s + 40))
  const profile = activeProfile(S)
  // Your own exercises, counted the way the list below shows them (allExercises puts every
  // custom entry in front of the catalogue; deleting one removes it from customEx outright).
  const ownCount = (S.customEx || []).filter(c => c && c.id).length

  // Combine quick single-select chips with advanced multi-select filters
  const activeBps = advancedFilters.bps.length ? advancedFilters.bps : (bp ? [bp] : [])
  const activeEqs = advancedFilters.eqs.length ? advancedFilters.eqs : (eq ? [eq] : [])
  const activeCats = advancedFilters.cats.length ? advancedFilters.cats : (cat ? [cat] : [])

  let baseList = allExercises(S)

  // 1. Muscle / Body part filter
  if (activeBps.length) {
    baseList = baseList.filter(e => e.bp && activeBps.includes(e.bp))
  }

  // 2. Search query filter
  const inPart = searchExercises(baseList, q)

  // 3. Category / Workout type filter
  const base = activeCats.length ? inPart.filter(e => e.cat && activeCats.includes(e.cat)) : inPart

  // 4. Equipment filter (profile availability or specific equipment)
  const onlyAvailable = advancedFilters.onlyAvailableEq || (profile && !showAll && !activeEqs.length)
  const eqFiltered = onlyAvailable ? base.filter(e => exAvailable(S, e)) : base

  // 5. Specific equipment selection
  const finalFiltered = activeEqs.length ? eqFiltered.filter(e => e.eq && activeEqs.includes(e.eq)) : eqFiltered

  // Favourites float to top
  const f = sortFavouritesFirst(finalFiltered, S)

  useRevealActiveChip(bpStrip, bp)

  // Live count in search bar when search or any filter is active
  const hasFilterActive = !!(activeBps.length || activeEqs.length || activeCats.length || advancedFilters.onlyAvailableEq)
  const narrowed = !!(q.trim() || hasFilterActive)

  const qLate = useDeferredValue(q)
  const similar = q.trim() && qLate === q && f.length <= shown
    ? similarExercises(allExercises(S).filter(e => (!activeBps.length || activeBps.includes(e.bp)) && (!profile || showAll || exAvailable(S, e))), q, f, f.length ? 12 : 30)
    : []

  const activeFilterCount = (advancedFilters.bps.length || (bp ? 1 : 0)) +
    (advancedFilters.eqs.length || (eq ? 1 : 0)) +
    (advancedFilters.cats.length || (cat ? 1 : 0)) +
    (advancedFilters.onlyAvailableEq ? 1 : 0)

  const openFilters = () => {
    openExerciseFilterSheet({
      S,
      initialFilters: {
        eqs: activeEqs,
        bps: activeBps,
        cats: activeCats,
        onlyAvailableEq: advancedFilters.onlyAvailableEq,
      },
      onApply: next => {
        setAdvancedFilters(next)
        if (next.bps.length === 1 && !next.eqs.length && !next.cats.length) {
          setBp(next.bps[0])
          setEq('')
          setCat('')
        } else if (next.eqs.length === 1 && !next.bps.length && !next.cats.length) {
          setEq(next.eqs[0])
          setBp('')
          setCat('')
        } else {
          setBp('')
          setEq('')
          setCat('')
        }
        setShown(40)
      }
    })
  }

  const clearAllFilters = () => {
    setBp('')
    setEq('')
    setCat('')
    setAdvancedFilters({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
    setShown(40)
  }

  const row = e => {
    const best = bestWeightFor(S, e.id)
    return <div key={e.id} className="item" {...tappable(() => exerciseDetailSheet(e))}>
      <Thumb ex={e} />
      <div className="grow"><div className={`tt ${exerciseNameClass(e)}`}>{isFav(S, e.id) && <Icon name="starFill" className="fav-star" />}{exerciseNameFor(e)}</div><div className="ss capitalize">{t(MUSCLE_NAME[e.tg] || e.tg || e.bp)} · {t(e.eq)}</div></div>
      {best > 0 && <span className="tag acc">{fmtNum(best)}</span>}
      <Button size="sm" variant="tinted" icon="plus" onClick={ev => { ev.stopPropagation(); addToRoutineSheet(e) }}>{t('Plan')}</Button>
    </div>
  }

  return <>
    <div className="hdr lib-hdr"><div><h1>{t('Exercises')}</h1></div>
      <Button size="sm" variant="tinted" icon="figureStrength" onClick={() => nav('/muscles')}>{t('By muscle')}</Button>
      <div className="sub lib-count">{ownCount
        ? tn('{1} animated exercises + 1 of your own', '{1} animated exercises + {0} of your own', ownCount, EXDB.length)
        : t('{0} exercises with animations', EXDB.length)}</div>
    </div>
    <div className="search-row" style={{ marginBottom: 10 }}>
      <div className={'search' + (narrowed ? ' has-count' : '') + (q ? ' has-clear' : '')}><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
        <input className="input" placeholder={t('Search…')} value={q} onChange={e => { setQ(e.target.value); setShown(40) }} />
        {narrowed && <span className="search-count" role="status" aria-label={exCount(f.length)}>{fmtNum(f.length)}</span>}
        {q && <button className="clear" onClick={() => { setQ(''); setShown(40) }} aria-label={t('Clear')}><Icon name="xmark" /></button>}
      </div>
      <button
        className={'btn-filter-trigger' + (activeFilterCount > 0 ? ' on' : '')}
        onClick={openFilters}
        aria-label={t('Filter')}
        title={t('Filter')}
      >
        <Icon name="filter" />
        <span className="btn-filter-label">{t('Filter')}</span>
        {activeFilterCount > 0 && <span className="btn-filter-badge">{fmtNum(activeFilterCount)}</span>}
      </button>
      <ExerciseViewToggle />
    </div>
    {profile && <div className="small dim row" style={{ margin: '-4px 2px 10px', gap: 6, alignItems: 'center' }}>
      <Icon name="kettlebell" style={{ fontSize: 13 }} />
      {showAll ? t('Showing all equipment') : t('Showing what you have in "{0}"', profile.name)}
      <button className="chip nocap" style={{ marginInlineStart: 'auto', padding: '3px 10px', fontSize: 12 }} onClick={() => setShowAll(v => !v)}>
        {showAll ? t('Filter by "{0}"', profile.name) : t('Show all equipment')}
      </button>
    </div>}
    {/* Single clean Pareto 80/20 quick-access horizontal strip */}
    <div className="chips pareto-chips" ref={bpStrip} style={{ marginBottom: 12 }}>
      <button
        className={'chip nocap' + (!activeBps.length && !activeEqs.length && !activeCats.length ? ' on' : '')}
        onClick={clearAllFilters}
      >
        {t('All')}
      </button>
      {BODYPARTS.map(b => (
        <button
          key={b}
          className={'chip' + ((bp === b || (advancedFilters.bps.length === 1 && advancedFilters.bps[0] === b)) ? ' on' : '')}
          onClick={() => {
            const isCurrent = bp === b || (advancedFilters.bps.length === 1 && advancedFilters.bps[0] === b)
            setBp(isCurrent ? '' : b)
            setEq('')
            setCat('')
            setAdvancedFilters({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
            setShown(40)
          }}
        >
          {t(b)}
        </button>
      ))}
      <div className="pareto-divider" aria-hidden="true" />
      {PARETO_EQ.map(e => (
        <button
          key={e}
          className={'chip chip-eq' + ((eq === e || (advancedFilters.eqs.length === 1 && advancedFilters.eqs[0] === e)) ? ' on' : '')}
          onClick={() => {
            const isCurrent = eq === e || (advancedFilters.eqs.length === 1 && advancedFilters.eqs[0] === e)
            setEq(isCurrent ? '' : e)
            setBp('')
            setCat('')
            setAdvancedFilters({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
            setShown(40)
          }}
        >
          <Icon name={equipmentIcon(e)} />
          <span>{t(e)}</span>
        </button>
      ))}
    </div>
    <div className={'list' + (S.exerciseView === 'cards' ? ' ex-grid' : '')}>
      <div className="item ex-new" {...tappable(() => customExSheet(null, ex => exerciseDetailSheet(ex), q.trim()))}>
        <div className="thumb thumb-x"><Icon name="plusCircle" /></div>
        <div className="grow"><div className="tt">{t('Create your own exercise')}</div><div className="ss">{t('name + body part, and a photo or video if you like')}</div></div><Icon name="plus" className="chev" />
      </div>
      {f.slice(0, shown).map(row)}
      {f.length === 0 && !similar.length && <div className="empty"><div className="ico"><Icon name="magnifier" /></div>{t('No match')}</div>}
      {similar.length > 0 && <h4 className="sec similar-label">{f.length ? t('Similar exercises') : t('No exact match. These come close:')}</h4>}
      {similar.map(row)}
    </div>
    {f.length > shown && <><div style={{ height: 10 }} /><Button ref={moreRef} onClick={() => setShown(s => s + 40)}>{t('Show more')}</Button></>}
  </>
}

