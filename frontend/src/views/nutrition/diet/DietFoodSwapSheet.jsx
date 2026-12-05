import { useState, useMemo, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods } from '@domains/nutrition/lib/calorie/calorie-api.js'
import { findFoodSwaps } from '@domains/nutrition/lib/diet/diet-tools-model.js'

const BACKEND_PAGE_SIZE = 60
const DISPLAY_STEP = 10

const CATEGORY_LABELS_FA = {
  fitness_protein: 'پروتئین فیتنس',
  bread_grains: 'نان و غلات',
  dairy_breakfast: 'لبنیات و صبحانه',
  fruits_salads: 'میوه و سالاد',
  stews_rice: 'خورش و پلو',
  traditional: 'غذای سنتی',
  fast_food: 'فست‌فود',
}

function getCategoryIcon(category = '') {
  if (category === 'fitness_protein') return 'dumbbell'
  if (category === 'fruits_salads') return 'apple'
  if (category === 'dairy_breakfast') return 'cup'
  if (category === 'fast_food') return 'flame'
  return 'utensils'
}

export default function DietFoodSwapSheet({
  target, // { slotKey, itemIndex, item } | null
  isFa = true,
  onSelectSwap,
  onClose,
}) {
  const [swapMode, setSwapMode] = useState('protein')
  const [searchQuery, setSearchQuery] = useState('')
  const [remoteFoods, setRemoteFoods] = useState([])
  const [backendOffset, setBackendOffset] = useState(0)
  const [backendTotal, setBackendTotal] = useState(0)
  const [hasMoreBackend, setHasMoreBackend] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [displayCount, setDisplayCount] = useState(DISPLAY_STEP)

  useEffect(() => {
    if (!target) return undefined
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [target, onClose])

  // Reset state & fetch first backend page whenever sheet opens, mode changes, or search changes
  useEffect(() => {
    if (!target?.item) return undefined
    let active = true
    setDisplayCount(DISPLAY_STEP)
    setIsLoading(true)

    const timer = setTimeout(() => {
      fetchFoods({
        q: searchQuery.trim(),
        minProtein: swapMode === 'protein' ? 4 : 0,
        sortBy: swapMode === 'protein' ? 'protein_desc' : '',
        limit: BACKEND_PAGE_SIZE,
        offset: 0,
      })
        .then(res => {
          if (!active) return
          const fetched = Array.isArray(res?.foods) ? res.foods : []
          setRemoteFoods(fetched)
          setBackendOffset(fetched.length)
          const total = Number(res?.total) || fetched.length
          setBackendTotal(total)
          setHasMoreBackend(Boolean(res?.fromApi) && fetched.length < total)
        })
        .catch(() => {
          if (!active) return
          setRemoteFoods([])
          setHasMoreBackend(false)
        })
        .finally(() => {
          if (active) setIsLoading(false)
        })
    }, searchQuery.trim() ? 220 : 0)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [target, swapMode, searchQuery])

  // Merge backend foods with local dataset (when not filtering by search) so swaps are always rich
  const candidatePool = useMemo(() => {
    const map = new Map()
    for (const f of remoteFoods) {
      if (f?.id) map.set(f.id, f)
    }
    if (!searchQuery.trim()) {
      for (const f of FOOD_DATABASE) {
        if (f?.id && !map.has(f.id)) map.set(f.id, f)
      }
    }
    return Array.from(map.values())
  }, [remoteFoods, searchQuery])

  const allSwaps = useMemo(() => {
    if (!target?.item) return []
    return findFoodSwaps(target.item, candidatePool, {
      mode: swapMode,
      limit: Math.max(displayCount + 20, 60),
    })
  }, [target, candidatePool, swapMode, displayCount])

  const visibleSwaps = useMemo(
    () => allSwaps.slice(0, displayCount),
    [allSwaps, displayCount]
  )

  const canLoadMore = visibleSwaps.length < allSwaps.length || hasMoreBackend

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore) return

    // If we already have more computed swaps locally, reveal them immediately
    if (visibleSwaps.length < allSwaps.length && !hasMoreBackend) {
      setDisplayCount(prev => prev + DISPLAY_STEP)
      return
    }

    if (hasMoreBackend) {
      setIsLoadingMore(true)
      try {
        const res = await fetchFoods({
          q: searchQuery.trim(),
          minProtein: swapMode === 'protein' ? 4 : 0,
          sortBy: swapMode === 'protein' ? 'protein_desc' : '',
          limit: BACKEND_PAGE_SIZE,
          offset: backendOffset,
        })
        const nextBatch = Array.isArray(res?.foods) ? res.foods : []
        if (nextBatch.length > 0) {
          setRemoteFoods(prev => {
            const seen = new Set(prev.map(f => f.id))
            const merged = [...prev, ...nextBatch.filter(f => f?.id && !seen.has(f.id))]
            const nextOffset = backendOffset + nextBatch.length
            setBackendOffset(nextOffset)
            const total = Number(res?.total) || backendTotal
            setBackendTotal(total)
            setHasMoreBackend(Boolean(res?.fromApi) && nextOffset < total)
            return merged
          })
        } else {
          setHasMoreBackend(false)
        }
        setDisplayCount(prev => prev + DISPLAY_STEP)
      } catch {
        setHasMoreBackend(false)
        setDisplayCount(prev => prev + DISPLAY_STEP)
      } finally {
        setIsLoadingMore(false)
      }
    } else {
      setDisplayCount(prev => prev + DISPLAY_STEP)
    }
  }, [isLoadingMore, visibleSwaps.length, allSwaps.length, hasMoreBackend, searchQuery, swapMode, backendOffset, backendTotal])

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {target?.item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={isFa ? 'جایگزینی سریع غذا' : 'Quick food swap'}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            onClick={e => e.stopPropagation()}
            dir={isFa ? 'rtl' : 'ltr'}
            className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border-t border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] shadow-2xl"
          >
            {/* Top Sheet Handle */}
            <div className="flex justify-center bg-[var(--surface-1)] pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-[var(--sep)]" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] bg-[var(--surface-1)] px-4 pt-2 pb-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                  <Icon name="repeat" size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 truncate text-sm font-black text-[var(--label)]">
                    {isFa ? 'جایگزینی سریع غذا' : 'Quick food swap'}
                  </h3>
                  <p className="m-0 mt-0.5 truncate text-[11.5px] text-[var(--label-2)]">
                    {target.item.name}
                    {target.item.amount ? ` (${target.item.amount})` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isFa ? 'بستن' : 'Close'}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            {/* Source Summary + Match Mode + Backend Search */}
            <div className="space-y-2.5 border-b border-[var(--sep)] bg-[var(--surface-1)] px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tabular-nums text-[var(--label-2)]">
                  <span className="font-black text-emerald-700 dark:text-emerald-300">
                    {fmt(target.item.kcal || 0)} {isFa ? 'کالری' : 'kcal'}
                  </span>
                  <span>·</span>
                  <span>{isFa ? `پروتئین ${fmt(target.item.protein || 0)} گرم` : `P ${target.item.protein || 0}g`}</span>
                  <span>·</span>
                  <span>{isFa ? `کربو ${fmt(target.item.carbs || 0)} گرم` : `C ${target.item.carbs || 0}g`}</span>
                </div>

                <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-2)] p-1">
                  <button
                    type="button"
                    onClick={() => setSwapMode('protein')}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                      swapMode === 'protein' ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                    }`}
                  >
                    {isFa ? 'هم‌پروتئین' : 'Protein'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwapMode('kcal')}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                      swapMode === 'kcal' ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                    }`}
                  >
                    {isFa ? 'هم‌کالری' : 'Calories'}
                  </button>
                </div>
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-[var(--label-3)]">
                  <Icon name="magnifier" size={14} />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={isFa ? 'جست‌وجو در دیتابیس غذاها (مثلاً مرغ، تخم‌مرغ، پنیر، عدس)...' : 'Search food database...'}
                  className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] ps-9 pe-3 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Swap Cards List */}
            <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {isLoading && visibleSwaps.length === 0 ? (
                <div className="py-8 text-center text-xs font-bold text-[var(--label-2)]">
                  {isFa ? 'در حال دریافت جایگزین‌ها از سرور...' : 'Loading swaps...'}
                </div>
              ) : visibleSwaps.length > 0 ? (
                <>
                  {visibleSwaps.map(swap => {
                    const catLabel = swap.categoryFa || CATEGORY_LABELS_FA[swap.category] || (isFa ? 'جایگزین معادل' : 'Swap')
                    return (
                      <button
                        key={swap.id}
                        type="button"
                        onClick={() => {
                          onSelectSwap?.(target.slotKey, target.itemIndex, {
                            ...target.item,
                            name: isFa ? swap.nameFa : (swap.nameEn || swap.nameFa),
                            amount: `${fmt(swap.equivGrams)} ${isFa ? 'گرم' : 'g'}`,
                            kcal: swap.kcal,
                            protein: swap.protein,
                            carbs: swap.carbs,
                            fat: swap.fat,
                          })
                          onClose?.()
                        }}
                        className="w-full cursor-pointer rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] p-3.5 text-start shadow-2xs transition-all hover:border-emerald-500/40 active:scale-[0.99]"
                      >
                        {/* Top Row: Icon + Name/Category on start, Equivalent Grams badge on end */}
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/15 dark:text-emerald-400">
                              <Icon name={getCategoryIcon(swap.category)} size={18} />
                            </span>
                            <div className="min-w-0">
                              <strong className="block truncate text-[13.5px] font-black leading-snug text-[var(--label)]">
                                {isFa ? swap.nameFa : (swap.nameEn || swap.nameFa)}
                              </strong>
                              <span className="mt-0.5 block truncate text-[11px] font-semibold text-[var(--label-2)]">
                                {catLabel}
                              </span>
                            </div>
                          </div>

                          <div className="flex min-h-11 min-w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-emerald-500/12 px-2.5 py-1.5 text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-300">
                            <span className="text-sm font-black leading-none tabular-nums">
                              {fmt(swap.equivGrams)}
                            </span>
                            <span className="mt-0.5 text-[10px] font-extrabold leading-none opacity-85">
                              {isFa ? 'گرم' : 'g'}
                            </span>
                          </div>
                        </div>

                        {/* Bottom 2x2 Readable Macro Grid */}
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div className="rounded-xl bg-[var(--surface-2)]/75 px-3 py-2 text-center">
                            <span className="block text-[10.5px] font-semibold text-[var(--label-2)]">
                              {isFa ? 'کالری معادل' : 'Calories'}
                            </span>
                            <strong className="mt-0.5 block text-xs font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                              {fmt(swap.kcal)}
                            </strong>
                          </div>
                          <div className="rounded-xl bg-[var(--surface-2)]/75 px-3 py-2 text-center">
                            <span className="block text-[10.5px] font-semibold text-[var(--label-2)]">
                              {isFa ? 'پروتئین' : 'Protein'}
                            </span>
                            <strong className="mt-0.5 block text-xs font-black tabular-nums text-[var(--label)]">
                              {fmt(swap.protein)} {isFa ? 'گرم' : 'g'}
                            </strong>
                          </div>
                          <div className="rounded-xl bg-[var(--surface-2)]/75 px-3 py-2 text-center">
                            <span className="block text-[10.5px] font-semibold text-[var(--label-2)]">
                              {isFa ? 'کربوهیدرات' : 'Carbs'}
                            </span>
                            <strong className="mt-0.5 block text-xs font-black tabular-nums text-[var(--label)]">
                              {fmt(swap.carbs)} {isFa ? 'گرم' : 'g'}
                            </strong>
                          </div>
                          <div className="rounded-xl bg-[var(--surface-2)]/75 px-3 py-2 text-center">
                            <span className="block text-[10.5px] font-semibold text-[var(--label-2)]">
                              {isFa ? 'چربی' : 'Fat'}
                            </span>
                            <strong className="mt-0.5 block text-xs font-black tabular-nums text-[var(--label)]">
                              {fmt(swap.fat)} {isFa ? 'گرم' : 'g'}
                            </strong>
                          </div>
                        </div>
                      </button>
                    )
                  })}

                  {/* Load More Button (Backend Pagination) */}
                  {canLoadMore && (
                    <button
                      type="button"
                      disabled={isLoadingMore}
                      onClick={handleLoadMore}
                      className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-emerald-500/25 bg-[var(--surface-1)] px-4 text-xs font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-55 dark:text-emerald-300"
                    >
                      <Icon name="refresh" size={14} className={isLoadingMore ? 'animate-spin' : ''} />
                      <span>
                        {isLoadingMore
                          ? (isFa ? 'در حال دریافت موارد بیشتر از سرور...' : 'Loading more from server...')
                          : (isFa ? 'بارگذاری جایگزین‌های بیشتر' : 'Load more swaps')}
                      </span>
                    </button>
                  )}
                </>
              ) : (
                <p className="m-0 py-8 text-center text-xs font-bold text-[var(--label-2)]">
                  {isFa ? 'جایگزین معادلی پیدا نشد؛ عبارت جست‌وجو یا حالت هم‌کالری را تغییر دهید.' : 'No equivalent swaps found.'}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
