import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import { EXDB, BODYPARTS, allExercises, equipmentOf, categoriesOf, searchExercises, similarExercises } from '../../../lib/exercise/exercises.js'
import { activeProfile, exAvailable } from '../../../lib/exercise/equipment.js'
import { tn, t } from '../../../lib/i18n/i18n.js'
import { useRevealActiveChip } from '../../../lib/hooks/use-sheet-keyboard.js'
import { useAutoMore } from '../../../lib/hooks/use-auto-more.js'
import { favIds, isFav, sortFavouritesFirst } from '../../../lib/exercise/favourites.js'
import { openExerciseFilterSheet } from '../../../components/exercises/ExerciseFilterSheet.jsx'
import { Button } from '../../../components/ui/controls.jsx'

// Sub-features
import ExerciseFilterBar from '../features/filter-search/ExerciseFilterBar.jsx'
import ExerciseCatalogList from '../features/exercise-catalog/ExerciseCatalogList.jsx'

export default function ExercisesView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [q, setQ] = useState('')
  const [bp, setBp] = useState('')
  const [eq, setEq] = useState('dumbbell')
  const [cat, setCat] = useState('')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [advancedFilters, setAdvancedFilters] = useState({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
  const [showAll, setShowAll] = useState(false)
  const [shown, setShown] = useState(40)
  const bpStrip = useRef(null)
  const eqStrip = useRef(null)
  const moreRef = useAutoMore(() => setShown(s => s + 40))
  const profile = activeProfile(S)
  const isFilteringProfile = !!(profile && !showAll)
  const allList = useMemo(() => allExercises(S), [S])

  const profileExercises = useMemo(() => {
    return isFilteringProfile ? allList.filter(e => exAvailable(S, e)) : allList
  }, [allList, isFilteringProfile, S])

  const eqList = useMemo(() => {
    const raw = equipmentOf(profileExercises)
    const priority = ['leverage machine', 'dumbbell', 'cable']
    const first = priority.filter(p => raw.includes(p))
    const rest = raw.filter(p => !priority.includes(p))
    return [...first, ...rest]
  }, [profileExercises])

  const availableBps = useMemo(() => {
    if (!isFilteringProfile) return BODYPARTS
    const bpsInKit = new Set(profileExercises.map(e => e.bp).filter(Boolean))
    return BODYPARTS.filter(b => bpsInKit.has(b))
  }, [isFilteringProfile, profileExercises])

  const ownCount = (S.customEx || []).filter(c => c && c.id).length

  const activeBps = advancedFilters.bps.length ? advancedFilters.bps : (bp ? [bp] : [])
  const activeEqs = advancedFilters.eqs.length ? advancedFilters.eqs : (eq ? [eq] : [])
  const activeCats = advancedFilters.cats.length ? advancedFilters.cats : (cat ? [cat] : [])

  const effectiveEqs = useMemo(() => {
    return activeEqs.filter(e => eqList.includes(e))
  }, [activeEqs, eqList])

  const effectiveBps = useMemo(() => {
    return activeBps.filter(b => availableBps.includes(b))
  }, [activeBps, availableBps])

  const toggleBp = b => {
    setAdvancedFilters(prev => {
      const cur = prev.bps.length ? prev.bps : (effectiveBps.length ? effectiveBps : [])
      const next = cur.includes(b) ? cur.filter(x => x !== b) : [...cur, b]
      setBp(next.length === 1 ? next[0] : '')
      return { ...prev, bps: next }
    })
    setShown(40)
  }

  const toggleEq = e => {
    setAdvancedFilters(prev => {
      const cur = prev.eqs.length ? prev.eqs : (effectiveEqs.length ? effectiveEqs : [])
      const next = cur.includes(e) ? cur.filter(x => x !== e) : [...cur, e]
      setEq(next.length === 1 ? next[0] : '')
      return { ...prev, eqs: next }
    })
    setShown(40)
  }

  let baseList = profileExercises
  if (effectiveBps.length) {
    baseList = baseList.filter(e => e.bp && effectiveBps.includes(e.bp))
  }
  const inPart = searchExercises(baseList, q)
  const base = activeCats.length ? inPart.filter(e => e.cat && activeCats.includes(e.cat)) : inPart
  const onlyAvailable = advancedFilters.onlyAvailableEq || (isFilteringProfile && !effectiveEqs.length)
  const eqFiltered = (onlyAvailable && !isFilteringProfile) ? base.filter(e => exAvailable(S, e)) : base
  const finalFiltered = effectiveEqs.length ? eqFiltered.filter(e => e.eq && effectiveEqs.includes(e.eq)) : eqFiltered
  const favFiltered = onlyFavs ? finalFiltered.filter(e => isFav(S, e.id)) : finalFiltered
  const f = sortFavouritesFirst(favFiltered, S)

  useRevealActiveChip(bpStrip, bp)
  useRevealActiveChip(eqStrip, eq)

  const favCount = favIds(S).length
  const hasFilterActive = !!(onlyFavs || effectiveBps.length || effectiveEqs.length || activeCats.length || advancedFilters.onlyAvailableEq)
  const narrowed = !!(q.trim() || hasFilterActive)

  const qLate = useDeferredValue(q)
  const similar = q.trim() && qLate === q && f.length <= shown
    ? similarExercises(profileExercises.filter(e => (!effectiveBps.length || effectiveBps.includes(e.bp))), q, f, f.length ? 12 : 30)
    : []

  const activeFilterCount = activeBps.length +
    activeEqs.length +
    activeCats.length +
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
        setBp(next.bps.length === 1 ? next.bps[0] : '')
        setEq(next.eqs.length === 1 ? next.eqs[0] : '')
        setCat(next.cats.length === 1 ? next.cats[0] : '')
        setShown(40)
      }
    })
  }

  const clearAllFilters = () => {
    setBp('')
    setEq('')
    setCat('')
    setOnlyFavs(false)
    setAdvancedFilters({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
    setShown(40)
  }

  return (
    <>
      <div className="hdr lib-hdr">
        <div><h1>{t('Exercises')}</h1></div>
        <Button size="sm" variant="tinted" icon="figureStrength" onClick={() => nav('/muscles')}>{t('By muscle')}</Button>
        <div className="sub lib-count">
          {ownCount
            ? tn('{1} animated exercises + 1 of your own', '{1} animated exercises + {0} of your own', ownCount, EXDB.length)
            : t('{0} exercises with animations', EXDB.length)}
        </div>
      </div>

      <ExerciseFilterBar
        q={q}
        setQ={setQ}
        bp={bp}
        toggleBp={toggleBp}
        availableBps={availableBps}
        bpStrip={bpStrip}
        eq={eq}
        toggleEq={toggleEq}
        eqList={eqList}
        eqStrip={eqStrip}
        onlyFavs={onlyFavs}
        setOnlyFavs={setOnlyFavs}
        favCount={favCount}
        openFilters={openFilters}
        activeFilterCount={activeFilterCount}
        clearAllFilters={clearAllFilters}
        resultCount={f.length}
        narrowed={narrowed}
      />

      <ExerciseCatalogList
        S={S}
        exercises={f}
        shown={shown}
        moreRef={moreRef}
        similar={similar}
        q={q}
      />
    </>
  )
}
