import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { FOOD_UNITS, MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { fetchFoods, fetchFoodCategories, normalizePersian } from '@domains/nutrition/lib/calorie/calorie-api.js'
import {
  getFavoriteFoods,
  toggleFavoriteFood,
  isFoodFavorite,
  getRecentFoods,
  addRecentFood,
} from '@domains/nutrition/lib/calorie/calorie-cache.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const CATEGORY_ICONS = {
  fruits_salads: '🥗',
  stews_rice: '🍲',
  fitness_protein: '🥩',
  bread_grains: '🌾',
  dairy_breakfast: '🥛',
  traditional: '🥣',
  fast_food: '🍔',
}

function FoodItem3dIcon({ food }) {
  const icon = food.icon || CATEGORY_ICONS[food.category] || '🍽️'
  return (
    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[var(--surface-2)] to-teal-500/10 dark:from-emerald-950/40 dark:via-white/5 dark:to-teal-950/30 border border-black/5 dark:border-white/10 shrink-0 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
      <span className="text-xl sm:text-2xl select-none drop-shadow-xs">{icon}</span>
    </div>
  )
}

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
    isLowCarbOnly,
  ])

  // Infinite scroll loader
  const handleListScroll = (e) => {
    if (isLoading || isLoadingMore || !hasMore || activeCategory === 'favorites' || activeCategory === 'recents') {
      return
    }
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    if (scrollHeight - scrollTop <= clientHeight + 120) {
      setIsLoadingMore(true)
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
        offset: apiFoods.length
      })
        .then(res => {
          if (res?.foods && res.foods.length > 0) {
            setApiFoods(prev => {
              const existingIds = new Set(prev.map(f => f.id))
              const newItems = res.foods.filter(f => !existingIds.has(f.id))
              return [...prev, ...newItems]
            })
            if (res.total) {
              setHasMore(apiFoods.length + res.foods.length < res.total)
            } else {
              setHasMore(res.foods.length >= 60)
            }
          } else {
            setHasMore(false)
          }
        })
        .finally(() => {
          setIsLoadingMore(false)
        })
    }
  }

  // Filter local recents/favorites if active
  const filteredFoods = useMemo(() => {
    if (activeCategory === 'favorites') {
      const q = normalizePersian(searchQuery)
      if (!q) return favoritesList
      return favoritesList.filter(f => normalizePersian(f.nameFa || '').includes(q))
    }

    if (activeCategory === 'recents') {
      const q = normalizePersian(searchQuery)
      if (!q) return recentsList
      return recentsList.filter(f => normalizePersian(f.nameFa || '').includes(q))
    }

    // In-memory token filter if offline or cached
    if (searchQuery.trim() && !isDatabaseConnected) {
      const tokens = normalizePersian(searchQuery).split(/\s+/).filter(Boolean)
      return apiFoods.filter(food => {
        const normFa = normalizePersian(food.nameFa || '')
        const normEn = (food.nameEn || '').toLowerCase()
        return tokens.every(t => normFa.includes(t)) || (normEn && tokens.every(t => normEn.includes(t)))
      })
    }

    // apiFoods is already filtered by backend with normalization & ranking
    return apiFoods
  }, [apiFoods, favoritesList, recentsList, searchQuery, activeCategory, isDatabaseConnected])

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

        {/* Categories Strip */}
        <div className="px-3 sm:px-4 pb-2 border-b border-black/5 dark:border-white/5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {categories.map(c => {
              const active = activeCategory === c.id
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                    active
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  {c.labelFa}
                </button>
              )
            })}
          </div>

          {/* Athletic Protein Power Toggle */}
          <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsAthleteMode(!isAthleteMode)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                isAthleteMode
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-2xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5 hover:text-[var(--label)]'
              }`}
            >
              <span>⚡</span>
              <span>فیلترهای پروتئین بالا (ورزشکاری)</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${isAthleteMode ? 'bg-amber-500 text-white' : 'bg-black/10 dark:bg-white/10'}`}>
                {isAthleteMode ? 'فعال' : 'خاموش'}
              </span>
            </button>
            <span className="text-[10px] text-[var(--label-2)] font-mono">
              {filteredFoods.length} مورد
            </span>
          </div>

          {/* Sub-Filters when Athlete Mode Active */}
          {isAthleteMode && (
            <div className="mt-2 p-2 rounded-xl bg-amber-500/5 border border-amber-500/15 space-y-2">
              {/* Row 1: Min Protein Threshold */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10px]">
                <span className="text-[var(--label-2)] font-bold shrink-0">حداقل پروتئین:</span>
                {[
                  { label: 'همه', val: 0 },
                  { label: '10g+ 🔥', val: 10 },
                  { label: '18g+ ⚡', val: 18 },
                  { label: '25g+ 🏆', val: 25 },
                  { label: '35g+ 🥩', val: 35 },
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
                      {/* 3D Themed Icon Badge */}
                      <FoodItem3dIcon food={food} />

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

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-left font-mono">
                        <span className="text-xs sm:text-sm font-black text-[var(--label)] block leading-tight">
                          {toFaNum(defKcal)}
                        </span>
                        <span className="text-[9px] text-[var(--label-2)] block">kcal</span>
                      </div>

                      {/* Favorite Button */}
                      <button
                        type="button"
                        onClick={(e) => handleToggleFav(e, food)}
                        className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                          isFav
                            ? 'text-amber-500 bg-amber-500/10'
                            : 'text-[var(--label-2)] hover:text-amber-500 hover:bg-amber-500/10'
                        }`}
                        title={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                        aria-label="علاقه‌مندی"
                      >
                        <Icon name={isFav ? 'starFilled' : 'star'} size={13} />
                      </button>
                    </div>
                  </div>
                )
              })}

              {isLoadingMore && (
                <div className="py-4 text-center text-xs text-[var(--label-2)] flex items-center justify-center gap-2">
                  <div className="w-3.5 h-3.5 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin" />
                  <span>بارگذاری غذاهای بیشتر...</span>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
