import { useState, useMemo } from 'react'

export function useArticlesFilters(articles) {
  // Sub-tabs: 'cms' (مقالات و پادکست‌ها) | 'in_app' (آموزش‌های پایین صفحات) | 'all' (همه)
  const [viewMode, setViewMode] = useState('cms')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [inAppPageFilter, setInAppPageFilter] = useState('all') // all | readiness | sleep | nutrition | caffeine | hydration
  const [statusFilter, setStatusFilter] = useState('all') // all | published | draft
  const [search, setSearch] = useState('')

  // Statistics
  const totalViews = useMemo(() => articles.reduce((acc, a) => acc + (a.views || 0), 0), [articles])
  const cmsCount = useMemo(() => articles.filter(a => ['article', 'podcast', 'workout_guide'].includes(a.category)).length, [articles])
  const inAppCount = useMemo(() => articles.filter(a => ['readiness', 'sleep', 'nutrition', 'caffeine', 'hydration'].includes(a.category)).length, [articles])

  // Filtering
  const filteredArticles = useMemo(() => {
    return articles.filter(a => {
      // Sub-tab view filtering
      const isCms = ['article', 'podcast', 'workout_guide'].includes(a.category)
      const isInApp = ['readiness', 'sleep', 'nutrition', 'caffeine', 'hydration'].includes(a.category)

      if (viewMode === 'cms' && !isCms) return false
      if (viewMode === 'in_app' && !isInApp) return false

      // Category / Page filter
      if (viewMode === 'in_app') {
        if (inAppPageFilter !== 'all' && a.category !== inAppPageFilter) return false
      } else {
        if (categoryFilter !== 'all' && a.category !== categoryFilter) return false
      }

      // Status filter
      if (statusFilter === 'published' && !a.published) return false
      if (statusFilter === 'draft' && a.published) return false

      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase()
        const matchTitle = a.title?.toLowerCase().includes(q)
        const matchAuthor = a.author?.name?.toLowerCase().includes(q)
        const matchTags = Array.isArray(a.tags) && a.tags.some(t => t.toLowerCase().includes(q))
        if (!matchTitle && !matchAuthor && !matchTags) return false
      }

      return true
    })
  }, [articles, viewMode, categoryFilter, inAppPageFilter, statusFilter, search])

  return {
    viewMode,
    setViewMode,
    categoryFilter,
    setCategoryFilter,
    inAppPageFilter,
    setInAppPageFilter,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    totalViews,
    cmsCount,
    inAppCount,
    filteredArticles,
  }
}