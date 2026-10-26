import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FOOD_DATABASE } from '../../../../domains/calories/calorie-dataset.js'
import { FOOD_UNITS, MEAL_SLOTS, toFaNum } from '../../../../domains/calories/calorie-data.js'
import { fetchFoods, fetchFoodCategories, normalizePersian } from '../../../../lib/calorie/calorie-api.js'
import {
  getFavoriteFoods,
  toggleFavoriteFood,
  isFoodFavorite,
  getRecentFoods,
  addRecentFood,
} from '../../../../lib/calorie/calorie-cache.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function ManualEntryFlow({
  initialSlot = 'lunch',
  onClose,
  onSelectItemForPortion,
  onCommitBasket,
}) {
  const [selectedSlot, setSelectedSlot] = useState(initialSlot)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [categories, setCategories] = useState([
    { id: 'all', labelFa: 'همه غذاها' },
    { id: 'recents', labelFa: 'اخیراً مصرف‌شده ⏱️' },
    { id: 'favorites', labelFa: 'علاقه‌مندی‌ها ⭐' },
    { id: 'fruits_salads', labelFa: 'میوه و سالاد' },
    { id: 'stews_rice', labelFa: 'خورش و پلو' },
    { id: 'traditional', labelFa: 'سنتی و آش' },
    { id: 'bread_grains', labelFa: 'نان و غلات' },
    { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه' },
    { id: 'fitness_protein', labelFa: 'پروتئین فیتنس' },
    { id: 'fast_food', labelFa: 'فست‌فود' },
  ])
  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)
  const [totalDatabaseCount, setTotalDatabaseCount] = useState(15855)
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(true)
  const [favoritesList, setFavoritesList] = useState(() => getFavoriteFoods())
  const [recentsList, setRecentsList] = useState(() => getRecentFoods())
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  // Athletic High-Protein Filters
  const [isAthleteMode, setIsAthleteMode] = useState(false)
  const [minProtein, setMinProtein] = useState(0)
  const [proteinSource, setProteinSource] = useState('all')
  const [isLeanOnly, setIsLeanOnly] = useState(false)
  const [isLowCarbOnly, setIsLowCarbOnly] = useState(false)

  // Refresh favorites & recents on mount
  useEffect(() => {
    setFavoritesList(getFavoriteFoods())
    setRecentsList(getRecentFoods())
  }, [])

  // Load categories and initial foods from backend
  useEffect(() => {
    let mounted = true
    fetchFoodCategories().then(res => {
      if (mounted && res?.categories?.length) {
        setCategories([
          { id: 'all', labelFa: 'همه غذاها' },
          { id: 'recents', labelFa: 'اخیراً مصرف‌شده ⏱️' },
          { id: 'favorites', labelFa: 'علاقه‌مندی‌ها ⭐' },
          ...res.categories.filter(c => c.id !== 'all')
        ])
      }
    })
    return () => { mounted = false }
  }, [])

  // Query backend when search, category, or athletic filters change (skip backend call if local recents/favorites selected)
  useEffect(() => {
    if (activeCategory === 'favorites' || activeCategory === 'recents') {
      return
    }

    let mounted = true
    setIsLoading(true)
    setHasMore(true)
    const timer = setTimeout(() => {
      fetchFoods({
        q: searchQuery,
        category: activeCategory,
        onlyHighProtein: isAthleteMode || activeCategory === 'fitness_protein',
        minProtein: isAthleteMode ? minProtein : (activeCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: isAthleteMode ? proteinSource : 'all',
        maxFat: isAthleteMode && isLeanOnly ? 5 : null,
        maxCarbs: isAthleteMode && isLowCarbOnly ? 5 : null,
        sortBy: isAthleteMode ? 'protein_desc' : '',
        limit: 60,
        offset: 0
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
            if (res.total) {
              setTotalDatabaseCount(res.total)
              setHasMore(res.foods.length < res.total)
            } else {
              setHasMore(res.foods.length >= 60)
            }
            setIsDatabaseConnected(res.fromApi !== false)
          }
        })
        .finally(() => {
          if (mounted) setIsLoading(false)
        })
    }, 150)

    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [
    searchQuery,
    activeCategory,
    isAthleteMode,
    minProtein,
    proteinSource,
    isLeanOnly,
    isLowCarbOnly
  ])

  // Infinite scroll loader: append more food items as user scrolls down
  const loadMoreFoods = async () => {
    if (isLoading || isLoadingMore || !hasMore) return
    if (activeCategory === 'favorites' || activeCategory === 'recents') return

    setIsLoadingMore(true)
    try {
      const currentOffset = apiFoods.length
      const res = await fetchFoods({
        q: searchQuery,
        category: activeCategory,
        onlyHighProtein: isAthleteMode || activeCategory === 'fitness_protein',
        minProtein: isAthleteMode ? minProtein : (activeCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: isAthleteMode ? proteinSource : 'all',
        maxFat: isAthleteMode && isLeanOnly ? 5 : null,
        maxCarbs: isAthleteMode && isLowCarbOnly ? 5 : null,
        sortBy: isAthleteMode ? 'protein_desc' : '',
        limit: 60,
        offset: currentOffset,
      })

      if (res?.foods && res.foods.length > 0) {
        setApiFoods(prev => {
          const seen = new Set(prev.map(f => f.id))
          const fresh = res.foods.filter(f => !seen.has(f.id))
          return [...prev, ...fresh]
        })
        if (res.total) {
          setTotalDatabaseCount(res.total)
          if (currentOffset + res.foods.length >= res.total) {
            setHasMore(false)
          }
        }
        if (res.foods.length < 60) {
          setHasMore(false)
        }
      } else {
        setHasMore(false)
      }
    } catch (err) {
      console.error('Failed to load more foods on scroll:', err)
    } finally {
      setIsLoadingMore(false)
    }
  }

  const handleListScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    if (scrollHeight - scrollTop - clientHeight < 280) {
      loadMoreFoods()
    }
  }

  const filteredFoods = useMemo(() => {
    if (activeCategory === 'favorites') {
      if (!searchQuery) return favoritesList
      const normQ = normalizePersian(searchQuery)
      const tokens = normQ.split(' ').filter(Boolean)
      return favoritesList.filter(f => {
        const normFa = normalizePersian(f.nameFa)
        const normEn = (f.nameEn || '').toLowerCase()
        return tokens.every(t => normFa.includes(t)) || (normEn && tokens.every(t => normEn.includes(t)))
      })
    }

    if (activeCategory === 'recents') {
      if (!searchQuery) return recentsList
      const normQ = normalizePersian(searchQuery)
      const tokens = normQ.split(' ').filter(Boolean)
      return recentsList.filter(f => {
        const normFa = normalizePersian(f.nameFa)
        const normEn = (f.nameEn || '').toLowerCase()
        return tokens.every(t => normFa.includes(t)) || (normEn && tokens.every(t => normEn.includes(t)))
      })
    }

    // apiFoods is already filtered by backend with normalization & ranking
    return apiFoods
  }, [apiFoods, favoritesList, recentsList, searchQuery, activeCategory])

  const handleToggleFav = (e, food) => {
    e.stopPropagation()
    const updated = toggleFavoriteFood(food)
    setFavoritesList(updated)
  }

  const handleSelectFood = (food) => {
    addRecentFood(food)
    setRecentsList(getRecentFoods())
    onSelectItemForPortion(food, selectedSlot)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="card select-none w-full max-w-xl rounded-t-[28px] md:rounded-3xl p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] bg-[var(--surface)]"
      >
        {/* Mobile Drag Handle */}
        <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mt-2.5 mb-1 shrink-0 md:hidden" />

        {/* Header */}
        <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20 shadow-2xs">
              <Icon name="search" size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                <h2 className="text-sm sm:text-[15px] font-black text-[var(--label)] m-0 leading-tight truncate">
                  پایگاه غذاهای ایرانی و فیتنس
                </h2>
                <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-black border font-mono shrink-0 ${
                  isDatabaseConnected
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {toFaNum(totalDatabaseCount)} غذا
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-[var(--label-2)] font-medium mt-0.5 truncate">
                جستجوی لحظه‌ای در پایگاه جامع غذاها، ماکروها و ریزمغذی‌ها
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center shrink-0 cursor-pointer border border-black/5 dark:border-white/10 active:scale-95 transition-all"
            title="بستن"
            aria-label="بستن"
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>

        {/* Slot Selector Strip */}
        <div className="px-3.5 sm:px-4 py-2 bg-[var(--surface-2)] border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-black text-[var(--label-2)] shrink-0">ثبت در وعده:</span>
          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1 justify-end">
            {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
              const info = MEAL_SLOTS[s]
              const active = selectedSlot === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSlot(s)}
                  className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                    active
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  {info.labelFa}
                </button>
              )
            })}
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-3 sm:p-4 pb-1.5 sm:pb-2">
          <div className="relative">
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-2)]">
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin" />
              ) : (
                <Icon name="search" size={16} />
              )}
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجوی غذا (مثلاً: سالاد فصل، قورمه‌سبزی، فیله مرغ...)"
              className="w-full pl-9 pr-9 py-2.5 rounded-xl sm:rounded-2xl bg-[var(--surface-input)] border border-black/5 dark:border-white/5 focus:border-emerald-500 text-[var(--label)] text-xs font-bold transition-all outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer p-0.5"
                aria-label="پاک کردن متن جستجو"
              >
                <Icon name="xmark" size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="px-3 sm:px-4 py-1.5 sm:py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map(c => {
            const active = activeCategory === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCategory(c.id)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs whitespace-nowrap transition-all cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-emerald-600 text-white font-black shadow-2xs'
                    : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] font-bold'
                }`}
              >
                {c.labelFa}
              </button>
            )
          })}
        </div>

        {/* Athletic High-Protein Toolbar */}
        <div className="px-3 sm:px-4 py-2 border-y border-black/5 dark:border-white/5 bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-blue-500/5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !isAthleteMode
                setIsAthleteMode(next)
                if (next && minProtein === 0) setMinProtein(15)
              }}
              className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 ${
                isAthleteMode
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-500/25 ring-1 ring-emerald-400/40'
                  : 'bg-[var(--surface-2)] text-[var(--label)] border border-emerald-500/30 hover:border-emerald-500/60'
              }`}
            >
              <span className="text-xs">⚡</span>
              <span>رژیم ورزشی و پرپروتئین</span>
              {isAthleteMode && (
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </button>

            {isAthleteMode && (
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                <span>فیلترهای ورزشی فعال</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAthleteMode(false)
                    setMinProtein(0)
                    setProteinSource('all')
                    setIsLeanOnly(false)
                    setIsLowCarbOnly(false)
                  }}
                  className="text-[var(--label-3)] hover:text-rose-500 underline mr-1 cursor-pointer"
                >
                  بازنشانی
                </button>
              </div>
            )}
          </div>

          {isAthleteMode && (
            <div className="space-y-1.5 pt-2 animate-in fade-in duration-200">
              {/* Row 1: Min Protein Thresholds */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10.5px]">
                <span className="text-[var(--label-2)] font-bold shrink-0 text-[10px]">حداقل پروتئین:</span>
                {[
                  { label: 'همه', val: 0 },
                  { label: '+۱۰g', val: 10 },
                  { label: '+۱۵g', val: 15 },
                  { label: '+۲۰g', val: 20 },
                  { label: '+۲۵g', val: 25 },
                ].map(p => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setMinProtein(p.val)}
                    className={`px-2 py-0.5 rounded-lg font-bold font-mono transition-all cursor-pointer ${
                      minProtein === p.val
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5 hover:text-[var(--label)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Row 2: Protein Source Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10px]">
                <span className="text-[var(--label-2)] font-bold shrink-0">منبع پروتئین:</span>
                {[
                  { id: 'all', label: 'همه منابع 🍽️' },
                  { id: 'animal', label: 'مرغ و گوشت 🥩' },
                  { id: 'seafood', label: 'دریایی و ماهی 🐟' },
                  { id: 'plant_vegan', label: 'گیاهی وگان 🥗' },
                  { id: 'dairy', label: 'لبنیات و تخم‌مرغ 🧀' },
                ].map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setProteinSource(s.id)}
                    className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                      proteinSource === s.id
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5 hover:text-[var(--label)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Row 3: Macro Modifiers */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10px]">
                <span className="text-[var(--label-2)] font-bold shrink-0">محدودیت ماکرو:</span>
                <button
                  type="button"
                  onClick={() => setIsLeanOnly(!isLeanOnly)}
                  className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isLeanOnly
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  کم‌چرب (Lean ≤ 5g) 🥩
                </button>
                <button
                  type="button"
                  onClick={() => setIsLowCarbOnly(!isLowCarbOnly)}
                  className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isLowCarbOnly
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  کم‌کربو (Keto/Cut ≤ 5g) 🥑
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Food List */}
        <div
          onScroll={handleListScroll}
          className="p-3 sm:p-4 overflow-y-auto flex-1 space-y-2 overscroll-contain"
        >
          {filteredFoods.length === 0 ? (
            <div className="py-12 text-center text-[var(--label-2)]">
              <Icon name="search" size={28} className="mx-auto mb-2 opacity-40" />
              <p className="text-xs font-bold">غذایی با این عنوان یافت نشد</p>
            </div>
          ) : (
            <>
              {filteredFoods.map(food => {
                const unitObj =
                  (food.units && food.units.find(u => u.id === food.defaultUnit || u.labelFa === food.defaultUnit)) ||
                  FOOD_UNITS[food.defaultUnit] ||
                  FOOD_UNITS.grams
                const defGrams = (food.defaultAmount || 100) * (unitObj.gramEquivalent || 1)
                const defKcal = Math.round((food.kcalPer100g || 0) * (defGrams / 100))

                const isFav = favoritesList.some(f => f.id === food.id || (food.rawId && f.rawId === food.rawId))

                return (
                  <div
                    key={food.id}
                    onClick={() => handleSelectFood(food)}
                    className="p-2.5 sm:p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 hover:border-emerald-500/40 cursor-pointer transition-all flex items-center justify-between group shadow-2xs gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {/* Thumbnail Image or Icon */}
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                        {food.image ? (
                          <img
                            src={food.image}
                            alt={food.nameFa}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                        ) : (
                          <span className="text-xl sm:text-2xl select-none">{food.icon || '🍲'}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-[var(--label)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                            {food.nameFa}
                          </span>
                          {(food.isHighProtein || (food.proteinPer100g >= 12) || ((food.percentEnergy || 0) >= 0.25)) && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[9.5px] font-black shrink-0">
                              <span>⚡</span>
                              <span>{toFaNum(food.proteinPer100g)}g</span>
                              {(food.percentEnergy || 0) > 0 && (
                                <span className="opacity-80">({toFaNum(Math.round(food.percentEnergy * 100))}٪)</span>
                              )}
                            </span>
                          )}
                          {food.proteinSource && food.proteinSource !== 'other' && (
                            <span className="text-[11px]" title={
                              food.proteinSource === 'animal' ? 'پروتئین حیوانی / گوشت' :
                              food.proteinSource === 'seafood' ? 'پروتئین دریایی / ماهی' :
                              food.proteinSource === 'plant_vegan' ? 'پروتئین گیاهی / وگان' : 'پروتئین لبنیات'
                            }>
                              {food.proteinSource === 'animal' ? '🥩' :
                               food.proteinSource === 'seafood' ? '🐟' :
                               food.proteinSource === 'plant_vegan' ? '🥗' : '🧀'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] sm:text-[11px] text-[var(--label-2)] flex-wrap">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            {toFaNum(food.defaultAmount || 100)} {unitObj.labelFa} ({toFaNum(defGrams)} گرم)
                          </span>
                          <span>•</span>
                          <span className="font-mono text-[9.5px] sm:text-[10px] font-bold">
                            P:{toFaNum(food.proteinPer100g)} C:{toFaNum(food.carbsPer100g)} F:{toFaNum(food.fatPer100g)}
                          </span>
                          {food.micronutrients?.gi != null && (
                            <>
                              <span>•</span>
                              <span className="text-[9.5px] font-bold font-mono text-teal-600 dark:text-teal-400">
                                Gi:{food.micronutrients.gi}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="text-left font-mono">
                        <div className="text-xs font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          {toFaNum(defKcal)} <span className="text-[9px] font-normal text-[var(--label-2)]">کالری</span>
                        </div>
                        <div className="text-[9.5px] text-[var(--label-2)] font-bold whitespace-nowrap hidden sm:block">
                          در ۱۰۰گ: {toFaNum(food.kcalPer100g)}
                        </div>
                      </div>

                      {/* Favorite Toggle Button */}
                      <button
                        type="button"
                        onClick={(e) => handleToggleFav(e, food)}
                        title={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          isFav
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                            : 'bg-[var(--surface)] border-black/5 dark:border-white/5 text-[var(--label-3)] hover:text-amber-500'
                        }`}
                      >
                        <Icon name="star" size={12} />
                      </button>

                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 text-[var(--label-2)] group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors shadow-2xs">
                        <Icon name="plus" size={13} />
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Infinite Scroll Indicator */}
              {isLoadingMore && (
                <div className="py-3 flex items-center justify-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-[var(--surface-2)] rounded-xl border border-black/5 dark:border-white/5">
                  <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin" />
                  <span>در حال بارگذاری موارد بیشتر...</span>
                </div>
              )}

              {!hasMore && apiFoods.length > 30 && activeCategory !== 'favorites' && activeCategory !== 'recents' && (
                <div className="py-2.5 text-center text-[10.5px] text-[var(--label-3)] font-medium">
                  پایان فهرست غذاها ({toFaNum(apiFoods.length)} غذا بارگذاری شد)
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
