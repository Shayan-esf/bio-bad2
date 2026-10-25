import React, { useState, useEffect, useMemo } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export const INAPP_PAGES = [
  {
    id: 'readiness',
    title: 'آمادگی بدنی و ریکاوری',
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
    title: 'تغذیه، پروتئین و مکمل‌ها',
    componentName: 'NutritionBlogCard',
    route: '/today/nutrition',
    icon: 'tag',
    color: '#f59e0b',
    gradient: 'from-amber-800 via-orange-950 to-slate-950',
    defaultEmojis: ['🥩', '⚡', '🍗'],
    sampleCat: 'هایپرتروفی و پروتئین',
    desc: 'انتهای صفحه تغذیه، آستانه لوسین، سنتز پروتئین عضلانی (MPS) و اشباع کراتین',
  },
  {
    id: 'caffeine',
    title: 'کافئین، تمرکز و هشیاری',
    componentName: 'CaffeineBlogCard',
    route: '/today/caffeine',
    icon: 'cup',
    color: '#b45309',
    gradient: 'from-amber-900 via-stone-900 to-slate-950',
    defaultEmojis: ['☕', '🧠', '⚡'],
    sampleCat: 'داروشناسی ورزشی',
    desc: 'انتهای صفحه مصرف کافئین، گیرنده‌های آدنوزین، زمان‌بندی قبل تمرین و نیمه‌عمر خواب',
  },
  {
    id: 'hydration',
    title: 'آب‌رسانی، الکترولیت و پمپ',
    componentName: 'HydrationBlogCard',
    route: '/today/hydration',
    icon: 'water',
    color: '#0ea5e9',
    gradient: 'from-sky-800 via-blue-950 to-slate-950',
    defaultEmojis: ['💧', '📉', '🏋️'],
    sampleCat: 'الکترولیت و هیدراتاسیون',
    desc: 'انتهای صفحه ثبت آب و سدیم، اسمز سلولی، پیشگیری از افت توان عضلانی و کرامپ',
  },
]

export const CATEGORY_MAP = {
  article: {
    label: 'مقاله علمی',
    color: '#0284c7',
    icon: 'note',
    bg: 'rgba(2, 132, 199, 0.12)',
    group: 'cms',
    placement: 'وبلاگ و مقالات عمومی',
  },
  podcast: {
    label: 'پادکست صوتی',
    color: '#8b5cf6',
    icon: 'play',
    bg: 'rgba(139, 92, 246, 0.12)',
    group: 'cms',
    placement: 'پادکست‌های صوتی بیوپاد',
  },
  workout_guide: {
    label: 'راهنمای تمرین',
    color: '#10b981',
    icon: 'dumbbell',
    bg: 'rgba(16, 185, 129, 0.12)',
    group: 'cms',
    placement: 'راهنماهای تخصصی حرکات',
  },
  readiness: {
    label: 'آمادگی و ریکاوری',
    color: '#059669',
    icon: 'heart',
    bg: 'rgba(5, 150, 105, 0.12)',
    group: 'in_app',
    placement: 'پایین صفحه آمادگی (ReadinessBlogCard)',
    badge: '⚡ HRV و CNS',
  },
  sleep: {
    label: 'خواب و بیوریتم',
    color: '#6366f1',
    icon: 'moon',
    bg: 'rgba(99, 102, 241, 0.12)',
    group: 'in_app',
    placement: 'پایین صفحه خواب (SleepBlogCard)',
    badge: '🌙 ریتم شبانه‌روزی',
  },
  nutrition: {
    label: 'تغذیه ورزشی',
    color: '#f59e0b',
    icon: 'tag',
    bg: 'rgba(245, 158, 11, 0.12)',
    group: 'in_app',
    placement: 'پایین صفحه تغذیه (NutritionBlogCard)',
    badge: '🥩 پروتئین و تغذیه',
  },
  caffeine: {
    label: 'کافئین و هشیاری',
    color: '#b45309',
    icon: 'cup',
    bg: 'rgba(180, 83, 9, 0.12)',
    group: 'in_app',
    placement: 'پایین صفحه کافئین (CaffeineBlogCard)',
    badge: '☕ پنجره مصرف کافئین',
  },
  hydration: {
    label: 'آب‌رسانی و الکترولیت',
    color: '#0ea5e9',
    icon: 'water',
    bg: 'rgba(14, 165, 233, 0.12)',
    group: 'in_app',
    placement: 'پایین صفحه هیدراتاسیون (HydrationBlogCard)',
    badge: '💧 سدیم و هیدراتاسیون',
  },
}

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

  const renderInAppCard = (a, page) => {
    const isVideo = a.type === 'video'
    const emojis = Array.isArray(a.emojis) && a.emojis.length > 0 ? a.emojis : page.defaultEmojis
    const gradient = a.gradient || page.gradient
    const durationLabel = a.duration || `${toPersianDigits(a.readTime || 3)} دقیقه مطالعه`

    return (
      <div
        key={a.id}
        className={`rounded-2xl overflow-hidden bg-[var(--surface-1)] border transition-all flex flex-col justify-between shadow-2xs hover:shadow-md ${
          a.featured
            ? 'border-amber-500/40 ring-1 ring-amber-500/25'
            : 'border-black/7 dark:border-white/7'
        }`}
      >
        {/* Luxury BlogCard-Matched Visual Preview */}
        <div className={`relative h-44 w-full bg-gradient-to-br ${gradient} flex items-center justify-center p-4 text-white overflow-hidden select-none`}>
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:14px_14px]" />

          {/* Floating Emojis */}
          <div className="flex items-center gap-5 opacity-30 pointer-events-none">
            {emojis.map((emoji, i) => (
              <span key={i} className="text-3xl select-none">{emoji}</span>
            ))}
          </div>

          {/* Video Play Overlay */}
          {isVideo && (
            <div className="relative z-10 w-12 h-12 rounded-full bg-white/95 text-emerald-950 flex items-center justify-center shadow-lg">
              <Icon name="play" size={20} className="mr-0.5" />
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md text-[10.5px] font-black text-white border border-white/10 shadow-sm">
              {a.categoryTitleFa || page.sampleCat}
            </span>

            <div className="flex items-center gap-1.5">
              {a.featured && (
                <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-white text-[10px] font-black flex items-center gap-1 shadow-sm">
                  <Icon name="star" size={10} />
                  <span>ویژه</span>
                </span>
              )}
              <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-sm text-white text-[9.5px] font-bold">
                {isVideo ? 'ویدیو آموزشی' : 'مقاله تخصصی'}
              </span>
            </div>
          </div>

          {/* Cover Bottom: Author & Duration */}
          <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-white text-xs font-semibold">
            <span className="truncate max-w-[65%] drop-shadow-sm font-bold">
              {a.author?.name || 'تیم علمی بیوپاد'}
            </span>
            <span className="text-[11px] drop-shadow-sm text-white/90 tabular-nums font-bold">
              {durationLabel}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
              <Icon name="bolt" size={10} />
              <span>کاروسل صفحه: {page.componentName}</span>
            </div>

            <h4 className="text-sm sm:text-[14.5px] font-black text-[var(--label)] m-0 mb-1.5 leading-snug line-clamp-2">
              {a.title}
            </h4>

            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed line-clamp-2 font-medium">
              {a.summary}
            </p>
          </div>

          {/* Tags */}
          {Array.isArray(a.tags) && a.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap mt-3">
              {a.tags.slice(0, 3).map((t, idx) => (
                <span
                  key={idx}
                  className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] font-semibold text-[var(--label-3)]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Symmetrical 3-Zone Action Footer */}
        <div className="p-2.5 px-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)]/60 flex items-center justify-between gap-2">
          {/* Start (Right in RTL): Status & Featured Star */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'published', a.published)}
              className={`inline-flex items-center gap-1 px-2 py-0.8 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                a.published
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
              }`}
              title={a.published ? 'مخفی کردن از کاروسل اپ' : 'انتشار در کاروسل اپ'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${a.published ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{a.published ? 'فعال در اپ' : 'پیش‌نویس'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'featured', a.featured)}
              className={`p-1 rounded-lg transition-all cursor-pointer ${
                a.featured
                  ? 'text-amber-500 bg-amber-500/15 border border-amber-500/20'
                  : 'text-[var(--label-3)] hover:text-amber-500'
              }`}
              title={a.featured ? 'حذف از ویژه' : 'انتخاب به عنوان کارت اول ویژه'}
              aria-label="نشان ویژه"
            >
              <Icon name="star" size={13} />
            </button>
          </div>

          {/* Center: Views & Likes */}
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--label-3)] tabular-nums">
            <span className="flex items-center gap-1" title="بازدید">
              <Icon name="magnifier" size={11} />
              <span>{toPersianDigits(a.views || 0)}</span>
            </span>
            <span className="flex items-center gap-1" title="پسند">
              <Icon name="heart" size={11} />
              <span>{toPersianDigits(a.likes || 0)}</span>
            </span>
          </div>

          {/* End (Left in RTL): Edit & Delete */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => openFormModal(a, a.category)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[11px] font-bold text-[var(--label)] transition-all cursor-pointer shadow-2xs"
            >
              <Icon name="note" size={11} />
              <span>ویرایش</span>
            </button>

            <button
              type="button"
              onClick={() => deleteArticle(a.id, a.title)}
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

  const renderCmsCard = a => {
    const catInfo = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
    const isPodcast = a.category === 'podcast'
    const durationLabel = isPodcast
      ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`)
      : `${toPersianDigits(a.readTime)} دقیقه مطالعه`

    return (
      <div
        key={a.id}
        className={`rounded-2xl overflow-hidden bg-[var(--surface-1)] border transition-all flex flex-col justify-between shadow-2xs hover:shadow-md ${
          a.featured
            ? 'border-amber-500/40 ring-1 ring-amber-500/25'
            : 'border-black/7 dark:border-white/7'
        }`}
      >
        {/* 1. Card Media Cover */}
        <div className="relative h-44 w-full bg-[var(--surface-2)] overflow-hidden">
          <img
            src={a.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'}
            alt={a.title}
            className="w-full h-full object-cover select-none pointer-events-none"
            onError={e => {
              e.target.style.display = 'none'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

          {/* Top Badges */}
          <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-lg backdrop-blur-md text-[10.5px] font-black flex items-center gap-1.5 shadow-sm border border-white/15"
              style={{
                backgroundColor: 'rgba(0,0,0,0.65)',
                color: catInfo.color,
              }}
            >
              <Icon name={catInfo.icon} size={11} />
              <span>{catInfo.label}</span>
            </span>

            {a.featured && (
              <span className="px-2 py-1 rounded-lg bg-amber-500 text-white text-[10.5px] font-black flex items-center gap-1 shadow-sm">
                <Icon name="star" size={10} />
                <span>ویژه</span>
              </span>
            )}
          </div>

          {/* Cover Bottom: Author & Duration */}
          <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-white text-xs font-semibold">
            <span className="truncate max-w-[65%] drop-shadow-sm font-bold">
              {a.author?.name || 'تیم علمی بیوپاد'}
            </span>
            <span className="text-[11px] drop-shadow-sm text-white/90 tabular-nums font-bold">
              {durationLabel}
            </span>
          </div>
        </div>

        {/* 2. Card Body Content */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-[14.5px] font-black text-[var(--label)] m-0 mb-1.5 leading-snug line-clamp-2">
              {a.title}
            </h3>

            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed line-clamp-2">
              {a.summary}
            </p>
          </div>

          {/* Tags */}
          {Array.isArray(a.tags) && a.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap mt-3">
              {a.tags.slice(0, 3).map((t, idx) => (
                <span
                  key={idx}
                  className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] font-semibold text-[var(--label-3)]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3. Card Symmetrical Footer */}
        <div className="p-2.5 px-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)]/60 flex items-center justify-between gap-2">
          {/* Start (Right in RTL): Status & Star Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'published', a.published)}
              className={`inline-flex items-center gap-1 px-2 py-0.8 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                a.published
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
              }`}
              title={a.published ? 'تغییر به پیش‌نویس' : 'انتشار عمومی'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${a.published ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{a.published ? 'منتشر شده' : 'پیش‌نویس'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'featured', a.featured)}
              className={`p-1 rounded-lg transition-all cursor-pointer ${
                a.featured
                  ? 'text-amber-500 bg-amber-500/15 border border-amber-500/20'
                  : 'text-[var(--label-3)] hover:text-amber-500'
              }`}
              title={a.featured ? 'حذف از ویژه' : 'انتخاب به عنوان ویژه'}
              aria-label="نشان ویژه"
            >
              <Icon name="star" size={13} />
            </button>
          </div>

          {/* Center: Views & Likes Counter */}
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--label-3)] tabular-nums">
            <span className="flex items-center gap-1" title="تعداد مشاهده">
              <Icon name="magnifier" size={11} />
              <span>{toPersianDigits(a.views || 0)}</span>
            </span>
            <span className="flex items-center gap-1" title="تعداد پسندها">
              <Icon name="heart" size={11} />
              <span>{toPersianDigits(a.likes || 0)}</span>
            </span>
          </div>

          {/* End (Left in RTL): Edit & Delete Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => openFormModal(a, a.category)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[11px] font-bold text-[var(--label)] transition-all cursor-pointer shadow-2xs"
            >
              <Icon name="note" size={11} />
              <span>ویرایش</span>
            </button>

            <button
              type="button"
              onClick={() => deleteArticle(a.id, a.title)}
              className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
              title="حذف محتوا"
              aria-label="حذف محتوا"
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
                    {pageArticles.map(a => renderInAppCard(a, page))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      ) : (
        /* ================= CMS STANDARD GRID ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredArticles.map(a => renderCmsCard(a))}
        </div>
      )}
    </div>
  )
}

/** Form Sheet Modal for Creating or Editing Articles and Educational In-App Cards */
function ArticleFormSheet({ close, article = null, initialCategory = 'article', onSaved }) {
  const toast = useUI(s => s.toast)
  const [title, setTitle] = useState(article?.title || '')
  const [slug, setSlug] = useState(article?.slug || '')
  const [category, setCategory] = useState(article?.category || initialCategory || 'article')
  const [readTime, setReadTime] = useState(article?.readTime || 5)
  const [duration, setDuration] = useState(article?.duration || '')
  const [coverImage, setCoverImage] = useState(article?.coverImage || '')
  const [audioUrl, setAudioUrl] = useState(article?.audioUrl || '')
  const [authorName, setAuthorName] = useState(article?.author?.name || 'دکتر رستگار')
  const [authorRole, setAuthorRole] = useState(article?.author?.role || 'مربی ارشد فیزیولوژی')
  const [summary, setSummary] = useState(article?.summary || '')
  const [content, setContent] = useState(article?.content || '')
  const [tagsStr, setTagsStr] = useState((article?.tags || []).join('، '))
  const [published, setPublished] = useState(article ? article.published : true)
  const [featured, setFeatured] = useState(article ? !!article.featured : false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    if (!title.trim()) return toast('عنوان محتوا الزامی است.')

    try {
      setSubmitting(true)
      const tags = tagsStr.split(/[,،]/).map(t => t.trim()).filter(Boolean)
      await api('/api/admin/articles/save', {
        method: 'POST',
        body: JSON.stringify({
          id: article?.id,
          title: title.trim(),
          slug: slug.trim(),
          category,
          readTime: Number(readTime) || 5,
          duration: duration.trim(),
          coverImage: coverImage.trim(),
          audioUrl: audioUrl.trim(),
          author: { name: authorName.trim(), role: authorRole.trim() },
          summary: summary.trim(),
          content,
          tags,
          published,
          featured,
        }),
      })
      toast(article ? 'محتوا با موفقیت ویرایش شد ✅' : 'محتوای جدید با موفقیت منتشر شد ✅')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت محتوا')
    } finally {
      setSubmitting(false)
    }
  }

  const isPodcast = category === 'podcast'
  const isInApp = ['readiness', 'sleep', 'nutrition', 'caffeine', 'hydration'].includes(category)

  return (
    <div className="p-2 sm:p-3 text-start max-h-[82vh] overflow-y-auto">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/5 dark:border-white/5">
        <div>
          <h3 className="text-base font-black text-[var(--label)] m-0">
            {article ? 'ویرایش محتوا یا آموزش' : 'انتشار محتوای جدید یا آموزش پایین صفحه'}
          </h3>
          <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
            {isInApp ? 'این محتوا در کاروسل انتهای صفحه مشخص‌شده نمایش داده خواهد شد.' : 'این محتوا در مرکز وبلاگ و مقالات در دسترس عموم قرار می‌گیرد.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            عنوان مطلب یا آموزش
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="مثال: اصول بیومکانیک اسکوات در بدنسازی"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category & Placement Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              دسته‌بندی و جایگاه انتشار
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
            >
              <optgroup label="مقالات و پادکست‌های جامع وبلاگ">
                <option value="article">مقاله علمی و تحلیلی</option>
                <option value="podcast">پادکست صوتی (Audio Podcast)</option>
                <option value="workout_guide">راهنمای تخصصی تمرین</option>
              </optgroup>
              <optgroup label="آموزش‌های درون‌برنامه‌ای (پایین صفحات)">
                <option value="readiness">⚡ آمادگی بدنی و ریکاوری (ReadinessBlogCard)</option>
                <option value="sleep">🌙 خواب و بیوریتم (SleepBlogCard)</option>
                <option value="nutrition">🥩 تغذیه و مکمل‌ها (NutritionBlogCard)</option>
                <option value="caffeine">☕ کافئین و هشیاری (CaffeineBlogCard)</option>
                <option value="hydration">💧 آب‌رسانی و الکترولیت (HydrationBlogCard)</option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              {isPodcast ? 'مدت زمان پادکست' : 'مدت مطالعه (دقیقه)'}
            </label>
            {isPodcast ? (
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="مثال: ۱۸ دقیقه"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
              />
            ) : (
              <input
                type="number"
                value={readTime}
                onChange={e => setReadTime(e.target.value)}
                min="1"
                max="120"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none tabular-nums"
              />
            )}
          </div>
        </div>

        {/* Audio URL if podcast */}
        {isPodcast && (
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              لینک مستقیم فایل صوتی پادکست (Audio MP3 URL)
            </label>
            <input
              type="url"
              dir="ltr"
              value={audioUrl}
              onChange={e => setAudioUrl(e.target.value)}
              placeholder="https://domain.com/podcast/ep1.mp3"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none text-left"
            />
          </div>
        )}

        {/* Cover Image URL */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            آدرس تصویر بنر کاور (Image URL)
          </label>
          <input
            type="url"
            dir="ltr"
            value={coverImage}
            onChange={e => setCoverImage(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none text-left"
          />
        </div>

        {/* Author Name and Role */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نویسنده یا گوینده
            </label>
            <input
              type="text"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="نام مولف"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              سمت یا تخصص
            </label>
            <input
              type="text"
              value={authorRole}
              onChange={e => setAuthorRole(e.target.value)}
              placeholder="مثال: متخصص فیزیولوژی ورزشی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            برچسب‌ها (با ویرگول یا کاما جدا کنید)
          </label>
          <input
            type="text"
            value={tagsStr}
            onChange={e => setTagsStr(e.target.value)}
            placeholder="HRV، ریکاوری، اسکوات، تستوسترون"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
          />
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            خلاصه مطلب (نمایش در کارت کاروسل)
          </label>
          <textarea
            rows="2"
            value={summary}
            onChange={e => setSummary(e.target.value)}
            placeholder="یک یا دو جمله توضیح کلیدی برای کارت..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Full Content */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            متن کامل مقاله یا سرفصل‌های آموزشی
          </label>
          <textarea
            rows="6"
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="متن کامل محتوا، توضیحات علمی و پروتکل‌های اجرایی..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Published & Featured Toggles */}
        <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
            <input
              type="checkbox"
              checked={published}
              onChange={e => setPublished(e.target.checked)}
              className="accent-emerald-600 rounded"
            />
            <span>انتشار عمومی در اپلیکیشن</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-600 dark:text-amber-400">
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span>محتوای ویژه (نمایش برجسته)</span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'درحال ثبت...' : article ? 'ذخیره تغییرات' : 'انتشار رسمی مطلب'}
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
