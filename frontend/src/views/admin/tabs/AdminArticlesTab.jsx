import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

const CATEGORY_MAP = {
  article: { label: 'مقاله علمی', color: '#0284c7', icon: 'note', bg: 'rgba(2, 132, 199, 0.12)' },
  podcast: { label: 'پادکست صوتی', color: '#8b5cf6', icon: 'play', bg: 'rgba(139, 92, 246, 0.12)' },
  workout_guide: { label: 'راهنمای تمرین', color: '#10b981', icon: 'dumbbell', bg: 'rgba(16, 185, 129, 0.12)' },
  nutrition: { label: 'تغذیه ورزشی', color: '#f59e0b', icon: 'tag', bg: 'rgba(245, 158, 11, 0.12)' },
  readiness: { label: 'آمادگی و ریکاوری', color: '#059669', icon: 'heart', bg: 'rgba(5, 150, 105, 0.12)' },
  sleep: { label: 'خواب و بیوریتم', color: '#6366f1', icon: 'moon', bg: 'rgba(99, 102, 241, 0.12)' },
  caffeine: { label: 'کافئین و هشیاری', color: '#b45309', icon: 'cup', bg: 'rgba(180, 83, 9, 0.12)' },
  hydration: { label: 'آب‌رسانی و الکترولیت', color: '#0ea5e9', icon: 'water', bg: 'rgba(14, 165, 233, 0.12)' },
}

export default function AdminArticlesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('all')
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

  const openFormModal = (article = null) => {
    openSheet(close => <ArticleFormSheet close={close} article={article} onSaved={loadArticles} />)
  }

  const filteredArticles = articles.filter(a => {
    if (categoryFilter !== 'all' && a.category !== categoryFilter) return false
    if (statusFilter === 'published' && !a.published) return false
    if (statusFilter === 'draft' && a.published) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const matchTitle = a.title?.toLowerCase().includes(q)
      const matchAuthor = a.author?.name?.toLowerCase().includes(q)
      const matchTags = Array.isArray(a.tags) && a.tags.some(t => t.toLowerCase().includes(q))
      if (!matchTitle && !matchAuthor && !matchTags) return false
    }
    return true
  })

  const totalViews = articles.reduce((acc, a) => acc + (a.views || 0), 0)
  const podcastsCount = articles.filter(a => a.category === 'podcast').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Header Card with Stats */}
      <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>مرکز محتوا و وبلاگ (Articles & Podcasts CMS)</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              انتشار مقالات علمی، پادکست‌های صوتی و راهنماهای تخصصی تمرین و تغذیه برای کلیه کاربران.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', gap: 12, marginInlineEnd: 10 }}>
              <div style={{ textAlign: 'center', padding: '4px 12px', background: 'var(--surface-2)', borderRadius: 10, border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کل محتوا</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>{toPersianDigits(articles.length)}</div>
              </div>
              <div style={{ textAlign: 'center', padding: '4px 12px', background: 'var(--surface-2)', borderRadius: 10, border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>پادکست‌ها</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--purple)' }}>{toPersianDigits(podcastsCount)}</div>
              </div>
              <div style={{ textAlign: 'center', padding: '4px 12px', background: 'var(--surface-2)', borderRadius: 10, border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>مجموع بازدید</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--green)' }}>{toPersianDigits(totalViews)}</div>
              </div>
            </div>

            <button
              onClick={() => openFormModal()}
              className="btn primary"
              style={{
                padding: '9px 18px',
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                cursor: 'pointer',
              }}
            >
              <Icon name="plus" size={15} />
              <span>محتوای جدید</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Filters & Search Bar */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 14,
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 220 }}>
          <Icon name="magnifier" size={16} style={{ color: 'var(--label-3)' }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="جستجوی عنوان، مربی، برچسب..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 0,
              outline: 'none',
              fontSize: 13,
              color: 'var(--label)',
            }}
          />
        </div>

        {/* Categories Chips */}
        <div className="chips" style={{ margin: 0 }}>
          <button
            type="button"
            className={`chip ${categoryFilter === 'all' ? 'on' : ''}`}
            onClick={() => setCategoryFilter('all')}
          >
            همه
          </button>
          {Object.entries(CATEGORY_MAP).map(([key, info]) => (
            <button
              key={key}
              type="button"
              className={`chip ${categoryFilter === key ? 'on' : ''}`}
              onClick={() => setCategoryFilter(key)}
            >
              <Icon name={info.icon} size={13} />
              <span>{info.label}</span>
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'all' ? 'published' : statusFilter === 'published' ? 'draft' : 'all')}
            style={{
              fontSize: 12,
              padding: '6px 12px',
              borderRadius: 8,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              color: 'var(--label-2)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            وضعیت: {statusFilter === 'all' ? 'همه' : statusFilter === 'published' ? 'منتشر شده' : 'پیش‌نویس'}
          </button>
        </div>
      </div>

      {/* 3. Articles Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--label-3)' }}>درحال دریافت محتوا...</div>
      ) : filteredArticles.length === 0 ? (
        <div className="card" style={{ margin: 0, padding: 40, textAlign: 'center', color: 'var(--label-3)' }}>
          هیچ مقاله یا پادکستی با این مشخصات یافت نشد. با کلیک بر روی «محتوای جدید» اولین مطلب را منتشر کنید.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {filteredArticles.map(a => {
            const catInfo = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
            return (
              <div
                key={a.id}
                style={{
                  background: 'var(--surface)',
                  border: `1.5px solid ${a.featured ? 'var(--orange)' : 'var(--sep)'}`,
                  borderRadius: 16,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: a.featured ? '0 4px 20px rgba(245, 158, 11, 0.12)' : 'none',
                }}
              >
                {/* Image Cover */}
                <div style={{ position: 'relative', height: 160, width: '100%', background: 'var(--surface-2)' }}>
                  <img
                    src={a.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'}
                    alt={a.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
                    }}
                  />

                  {/* Badges on Cover */}
                  <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 8,
                        background: 'rgba(0,0,0,0.65)',
                        backdropFilter: 'blur(4px)',
                        color: catInfo.color,
                        fontSize: 11,
                        fontWeight: 800,
                        border: `1px solid ${catInfo.color}66`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <Icon name={catInfo.icon} size={12} />
                      <span>{catInfo.label}</span>
                    </span>

                    {a.featured && (
                      <span
                        style={{
                          padding: '4px 8px',
                          borderRadius: 8,
                          background: 'rgba(245, 158, 11, 0.85)',
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Icon name="star" size={11} />
                        <span>ویژه</span>
                      </span>
                    )}
                  </div>

                  <div style={{ position: 'absolute', bottom: 10, right: 12, left: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#fff', fontSize: 11, fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                      {a.author?.name || 'تیم بیوپاد'}
                    </span>
                    <span style={{ color: '#e2e8f0', fontSize: 11, textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                      {a.category === 'podcast' ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`) : `${toPersianDigits(a.readTime)} دقیقه مطالعه`}
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div style={{ padding: '16px 16px 12px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3
                    style={{
                      margin: '0 0 8px',
                      fontSize: 15,
                      fontWeight: 800,
                      lineHeight: 1.45,
                      color: 'var(--label)',
                    }}
                  >
                    {a.title}
                  </h3>

                  <p
                    style={{
                      margin: 0,
                      fontSize: 12,
                      color: 'var(--label-2)',
                      lineHeight: 1.55,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      flex: 1,
                    }}
                  >
                    {a.summary}
                  </p>

                  {/* Tags */}
                  {Array.isArray(a.tags) && a.tags.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 12 }}>
                      {a.tags.slice(0, 3).map((t, idx) => (
                        <span
                          key={idx}
                          style={{
                            fontSize: 10.5,
                            padding: '2px 7px',
                            borderRadius: 6,
                            background: 'var(--surface-2)',
                            color: 'var(--label-3)',
                            border: '1px solid var(--sep)',
                          }}
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Controls & Stats */}
                <div
                  style={{
                    padding: '12px 16px',
                    borderTop: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Views & Likes */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11.5, color: 'var(--label-3)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }} title="تعداد مشاهده">
                      <Icon name="magnifier" size={13} />
                      <span>{toPersianDigits(a.views || 0)}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }} title="تعداد پسندها">
                      <Icon name="heart" size={13} />
                      <span>{toPersianDigits(a.likes || 0)}</span>
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => toggleStatus(a.id, 'featured', a.featured)}
                      title={a.featured ? 'حذف از ویژه' : 'انتخاب به عنوان ویژه'}
                      style={{
                        padding: 6,
                        borderRadius: 8,
                        background: a.featured ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                        border: 0,
                        color: a.featured ? 'var(--orange)' : 'var(--label-3)',
                        cursor: 'pointer',
                      }}
                    >
                      <Icon name="star" size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleStatus(a.id, 'published', a.published)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 700,
                        border: '1px solid var(--sep)',
                        background: a.published ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.12)',
                        color: a.published ? '#059669' : '#dc2626',
                        cursor: 'pointer',
                      }}
                    >
                      {a.published ? 'منتشر شده' : 'پیش‌نویس'}
                    </button>

                    <button
                      type="button"
                      onClick={() => openFormModal(a)}
                      className="btn"
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        fontSize: 11.5,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      ویرایش
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteArticle(a.id, a.title)}
                      style={{
                        padding: 6,
                        borderRadius: 8,
                        background: 'transparent',
                        border: 0,
                        color: 'var(--red)',
                        cursor: 'pointer',
                      }}
                      title="حذف محتوا"
                    >
                      <Icon name="trash" size={14} />
                    </button>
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

function ArticleFormSheet({ close, article = null, onSaved }) {
  const toast = useUI(s => s.toast)
  const [title, setTitle] = useState(article?.title || '')
  const [slug, setSlug] = useState(article?.slug || '')
  const [category, setCategory] = useState(article?.category || 'article')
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

  return (
    <div style={{ padding: '6px 4px', direction: 'rtl', maxHeight: '82vh', overflowY: 'auto' }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>
        {article ? 'ویرایش محتوا یا پادکست' : 'انتشار مقاله، پادکست یا راهنمای تمرینی'}
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Title */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            عنوان مطلب یا پادکست
          </label>
          <input
            type="text"
            className="input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="مثال: اصول بیومکانیک اسکوات در بدنسازی"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

        {/* Category & Read Time / Duration */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              دسته‌بندی محتوا
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            >
              <option value="article">مقاله علمی و تحلیلی</option>
              <option value="podcast">پادکست صوتی (Audio)</option>
              <option value="workout_guide">راهنمای تخصصی تمرین</option>
              <option value="nutrition">تغذیه و رژیم ورزشی</option>
              <option value="readiness">آمادگی بدنی و ریکاوری (Readiness)</option>
              <option value="sleep">خواب و بیوریتم شبانه‌روزی (Sleep)</option>
              <option value="caffeine">کافئین و هشیاری (Caffeine)</option>
              <option value="hydration">آب‌رسانی و الکترولیت (Hydration)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              {category === 'podcast' ? 'مدت زمان پادکست' : 'مدت زمان مطالعه (دقیقه)'}
            </label>
            {category === 'podcast' ? (
              <input
                type="text"
                className="input"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="مثال: ۱۸ دقیقه"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
              />
            ) : (
              <input
                type="number"
                className="input"
                value={readTime}
                onChange={e => setReadTime(e.target.value)}
                min="1"
                max="120"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
              />
            )}
          </div>
        </div>

        {/* Podcast Audio URL (if podcast) */}
        {category === 'podcast' && (
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              لینک مستقیم فایل صوتی پادکست (MP3 / Audio URL)
            </label>
            <input
              type="url"
              className="input"
              value={audioUrl}
              onChange={e => setAudioUrl(e.target.value)}
              placeholder="https://domain.com/podcast/ep1.mp3"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
            />
          </div>
        )}

        {/* Cover Image URL */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            آدرس تصویر بنر کاور (Image URL)
          </label>
          <input
            type="url"
            className="input"
            value={coverImage}
            onChange={e => setCoverImage(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', direction: 'ltr' }}
          />
        </div>

        {/* Author Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              نویسنده یا گوینده
            </label>
            <input
              type="text"
              className="input"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="نام مولف"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              عنوان تخصصی / سمت
            </label>
            <input
              type="text"
              className="input"
              value={authorRole}
              onChange={e => setAuthorRole(e.target.value)}
              placeholder="مثال: مربی ارشد تغذیه"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            برچسب‌ها (با کاما یا ویرگول جدا کنید)
          </label>
          <input
            type="text"
            className="input"
            value={tagsStr}
            onChange={e => setTagsStr(e.target.value)}
            placeholder="هایپرتروفی، اسکوات، تستوسترون"
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)' }}
          />
        </div>

        {/* Summary */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            خلاصه مطلب (نمایش در کارت‌ها)
          </label>
          <textarea
            rows="2"
            value={summary}
            onChange={e => setSummary(e.target.value)}
            placeholder="یک یا دو جمله توضیح کلیدی..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical' }}
          />
        </div>

        {/* Content */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            متن کامل مقاله / سرفصل‌های پادکست (پشتیبانی از Markdown و تیترها)
          </label>
          <textarea
            rows="7"
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="متن کامل محتوا، توضیحات، تکنیک‌ها و رفرنس‌های علمی..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', resize: 'vertical', lineHeight: 1.6 }}
          />
        </div>

        {/* Switches */}
        <div style={{ display: 'flex', gap: 20, padding: '10px 14px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
            <input
              type="checkbox"
              checked={published}
              onChange={e => setPublished(e.target.checked)}
            />
            <span>انتشار عمومی در اپلیکیشن</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, color: 'var(--orange)' }}>
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
            />
            <span>محتوای ویژه (سنجاق در بالا)</span>
          </label>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button
            type="submit"
            className="btn primary"
            disabled={submitting}
            style={{ flex: 1, padding: 12, borderRadius: 10, fontWeight: 700 }}
          >
            {submitting ? 'درحال ثبت...' : article ? 'ذخیره تغییرات' : 'انتشار رسمی مطلب'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={close}
            style={{ padding: 12, borderRadius: 10 }}
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
