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
    <div
      className="card"
      style={{
        margin: '0 0 16px',
        padding: '16px 18px',
        borderRadius: 20,
        background: 'var(--surface)',
        border: '1px solid var(--sep)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
      }}
    >
      {/* 1. Header with standardized icon button matching other cards */}
      <div className="flex items-center justify-between gap-2.5 mb-3.5">
        <div
          onClick={() => nav('/articles')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
          title={isFa ? 'مشاهده همه مقالات و پادکست‌ها' : 'View all articles'}
        >
          <CardIcon name="book" tone="green" size="md" className="group-hover:scale-105 transition-transform" />
          <div className="min-w-0">
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'دانش، مقالات و پادکست‌های روز' : 'Daily Knowledge & Podcasts'}
            </h3>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
              {isFa ? 'مطالب آموزشی و علمی اختصاصی بیوپاد' : 'Scientific guides and audio episodes'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => nav('/articles')}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده همه مقالات و پادکست‌ها' : 'View all articles'}
          aria-label={isFa ? 'مشاهده همه' : 'View all'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. List of latest articles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {articles.map(a => {
          const cat = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
          return (
            <div
              key={a.id}
              onClick={() => nav(`/articles/${a.id}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px',
                borderRadius: 14,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                cursor: 'pointer',
                transition: 'transform 0.1s ease',
              }}
            >
              {/* Thumbnail */}
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 10,
                  overflow: 'hidden',
                  flexShrink: 0,
                  position: 'relative',
                  background: 'var(--surface-3)',
                }}
              >
                <img
                  src={a.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=300&q=80'}
                  alt={a.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {a.category === 'podcast' && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(0,0,0,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                    }}
                  >
                    <Icon name="play" size={14} />
                  </div>
                )}
              </div>

              {/* Title & Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 4,
                      background: `color-mix(in srgb, ${cat.color} 15%, transparent)`,
                      color: cat.color,
                    }}
                  >
                    {a.categoryTitleFa || cat.label}
                  </span>
                  <span style={{ fontSize: 10.5, color: 'var(--label-3)' }}>
                    {a.category === 'podcast'
                      ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`)
                      : `${toPersianDigits(a.readTime)} دقیقه`}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--label)',
                    lineHeight: 1.35,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {a.title}
                </div>

                <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                  {a.author?.name || 'تیم علمی بیوپاد'}
                </div>
              </div>

              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} style={{ color: 'var(--label-3)', flexShrink: 0 }} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
