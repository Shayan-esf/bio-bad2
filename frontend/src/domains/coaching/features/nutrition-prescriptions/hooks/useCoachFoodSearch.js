import { useState, useMemo, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods } from '../../../../nutrition/lib/calorie/calorie-api.js'

export default function useCoachFoodSearch({ isFoodPickerOpen, coachCustomFoods }) {
  const [foodSearchQuery, setFoodSearchQuery] = useState('')
  const [selectedFoodCategory, setSelectedFoodCategory] = useState('all')
  const [coachAthleteOnly, setCoachAthleteOnly] = useState(false)
  const [coachMinProtein, setCoachMinProtein] = useState(0)
  const [coachProteinSource, setCoachProteinSource] = useState('all')

  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)
  const [totalDatabaseCount, setTotalDatabaseCount] = useState(0)
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false)
  const [isLoadingFoods, setIsLoadingFoods] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    if (!isFoodPickerOpen) return
    let mounted = true
    setIsLoadingFoods(true)
    const timer = setTimeout(() => {
      fetchFoods({
        q: foodSearchQuery,
        category: selectedFoodCategory,
        onlyHighProtein: coachAthleteOnly || selectedFoodCategory === 'fitness_protein',
        minProtein: coachAthleteOnly ? coachMinProtein : (selectedFoodCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: coachAthleteOnly ? coachProteinSource : 'all',
        sortBy: coachAthleteOnly ? 'protein_desc' : '',
        limit: 80,
        offset: 0,
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
            if (res.total) {
              setTotalDatabaseCount(res.total)
              setHasMore(res.foods.length < res.total)
            } else {
              setHasMore(res.foods.length >= 80)
            }
            setIsDatabaseConnected(res.fromApi !== false)
          }
        })
        .finally(() => {
          if (mounted) setIsLoadingFoods(false)
        })
    }, 150)
    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [
    foodSearchQuery,
    selectedFoodCategory,
    isFoodPickerOpen,
    coachAthleteOnly,
    coachMinProtein,
    coachProteinSource,
  ])

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    try {
      const res = await fetchFoods({
        q: foodSearchQuery,
        category: selectedFoodCategory,
        onlyHighProtein: coachAthleteOnly || selectedFoodCategory === 'fitness_protein',
        minProtein: coachAthleteOnly ? coachMinProtein : (selectedFoodCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: coachAthleteOnly ? coachProteinSource : 'all',
        sortBy: coachAthleteOnly ? 'protein_desc' : '',
        limit: 80,
        offset: apiFoods.length,
      })
      if (res?.foods?.length) {
        setApiFoods(prev => {
          const existingIds = new Set(prev.map(f => f.id))
          const newItems = res.foods.filter(f => !existingIds.has(f.id))
          const combined = [...prev, ...newItems]
          if (res.total) {
            setHasMore(combined.length < res.total)
          } else {
            setHasMore(newItems.length >= 80)
          }
          return combined
        })
      } else {
        setHasMore(false)
      }
    } catch (err) {
      console.warn('loadMore failed', err)
    } finally {
      setIsLoadingMore(false)
    }
  }

  const filteredFoods = useMemo(() => {
    if (selectedFoodCategory === 'coach_custom') {
      if (!foodSearchQuery.trim()) return coachCustomFoods
      const q = foodSearchQuery.toLowerCase()
      return coachCustomFoods.filter(f => (f.nameFa || f.name || '').toLowerCase().includes(q))
    }
    return apiFoods
  }, [selectedFoodCategory, coachCustomFoods, foodSearchQuery, apiFoods])

  const foodCategories = useMemo(() => {
    return [
      { id: 'coach_custom', label: `⭐ غذاهای من (${toPersianDigits(coachCustomFoods.length)})` },
      { id: 'stews_rice', label: 'خورش و پلو' },
      { id: 'traditional', label: 'سنتی و آش' },
      { id: 'bread_grains', label: 'نان و غلات' },
      { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
      { id: 'fruits_salads', label: 'میوه و سالاد' },
      { id: 'fitness_protein', label: 'پروتئین فیتنس' },
      { id: 'fast_food', label: 'فست‌فود' },
    ]
  }, [coachCustomFoods.length])

  return {
    foodSearchQuery,
    setFoodSearchQuery,
    selectedFoodCategory,
    setSelectedFoodCategory,
    coachAthleteOnly,
    setCoachAthleteOnly,
    coachMinProtein,
    setCoachMinProtein,
    coachProteinSource,
    setCoachProteinSource,
    totalDatabaseCount,
    isDatabaseConnected,
    isLoadingFoods,
    isLoadingMore,
    hasMore,
    handleLoadMore,
    filteredFoods,
    foodCategories,
  }
}
