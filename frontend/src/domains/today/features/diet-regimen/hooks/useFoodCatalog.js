import { useEffect, useState } from 'react'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods, fetchFoodCategories } from '@domains/nutrition/lib/calorie/calorie-api.js'

const PAGE_SIZE = 80

const FALLBACK_CATEGORIES = [
  { id: 'all', label: 'همه غذاها' },
  { id: 'stews_rice', label: 'خورش و پلو' },
  { id: 'traditional', label: 'سنتی و آش' },
  { id: 'bread_grains', label: 'نان و غلات' },
  { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
  { id: 'fruits_salads', label: 'میوه و سالاد' },
  { id: 'fitness_protein', label: 'پروتئین فیتنس' },
  { id: 'fast_food', label: 'فست‌فود' },
]

export function useFoodCatalog() {
  // Food Catalog Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Athletic High-Protein Filters
  const [athleteOnly, setAthleteOnly] = useState(false)
  const [minProtein, setMinProtein] = useState(0)
  const [proteinSource, setProteinSource] = useState('all')

  // Categories list
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)
  const [totalDatabaseCount, setTotalDatabaseCount] = useState(0)
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false)
  const [isLoadingFoods, setIsLoadingFoods] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)

  // Load backend categories
  useEffect(() => {
    let mounted = true
    fetchFoodCategories().then(res => {
      if (mounted && res?.categories?.length) {
        setCategories(res.categories.map(c => ({ id: c.id, label: c.labelFa || c.label })))
      }
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  // Query complete backend foods on search, category or athletic filters
  useEffect(() => {
    let mounted = true
    setIsLoadingFoods(true)
    const timer = setTimeout(() => {
      fetchFoods({
        q: searchQuery,
        category: selectedCategory,
        onlyHighProtein: athleteOnly || selectedCategory === 'fitness_protein',
        minProtein: athleteOnly ? minProtein : (selectedCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: athleteOnly ? proteinSource : 'all',
        sortBy: athleteOnly ? 'protein_desc' : '',
        limit: PAGE_SIZE,
        offset: 0
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
            if (res.total) {
              setTotalDatabaseCount(res.total)
              setHasMore(res.foods.length < res.total)
            } else {
              setHasMore(res.foods.length >= PAGE_SIZE)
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
  }, [searchQuery, selectedCategory, athleteOnly, minProtein, proteinSource])

  // Load more foods for infinite pagination
  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    try {
      const res = await fetchFoods({
        q: searchQuery,
        category: selectedCategory,
        onlyHighProtein: athleteOnly || selectedCategory === 'fitness_protein',
        minProtein: athleteOnly ? minProtein : (selectedCategory === 'fitness_protein' ? 12 : 0),
        proteinSource: athleteOnly ? proteinSource : 'all',
        sortBy: athleteOnly ? 'protein_desc' : '',
        limit: PAGE_SIZE,
        offset: apiFoods.length
      })
      if (res?.foods?.length) {
        setApiFoods(prev => {
          const existingIds = new Set(prev.map(f => f.id))
          const newItems = res.foods.filter(f => !existingIds.has(f.id))
          const combined = [...prev, ...newItems]
          if (res.total) {
            setHasMore(combined.length < res.total)
          } else {
            setHasMore(newItems.length >= PAGE_SIZE)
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

  return {
    // Filtered Food Database (already searched and categorized by backend)
    filteredFoods: apiFoods,
    categories,
    totalDatabaseCount,
    isDatabaseConnected,
    isLoadingFoods,
    isLoadingMore,
    hasMore,
    handleLoadMore,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    athleteOnly,
    setAthleteOnly,
    minProtein,
    setMinProtein,
    proteinSource,
    setProteinSource,
  }
}
