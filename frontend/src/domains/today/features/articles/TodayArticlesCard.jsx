import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import { useArticlesAccess } from '@domains/articles/index.js'

const CATEGORY_MAP = {
  article: { label: 'مقاله علمی', icon: 'note', color: '#0284c7' },
  podcast: { label: 'پادکست صوتی', icon: 'play', color: '#8b5cf6' },
  workout_guide: { label: 'راهنمای تمرین', icon: 'dumbbell', color: '#10b981' },
  nutrition: { label: 'تغذیه ورزشی', icon: 'tag', color: '#f59e0b' },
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
    <div className="card !mb-4 !rounded-[20px] !p-4">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2.5">
        <div
          onClick={() => nav('/articles')}
          className="group flex min-w-0 cursor-pointer items-center gap-2.5"
          title={isFa ? 'مشاهده همه مقالات و پادکست‌ها' : 'View all articles'}
        >
          <CardIcon name="book" tone="green" size="sm" className="transition-transform group-hover:scale-105" />
          <h3 className="m-0 truncate text-[14.5px] font-extrabold text-[var(--label)]">
            {isFa ? 'مقالات و پادکست‌ها' : 'Daily Knowledge & Podcasts'}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => nav('/articles')}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--label)]"
          title={isFa ? 'مشاهده همه مقالات و پادکست‌ها' : 'View all articles'}
          aria-label={isFa ? 'مشاهده همه' : 'View all'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* Article list */}
      <div className="flex flex-col divide-y divide-[var(--sep)]">
        {articles.map(a => {
          const cat = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
          const durationText = a.category === 'podcast'
            ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`)
            : `${toPersianDigits(a.readTime)} دقیقه`

          return (
            <button
              key={a.id}
              type="button"
              onClick={() => nav(`/articles/${a.id}`)}
              className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent py-2.5 text-start transition-opacity first:pt-0.5 last:pb-0.5 hover:opacity-80"
            >
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                <img
                  src={a.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=300&q=80'}
                  alt={a.title}
                  className="h-full w-full object-cover"
                />
                {a.category === 'podcast' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
                    <Icon name="play" size={13} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold leading-snug text-[var(--label)]">
                  {a.title}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--label-3)]">
                  <span style={{ color: cat.color }} className="font-semibold">
                    {a.categoryTitleFa || cat.label}
                  </span>
                  <span>·</span>
                  <span>{durationText}</span>
                </div>
              </div>

            </button>
          )
        })}
      </div>
    </div>
  )
}
