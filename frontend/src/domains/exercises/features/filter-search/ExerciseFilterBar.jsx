import { useRef, useEffect } from 'react'
import { t, tn, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { equipmentIcon } from '../../../../components/exercises/ExerciseFilterSheet.jsx'
import ExerciseViewToggle from '../../../../components/exercises/ExerciseViewToggle.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'

export default function ExerciseFilterBar({
  q, setQ,
  searchOpen, setSearchOpen, onOpenMuscles,
  cat, toggleCat, selectedCats = [],
  bp, toggleBp, availableBps, bpStrip, selectedBps = [],
  eq, toggleEq, eqList, eqStrip, selectedEqs = [],
  onlyFavs, setOnlyFavs, favCount,
  onlyWarmup, onToggleWarmup,
  openFilters, activeFilterCount, clearAllFilters,
  resultCount, narrowed
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const inputRef = useRef(null)

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus()
    }
  }, [searchOpen])

  const isAllMuscles = !bp && (!selectedBps || selectedBps.length === 0)
  const isBpActive = b => bp === b || (selectedBps && selectedBps.includes(b))

  const isAllEqs = !eq && (!selectedEqs || selectedEqs.length === 0)
  const isEqActive = item => eq === item || (selectedEqs && selectedEqs.includes(item))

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
      <div className="flex items-center gap-2 w-full overflow-x-auto no-scrollbar py-0.5" dir={isFa ? 'rtl' : 'ltr'}>
        {/* Anatomy Button (Hero Action: Vibrant primary button with matching icon) */}
        <button
          type="button"
          onClick={onOpenMuscles}
          className="shrink-0 flex-none h-10 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white active:scale-95 transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-sm shadow-blue-500/25 border-0 group"
          aria-label={t('By muscle')}
        >
          <span className="w-6.5 h-6.5 rounded-lg bg-white/20 text-white flex items-center justify-center shrink-0">
            <Icon name="figureStrength" style={{ fontSize: 13.5 }} />
          </span>
          <span className="font-black text-xs whitespace-nowrap text-white">
            {isFa ? 'آناتومی عضلات' : t('By muscle')}
          </span>
        </button>

        {/* View Mode Grid/List Toggle */}
        <div className="shrink-0 flex-none">
          <ExerciseViewToggle />
        </div>

        {/* Favorites / Bookmark Button (Square, Clean, No Number) */}
        <button
          type="button"
          aria-pressed={onlyFavs}
          className={`shrink-0 flex-none h-10 w-10 rounded-xl border transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center ${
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
          className={`shrink-0 flex-none h-10 px-3.5 rounded-xl border transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 ${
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
          <span className="text-xs font-extrabold">{isFa ? 'فیلتر' : t('Filter')}</span>
          {activeFilterCount > 0 && (
            <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-white dark:bg-black text-black dark:text-white text-[10px] font-black flex items-center justify-center shadow-xs">
              {isFa ? toPersianDigits(activeFilterCount) : activeFilterCount}
            </span>
          )}
        </button>
      </div>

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
          {availableBps.map(b => {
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
        </div>
      </div>

      {/* Equipment Horizontal Scrollable Strip (clean and focused) */}
      <div className="chips w-full overflow-hidden eq-chips" ref={eqStrip}>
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
          >
            {isFa ? 'همه تجهیزات' : t('All equipment')}
          </button>
          {eqList.map(item => {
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
        </div>
      </div>
    </div>
  )
}
