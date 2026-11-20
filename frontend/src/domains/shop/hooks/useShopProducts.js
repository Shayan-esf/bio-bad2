import { useState, useEffect, useCallback, useMemo } from 'react'
import { fetchShopProducts } from '../lib/shop-api.js'

export function useShopProducts(initialFilters = {}) {
  const [rawProducts, setRawProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    category: 'all',
    search: '',
    coachId: '',
    sort: 'popular',
    inStockOnly: false,
    minPrice: '',
    maxPrice: '',
    selectedTags: [],
    ...initialFilters
  })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchShopProducts({
        category: filters.category,
        search: filters.search,
        coachId: filters.coachId,
        sort: filters.sort
      })
      setRawProducts(data.products || [])
      setCategories(data.categories || [])
      setTags(data.tags || [])
    } catch (err) {
      setError(err?.message || 'خطا در بارگذاری محصولات')
    } finally {
      setLoading(false)
    }
  }, [filters.category, filters.search, filters.coachId, filters.sort])

  useEffect(() => {
    load()
  }, [load])

  // Apply client-side filters (inStock, price range, tags)
  const products = useMemo(() => {
    let list = rawProducts

    if (filters.inStockOnly) {
      list = list.filter(p => {
        const stock = Number(p.seller?.stock)
        return p.seller && p.seller.isAvailable !== false && Number.isFinite(stock) && stock > 0
      })
    }

    if (filters.minPrice !== '' && filters.minPrice != null) {
      const min = Number(filters.minPrice)
      if (Number.isFinite(min)) {
        list = list.filter(p => (Number(p.seller?.price) || 0) >= min)
      }
    }

    if (filters.maxPrice !== '' && filters.maxPrice != null) {
      const max = Number(filters.maxPrice)
      if (Number.isFinite(max)) {
        list = list.filter(p => (Number(p.seller?.price) || 0) <= max)
      }
    }

    if (Array.isArray(filters.selectedTags) && filters.selectedTags.length > 0) {
      list = list.filter(p => {
        const productTagIds = (p.tags || []).map(t => t?.id || t?.label)
        return filters.selectedTags.some(tagId => productTagIds.includes(tagId))
      })
    }

    return list
  }, [rawProducts, filters.inStockOnly, filters.minPrice, filters.maxPrice, filters.selectedTags])

  const setCategory = useCallback(category => {
    setFilters(prev => ({ ...prev, category }))
  }, [])

  const setSearch = useCallback(search => {
    setFilters(prev => ({ ...prev, search }))
  }, [])

  const setSort = useCallback(sort => {
    setFilters(prev => ({ ...prev, sort }))
  }, [])

  const applyFilters = useCallback(newFilters => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  return {
    products,
    categories,
    tags,
    loading,
    error,
    filters,
    setCategory,
    setSearch,
    setSort,
    applyFilters,
    refresh: load
  }
}
