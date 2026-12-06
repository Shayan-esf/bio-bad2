import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { useArticlesAccess } from '../hooks/useArticlesAccess.js'
import ArticlesPaywallCard from './ArticlesPaywallCard.jsx'

const CATEGORY_MAP = {
  article: { label: 'مقاله علمی', color: '#0284c7' },
  podcast: { label: 'پادکست صوتی', color: '#8b5cf6' },
  workout_guide: { label: 'راهنمای تمرین', color: '#10b981' },
  nutrition: { label: 'تغذیه ورزشی', color: '#f59e0b' },
}

export default function ArticleDetailView() {
  const { id } = useParams()
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const toast = useUI(s => s.toast)
  const canViewArticles = useArticlesAccess()

  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(0)

  useEffect(() => {
    if (!canViewArticles) {
      setLoading(false)
      return
    }
    let unmounted = false
    const fetchArticle = async () => {
      try {
        setLoading(true)
        const res = await api(`/api/articles?id=${encodeURIComponent(id)}`)
        if (res?.article && !unmounted) {
          setArticle(res.article)
          setLikesCount(res.article.likes || 0)
        }
      } catch (err) {
        toast(isFa ? 'محتوای مورد نظر یافت نشد' : 'Content not found')
        nav('/articles')
      } finally {
        if (!unmounted) setLoading(false)
      }
    }
    fetchArticle()
    return () => { unmounted = true }
  }, [id, canViewArticles])

  if (!canViewArticles) {
    return <ArticlesPaywallCard />
  }

  const handleToggleLike = async () => {
    if (!article) return
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikesCount(prev => prev + (nextLiked ? 1 : -1))

    try {
      await api('/api/articles/like', {
        method: 'POST',
        body: JSON.stringify({ id: article.id, unlike: !nextLiked }),
      })
    } catch {
      // Revert if failed
      setLiked(!nextLiked)
      setLikesCount(prev => prev + (nextLiked ? -1 : 1))
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article?.title,
        text: article?.summary,
        url: window.location.href,
      }).catch(() => {})
    } else {
      navigator.clipboard?.writeText(window.location.href)
      toast(isFa ? 'لینک این مطلب در کلیپ‌بورد کپی شد' : 'Link copied to clipboard')
    }
  }

  if (loading) {
    return (
      <div className="narrow" style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--label-3)' }}>
        {isFa ? 'درحال بارگذاری محتوا...' : 'Loading content...'}
      </div>
    )
  }

  if (!article) return null

  const catInfo = CATEGORY_MAP[article.category] || CATEGORY_MAP.article

  return (
    <div
      className="narrow"
      style={{
        direction: isFa ? 'rtl' : 'ltr',
        paddingBottom: 110,
      }}
    >
      {/* 1. Top Navigation Bar */}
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

        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--label-2)' }}>
          {article.categoryTitleFa || catInfo.label}
        </span>

        <button
          type="button"
          onClick={handleShare}
          className="iconbtn"
          style={{ width: 36, height: 36 }}
          aria-label="اشتراک‌گذاری"
        >
          <Icon name="share" />
        </button>
      </div>

      {/* 2. Cover Banner */}
      <div
        style={{
          borderRadius: 20,
          overflow: 'hidden',
          marginBottom: 18,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
          maxHeight: 260,
          position: 'relative',
        }}
      >
        <img
          src={publicMediaUrl(article.coverImage) || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'}
          alt={article.title}
          style={{ width: '100%', height: '100%', maxHeight: 260, objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            padding: '4px 10px',
            borderRadius: 8,
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            color: '#fff',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          {article.category === 'podcast' ? (article.duration || `${toPersianDigits(article.readTime)} دقیقه`) : `${toPersianDigits(article.readTime)} دقیقه مطالعه`}
        </div>
      </div>

      {/* 3. Title & Author Meta */}
      <h1
        style={{
          margin: '0 0 14px',
          fontSize: 20,
          fontWeight: 900,
          color: 'var(--label)',
          lineHeight: 1.45,
          letterSpacing: '-0.02em',
        }}
      >
        {article.title}
      </h1>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 16,
          marginBottom: 16,
          borderBottom: '1px solid var(--sep)',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 99,
              background: `color-mix(in srgb, ${catInfo.color} 20%, transparent)`,
              color: catInfo.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 16,
            }}
          >
            {article.author?.name ? article.author.name[0] : 'B'}
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
              {article.author?.name || 'تیم علمی بیوپاد'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
              {article.author?.role || 'مربی رسمی'}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'left', fontSize: 11, color: 'var(--label-3)' }}>
          <div>{toPersianDigits(article.views || 0)} بازدید</div>
          <div style={{ marginTop: 2 }}>{article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(isFa ? 'fa-IR' : 'en-US') : ''}</div>
        </div>
      </div>

      {/* 4. Podcast Player (if podcast) */}
      {article.category === 'podcast' && (
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(2, 132, 199, 0.15))',
            border: '1.5px solid var(--purple)',
            borderRadius: 18,
            padding: '16px 18px',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'var(--purple)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="play" size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                {isFa ? 'پخش آنلاین پادکست' : 'Listen to Episode'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                {article.duration || 'کیفیت بالا (320kbps)'}
              </div>
            </div>
          </div>

          <audio
            controls
            src={article.audioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'}
            style={{ width: '100%', height: 42, borderRadius: 10, outline: 'none' }}
          />
        </div>
      )}

      {/* 5. Summary Callout Box */}
      {article.summary && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            background: 'var(--surface-2)',
            borderRight: isFa ? `4px solid ${catInfo.color}` : 'none',
            borderLeft: !isFa ? `4px solid ${catInfo.color}` : 'none',
            marginBottom: 20,
            fontSize: 13,
            lineHeight: 1.6,
            color: 'var(--label)',
            fontWeight: 600,
          }}
        >
          {article.summary}
        </div>
      )}

      {/* 6. Main Body Content */}
      <div
        style={{
          fontSize: 14.5,
          lineHeight: 1.85,
          color: 'var(--label)',
          whiteSpace: 'pre-wrap',
          marginBottom: 30,
        }}
      >
        {article.content}
      </div>

      {/* 7. Tags Chips */}
      {Array.isArray(article.tags) && article.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
          {article.tags.map((t, i) => (
            <span
              key={i}
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 8,
                background: 'var(--surface-2)',
                color: 'var(--label-2)',
                border: '1px solid var(--sep)',
              }}
            >
              #{t}
            </span>
          ))}
        </div>
      )}

      {/* 8. Bottom Sticky Floating Reaction Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: 440,
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 20,
          padding: '10px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
          backdropFilter: 'blur(10px)',
          zIndex: 100,
        }}
      >
        <button
          type="button"
          onClick={handleToggleLike}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: liked ? 'rgba(239, 68, 68, 0.12)' : 'transparent',
            color: liked ? '#dc2626' : 'var(--label)',
            border: 0,
            borderRadius: 12,
            padding: '6px 14px',
            fontSize: 13,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <Icon name="heart" style={{ color: liked ? '#dc2626' : 'var(--label-3)' }} />
          <span>{liked ? (isFa ? 'پسندیدید' : 'Liked') : (isFa ? 'پسندیدن' : 'Like')} ({toPersianDigits(likesCount)})</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--surface-2)',
            color: 'var(--label)',
            border: '1px solid var(--sep)',
            borderRadius: 12,
            padding: '6px 14px',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Icon name="share" size={14} />
          <span>{isFa ? 'ارسال به دوستان' : 'Share'}</span>
        </button>
      </div>
    </div>
  )
}
