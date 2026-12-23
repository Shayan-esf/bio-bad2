import { useEffect, useDeferredValue, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { EXDB, BODYPARTS, allExercises, equipmentOf, searchExercises, similarExercises, loadServerExercises, subscribeServerExercises } from '@domains/exercises/lib/exercises.js'
import { activeProfile, exAvailable, equipmentPriorityForLocation } from '@domains/exercises/lib/equipment.js'
import { musclesForBodyParts, partitionByPrimaryMuscle } from '@domains/exercises/lib/muscles.js'
import { tn, t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useRevealActiveChip } from '@shared/hooks/use-sheet-keyboard.js'
import { useAutoMore } from '@shared/hooks/use-auto-more.js'
import { favIds, isFav, sortFavouritesFirst } from '@domains/exercises/lib/favourites.js'
import { openExerciseFilterSheet } from '@domains/exercises/components/ExerciseFilterSheet.jsx'
import { equipmentProfileSheet } from '@app/sheets.jsx'
import { Button } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

// Sub-features
import CatalogPromoSlider from '@domains/exercises/components/CatalogPromoSlider.jsx'
import ExerciseFilterBar from '@domains/exercises/features/filter-search/ExerciseFilterBar.jsx'
import ExerciseCatalogList from '@domains/exercises/features/exercise-catalog/ExerciseCatalogList.jsx'

export default function ExercisesView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [q, setQ] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [bp, setBp] = useState('')
  const [eq, setEq] = useState('')
  const [cat, setCat] = useState('')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [onlyWarmup, setOnlyWarmup] = useState(false)
  const [advancedFilters, setAdvancedFilters] = useState({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
  const [showAll, setShowAll] = useState(false)
  const [shown, setShown] = useState(40)
  const bpStrip = useRef(null)
  const eqStrip = useRef(null)
  const moreRef = useAutoMore(() => setShown(s => s + 40))
  const [serverExVer, setServerExVer] = useState(0)
  useEffect(() => {
    loadServerExercises()
    return subscribeServerExercises(() => setServerExVer(v => v + 1))
  }, [])
  const profile = activeProfile(S)
  const isFilteringProfile = !!(profile && !showAll)
  const allList = useMemo(() => allExercises(S), [S, serverExVer])

  const profileExercises = useMemo(() => {
    return isFilteringProfile ? allList.filter(e => exAvailable(S, e)) : allList
  }, [allList, isFilteringProfile, S])

  const workoutLocation = S?.profile?.workoutLocation || ''
  const eqPriority = useMemo(() => equipmentPriorityForLocation(workoutLocation), [workoutLocation])

  const eqList = useMemo(() => {
    const raw = equipmentOf(profileExercises)
    const first = eqPriority.filter(p => raw.includes(p))
    const rest = raw.filter(p => !eqPriority.includes(p))
    return [...first, ...rest]
  }, [profileExercises, eqPriority])

  const availableBps = useMemo(() => {
    const bpsInKit = isFilteringProfile ? new Set(profileExercises.map(e => e.bp).filter(Boolean)) : null
    const list = isFilteringProfile ? BODYPARTS.filter(b => bpsInKit.has(b)) : BODYPARTS
    const priority = ['cardio', 'chest', 'back', 'upper legs', 'shoulders', 'upper arms']
    const first = priority.filter(p => list.includes(p))
    const rest = list.filter(p => !priority.includes(p))
    return [...first, ...rest]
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
    if (!b) {
      setBp('')
      setAdvancedFilters(prev => ({ ...prev, bps: [] }))
      setShown(40)
      return
    }
    setAdvancedFilters(prev => {
      const cur = prev.bps.length ? prev.bps : (effectiveBps.length ? effectiveBps : [])
      const next = cur.includes(b) ? cur.filter(x => x !== b) : [...cur, b]
      setBp(next.length === 1 ? next[0] : '')
      return { ...prev, bps: next }
    })
    setShown(40)
  }

  const toggleCat = c => {
    if (!c) {
      setCat('')
      setAdvancedFilters(prev => ({ ...prev, cats: [] }))
      setShown(40)
      return
    }
    setAdvancedFilters(prev => {
      const cur = prev.cats.length ? prev.cats : (cat ? [cat] : [])
      const next = cur.includes(c) ? cur.filter(x => x !== c) : [c]
      setCat(next.length === 1 ? next[0] : '')
      return { ...prev, cats: next }
    })
    setShown(40)
  }

  const toggleEq = e => {
    if (!e) {
      setEq('')
      setAdvancedFilters(prev => ({ ...prev, eqs: [] }))
      setShown(40)
      return
    }
    setAdvancedFilters(prev => {
      const cur = prev.eqs.length ? prev.eqs : (effectiveEqs.length ? effectiveEqs : [])
      const next = cur.includes(e) ? cur.filter(x => x !== e) : [...cur, e]
      setEq(next.length === 1 ? next[0] : '')
      return { ...prev, eqs: next }
    })
    setShown(40)
  }

  let baseList = profileExercises
  if (onlyWarmup) {
    baseList = baseList.filter(e => (e.id && e.id.startsWith('wm')) || e.cat === 'mobility' || e.cat === 'stretching')
  }
  if (effectiveBps.length) {
    baseList = baseList.filter(e => e.bp && effectiveBps.includes(e.bp))
  }
  const inPart = searchExercises(baseList, q)
  const base = activeCats.length ? inPart.filter(e => e.cat && activeCats.includes(e.cat)) : inPart
  const onlyAvailable = advancedFilters.onlyAvailableEq || (isFilteringProfile && !effectiveEqs.length)
  const eqFiltered = (onlyAvailable && !isFilteringProfile) ? base.filter(e => exAvailable(S, e)) : base
  const finalFiltered = effectiveEqs.length ? eqFiltered.filter(e => e.eq && effectiveEqs.includes(e.eq)) : eqFiltered
  const favFiltered = onlyFavs ? finalFiltered.filter(e => isFav(S, e.id)) : finalFiltered
  // A muscle filter asks "does this lift work that muscle": the lifts built for it lead and the
  // ones where it only assists go to the end. Favourites still come first inside each group,
  // followed by the active workout location's priority equipment (e.g. machines/cables for gym).
  const sortWithLocationPriority = list => {
    if (!workoutLocation) return sortFavouritesFirst(list, S)
    const favs = new Set(favIds(S))
    const rankOf = eq => {
      const idx = eqPriority.indexOf(eq)
      return idx === -1 ? eqPriority.length : idx
    }
    return [...list].sort((a, b) => {
      const af = favs.has(a.id) ? 0 : 1
      const bf = favs.has(b.id) ? 0 : 1
      if (af !== bf) return af - bf
      return rankOf(a.eq) - rankOf(b.eq)
    })
  }
  const [movers, helpers] = partitionByPrimaryMuscle(favFiltered, musclesForBodyParts(effectiveBps))
  const f = [...sortWithLocationPriority(movers), ...sortWithLocationPriority(helpers)]

  useRevealActiveChip(bpStrip, bp)
  useRevealActiveChip(eqStrip, eq)

  const favCount = favIds(S).length
  const hasFilterActive = !!(onlyFavs || onlyWarmup || effectiveBps.length || effectiveEqs.length || activeCats.length || advancedFilters.onlyAvailableEq)
  const narrowed = !!(q.trim() || hasFilterActive)

  const qLate = useDeferredValue(q)
  const similar = q.trim() && qLate === q && f.length <= shown
    ? similarExercises(profileExercises.filter(e => (!effectiveBps.length || effectiveBps.includes(e.bp))), q, f, f.length ? 12 : 30)
    : []

  const activeFilterCount = activeBps.length +
    activeEqs.length +
    activeCats.length +
    (advancedFilters.onlyAvailableEq ? 1 : 0)

  const openFilters = (opts = {}) => {
    openExerciseFilterSheet({
      S,
      onlyEquipment: !!opts?.onlyEquipment,
      initialFilters: {
        eqs: activeEqs,
        bps: activeBps,
        cats: activeCats,
        onlyAvailableEq: advancedFilters.onlyAvailableEq || (isFilteringProfile && !advancedFilters.eqs.length),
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
    setOnlyWarmup(false)
    setAdvancedFilters({ eqs: [], bps: [], cats: [], onlyAvailableEq: false })
    setShown(40)
  }

  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="page-sections">
      {/* 1. Header: Integrated Title, Count Badge, and Search Action Button */}
      <header className="w-full flex items-center justify-between gap-3" dir={isFa ? 'rtl' : 'ltr'}>
        <div className="flex items-center gap-2.5 min-w-0 text-start">
          <h1 className="text-2xl font-black text-[var(--label)] m-0 tracking-tight leading-none">
            {t("Exercises")}
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/[0.08] dark:bg-blue-400/[0.12] border border-blue-500/20 text-[11px] font-extrabold text-blue-600 dark:text-blue-400 tabular-nums shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>
              {f.length !== allList.length
                ? (isFa ? `${toPersianDigits(f.length)} از ${toPersianDigits(allList.length)} حرکت` : t('{0} of {1} exercises', f.length, allList.length))
                : (isFa ? `${toPersianDigits(f.length)} حرکت` : t('{0} exercises', f.length))}
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSearchOpen(v => !v)}
          aria-label={t('Search exercises…')}
          aria-expanded={searchOpen || !!q}
          title={t('Search exercises…')}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer ${
            searchOpen || q
              ? 'bg-[var(--primary-action,#0a090a)] text-[var(--on-primary,#ffffff)] border-transparent dark:bg-white dark:text-[#0a090a]'
              : 'bg-[#F7F7F7] dark:bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:text-[var(--label-1)]'
          }`}
        >
          {searchOpen && !q ? (
            <Icon name="xmark" size={18} />
          ) : (
            <IllustratedIcon name="searchBlue" size={26} />
          )}
        </button>
      </header>

      <CatalogPromoSlider />

      <ExerciseFilterBar
        q={q}
        setQ={setQ}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        onOpenMuscles={() => nav('/muscles')}
        cat={cat}
        toggleCat={toggleCat}
        selectedCats={activeCats}
        bp={bp}
        toggleBp={toggleBp}
        availableBps={availableBps}
        bpStrip={bpStrip}
        selectedBps={effectiveBps}
        eq={eq}
        toggleEq={toggleEq}
        eqList={eqList}
        eqStrip={eqStrip}
        selectedEqs={effectiveEqs}
        onlyFavs={onlyFavs}
        setOnlyFavs={setOnlyFavs}
        onlyWarmup={onlyWarmup}
        onToggleWarmup={() => { setOnlyWarmup(v => !v); setShown(40) }}
        favCount={favCount}
        openFilters={openFilters}
        activeFilterCount={activeFilterCount}
        clearAllFilters={clearAllFilters}
        resultCount={f.length}
        narrowed={narrowed}
        profile={profile}
        isFilteringProfile={isFilteringProfile}
      />

      <ExerciseCatalogList
        S={S}
        exercises={f}
        shown={shown}
        moreRef={moreRef}
        onMore={() => setShown(s => s + 40)}
        similar={similar}
        q={q}
        onlyFavs={onlyFavs}
        onClearFavs={() => { setOnlyFavs(false); setShown(40) }}
      />
    </div>
  )
}
