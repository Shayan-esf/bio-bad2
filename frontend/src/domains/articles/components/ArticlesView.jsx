import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import { useArticlesAccess } from '../hooks/useArticlesAccess.js'
import ArticlesPaywallCard from './ArticlesPaywallCard.jsx'

const CATEGORY_MAP = {
  article: { label: 'مقالات علمی', icon: 'note', color: '#0284c7' },
  podcast: { label: 'پادکست صوتی', icon: 'play', color: '#8b5cf6' },
  workout_guide: { label: 'راهنمای تمرین', icon: 'dumbbell', color: '#10b981' },
  nutrition: { label: 'تغذیه ورزشی', icon: 'tag', color: '#f59e0b' },
}

export default function ArticlesView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const canViewArticles = useArticlesAccess()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')

  const loadArticles = async () => {
    if (!canViewArticles) {
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      let url = '/api/articles'
      const params = []
      if (category !== 'all') params.push(`category=${encodeURIComponent(category)}`)
      if (search.trim()) params.push(`q=${encodeURIComponent(search.trim())}`)
      if (params.length) url += `?${params.join('&')}`

      const res = await api(url)
      if (res?.articles) setArticles(res.articles)
    } catch (err) {
      console.error('Failed to load articles:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!canViewArticles) {
      setLoading(false)
      return
    }
    loadArticles()
  }, [category, canViewArticles])

  if (!canViewArticles) {
    return <ArticlesPaywallCard />
  }

  const handleSearchSubmit = e => {
    e.preventDefault()
    loadArticles()
  }

  const featured = articles.find(a => a.featured) || articles[0]
  const restArticles = featured ? articles.filter(a => a.id !== featured.id) : articles

  return (
    <div
      className="narrow"
      style={{
        direction: isFa ? 'rtl' : 'ltr',
        paddingBottom: 90,
      }}
    >
      {/* 1. Header Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 4px 16px',
        }}
      >
        <button
          type="button"
          onClick={() => nav(-1)}
          className="iconbtn"
          style={{ width: 36, height: 36 }}
          aria-label="بازگشت"
        >
          <Icon name={isFa ? 'chevron-right' : 'chevron-left'} />
        </button>

        <h1
          style={{
            margin: 0,
            fontSize: 17,
            fontWeight: 800,
            color: 'var(--label)',
          }}
        >
          {isFa ? 'مرکز دانش، مقالات و پادکست‌ها' : 'Knowledge & Podcast Hub'}
        </h1>

        <div style={{ width: 36 }} />
      </div>

      {/* 2. Search & Category Filters */}
      <form onSubmit={handleSearchSubmit} style={{ marginBottom: 14 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 14,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
          }}
        >
          <Icon name="magnifier" size={17} style={{ color: 'var(--label-3)' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isFa ? 'جستجوی مقاله، پادکست، تکنیک حرکت...' : 'Search articles, guides, podcasts...'}
            style={{
              flex: 1,
              background: 'transparent',
              border: 0,
              outline: 'none',
              fontSize: 13.5,
              color: 'var(--label)',
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); loadArticles(); }}
              style={{ background: 'transparent', border: 0, color: 'var(--label-3)', cursor: 'pointer', padding: 2 }}
            >
              <Icon name="xmark" size={14} />
            </button>
          )}
        </div>
      </form>

      {/* Categories Horizontal Slider */}
      <div
        className="chips"
        style={{
          margin: '0 0 16px',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          paddingBottom: 4,
        }}
      >
        <button
          type="button"
          className={`chip ${category === 'all' ? 'on' : ''}`}
          onClick={() => setCategory('all')}
        >
          {isFa ? 'همه محتوا' : 'All'}
        </button>
        {Object.entries(CATEGORY_MAP).map(([key, info]) => (
          <button
            key={key}
            type="button"
            className={`chip ${category === key ? 'on' : ''}`}
            onClick={() => setCategory(key)}
          >
            <Icon name={info.icon} size={13} />
            <span>{isFa ? info.label : key}</span>
          </button>
        ))}
      </div>

      {/* 3. Featured Hero Card */}
      {featured && !search && category === 'all' && (
        <div
          onClick={() => nav(`/articles/${featured.id}`)}
          style={{
            position: 'relative',
            borderRadius: 20,
            overflow: 'hidden',
            marginBottom: 20,
            cursor: 'pointer',
            boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            aspectRatio: '16/9',
            maxHeight: 220,
          }}
        >
          <img
            src={publicMediaUrl(featured.coverImage) || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'}
            alt={featured.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)',
            }}
          />

          <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
            <span
              style={{
                padding: '4px 9px',
                borderRadius: 8,
                background: 'rgba(245, 158, 11, 0.9)',
                color: '#fff',
                fontSize: 10.5,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="star" size={11} />
              <span>{isFa ? 'منتخب سردبیر' : 'Featured'}</span>
            </span>
          </div>

          <div style={{ position: 'absolute', bottom: 14, right: 14, left: 14 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#38bdf8',
                marginBottom: 4,
                display: 'block',
              }}
            >
              {featured.categoryTitleFa || (CATEGORY_MAP[featured.category]?.label)}
            </span>

            <h2
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: '#ffffff',
                lineHeight: 1.4,
                textShadow: '0 2px 4px rgba(0,0,0,0.6)',
              }}
            >
              {featured.title}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: '#cbd5e1' }}>
              <span>{featured.author?.name}</span>
              <span>{featured.category === 'podcast' ? (featured.duration || `${toPersianDigits(featured.readTime)} دقیقه`) : `${toPersianDigits(featured.readTime)} دقیقه مطالعه`}</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Articles List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 50, color: 'var(--label-3)' }}>
          {isFa ? 'درحال بارگذاری مطالب...' : 'Loading articles...'}
        </div>
      ) : articles.length === 0 ? (
        <div className="card" style={{ margin: 0, padding: 36, textAlign: 'center', color: 'var(--label-3)' }}>
          {isFa ? 'موردی با فیلتر انتخابی شما پیدا نشد.' : 'No articles found.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {restArticles.map(a => {
            const catInfo = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
            return (
              <div
                key={a.id}
                onClick={() => nav(`/articles/${a.id}`)}
                style={{
                  background: 'var(--surface)',
                  borderRadius: 16,
                  border: '1px solid var(--sep)',
                  padding: 12,
                  display: 'flex',
                  gap: 12,
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease',
                }}
              >
                {/* Thumbnail */}
                <div
                  style={{
                    width: 90,
                    height: 90,
                    borderRadius: 12,
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: 'var(--surface-2)',
                    position: 'relative',
                  }}
                >
                  <img
                    src={publicMediaUrl(a.coverImage) || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80'}
                    alt={a.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {a.category === 'podcast' && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0,0,0,0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 99,
                          background: 'var(--acc)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon name="play" size={13} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: 5,
                          background: catInfo.bg || 'var(--surface-2)',
                          color: catInfo.color,
                        }}
                      >
                        {a.categoryTitleFa || catInfo.label}
                      </span>
                      <span style={{ fontSize: 10.5, color: 'var(--label-3)' }}>
                        {a.category === 'podcast' ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`) : `${toPersianDigits(a.readTime)} دقیقه مطالعه`}
                      </span>
                    </div>

                    <h3
                      style={{
                        margin: 0,
                        fontSize: 13.5,
                        fontWeight: 800,
                        color: 'var(--label)',
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {a.title}
                    </h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--label-3)', marginTop: 6 }}>
                    <span>{a.author?.name || 'بیوپاد'}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Icon name="magnifier" size={11} />
                        <span>{toPersianDigits(a.views || 0)}</span>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Icon name="heart" size={11} />
                        <span>{toPersianDigits(a.likes || 0)}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
