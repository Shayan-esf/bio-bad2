import React, { useState, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { ArticleFormSheet } from '../ArticleFormSheet.jsx'

export function useArticlesDirectory() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  const loadArticles = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/articles')
      if (res?.articles) setArticles(res.articles)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری مقالات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadArticles()
  }, [])

  const handleSeedDefaults = async () => {
    if (!confirm('آیا مایلید تمام ۲۰ محتوای آموزشی استاندارد کاروسل‌های پایین صفحات مجدداً همگام‌سازی شوند؟')) return
    try {
      setSeeding(true)
      const res = await api('/api/admin/articles/seed-defaults', { method: 'POST' })
      if (res?.ok) {
        toast(`تعداد ${toPersianDigits(res.count || 0)} کارت آموزشی استاندارد با موفقیت بارگذاری شد ✅`)
        await loadArticles()
      }
    } catch (err) {
      toast(err.message || 'خطا در همگام‌سازی محتواها')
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
      toast('وضعیت محتوا با موفقیت بروز شد.')
      await loadArticles()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت')
    }
  }

  const deleteArticle = async (id, title) => {
    if (!confirm(`آیا از حذف کامل محتوای «${title}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/articles/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast('محتوا با موفقیت حذف شد.')
      await loadArticles()
    } catch (err) {
      toast(err.message || 'خطا در حذف محتوا')
    }
  }

  const openFormModal = (article = null, initialCategory = 'article') => {
    openSheet(close => (
      <ArticleFormSheet
        close={close}
        article={article}
        initialCategory={initialCategory}
        onSaved={loadArticles}
      />
    ))
  }

  return {
    articles,
    loading,
    seeding,
    handleSeedDefaults,
    toggleStatus,
    deleteArticle,
    openFormModal,
  }
}