import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { INAPP_PAGES, CATEGORY_MAP } from '@data/admin/articles-meta.js'
import { ArticleFormSheet } from './ArticleFormSheet.jsx'
import InAppArticleCard from './InAppArticleCard.jsx'
import CmsArticleCard from './CmsArticleCard.jsx'

export { INAPP_PAGES, CATEGORY_MAP }

export default function AdminArticlesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  // Sub-tabs: 'cms' (مقالات و پادکست‌ها) | 'in_app' (آموزش‌های پایین صفحات) | 'all' (همه)
  const [viewMode, setViewMode] = useState('cms')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [inAppPageFilter, setInAppPageFilter] = useState('all') // all | readiness | sleep | nutrition | caffeine | hydration
  const [statusFilter, setStatusFilter] = useState('all') // all | published | draft
  const [search, setSearch] = useState('')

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

  return (
    <div className="space-y-5 text-start pb-10">
      {/* 1. Header Banner & Global KPI Summary */}
      <section className="rounded-3xl p-5 bg-gradient-to-br from-indigo-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-black/8 dark:border-white/8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                <Icon name="note" size={16} />
              </span>
              <h2 className="text-lg font-black text-[var(--label)] m-0">
                مرکز محتوا و پایگاه دانش (CMS)
              </h2>
            </div>
            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed max-w-2xl">
              انتشار مقالات علمی، پادکست‌های صوتی و کاروسل‌های آموزشی انتهای صفحات فیزیولوژیک (آمادگی، خواب، تغذیه، کافئین و هیدراتاسیون).
            </p>
          </div>

          <button
            type="button"
            onClick={() => openFormModal(null, viewMode === 'in_app' ? (inAppPageFilter !== 'all' ? inAppPageFilter : 'readiness') : 'article')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-bold text-xs shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Icon name="plus" size={14} />
            <span>{viewMode === 'in_app' ? 'افزودن آموزش جدید به صفحه' : 'انتشار محتوای جدید'}</span>
          </button>
        </div>

        {/* KPI Tiles Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4">
          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
            <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">کل محتواها</span>
            <span className="text-base font-black text-[var(--label)] tabular-nums">
              {toPersianDigits(articles.length)}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
            <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">مقالات و پادکست‌ها</span>
            <span className="text-base font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
              {toPersianDigits(cmsCount)}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
            <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">آموزش‌های پایین صفحات</span>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
              {toPersianDigits(inAppCount)}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
            <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">مجموع بازدیدها</span>
            <span className="text-base font-black text-sky-600 dark:text-sky-400 tabular-nums">
              {toPersianDigits(totalViews)}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Main View Mode Switcher (Sub-Tabs) */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center p-1 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
          <button
            type="button"
            onClick={() => setViewMode('cms')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'cms'
                ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="note" size={13} />
            <span>مقالات و پادکست‌های جامع</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 tabular-nums">
              {toPersianDigits(cmsCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('in_app')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'in_app'
                ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="heart" size={13} className="text-emerald-500" />
            <span>آموزش‌های پایین صفحات (In-App)</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 tabular-nums">
              {toPersianDigits(inAppCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'all'
                ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>همه</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 tabular-nums">
              {toPersianDigits(articles.length)}
            </span>
          </button>
        </div>

        {/* Quick Add Button in sub-tab context */}
        {viewMode === 'in_app' && (
          <span className="text-xs text-[var(--label-3)] font-semibold hidden md:inline-block">
            مدیریت محتوای کاروسل کارت‌های ReadinessBlogCard و سایر صفحات
          </span>
        )}
      </div>

      {/* 3. In-App Specific Destination Filter Strip (When on in_app view) */}
      {viewMode === 'in_app' && (
        <section className="p-3.5 rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/20 text-start">
          <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800 dark:text-emerald-300">
              <Icon name="shield" size={14} />
              <span>فیلتر و مشاهده آموزش‌های کاروسل بر اساس صفحات هدف:</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleSeedDefaults}
                disabled={seeding}
                className="flex items-center gap-1 text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-2)] px-2.5 py-1 rounded-lg border border-black/8 dark:border-white/8 cursor-pointer disabled:opacity-50"
                title="بارگذاری و بازیابی ۲۰ محتوای آموزشی استاندارد"
              >
                <Icon name="reset" size={11} className={seeding ? 'animate-spin' : ''} />
                <span>{seeding ? 'در حال همگام‌سازی...' : 'همگام‌سازی ۲۰ آموزش پیش‌فرض'}</span>
              </button>
              <button
                type="button"
                onClick={() => openFormModal(null, inAppPageFilter !== 'all' ? inAppPageFilter : 'readiness')}
                className="text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded-lg flex items-center gap-1 cursor-pointer shadow-xs active:scale-95 transition-all"
              >
                <Icon name="plus" size={11} />
                <span>افزودن آموزش برای {inAppPageFilter !== 'all' ? CATEGORY_MAP[inAppPageFilter]?.label : 'صفحه ریکاوری'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'all', label: 'همه صفحات' },
              { id: 'readiness', label: 'آمادگی و ریکاوری (ReadinessBlogCard)', icon: 'heart', color: '#059669' },
              { id: 'sleep', label: 'خواب و بیوریتم (SleepBlogCard)', icon: 'moon', color: '#6366f1' },
              { id: 'nutrition', label: 'تغذیه ورزشی (NutritionBlogCard)', icon: 'tag', color: '#f59e0b' },
              { id: 'caffeine', label: 'کافئین و هشیاری (CaffeineBlogCard)', icon: 'cup', color: '#b45309' },
              { id: 'hydration', label: 'آب‌رسانی و الکترولیت (HydrationBlogCard)', icon: 'water', color: '#0ea5e9' },
            ].map(p => {
              const active = inAppPageFilter === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setInAppPageFilter(p.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-[var(--surface-1)] hover:bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
                  }`}
                >
                  {p.icon && <Icon name={p.icon} size={11} />}
                  <span>{p.label}</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* 4. Search and Filters Bar */}
      <section className="rounded-2xl p-3 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 shadow-2xs flex items-center justify-between gap-3 flex-wrap">
        {/* Search Input */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px] px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] border border-black/4 dark:border-white/4">
          <Icon name="magnifier" size={14} className="text-[var(--label-3)] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی عنوان، مربی، برچسب..."
            className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-[var(--label-3)] hover:text-[var(--label)] text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Chips (in CMS or All view) */}
        {viewMode !== 'in_app' && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-black'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              همه دسته‌ها
            </button>

            {Object.entries(CATEGORY_MAP)
              .filter(([_, info]) => viewMode === 'all' || info.group === 'cms')
              .map(([key, info]) => {
                const active = categoryFilter === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategoryFilter(key)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-black'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    <Icon name={info.icon} size={11} style={{ color: active ? 'inherit' : info.color }} />
                    <span>{info.label}</span>
                  </button>
                )
              })}
          </div>
        )}

        {/* Status Filter Toggle */}
        <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
          {[
            { id: 'all', label: 'همه' },
            { id: 'published', label: 'منتشر شده' },
            { id: 'draft', label: 'پیش‌نویس' },
          ].map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                statusFilter === s.id
                  ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-2xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* 5. Articles & Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-xs text-[var(--label-3)] font-semibold">
          درحال بارگذاری پایگاه دانش و محتوا...
        </div>
      ) : filteredArticles.length === 0 ? (
        <section className="rounded-3xl p-12 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-3">
            <Icon name="note" size={22} />
          </div>
          <h4 className="text-sm font-black text-[var(--label)] mb-1">
            هیچ مطلبی با این فیلترها یافت نشد
          </h4>
          <p className="text-xs text-[var(--label-2)] mb-4 max-w-sm mx-auto leading-relaxed">
            می‌توانید با کلیک بر روی دکمه زیر، اولین محتوا یا آموزش را برای این بخش ایجاد و منتشر کنید.
          </p>
          <button
            type="button"
            onClick={() => openFormModal(null, viewMode === 'in_app' ? (inAppPageFilter !== 'all' ? inAppPageFilter : 'readiness') : 'article')}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-2xs hover:bg-indigo-700 active:scale-95 transition-all cursor-pointer"
          >
            + ایجاد اولین محتوا
          </button>
        </section>
      ) : viewMode === 'in_app' ? (
        /* ================= IN-APP CARDS GROUPED BY TARGET PAGES ================= */
        <div className="space-y-6">
          {INAPP_PAGES.map(page => {
            if (inAppPageFilter !== 'all' && inAppPageFilter !== page.id) return null
            const pageArticles = filteredArticles.filter(a => a.category === page.id)

            return (
              <section
                key={page.id}
                className="rounded-3xl p-4 sm:p-5 bg-[var(--surface-1)] border border-black/8 dark:border-white/8 space-y-4 shadow-2xs"
              >
                {/* Page Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-start sm:items-center gap-3">
                    <span
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: page.color }}
                    >
                      <Icon name={page.icon} size={18} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                          آموزش‌های انتهای صفحه «{page.title}»
                        </h3>
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5 font-bold">
                          {page.componentName}
                        </span>
                        <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold">
                          {page.route}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--label-3)] m-0 mt-1 font-medium">
                        {page.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <span className="text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] px-2.5 py-1 rounded-xl tabular-nums border border-black/5 dark:border-white/5">
                      {toPersianDigits(pageArticles.length)} محتوای آموزشی
                    </span>
                    <button
                      type="button"
                      onClick={() => openFormModal(null, page.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
                    >
                      <Icon name="plus" size={13} />
                      <span>افزودن آموزش</span>
                    </button>
                  </div>
                </div>

                {/* Cards for this Page */}
                {pageArticles.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[var(--surface-2)]/40 border border-dashed border-black/10 dark:border-white/10 text-center">
                    <p className="text-xs text-[var(--label-3)] m-0 mb-2 font-medium">
                      هیچ محتوای آموزشی با فیلترهای فعلی برای کاروسل این صفحه وجود ندارد.
                    </p>
                    <button
                      type="button"
                      onClick={() => openFormModal(null, page.id)}
                      className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                    >
                      + افزودن اولین آموزش به کاروسل «{page.title}»
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {pageArticles.map(a => (
                      <InAppArticleCard
                        key={a.id}
                        a={a}
                        page={page}
                        toggleStatus={toggleStatus}
                        openFormModal={openFormModal}
                        deleteArticle={deleteArticle}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      ) : (
        /* ================= CMS STANDARD GRID ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredArticles.map(a => (
            <CmsArticleCard
              key={a.id}
              a={a}
              toggleStatus={toggleStatus}
              openFormModal={openFormModal}
              deleteArticle={deleteArticle}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** Form Sheet Modal for Creating or Editing Articles and Educational In-App Cards */

