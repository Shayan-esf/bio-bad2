import React, { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { InAppCardFormSheet } from '../InAppCardFormSheet.jsx'
import { INAPP_PAGES } from '@data/admin/inapp-pages.js'

export function useInAppCardsData() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [selectedPage, setSelectedPage] = useState('all') // all | readiness | sleep | nutrition | caffeine | hydration
  const [statusFilter, setStatusFilter] = useState('all') // all | published | draft
  const [searchQuery, setSearchQuery] = useState('')

  const loadArticles = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/articles')
      if (res?.articles) setArticles(res.articles)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری محتواها')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadArticles()
  }, [])

  const handleSeedDefaults = async () => {
    if (!confirm('آیا مایلید ۲۰ محتوای آموزشی استاندارد برنامه (شامل هر ۵ بخش بیومتریک) مجدداً بارگذاری و همگام شوند؟')) return
    try {
      setSeeding(true)
      const res = await api('/api/admin/articles/seed-defaults', { method: 'POST' })
      if (res?.ok) {
        toast(`تعداد ${toPersianDigits(res.count || 0)} محتوای استاندارد با موفقیت بارگذاری شد ✅`)
        await loadArticles()
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری پیش‌فرض‌ها')
    } finally {
      setSeeding(false)
    }
  }

  const toggleStatus = async (id, field, currentVal) => {
    try {
      await api('/api/admin/articles/status', {
        method: 'POST',
        body: JSON.stringify({ id, [field]: !currentVal }),
      })
      toast('وضعیت کارت در اپلیکیشن بروز شد ✅')
      await loadArticles()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت')
    }
  }

  const deleteCard = async (id, title) => {
    if (!confirm(`آیا از حذف کارت «${title}» از انتهای این صفحه اطمینان دارید؟`)) return
    try {
      await api('/api/admin/articles/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast('کارت آموزشی با موفقیت حذف شد.')
      await loadArticles()
    } catch (err) {
      toast(err.message || 'خطا در حذف کارت')
    }
  }

  const openFormModal = (card = null, pageOverride = null) => {
    const target = pageOverride || (card ? INAPP_PAGES.find(p => p.id === card.category) : null) || INAPP_PAGES[0]
    openSheet(close => (
      <InAppCardFormSheet
        close={close}
        card={card}
        targetPage={target}
        pages={INAPP_PAGES}
        onSaved={loadArticles}
      />
    ))
  }

  // Filter in-app articles (only those matching the 5 biometric pages)
  const inAppArticles = useMemo(() => {
    const pageIds = INAPP_PAGES.map(p => p.id)
    return articles.filter(a => pageIds.includes(a.category))
  }, [articles])

  // Apply search query and status filter
  const getFilteredPageArticles = pageId => {
    let list = inAppArticles.filter(a => a.category === pageId)
    if (statusFilter === 'published') list = list.filter(c => c.published)
    if (statusFilter === 'draft') list = list.filter(c => !c.published)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        c =>
          (c.title || '').toLowerCase().includes(q) ||
          (c.summary || '').toLowerCase().includes(q) ||
          (Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase().includes(q)))
      )
    }
    return list
  }

  // Total metrics
  const totalCards = inAppArticles.length
  const totalPublished = inAppArticles.filter(c => c.published).length
  const totalFeatured = inAppArticles.filter(c => c.featured).length

  // Pages to render
  const pagesToRender = useMemo(() => {
    if (selectedPage === 'all') return INAPP_PAGES
    return INAPP_PAGES.filter(p => p.id === selectedPage)
  }, [selectedPage])

  return {
    loading,
    seeding,
    selectedPage,
    setSelectedPage,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    handleSeedDefaults,
    toggleStatus,
    deleteCard,
    openFormModal,
    inAppArticles,
    getFilteredPageArticles,
    totalCards,
    totalPublished,
    totalFeatured,
    pagesToRender,
  }
}