import React, { useState, useEffect, useMemo } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export const INAPP_PAGES = [
  {
    id: 'readiness',
    title: 'آمادگی بدنی و ریکاوری',
    subtitle: 'کاروسل انتهای صفحه آمادگی روزانه (ReadinessBlogCard)',
    componentName: 'ReadinessBlogCard',
    route: '/today/readiness',
    icon: 'heart',
    color: '#059669',
    gradient: 'from-emerald-900 via-teal-950 to-slate-950',
    defaultEmojis: ['⚡', '🧠', '🔋'],
    sampleCat: 'سیستم خودمختار و HRV',
    desc: 'انتهای صفحه آمادگی روزانه، سنجش HRV، تونوس واگ و خستگی سیستم عصبی مرکزی (CNS)',
  },
  {
    id: 'sleep',
    title: 'خواب و بیوریتم شبانه‌روزی',
    subtitle: 'کاروسل انتهای صفحه ردیاب خواب (SleepBlogCard)',
    componentName: 'SleepBlogCard',
    route: '/today/sleep',
    icon: 'moon',
    color: '#6366f1',
    gradient: 'from-indigo-900 via-purple-950 to-slate-950',
    defaultEmojis: ['🌙', '🧠', '🧬'],
    sampleCat: 'هورمون و بازسازی',
    desc: 'انتهای صفحه خواب، مراحل خواب عمیق دلتا، ترشح هورمون رشد (GH) و بهداشت نور آبی',
  },
  {
    id: 'nutrition',
    title: 'تغذیه و مکمل‌های ورزشی',
    subtitle: 'کاروسل انتهای صفحه مدیریت تغذیه (NutritionBlogCard)',
    componentName: 'NutritionBlogCard',
    route: '/today/nutrition',
    icon: 'tag',
    color: '#f59e0b',
    gradient: 'from-amber-800 via-orange-950 to-slate-950',
    defaultEmojis: ['🥩', '⚡', '🍗'],
    sampleCat: 'هایپرتروفی و پروتئین',
    desc: 'انتهای صفحه تغذیه، سنتز پروتئین عضلانی (MPS)، آستانه لوسین و کراتین کیناز',
  },
  {
    id: 'caffeine',
    title: 'کافئین و هشیاری عصبی',
    subtitle: 'کاروسل انتهای صفحه مصرف کافئین (CaffeineBlogCard)',
    componentName: 'CaffeineBlogCard',
    route: '/today/caffeine',
    icon: 'cup',
    color: '#b45309',
    gradient: 'from-amber-900 via-stone-900 to-slate-950',
    defaultEmojis: ['☕', '🧠', '⚡'],
    sampleCat: 'داروشناسی ورزشی',
    desc: 'انتهای صفحه کافئین، مسدودسازی گیرنده‌های آدنوزین مغز و تایمینگ پری‌ورک‌اوت',
  },
  {
    id: 'hydration',
    title: 'آب‌رسانی و الکترولیت‌ها',
    subtitle: 'کاروسل انتهای صفحه ثبت آب و الکترولیت (HydrationBlogCard)',
    componentName: 'HydrationBlogCard',
    route: '/today/hydration',
    icon: 'water',
    color: '#0ea5e9',
    gradient: 'from-sky-800 via-blue-950 to-slate-950',
    defaultEmojis: ['💧', '📉', '🏋️'],
    sampleCat: 'الکترولیت و هیدراتاسیون',
    desc: 'انتهای صفحه هیدراتاسیون، تعادل سدیم-پتاسیم، پمپ عضلانی و حجم پلاسما',
  },
]

export default function AdminInAppCardsTab() {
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

  const renderCard = (c, page) => {
    const isVideo = c.type === 'video'
    const emojis = Array.isArray(c.emojis) && c.emojis.length > 0 ? c.emojis : page.defaultEmojis
    const gradient = c.gradient || page.gradient

    return (
      <div
        key={c.id}
        className={`rounded-2xl overflow-hidden bg-[var(--surface-1)] border transition-all flex flex-col justify-between shadow-2xs hover:shadow-md ${
          c.featured
            ? 'border-amber-500/40 ring-1 ring-amber-500/25'
            : 'border-black/7 dark:border-white/7'
        }`}
      >
        {/* Visual Banner Preview matching BlogCard */}
        <div className={`relative h-44 w-full bg-gradient-to-br ${gradient} flex items-center justify-center p-4 text-white overflow-hidden`}>
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:14px_14px]" />

          {/* Floating Emojis in background */}
          <div className="flex items-center gap-5 opacity-30 pointer-events-none">
            {emojis.map((emoji, i) => (
              <span key={i} className="text-3xl select-none">
                {emoji}
              </span>
            ))}
          </div>

          {/* Play Button if Video */}
          {isVideo && (
            <div className="relative z-10 w-12 h-12 rounded-full bg-white/90 text-emerald-900 flex items-center justify-center shadow-lg">
              <Icon name="play" size={22} className="mr-0.5" />
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-md text-[10.5px] font-black text-white border border-white/10 shadow-sm">
              {c.categoryTitleFa || page.sampleCat}
            </span>

            <div className="flex items-center gap-1">
              {c.featured && (
                <span className="px-2 py-0.8 rounded-md bg-amber-500 text-white text-[10px] font-black flex items-center gap-1 shadow-sm">
                  <Icon name="star" size={9} />
                  <span>ویژه</span>
                </span>
              )}
              <span className="px-2 py-0.8 rounded-md bg-black/40 backdrop-blur-md text-[10px] font-mono text-white/90">
                {c.duration || `${toPersianDigits(c.readTime || 4)} دقیقه`}
              </span>
            </div>
          </div>

          {/* Bottom Author */}
          <div className="absolute bottom-2 inset-x-2.5 flex items-center justify-between text-[11px] font-semibold text-white/95 drop-shadow-sm">
            <span className="truncate max-w-[70%]">
              {c.author?.name || 'تیم علمی بیوپاد'}
            </span>
            <span className="text-[10px] opacity-80">
              {isVideo ? 'ویدیو آموزشی' : 'مقاله کوتاه'}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <Icon name="bolt" size={10} />
              <span>نمایش در: {page.componentName} ({page.route})</span>
            </div>

            <h3 className="text-sm font-black text-[var(--label)] m-0 mb-1.5 leading-snug line-clamp-2">
              {c.title}
            </h3>
            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed line-clamp-2 font-medium">
              {c.summary}
            </p>
          </div>

          {/* Tags */}
          {Array.isArray(c.tags) && c.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap mt-3">
              {c.tags.slice(0, 3).map((t, idx) => (
                <span
                  key={idx}
                  className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] font-semibold text-[var(--label-3)] border border-black/4 dark:border-white/4"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Symmetrical Action Footer */}
        <div className="p-2.5 px-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)]/60 flex items-center justify-between gap-2">
          {/* Start (Right in RTL): Status & Star Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleStatus(c.id, 'published', c.published)}
              className={`inline-flex items-center gap-1 px-2 py-0.8 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                c.published
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
              }`}
              title={c.published ? 'مخفی کردن از صفحه اپ' : 'نمایش در کاروسل اپ'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${c.published ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{c.published ? 'فعال در اپ' : 'پیش‌نویس'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleStatus(c.id, 'featured', c.featured)}
              className={`p-1 rounded-lg transition-all cursor-pointer ${
                c.featured
                  ? 'text-amber-500 bg-amber-500/15 border border-amber-500/20'
                  : 'text-[var(--label-3)] hover:text-amber-500'
              }`}
              title={c.featured ? 'حذف از ویژه' : 'انتخاب به عنوان کارت اول ویژه'}
              aria-label="نشان ویژه"
            >
              <Icon name="star" size={13} />
            </button>
          </div>

          {/* Center: Views & Likes */}
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--label-3)] tabular-nums">
            <span className="flex items-center gap-1" title="بازدید">
              <Icon name="magnifier" size={11} />
              <span>{toPersianDigits(c.views || 0)}</span>
            </span>
            <span className="flex items-center gap-1" title="پسند">
              <Icon name="heart" size={11} />
              <span>{toPersianDigits(c.likes || 0)}</span>
            </span>
          </div>

          {/* End (Left in RTL): Edit & Delete */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => openFormModal(c, page)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[11px] font-bold text-[var(--label)] transition-all cursor-pointer shadow-2xs"
            >
              <Icon name="note" size={11} />
              <span>ویرایش</span>
            </button>

            <button
              type="button"
              onClick={() => deleteCard(c.id, c.title)}
              className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
              title="حذف کارت"
              aria-label="حذف کارت"
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 text-start pb-10">
      {/* 1. Top Atmospheric Banner & Actions */}
      <section className="rounded-3xl p-5 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-emerald-500/20 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Icon name="heart" size={16} />
              </span>
              <h2 className="text-lg font-black text-[var(--label)] m-0">
                مدیریت کاروسل و آموزش‌های پایین صفحات (In-App Educational CMS)
              </h2>
            </div>
            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed max-w-2xl">
              محتواها مستقیماً به کامپوننت‌های کاروسل انتهای هر صفحه متصل هستند و بر اساس دسته‌بندی صفحات تفکیک شده‌اند.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={seeding}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label)] border border-black/8 dark:border-white/8 transition-all cursor-pointer disabled:opacity-50"
              title="بارگذاری و بازیابی ۲۰ کارت استاندارد برنامه"
            >
              <Icon name="reset" size={13} className={seeding ? 'animate-spin' : ''} />
              <span>{seeding ? 'درحال همگام‌سازی...' : 'همگام‌سازی ۲۰ محتوای پایه'}</span>
            </button>

            <button
              type="button"
              onClick={() => openFormModal(null, selectedPage !== 'all' ? pagesToRender[0] : INAPP_PAGES[0])}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Icon name="plus" size={14} />
              <span>+ افزودن آموزش جدید</span>
            </button>
          </div>
        </div>

        {/* 2. Destination Pages Selector Pills (گروه‌بندی صفحات) */}
        <div className="pt-4 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedPage('all')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              selectedPage === 'all'
                ? 'bg-emerald-600 text-white shadow-md font-black scale-102'
                : 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
            }`}
          >
            <Icon name="grid" size={13} />
            <span>همه صفحات (گروه‌بندی شده)</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-md tabular-nums ${
                selectedPage === 'all' ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
              }`}
            >
              {toPersianDigits(totalCards)}
            </span>
          </button>

          {INAPP_PAGES.map(page => {
            const active = selectedPage === page.id
            const count = inAppArticles.filter(a => a.category === page.id).length
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => setSelectedPage(page.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-md font-black scale-102'
                    : 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
                }`}
              >
                <Icon name={page.icon} size={13} />
                <span>{page.title}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'
                  }`}
                >
                  {toPersianDigits(count)}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Global Filters Bar (Search & Status) */}
      <section className="rounded-2xl p-3 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 shadow-2xs flex items-center justify-between gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px] relative">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="جستجو در عنوان، خلاصه و تگ‌های آموزش‌های درون‌برنامه‌ای..."
            className="w-full ps-8 pe-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/5 dark:border-white/5 outline-none placeholder:text-[var(--label-3)]"
          />
          <span className="absolute start-2.5 top-2 text-[var(--label-3)]">
            <Icon name="magnifier" size={13} />
          </span>
        </div>

        {/* Status Toggle (All / Published / Draft) */}
        <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
          {[
            { id: 'all', label: `همه (${toPersianDigits(totalCards)})` },
            { id: 'published', label: `فعال در اپ (${toPersianDigits(totalPublished)})` },
            { id: 'draft', label: `پیش‌نویس (${toPersianDigits(totalCards - totalPublished)})` },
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

      {/* 4. Page-Grouped Content Sections */}
      {loading ? (
        <div className="py-16 text-center text-xs text-[var(--label-3)] font-semibold">
          درحال بارگذاری آموزش‌های متصل به صفحات اپلیکیشن...
        </div>
      ) : (
        <div className="space-y-8">
          {pagesToRender.map(page => {
            const pageArticles = getFilteredPageArticles(page.id)
            const activeCount = pageArticles.filter(a => a.published).length

            return (
              <section
                key={page.id}
                className="rounded-3xl p-4 sm:p-5 bg-[var(--surface-1)] border border-black/7 dark:border-white/7 shadow-2xs space-y-4"
              >
                {/* Section Header with Destination Details */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm shadow-xs"
                      style={{ backgroundColor: page.color }}
                    >
                      <Icon name={page.icon} size={16} />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                          {page.title}
                        </h3>
                        {/* Target Component Pill */}
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/20">
                          {page.componentName}
                        </span>
                        {/* Route Pill */}
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                          {page.route}
                        </span>
                        {/* Active Count Pill */}
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                          {toPersianDigits(activeCount)} فعال در اپ
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                        {page.desc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openFormModal(null, page)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-500/25 transition-all cursor-pointer"
                  >
                    <Icon name="plus" size={12} />
                    <span>+ افزودن به این صفحه</span>
                  </button>
                </div>

                {/* Section Content: Cards Grid or Clean Empty State */}
                {pageArticles.length === 0 ? (
                  <div className="py-10 px-4 text-center rounded-2xl bg-[var(--surface-2)]/40 border border-dashed border-black/10 dark:border-white/10">
                    <p className="text-xs text-[var(--label-3)] mb-2 font-medium">
                      هیچ آموزش فعالی برای کاروسل «{page.title}» پیدا نشد.
                    </p>
                    <button
                      type="button"
                      onClick={() => openFormModal(null, page)}
                      className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                    >
                      + افزودن اولین آموزش به کاروسل «{page.title}»
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {pageArticles.map(c => renderCard(c, page))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** Form Sheet Modal specifically optimized for In-App Educational Cards */
function InAppCardFormSheet({ close, card = null, targetPage, onSaved }) {
  const toast = useUI(s => s.toast)
  const [selectedPageId, setSelectedPageId] = useState(card?.category || targetPage?.id || 'readiness')
  const [title, setTitle] = useState(card?.title || '')
  const [categoryTitleFa, setCategoryTitleFa] = useState(card?.categoryTitleFa || targetPage?.sampleCat || '')
  const [type, setType] = useState(card?.type || 'video') // video | article | guide | tip
  const [duration, setDuration] = useState(card?.duration || '۰۳:۳۰')
  const [readTime, setReadTime] = useState(card?.readTime || 4)
  const [authorName, setAuthorName] = useState(card?.author?.name || 'دکتر هومن شریفی')
  const [authorRole, setAuthorRole] = useState(card?.author?.role || 'متخصص فیزیولوژی ورزشی')
  const [emojisStr, setEmojisStr] = useState((card?.emojis || targetPage?.defaultEmojis || ['⚡', '🧠', '🔋']).join(' '))
  const [summary, setSummary] = useState(card?.summary || '')
  const [content, setContent] = useState(card?.content || '')
  const [tagsStr, setTagsStr] = useState((card?.tags || []).join('، '))
  const [published, setPublished] = useState(card ? card.published : true)
  const [featured, setFeatured] = useState(card ? !!card.featured : false)
  const [submitting, setSubmitting] = useState(false)

  const activePage = useMemo(() => {
    return INAPP_PAGES.find(p => p.id === selectedPageId) || INAPP_PAGES[0]
  }, [selectedPageId])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!title.trim()) return toast('عنوان آموزش الزامی است.')

    try {
      setSubmitting(true)
      const tags = tagsStr.split(/[,،]/).map(t => t.trim()).filter(Boolean)
      const emojis = emojisStr.split(/\s+/).map(e => e.trim()).filter(Boolean)

      await api('/api/admin/articles/save', {
        method: 'POST',
        body: JSON.stringify({
          id: card?.id,
          title: title.trim(),
          category: activePage.id,
          categoryTitleFa: categoryTitleFa.trim() || activePage.sampleCat,
          type,
          duration: duration.trim(),
          readTime: Number(readTime) || 4,
          author: { name: authorName.trim(), role: authorRole.trim() },
          emojis: emojis.length > 0 ? emojis : activePage.defaultEmojis,
          gradient: card?.gradient || activePage.gradient,
          summary: summary.trim(),
          content: content.trim(),
          tags,
          published,
          featured,
        }),
      })
      toast(card ? 'کارت آموزشی با موفقیت بروزرسانی شد ✅' : 'کارت آموزشی جدید به کاروسل اضافه شد ✅')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت کارت')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-2 sm:p-3 text-start max-h-[82vh] overflow-y-auto">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/5 dark:border-white/5">
        <div>
          <h3 className="text-base font-black text-[var(--label)] m-0">
            {card ? 'ویرایش کارت آموزشی' : `افزودن آموزش به انتهای صفحه «${activePage.title}»`}
          </h3>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">
            کامپوننت هدف: {activePage.componentName} ({activePage.route})
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Destination Page Selector */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            صفحه هدف اپلیکیشن (محل نمایش کارت در کاروسل)
          </label>
          <select
            value={selectedPageId}
            onChange={e => {
              setSelectedPageId(e.target.value)
              const newP = INAPP_PAGES.find(p => p.id === e.target.value)
              if (newP && !categoryTitleFa) setCategoryTitleFa(newP.sampleCat)
            }}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
          >
            {INAPP_PAGES.map(p => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.componentName} - {p.route})
              </option>
            ))}
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            عنوان کارت آموزشی
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="مثال: تغییرپذیری ضربان قلب (HRV): قطب‌نمای دقیق سیستم عصبی"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none focus:border-emerald-500"
          />
        </div>

        {/* Category Label Chip & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              برچسب بالای کارت (Category Pill)
            </label>
            <input
              type="text"
              value={categoryTitleFa}
              onChange={e => setCategoryTitleFa(e.target.value)}
              placeholder="مثال: سیستم خودمختار و HRV"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نوع رسانه و فرمت
            </label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
            >
              <option value="video">ویدیو آموزشی (با دکمه پلی در کاور)</option>
              <option value="article">مقاله متنی تحلیلی</option>
              <option value="guide">راهنما و پروتکل گام‌به‌گام</option>
              <option value="tip">نکته کوتاه و کلیدی</option>
            </select>
          </div>
        </div>

        {/* Duration & Emojis */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              مدت زمان یا مطالعه (نمایش روی کاور)
            </label>
            <input
              type="text"
              value={duration}
              onChange={e => setDuration(e.target.value)}
              placeholder="مثال: ۰۴:۱۰ یا ۳ دقیقه مطالعه"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              ایموجی‌های شناور پس‌زمینه (با فاصله)
            </label>
            <input
              type="text"
              value={emojisStr}
              onChange={e => setEmojisStr(e.target.value)}
              placeholder="⚡ 🧠 🔋"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
            />
          </div>
        </div>

        {/* Author Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نام متخصص یا مربی
            </label>
            <input
              type="text"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="مثال: دکتر هومن شریفی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              سمت علمی
            </label>
            <input
              type="text"
              value={authorRole}
              onChange={e => setAuthorRole(e.target.value)}
              placeholder="مثال: متخصص قلب و فیزیولوژی ورزشی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none"
            />
          </div>
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            خلاصه کارت (نمایش در کاروسل)
          </label>
          <textarea
            rows="2"
            value={summary}
            onChange={e => setSummary(e.target.value)}
            placeholder="توضیح کوتاه و جذاب برای خواننده..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Full Content */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            متن تفصیلی آموزش (نمایش در حالت مطالعه وبلاگی)
          </label>
          <textarea
            rows="5"
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="محتوای علمی، پروتکل اجرایی و توصیه‌ها..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            برچسب‌ها (با کاما یا ویرگول جدا کنید)
          </label>
          <input
            type="text"
            value={tagsStr}
            onChange={e => setTagsStr(e.target.value)}
            placeholder="HRV، عصب_واگ، سمپاتیک"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none"
          />
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
            <input
              type="checkbox"
              checked={published}
              onChange={e => setPublished(e.target.checked)}
              className="accent-emerald-600 rounded"
            />
            <span>فعال و قابل نمایش در کاروسل اپلیکیشن</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-600 dark:text-amber-400">
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span>کارت ویژه (اولین اسلاید کاروسل)</span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'درحال ثبت...' : card ? 'ذخیره تغییرات کارت' : 'انتشار کارت در اپلیکیشن'}
          </button>
          <button
            type="button"
            onClick={close}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-xs transition-all cursor-pointer"
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
