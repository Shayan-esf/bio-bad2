import { useRef, useEffect, useState, useMemo } from 'react'
import { t, tn, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { equipmentIcon } from '../../components/ExerciseFilterSheet.jsx'
import ExerciseViewToggle from '../../components/ExerciseViewToggle.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { EXIDX } from '../../lib/exercises.js'

function getSmartTopMuscles(S, availableBps = []) {
  const defaultMuscles = ['chest', 'waist', 'back']
  if (!S) return defaultMuscles.filter(b => availableBps.includes(b))

  const countMap = {}

  // 1. Check active workout routine
  if (S.active?.ex) {
    S.active.ex.forEach(item => {
      const def = EXIDX[item?.id]
      if (def?.bp && availableBps.includes(def.bp)) {
        countMap[def.bp] = (countMap[def.bp] || 0) + 10
      }
    })
  }

  // 2. Check recent history sessions (last 5 days)
  const history = S.history || {}
  const recentDays = Object.keys(history).sort().reverse().slice(0, 5)
  recentDays.forEach(dayKey => {
    const session = history[dayKey]
    ;(session?.sets || []).forEach(set => {
      const def = EXIDX[set?.id]
      if (def?.bp && availableBps.includes(def.bp)) {
        countMap[def.bp] = (countMap[def.bp] || 0) + 1
      }
    })
  })

  // 3. Sort by priority
  const sorted = Object.keys(countMap).sort((a, b) => countMap[b] - countMap[a])
  const top = sorted.slice(0, 3)

  // Fallback to default muscles if less than 3
  defaultMuscles.forEach(m => {
    if (top.length < 3 && availableBps.includes(m) && !top.includes(m)) {
      top.push(m)
    }
  })

  // If still less than 3, take from availableBps
  availableBps.forEach(b => {
    if (top.length < 3 && !top.includes(b)) {
      top.push(b)
    }
  })

  return top.length > 0 ? top : defaultMuscles.filter(b => availableBps.includes(b))
}

export default function ExerciseFilterBar({
  q, setQ,
  searchOpen, setSearchOpen, onOpenMuscles,
  cat, toggleCat, selectedCats = [],
  bp, toggleBp, availableBps, bpStrip, selectedBps = [],
  eq, toggleEq, eqList, eqStrip, selectedEqs = [],
  onlyFavs, setOnlyFavs, favCount,
  onlyWarmup, onToggleWarmup,
  openFilters, activeFilterCount, clearAllFilters,
  resultCount, narrowed,
  profile, isFilteringProfile
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const inputRef = useRef(null)
  const S = useStore(s => s.S)
  const [showAllBps, setShowAllBps] = useState(false)
  const [showAllEqs, setShowAllEqs] = useState(false)
  const [showEquipmentFilters, setShowEquipmentFilters] = useState(false)

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus()
    }
  }, [searchOpen])

  const isAllMuscles = !bp && (!selectedBps || selectedBps.length === 0)
  const isBpActive = b => bp === b || (selectedBps && selectedBps.includes(b))

  const isAllEqs = !eq && (!selectedEqs || selectedEqs.length === 0)
  const isEqActive = item => eq === item || (selectedEqs && selectedEqs.includes(item))

  const effectiveSelectedBps = (selectedBps && selectedBps.length > 0)
    ? selectedBps
    : (bp ? [bp] : [])

  const effectiveSelectedEqs = (selectedEqs && selectedEqs.length > 0)
    ? selectedEqs
    : (eq ? [eq] : [])

  const effectiveSelectedCats = (selectedCats && selectedCats.length > 0)
    ? selectedCats
    : (cat ? [cat] : [])

  const hasActiveFilters =
    effectiveSelectedBps.length > 0 ||
    effectiveSelectedEqs.length > 0 ||
    effectiveSelectedCats.length > 0 ||
    !!onlyFavs ||
    !!onlyWarmup ||
    !!q ||
    (activeFilterCount > 0)

  const smartTopBps = useMemo(() => {
    return getSmartTopMuscles(S, availableBps)
  }, [S, availableBps])

  const visibleBps = useMemo(() => {
    if (showAllBps) return availableBps
    const initialSet = new Set(smartTopBps)
    effectiveSelectedBps.forEach(b => {
      if (availableBps.includes(b)) initialSet.add(b)
    })
    return availableBps.filter(b => initialSet.has(b))
  }, [showAllBps, availableBps, smartTopBps, effectiveSelectedBps])

  const hasMoreBps = !showAllBps && availableBps.length > visibleBps.length

  const defaultEqs = useMemo(() => {
    const common = ['body weight', 'dumbbell', 'barbell', 'cable']
    const first = common.filter(item => eqList.includes(item)).slice(0, 3)
    return first.length ? first : eqList.slice(0, 3)
  }, [eqList])

  const visibleEqs = useMemo(() => {
    if (showAllEqs) return eqList
    const initialSet = new Set(defaultEqs)
    effectiveSelectedEqs.forEach(item => {
      if (eqList.includes(item)) initialSet.add(item)
    })
    return eqList.filter(item => initialSet.has(item))
  }, [showAllEqs, eqList, defaultEqs, effectiveSelectedEqs])

  const hasMoreEqs = !showAllEqs && eqList.length > visibleEqs.length

  return (
    <div className="flex flex-col gap-3 w-full mb-4">
      {/* Expandable Search Input (Smooth Fluid Height & Opacity Animation) */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          searchOpen || q
            ? 'max-h-16 opacity-100 transform translate-y-0 pointer-events-auto'
            : 'max-h-0 opacity-0 transform -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="search relative flex items-center w-full">
          <span className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] flex items-center pointer-events-none">
            <Icon name="magnifier" style={{ fontSize: 15 }} />
          </span>

          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            placeholder={isFa ? 'جستجو در نام حرکت، عضله یا تجهیزات…' : t('Search exercises…')}
            value={q}
            onChange={e => setQ(e.target.value)}
            className="w-full h-10 ps-10 pe-16 py-2 rounded-xl bg-white dark:bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs font-medium text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20 shadow-2xs transition-all"
          />

          <div className="absolute end-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-auto">
            {narrowed && (
              <span
                className="search-count px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--surface-3)] text-[var(--label)] tabular-nums border border-black/5 dark:border-white/5"
                aria-label={tn('{0} exercise', '{0} exercises', resultCount)}
              >
                {isFa ? toPersianDigits(resultCount) : String(resultCount)}
              </span>
            )}
            {q && (
              <button
                type="button"
                className="clear p-1 rounded-full text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] transition-colors flex items-center justify-center cursor-pointer border-0"
                onClick={() => { setQ(''); inputRef.current?.focus() }}
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 13 }} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tools Row: Unified, Cohesive Action Buttons with Matching Height & Styling */}
      <div className="flex items-center gap-2 w-full py-0.5" dir={isFa ? 'rtl' : 'ltr'}>
        {/* Anatomy Button (Hero Action: Vibrant primary button with matching icon) */}
        <button
          type="button"
          onClick={onOpenMuscles}
          className="min-w-0 flex-1 h-11 px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 border-0 group"
          aria-label={t('By muscle')}
        >
          <span className="w-7 h-7 rounded-lg bg-white/20 text-white flex items-center justify-center shrink-0">
            <Icon name="figureStrength" style={{ fontSize: 15 }} />
          </span>
          <span className="font-black text-xs sm:text-[13px] whitespace-nowrap text-white">
            {isFa ? 'آناتومی عضلات' : t('By muscle')}
          </span>
        </button>

        

        {/* View Mode Grid/List Toggle */}
        <div className="shrink-0">
          <ExerciseViewToggle />
        </div>

        {/* Favorites / Bookmark Button (Square, Clean, No Number) */}
        <button
          type="button"
          aria-pressed={onlyFavs}
          className={`shrink-0 h-9 w-9 sm:h-10 sm:w-10 rounded-xl border transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center ${
            onlyFavs
              ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-xs'
              : 'bg-white dark:bg-[var(--surface-2)] hover:bg-neutral-50 dark:hover:bg-[var(--surface-3)] border-black/10 dark:border-white/10 text-[var(--label)] shadow-2xs'
          }`}
          onClick={() => setOnlyFavs(v => !v)}
          title={isFa ? 'حرکات نشان‌شده' : t('Favourites')}
          aria-label={t('Favourites')}
        >
          <Icon name={onlyFavs ? 'bookmarkFill' : 'bookmark'} style={{ fontSize: 16 }} />
        </button>

        {/* Advanced Filter Sheet Trigger Button (Prominent & Clear) */}
        <button
          type="button"
          className={`relative shrink-0 h-9 w-9 sm:h-10 sm:w-10 rounded-xl border transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center ${
            activeFilterCount > 0
              ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-xs font-bold'
              : 'bg-white dark:bg-[var(--surface-2)] hover:bg-neutral-50 dark:hover:bg-[var(--surface-3)] border-black/10 dark:border-white/10 text-[var(--label)] shadow-2xs'
          }`}
          onClick={e => {
            e.stopPropagation()
            openFilters?.()
          }}
          title={isFa ? 'فیلترهای پیشرفته' : t('Filter')}
          aria-label={t('Filter')}
        >
          <Icon name="filter" style={{ fontSize: 14 }} />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs ring-2 ring-[var(--surface-card)]">
              {isFa ? toPersianDigits(activeFilterCount) : activeFilterCount}
            </span>
          )}
        </button>

      </div>

      {/* Active Filter Chips Strip (Quick Dismiss Tags) */}
      {hasActiveFilters && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 w-full" dir={isFa ? 'rtl' : 'ltr'}>
          <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0 me-1">
            {isFa ? 'فیلترهای فعال:' : t('Active:')}
          </span>

          {/* Search Query Chip */}
          {q && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-[var(--label)] border border-black/5 dark:border-white/5 shrink-0">
              <Icon name="magnifier" style={{ fontSize: 11 }} className="text-[var(--label-2)]" />
              <span className="max-w-[120px] truncate">"{q}"</span>
              <button
                type="button"
                onClick={() => setQ('')}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/20 text-[var(--label-2)] cursor-pointer border-0 p-0 transition-colors"
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 10 }} />
              </button>
            </span>
          )}

          {/* Warm-up Chip */}
          {onlyWarmup && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 shrink-0">
              <Icon name="flame" style={{ fontSize: 11 }} />
              <span>{isFa ? 'گرم کردن' : t('Warm-up')}</span>
              <button
                type="button"
                onClick={onToggleWarmup}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-amber-500/20 cursor-pointer border-0 p-0 transition-colors"
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 10 }} />
              </button>
            </span>
          )}

          {/* Favorites Chip */}
          {onlyFavs && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 shrink-0">
              <Icon name="bookmarkFill" style={{ fontSize: 11 }} />
              <span>{isFa ? 'نشان‌شده‌ها' : t('Favourites')}</span>
              <button
                type="button"
                onClick={() => setOnlyFavs(false)}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-blue-500/20 cursor-pointer border-0 p-0 transition-colors"
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 10 }} />
              </button>
            </span>
          )}

          {/* Bodyparts Chips */}
          {effectiveSelectedBps.map(b => (
            <span
              key={b}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--surface-2)] text-[var(--label)] border border-black/10 dark:border-white/10 shrink-0"
            >
              <span>{b === 'cardio' ? (isFa ? 'هوازی' : 'Cardio') : t(b)}</span>
              <button
                type="button"
                onClick={() => toggleBp(b)}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/20 text-[var(--label-2)] cursor-pointer border-0 p-0 transition-colors"
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 10 }} />
              </button>
            </span>
          ))}

          {/* Equipment Chips */}
          {effectiveSelectedEqs.map(item => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--surface-2)] text-[var(--label)] border border-black/10 dark:border-white/10 shrink-0"
            >
              <Icon name={equipmentIcon(item)} style={{ fontSize: 11 }} className="text-[var(--label-2)]" />
              <span>{t(item)}</span>
              <button
                type="button"
                onClick={() => toggleEq(item)}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/20 text-[var(--label-2)] cursor-pointer border-0 p-0 transition-colors"
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 10 }} />
              </button>
            </span>
          ))}

          {/* Category Chips */}
          {effectiveSelectedCats.map(c => (
            <span
              key={c}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--surface-2)] text-[var(--label)] border border-black/10 dark:border-white/10 shrink-0"
            >
              <span>{t(c)}</span>
              <button
                type="button"
                onClick={() => toggleCat(c)}
                className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/20 text-[var(--label-2)] cursor-pointer border-0 p-0 transition-colors"
                aria-label={t('Clear')}
              >
                <Icon name="xmark" style={{ fontSize: 10 }} />
              </button>
            </span>
          ))}

          {/* Quick Clear All Link */}
          <button
            type="button"
            onClick={() => {
              clearAllFilters?.()
              if (q) setQ('')
            }}
            className="text-[11px] font-extrabold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 underline underline-offset-4 ms-1 shrink-0 cursor-pointer border-0 bg-transparent px-1 py-0.5"
          >
            {isFa ? 'حذف همه' : t('Clear all')}
          </button>
        </div>
      )}

      {/* Bodyparts Horizontal Scrollable Strip (Row 1: Includes Warm-up as 1st Special Item, then All Muscles & Bodyparts) */}
      <div className="chips w-full overflow-hidden bp-chips" ref={bpStrip}>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 w-full scroll-smooth whitespace-nowrap">
          {/* Warm-up & Mobility Special Chip (First position, radiant light orange gradient on select, distinct type) */}
          <button
            type="button"
            aria-pressed={onlyWarmup}
            onClick={onToggleWarmup}
            className={`chip flex-none inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
              onlyWarmup
                ? '!bg-gradient-to-r !from-amber-400 !via-orange-400 !to-amber-500 !text-white border-0 font-black shadow-md shadow-orange-500/30'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/15 border border-amber-500/30 font-bold'
            }`}
            title={isFa ? 'حرکات گرم کردن و موبیلیتی' : t('Warm-up & Mobility')}
            aria-label={isFa ? 'فیلتر گرم کردن' : 'Warm-up'}
          >
            <Icon
              name="flame"
              style={{ fontSize: 13 }}
              className={onlyWarmup ? 'text-white' : 'text-amber-500'}
            />
            <span>{isFa ? 'گرم کردن' : t('Warm-up')}</span>
          </button>

          <button
            type="button"
            aria-pressed={isAllMuscles && !onlyWarmup}
            className={`chip flex-none inline-flex items-center justify-center px-4 py-2 rounded-full text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
              isAllMuscles && !onlyWarmup
                ? 'on bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-extrabold shadow-sm'
                : 'bg-[var(--surface-2)] text-[var(--label)] hover:text-black dark:hover:text-white hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 font-medium'
            }`}
            onClick={() => toggleBp('')}
          >
            {isFa ? 'همه عضلات' : t('All')}
          </button>
          {visibleBps.map(b => {
            const active = isBpActive(b)
            const label = b === 'cardio' ? (isFa ? 'هوازی' : 'Cardio') : t(b)
            return (
              <button
                key={b}
                type="button"
                aria-pressed={active}
                className={`chip flex-none inline-flex items-center justify-center px-3.5 py-2 rounded-full text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
                  active
                    ? 'on bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-extrabold shadow-sm'
                    : 'bg-[var(--surface-2)] text-[var(--label)] hover:text-black dark:hover:text-white hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 font-medium'
                }`}
                onClick={() => toggleBp(b)}
              >
                {label}
              </button>
            )
          })}

          {hasMoreBps && (
            <button
              type="button"
              onClick={() => setShowAllBps(true)}
              className="chip flex-none inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <span>{isFa ? 'دیدن همه عضلات' : t('Show all')}</span>
              <Icon name="chevronDown" style={{ fontSize: 11 }} />
            </button>
          )}

          {showAllBps && (
            <button
              type="button"
              onClick={() => setShowAllBps(false)}
              className="chip flex-none inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <span>{isFa ? 'کمتر' : t('Less')}</span>
              <Icon name="chevronUp" style={{ fontSize: 11 }} />
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        aria-expanded={showEquipmentFilters}
        onClick={() => setShowEquipmentFilters(value => !value)}
        className={`self-start inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer border ${
          effectiveSelectedEqs.length
            ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
            : 'bg-[var(--surface-2)] text-[var(--label-2)] border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)]'
        }`}
      >
        <Icon name={equipmentIcon('dumbbell')} style={{ fontSize: 13 }} />
        <span>{isFa ? 'تجهیزات' : t('Equipment')}</span>
        {effectiveSelectedEqs.length > 0 && (
          <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center">
            {isFa ? toPersianDigits(effectiveSelectedEqs.length) : effectiveSelectedEqs.length}
          </span>
        )}
        <Icon name={showEquipmentFilters ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
      </button>

      {/* Equipment filters stay tucked away until requested. */}
      {showEquipmentFilters && <div className="chips w-full overflow-hidden eq-chips" ref={eqStrip}>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 w-full scroll-smooth whitespace-nowrap">
          <button
            type="button"
            aria-pressed={isAllEqs}
            className={`chip flex-none inline-flex items-center justify-center px-4 py-2 rounded-full text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
              isAllEqs
                ? 'on bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-extrabold shadow-sm'
                : 'bg-[var(--surface-2)] text-[var(--label)] hover:text-black dark:hover:text-white hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 font-medium'
            }`}
            onClick={() => toggleEq('')}
            title={isFilteringProfile && profile ? (isFa ? `نمایش تمام حرکات پروفایل «${profile.name}»` : t('All exercises in profile "{0}"', profile.name)) : (isFa ? 'نمایش همه تجهیزات کاتالوگ' : t('All equipment'))}
          >
            {isFilteringProfile && profile
              ? (isFa ? `همه (${profile.name})` : t('All ({0})', profile.name))
              : (isFa ? 'همه تجهیزات' : t('All equipment'))}
          </button>
          {visibleEqs.map(item => {
            const active = isEqActive(item)
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                className={`chip flex-none inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
                  active
                    ? 'on bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-extrabold shadow-sm'
                    : 'bg-[var(--surface-2)] text-[var(--label)] hover:text-black dark:hover:text-white hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 font-medium'
                }`}
                onClick={() => toggleEq(item)}
              >
                <Icon name={equipmentIcon(item)} style={{ fontSize: 14 }} />
                <span>{t(item)}</span>
              </button>
            )
          })}

          {hasMoreEqs && (
            <button
              type="button"
              onClick={() => setShowAllEqs(true)}
              className="chip flex-none inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <span>{isFa ? 'دیدن همه تجهیزات' : t('Show all')}</span>
              <Icon name="chevronDown" style={{ fontSize: 11 }} />
            </button>
          )}

          {showAllEqs && (
            <button
              type="button"
              onClick={() => setShowAllEqs(false)}
              className="chip flex-none inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <span>{isFa ? 'کمتر' : t('Less')}</span>
              <Icon name="chevronUp" style={{ fontSize: 11 }} />
            </button>
          )}
        </div>
      </div>}
    </div>
  )
}
