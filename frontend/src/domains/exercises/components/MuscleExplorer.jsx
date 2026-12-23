import { useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { allExercises, equipmentOf, searchExercises } from '../lib/exercises.js'
import { activeProfile, exAvailable } from '../lib/equipment.js'
import { bestWeightFor } from '../../workout/lib/history/history.js'
import { fmtNum, exCount } from '@shared/lib/i18n/format.js'
import { MUSCLES, MUSCLE_NAME, musclesOf, partitionByPrimaryMuscle, trainsAsPrimary } from '../lib/muscles.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { Thumb } from '../../media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { HeaderIconBadge } from '@shared/ui/PageHeader.jsx'
import ExerciseViewToggle from './ExerciseViewToggle.jsx'
import { openExerciseFilterSheet } from './ExerciseFilterSheet.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { useAutoMore } from '@shared/hooks/use-auto-more.js'
import { isFav, sortFavouritesFirst } from '../lib/favourites.js'

// One explorer for the Library and every catalogue picker. Supplying `onPick` turns
// a result into a selection; without it the explorer behaves like the normal Library.
export default function MuscleExplorer({ onPick, onDetail, onPlan }) {
  const S = useStore(s => s.S)
  const [selected, setSelected] = useState(null)
  const [focusTab, setFocusTab] = useState('all')
  const [q, setQ] = useState('')
  const [eqs, setEqs] = useState([])
  const [shown, setShown] = useState(40)
  const [showAll, setShowAll] = useState(false)   // ignore the active equipment profile for this session
  const moreRef = useAutoMore(() => setShown(s => s + 40))
  // Same rule as the Library and the picker: the active equipment profile narrows the catalogue
  // (and the per-muscle counts) unless the user asks for everything.
  const profile = activeProfile(S)
  const catalog = useMemo(() => {
    const all = allExercises(S)
    return (profile && !showAll) ? all.filter(e => exAvailable(S, e)) : all
  }, [S.customEx, S.equipFilterOn, S.activeEquipId, S.equipProfiles, showAll])
  const counts = useMemo(() => Object.fromEntries(MUSCLES.map(m => [m,
    catalog.filter(e => musclesOf(e)[m]).length
  ])), [catalog])
  const pick = muscle => { setSelected(muscle === selected ? null : muscle); setEqs([]); setFocusTab('all'); setShown(40) }
  const targeted = selected ? catalog.filter(e => musclesOf(e)[selected]) : []
  const base = searchExercises(targeted, q)
  const rawEq = equipmentOf(base)
  const eqOn = eqs.filter(x => rawEq.includes(x))
  const filtered = eqOn.length ? base.filter(e => eqOn.includes(e.eq)) : base
  // Same ranking as the Library's muscle filter: the lifts built for this muscle lead, the ones
  // where it only assists go below them, each still labelled. Favourites lead inside each group.
  const wanted = selected ? [selected] : []
  const isPrimary = e => trainsAsPrimary(e, wanted)
  const [movers, helpers] = partitionByPrimaryMuscle(filtered, wanted)
  const sortedMovers = sortFavouritesFirst(movers, S)
  const sortedHelpers = sortFavouritesFirst(helpers, S)
  const exercises = focusTab === 'primary' ? sortedMovers : focusTab === 'assist' ? sortedHelpers : [...sortedMovers, ...sortedHelpers]
  const suggested = useMemo(() => {
    if (!selected || onPick) return []
    const [m] = partitionByPrimaryMuscle(targeted, [selected])
    return sortFavouritesFirst(m, S).slice(0, 6)
  }, [selected, onPick, targeted, S.favEx])
  const choose = ex => onPick ? onPick(ex) : onDetail(ex)
  // The live count and the × of the Library's search (#338): the count while a search or a
  // filter narrows the muscle's list, the × while there is text.
  const narrowed = !!(q.trim() || eqOn.length)

  return <>
    {profile && <div className="small dim row" style={{ margin: '-4px 2px 10px', gap: 6, alignItems: 'center' }}>
      <Icon name="kettlebell" style={{ fontSize: 13 }} />
      {showAll ? t('Showing all equipment') : t('Showing what you have in "{0}"', profile.name)}
      <button className="chip nocap" style={{ marginInlineStart: 'auto', padding: '3px 10px', fontSize: 12 }} onClick={() => { setShowAll(v => !v); setEqs([]); setShown(40) }}>
        {showAll ? t('Filter by "{0}"', profile.name) : t('Show all equipment')}
      </button>
    </div>}
    <div className="card">
      <BodyMap className="tappable" body={S.body} selected={selected} onMuscle={pick} />
    </div>

    {!selected && onPick && <div className="empty"><div className="ico"><Icon name="figureStrength" /></div>{t('Choose a muscle to see exercises that train it.')}</div>}

    {!selected && !onPick && <div className="card muscles-idle-card">
      <div className="muscles-idle-head">
        <div className="muscles-idle-top">
          <HeaderIconBadge name="target" tone="blue" size="sm" />
          <div className="muscles-idle-title">{t('Quick muscle pick')}</div>
        </div>
        <div className="muscles-idle-sub">{t('Tap any region on the body map or pick a popular group below.')}</div>
      </div>
      <div className="muscles-quick-grid">
        {[...MUSCLES].sort((a, b) => (counts[b] || 0) - (counts[a] || 0)).slice(0, 6).map(m => (
          <button key={m} type="button" className="muscles-quick-btn" onClick={() => pick(m)}>
            <span>{t(MUSCLE_NAME[m])}</span>
            <span className="muscles-quick-count">{fmtNum(counts[m] || 0)}</span>
          </button>
        ))}
      </div>
    </div>}

    {selected && <>
      {!onPick && suggested.length > 0 && !narrowed && (
        <div className="card muscles-suggested-card">
          <div className="muscles-suggested-head">
            <HeaderIconBadge name="sparkles" tone="blue" size="sm" />
            <div className="min-w-0">
              <div className="muscles-suggested-title">{t('Recommended for {0}', t(MUSCLE_NAME[selected]))}</div>
              <div className="muscles-idle-sub">{t('Top primary movements to start with')}</div>
            </div>
          </div>
          <div className="muscles-suggested-strip">
            {suggested.map(e => (
              <button key={e.id} type="button" className="muscles-suggested-item" onClick={() => choose(e)}>
                <Thumb ex={e} />
                <div className={`muscles-suggested-name ${exerciseNameClass(e)}`}>{exerciseNameFor(e)}</div>
                <div className="muscles-suggested-eq">{t(e.eq)}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="row between" style={{ margin: '2px 0 10px' }}>
        <h4 className="sec" style={{ margin: 0 }}>{t('Exercises for {0}', t(MUSCLE_NAME[selected]))}</h4>
        <Button size="sm" variant="ghost" onClick={() => pick(selected)}>{t('Clear selection')}</Button>
      </div>
      {!onPick && (sortedMovers.length > 0 && sortedHelpers.length > 0) && (
        <div className="muscles-focus-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={focusTab === 'all'} className={'muscles-focus-tab' + (focusTab === 'all' ? ' on' : '')} onClick={() => { setFocusTab('all'); setShown(40) }}>
            {t('All')} <span>{fmtNum(sortedMovers.length + sortedHelpers.length)}</span>
          </button>
          <button type="button" role="tab" aria-selected={focusTab === 'primary'} className={'muscles-focus-tab' + (focusTab === 'primary' ? ' on' : '')} onClick={() => { setFocusTab('primary'); setShown(40) }}>
            {t('Primary target')} <span>{fmtNum(sortedMovers.length)}</span>
          </button>
          <button type="button" role="tab" aria-selected={focusTab === 'assist'} className={'muscles-focus-tab' + (focusTab === 'assist' ? ' on' : '')} onClick={() => { setFocusTab('assist'); setShown(40) }}>
            {t('Also trains')} <span>{fmtNum(sortedHelpers.length)}</span>
          </button>
        </div>
      )}
      <div className="search-row" style={{ marginBottom: 10 }}><div className={'search' + (narrowed ? ' has-count' : '') + (q ? ' has-clear' : '')}><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
        <input className="input" placeholder={t('Search…')} value={q} onChange={e => { setQ(e.target.value); setShown(40) }} />
        {narrowed && <span className="search-count" role="status" aria-label={exCount(exercises.length)}>{fmtNum(exercises.length)}</span>}
        {q && <button className="clear" onClick={() => { setQ(''); setShown(40) }} aria-label={t('Clear')}><Icon name="xmark" /></button>}
      </div><ExerciseViewToggle /></div>
      {/* Filter by equipment via the dedicated Equipment modal, matching the Exercises page */}
      {rawEq.length > 1 && (
        <div className="flex items-center gap-2" style={{ marginBottom: 12 }}>
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              openExerciseFilterSheet({
                S,
                onlyEquipment: true,
                initialFilters: {
                  eqs: eqOn,
                  onlyAvailableEq: !!(profile && !showAll),
                },
                onApply: next => {
                  setEqs(next.eqs || [])
                  if (profile) setShowAll(!next.onlyAvailableEq)
                  setShown(40)
                },
              })
            }}
            className={`self-start inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer border active:scale-95 ${
              eqOn.length
                ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)]'
            }`}
          >
            <IllustratedIcon name="dumbbell" size={18} className="shrink-0" />
            <span>{t('Equipment')}</span>
            {eqOn.length > 0 && (
              <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center">
                {fmtNum(eqOn.length)}
              </span>
            )}
          </button>
        </div>
      )}
      <div className={'list' + (S.exerciseView === 'cards' ? ' ex-grid' : '')}>
        {exercises.slice(0, shown).map(e => {
          const best = bestWeightFor(S, e.id)
          const primary = isPrimary(e)
          return <div key={e.id} className="item" {...tappable(() => choose(e))}>
            <Thumb ex={e} />
            <div className="grow"><div className={`tt ${exerciseNameClass(e)}`}>{isFav(S, e.id) && <Icon name="bookmarkFill" className="fav-star" />}{exerciseNameFor(e)}</div><div className="ss">{t(primary ? 'Primary target' : 'Also trains')} · <span className="capitalize">{t(MUSCLE_NAME[e.tg] || e.tg || e.bp)} · {t(e.eq)}</span></div></div>
            {onPick ? <Icon name="plus" className="chev" /> : <>
              {best > 0 && <span className="tag acc">{fmtNum(best)}</span>}
              <Button size="sm" variant="tinted" icon="plus" onClick={ev => { ev.stopPropagation(); onPlan(e) }}>{t('Plan')}</Button>
            </>}
          </div>
        })}
        {exercises.length === 0 && <div className="empty"><div className="ico"><Icon name="magnifier" /></div>{t('No match')}</div>}
      </div>
      {exercises.length > shown && <><div style={{ height: 10 }} /><Button ref={moreRef} onClick={() => setShown(s => s + 40)}>{t('Show more')}</Button></>}
    </>}
  </>
}
