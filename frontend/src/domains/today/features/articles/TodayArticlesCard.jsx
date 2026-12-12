import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { articleCoverUrl, useArticlesAccess } from '@domains/articles/index.js'

const CATEGORY_MAP = {
  article: { label: 'مقاله علمی', icon: 'note' },
  podcast: { label: 'پادکست صوتی', icon: 'play' },
  workout_guide: { label: 'راهنمای تمرین', icon: 'dumbbell' },
  nutrition: { label: 'تغذیه ورزشی', icon: 'tag' },
}

export default function TodayArticlesCard() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const canViewArticles = useArticlesAccess()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!canViewArticles) {
      setLoading(false)
      return
    }
    let unmounted = false
    const fetchArticles = async () => {
      try {
        setLoading(true)
        const res = await api('/api/articles')
        if (res?.articles && !unmounted) {
          // Take top 3 articles
          setArticles(res.articles.slice(0, 3))
        }
      } catch (err) {
        // Articles are optional on the home screen. An unauthenticated session should not
        // produce a console error while the user is on the login page.
        if (err?.status !== 401) console.error('Failed to fetch articles for today:', err)
      } finally {
        if (!unmounted) setLoading(false)
      }
    }
    fetchArticles()
    return () => { unmounted = true }
  }, [canViewArticles])

  if (!canViewArticles) return null
  if (loading && articles.length === 0) return null
  if (!loading && articles.length === 0) return null

  return (
    <section
      className="mb-4 space-y-3 text-start"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'مقالات و پادکست‌ها' : 'Articles & Podcasts'}
    >
      {/* Clean Section Header (matching VideoCoursesCarousel) */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="book" tone="mint" size="sm" className="shadow-2xs" />
          <h3 className="m-0 min-w-0 truncate text-lg font-extrabold leading-tight tracking-tight text-[var(--label)] sm:text-xl">
            {isFa ? 'مقالات و پادکست‌ها' : 'Articles & Podcasts'}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => nav('/articles')}
          className="group inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border-0 bg-transparent px-2.5 text-xs font-bold text-[var(--label-2)] transition-colors hover:bg-emerald-500/10 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:hover:text-emerald-300"
          aria-label={isFa ? 'مشاهده مقالات و پادکست‌ها' : 'View all articles'}
        >
          <span>{isFa ? 'مشاهده' : 'View all'}</span>
          <Icon
            name={isFa ? 'chevronLeft' : 'chevronRight'}
            className="text-current transition-transform group-hover:-translate-x-0.5"
          />
        </button>
      </div>

      {/* Individual Article Cards */}
      <div className="flex flex-col gap-2.5">
        {articles.map(a => {
          const cat = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
          const durationText = a.category === 'podcast'
            ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`)
            : `${toPersianDigits(a.readTime)} دقیقه مطالعه`

          return (
            <button
              key={a.id}
              type="button"
              onClick={() => nav(`/articles/${a.id}`)}
              className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-black/[0.06] bg-[var(--surface-1)] p-3 text-start shadow-xs transition-all hover:bg-[var(--surface-2)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-white/[0.08]"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                <img
                  src={publicMediaUrl(articleCoverUrl(a)) || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=300&q=80'}
                  alt={a.title}
                  className="h-full w-full object-cover"
                />
                {a.category === 'podcast' && (
                  <div className="absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white" aria-hidden="true">
                    <Icon name="play" size={10} />
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
                <div className="truncate text-[13.5px] font-bold leading-snug text-[var(--label)]">
                  {a.title}
                </div>
                <div className="flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium leading-snug tabular-nums text-[var(--label-3)]">
                  <span className="truncate">{a.categoryTitleFa || cat.label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0">{durationText}</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
