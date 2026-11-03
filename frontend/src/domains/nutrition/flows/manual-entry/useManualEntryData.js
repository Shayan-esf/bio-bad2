import { useState, useMemo, useEffect } from 'react'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods, fetchFoodCategories, normalizePersian } from '@domains/nutrition/lib/calorie/calorie-api.js'
import {
  getFavoriteFoods,
  toggleFavoriteFood,
  getRecentFoods,
  addRecentFood,
} from '@domains/nutrition/lib/calorie/calorie-cache.js'

export function useManualEntryData({ initialSlot = 'lunch', onSelectItemForPortion }) {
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

  return {
    selectedSlot,
    setSelectedSlot,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    categories,
    totalDatabaseCount,
    isDatabaseConnected,
    favoritesList,
    isLoading,
    isLoadingMore,
    isAthleteMode,
    setIsAthleteMode,
    minProtein,
    setMinProtein,
    proteinSource,
    setProteinSource,
    isLeanOnly,
    setIsLeanOnly,
    isLowCarbOnly,
    setIsLowCarbOnly,
    filteredFoods,
    handleListScroll,
    handleToggleFav,
    handleSelectFood,
  }
}