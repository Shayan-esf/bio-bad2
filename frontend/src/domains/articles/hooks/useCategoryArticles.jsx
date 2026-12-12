import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { articleCoverUrl } from '../lib/article-cover.js'
import React, { useState, useEffect } from 'react'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const CATEGORY_META = {
  readiness: {
    gradient: 'from-emerald-900 via-teal-950 to-slate-950',
    emojis: ['⚡', '🧠', '🔋'],
    role: 'متخصص فیزیولوژی و ریکاوری',
  },
  sleep: {
    gradient: 'from-indigo-900 via-purple-950 to-slate-950',
    emojis: ['🌙', '🧠', '🧬'],
    role: 'متخصص علوم اعصاب و خواب',
  },
  nutrition: {
    gradient: 'from-amber-800 via-orange-950 to-slate-950',
    emojis: ['🥩', '⚡', '🍗'],
    role: 'کارشناس تغذیه ورزشی',
  },
  caffeine: {
    gradient: 'from-amber-900 via-stone-900 to-slate-950',
    emojis: ['☕', '🧠', '⚡'],
    role: 'متخصص داروشناسی ورزشی',
  },
  hydration: {
    gradient: 'from-sky-800 via-blue-950 to-slate-950',
    emojis: ['💧', '📉', '🏋️'],
    role: 'متخصص هیدراتاسیون و الکترولیت',
  },
}

export function useCategoryArticles(category, defaultPosts = [], options = {}) {
  const { enabled = true } = options
  const [posts, setPosts] = useState(defaultPosts)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let unmounted = false

    const fetchArticles = async () => {
      try {
        setLoading(true)
        const res = await api('/api/articles?category=' + encodeURIComponent(category))
        if (res?.articles && Array.isArray(res.articles) && !unmounted) {
          const meta = CATEGORY_META[category] || {
            gradient: 'from-slate-900 via-stone-950 to-slate-950',
            emojis: ['📖', '⚡', '💡'],
            role: 'کارشناس علمی بیوپاد',
          }

          const dynamicPosts = res.articles.map(art => ({
            id: art.id,
            type: art.type || (art.category === 'podcast' ? 'video' : 'article'),
            category: art.categoryTitleFa || 'آموزش تخصصی',
            duration: art.category === 'podcast'
              ? (art.duration || `${toPersianDigits(art.readTime)} دقیقه`)
              : (art.duration || `${toPersianDigits(art.readTime)} دقیقه مطالعه`),
            date: art.publishedAt
              ? new Date(art.publishedAt).toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' })
              : 'امروز',
            title: art.title,
            image: publicMediaUrl(articleCoverUrl(art)),
            excerpt: art.summary,
            gradient: art.gradient || meta.gradient,
            emojis: Array.isArray(art.emojis) && art.emojis.length > 0 ? art.emojis : meta.emojis,
            author: art.author?.name ? art.author : { name: 'تیم پژوهشی بیوپاد', role: meta.role },
            tags: art.tags || [],
            content: (
              <div style={{ whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                <p style={{ fontWeight: 600, marginBottom: 12 }}>{art.summary}</p>
                {art.coverImage && (
                  <img
                    src={publicMediaUrl(articleCoverUrl(art))}
                    alt={art.title}
                    style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 14, margin: '12px 0' }}
                  />
                )}
                <div style={{ fontSize: 13, color: 'var(--label)' }}>
                  {art.content}
                </div>
              </div>
            ),
            isCmsLive: true,
          }))

          if (dynamicPosts.length > 0) {
            setPosts(dynamicPosts)
          }
        }
      } catch (err) {
        console.error(`Failed to load CMS articles for category ${category}:`, err)
      } finally {
        if (!unmounted) setLoading(false)
      }
    }

    fetchArticles()
    return () => { unmounted = true }
  }, [category, enabled])

  return { posts, loading }
}

export default useCategoryArticles
