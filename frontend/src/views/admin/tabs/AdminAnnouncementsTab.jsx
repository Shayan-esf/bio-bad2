import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminAnnouncementsTab() {
  const toast = useUI(s => s.toast)
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  // Draft form states
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('update') // update | alert | maintenance | promo | event | training
  const [priority, setPriority] = useState('normal') // normal | urgent
  const [displayMode, setDisplayMode] = useState('banner') // banner | card_highlight | modal_popup | ticker
  const [targetAudience, setTargetAudience] = useState('all') // all | athletes | coaches | premium | free
  const [schedulePreset, setSchedulePreset] = useState('permanent') // permanent | 24h | 3d | 7d | custom
  const [customExpiresAt, setCustomExpiresAt] = useState('')
  const [ctaText, setCtaText] = useState('')
  const [ctaUrl, setCtaUrl] = useState('')
  const [sendPush, setSendPush] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Live preview interactive state
  const [previewExpanded, setPreviewExpanded] = useState(false)
  const [previewDismissed, setPreviewDismissed] = useState(false)

  const loadAnnouncements = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/announcements')
      if (res?.announcements) setAnnouncements(res.announcements)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری اعلانات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnnouncements()
  }, [])

  const computeExpiresAt = () => {
    const now = Date.now()
    if (schedulePreset === '24h') return new Date(now + 24 * 3600 * 1000).toISOString()
    if (schedulePreset === '3d') return new Date(now + 3 * 24 * 3600 * 1000).toISOString()
    if (schedulePreset === '7d') return new Date(now + 7 * 24 * 3600 * 1000).toISOString()
    if (schedulePreset === 'custom' && customExpiresAt) {
      const d = new Date(customExpiresAt)
      if (!isNaN(d.getTime())) return d.toISOString()
    }
    return null
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return toast('عنوان و متن پیام الزامی است.')

    const expiresAt = computeExpiresAt()

    try {
      setSubmitting(true)
      const res = await api('/api/admin/announcements/new', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          category,
          priority,
          displayMode,
          targetAudience,
          scheduleType: schedulePreset === 'permanent' ? 'permanent' : 'scheduled',
          expiresAt,
          ctaText: ctaText.trim(),
          ctaUrl: ctaUrl.trim(),
          sendPush,
        }),
      })

      const pushMsg = res.pushedCount > 0
        ? ` و وب‌پوش به ${toPersianDigits(res.pushedCount)} کاربر ارسال شد`
        : ''
      toast(`اعلان جدید با موفقیت ثبت شد${pushMsg}!`)

      // Reset form
      setTitle('')
      setContent('')
      setCtaText('')
      setCtaUrl('')
      setSchedulePreset('permanent')
      setCustomExpiresAt('')
      setPreviewDismissed(false)
      setPreviewExpanded(false)

      await loadAnnouncements()
    } catch (err) {
      toast(err.message || 'خطا در انتشار اعلان')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('آیا از حذف این اعلان عمومی اطمینان دارید؟')) return
    try {
      await api('/api/admin/announcements/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast('اعلان با موفقیت حذف شد.')
      await loadAnnouncements()
    } catch (err) {
      toast(err.message || 'خطا در حذف اعلان')
    }
  }

  const categoryMeta = {
    update: { label: 'بروزرسانی سیستم', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)', icon: 'sparkles' },
    alert: { label: 'هشدار مهم و فوری', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)', icon: 'warning' },
    maintenance: { label: 'تعمیرات و نگهداری', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', icon: 'wrench' },
    promo: { label: 'جشنواره و تخفیف', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', icon: 'star' },
    event: { label: 'رویداد و مسابقه', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)', icon: 'trophy' },
    training: { label: 'نکته و پروتکل تمرین', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.12)', icon: 'dumbbell' },
  }

  const displayModeLabels = {
    banner: { label: 'بنر بالای صفحه', icon: 'note', desc: 'بنر استاندارد بالای صفحه با قابلیت باز شدن و بستن' },
    card_highlight: { label: 'کارت ویژه برجسته', icon: 'sparkles', desc: 'کارت نئونی برجسته با گرادیانت چشم‌نواز' },
    modal_popup: { label: 'پاپ‌آپ / دیالوگ تمام‌صفحه', icon: 'expand', desc: 'دیالوگ وسط صفحه که در ورود کاربر باز می‌شود' },
    ticker: { label: 'نوار باریک فوری (Ticker)', icon: 'bolt', desc: 'نوار فشرده تک‌خطی با اکشن سریع' },
  }

  const audienceLabels = {
    all: 'عموم کاربران و مربیان (سراسری)',
    athletes: 'فقط ورزشکاران',
    coaches: 'فقط مربیان و مدیران باشگاه',
    premium: 'مشترکین ویژه (پلاس و پرمیوم)',
    free: 'کاربران رایگان / پایه',
  }

  const activeCategory = categoryMeta[category] || categoryMeta.update

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Intro Banner */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #0284c7, #8b5cf6)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px color-mix(in srgb, #0284c7 35%, transparent)',
              flexShrink: 0,
            }}
          >
            <Icon name="bell" size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>مرکز مدیریت پوش‌نوتیفیکیشن و پیام‌های همگانی</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0', fontSize: 13 }}>
              طراحی، زمان‌بندی و انتشار هدفمند اعلان‌ها و وب‌پوش لحظه‌ای برای گروه‌های مختلف کاربران با استیت‌های بصری متنوع.
            </div>
          </div>
        </div>
      </div>

      <div className="adm-desktop-grid">
        {/* Column 1: Compose Form */}
        <div className="adm-col-main">
          <div className="card" style={{ margin: 0, padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>ایجاد اعلان و ارسال وب‌پوش جدید</h3>
              <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>همه فیلدهای مهم دارای استیت بصری اختصاصی هستند</span>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Title */}
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                  عنوان اعلان و تیتر نوتیفیکیشن *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: آغاز جشنواره بهاره اشتراک بیوپاد پلاس با ۴۰٪ تخفیف"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: 12,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label)',
                    fontSize: 13.5,
                  }}
                  required
                />
              </div>

              {/* Content */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label-2)' }}>
                    متن پیام و جزئیات اعلان *
                  </label>
                  <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                    {content.length > 120 ? 'متن طولانی (دکمه مشاهده کامل فعال خواهد شد)' : 'متن کوتاه'}
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="متن کامل پیام را اینجا بنویسید. اگر متن طولانی باشد، کاربر دکمه مشاهده کامل را می‌زند تا متن به صورت آکاردئونی یا پاپ‌آپ باز شود..."
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface-2)',
                    color: 'var(--label)',
                    fontSize: 13,
                    lineHeight: '1.6',
                    resize: 'vertical',
                  }}
                  required
                />
              </div>

              {/* Grid 1: Category & Priority */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    نوع و دسته‌بندی اعلان
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <option value="update">✨ بروزرسانی سیستم و امکانات جدید</option>
                    <option value="alert">⚠️ هشدار امنیتی و اطلاعیه ضروری</option>
                    <option value="maintenance">🔧 تعمیرات سرور و سرویس‌دهی</option>
                    <option value="promo">⭐ جشنواره، تخفیف و اشتراک</option>
                    <option value="event">🏆 چالش ورزشی و مسابقات بیوپاد</option>
                    <option value="training">💪 پروتکل تمرین، بازیابی و تغذیه</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    سطح اولویت اعلان
                  </label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <option value="normal">عادی (نمایش استاندارد)</option>
                    <option value="urgent">فوری و اولویت بالا (هایلایت پررنگ ⚡)</option>
                  </select>
                </div>
              </div>

              {/* Grid 2: Display Mode & Target Audience */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    حالت کامپوننت و قالب نمایش سمت کاربر
                  </label>
                  <select
                    value={displayMode}
                    onChange={e => setDisplayMode(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <option value="banner">📌 بنر بالای صفحه (استاندارد با مشاهده کامل)</option>
                    <option value="card_highlight">✨ کارت برجسته گرادیانت (ویترین نئونی)</option>
                    <option value="modal_popup">🪟 پاپ‌آپ / دیالوگ تمام صفحه (ورود کاربر)</option>
                    <option value="ticker">⚡ نوار باریک فوری (تیکر مینیمال بالای صفحه)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    گروه مخاطبان هدف (Target Audience)
                  </label>
                  <select
                    value={targetAudience}
                    onChange={e => setTargetAudience(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <option value="all">🌐 همه کاربران و مربیان (سراسری)</option>
                    <option value="athletes">🏃 فقط ورزشکاران و کاربران عمومی</option>
                    <option value="coaches">🏋️ فقط مربیان و مدیران باشگاه‌ها</option>
                    <option value="premium">💎 فقط مشترکین ویژه (پلاس و پرمیوم)</option>
                    <option value="free">🌱 فقط کاربران رایگان و پلن پایه</option>
                  </select>
                </div>
              </div>

              {/* Grid 3: Schedule / Time-Limited Settings */}
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="clock" size={16} />
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                      تنظیمات زمان‌بندی و انقضای خودکار
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                    پس از پایان زمان، اعلان خودکار مخفی می‌شود
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, color: 'var(--label-2)', marginBottom: 4 }}>
                      مدت اعتبار نمایش
                    </label>
                    <select
                      value={schedulePreset}
                      onChange={e => setSchedulePreset(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: 10,
                        border: '1px solid var(--sep)',
                        background: 'var(--surface)',
                        color: 'var(--label)',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      <option value="permanent">♾️ نامحدود و دائمی (تا حذف دستی)</option>
                      <option value="24h">⏱️ ۲۴ ساعت آینده (۱ روز)</option>
                      <option value="3d">📅 ۳ روز آینده</option>
                      <option value="7d">🗓️ ۷ روز آینده (۱ هفته)</option>
                      <option value="custom">✏️ تاریخ و ساعت مشخص...</option>
                    </select>
                  </div>

                  {schedulePreset === 'custom' && (
                    <div>
                      <label style={{ display: 'block', fontSize: 11.5, color: 'var(--label-2)', marginBottom: 4 }}>
                        تاریخ و ساعت پایان انقضا
                      </label>
                      <input
                        type="datetime-local"
                        value={customExpiresAt}
                        onChange={e => setCustomExpiresAt(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: '1px solid var(--sep)',
                          background: 'var(--surface)',
                          color: 'var(--label)',
                          fontSize: 12,
                        }}
                        required={schedulePreset === 'custom'}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button / CTA Settings */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    عنوان دکمه اقدام / لینک (اختیاری)
                  </label>
                  <input
                    type="text"
                    value={ctaText}
                    onChange={e => setCtaText(e.target.value)}
                    placeholder="مثال: ارتقا به پلاس، مشاهده تخفیف"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    لینک یا مسیر مقصد دکمه (URL / Route)
                  </label>
                  <input
                    type="text"
                    value={ctaUrl}
                    onChange={e => setCtaUrl(e.target.value)}
                    placeholder="مثال: #/settings/subscription یا https://..."
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      direction: 'ltr',
                      textAlign: 'left',
                    }}
                  />
                </div>
              </div>

              {/* Web-Push Checkbox */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '13px 16px',
                  borderRadius: 13,
                  background: 'color-mix(in srgb, var(--acc) 10%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--acc) 25%, transparent)',
                }}
              >
                <input
                  type="checkbox"
                  id="sendPushCheck"
                  checked={sendPush}
                  onChange={e => setSendPush(e.target.checked)}
                  style={{ width: 19, height: 19, cursor: 'pointer' }}
                />
                <label htmlFor="sendPushCheck" style={{ fontSize: 12.8, fontWeight: 700, color: 'var(--label)', cursor: 'pointer', lineHeight: 1.5 }}>
                  ارسال وب‌پوش نوتیفیکیشن لحظه‌ای (Web-Push) به گوشی و دسکتاپ گروه «{audienceLabels[targetAudience]}»
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn primary"
                style={{
                  padding: '13px 20px',
                  borderRadius: 13,
                  fontWeight: 800,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  cursor: submitting ? 'wait' : 'pointer',
                  boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 28%, transparent)',
                }}
              >
                <Icon name="rocket" size={18} />
                <span>{submitting ? 'درحال ثبت و مخابره اعلان...' : 'انتشار رسمی اعلان و ارسال به کاربران'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Column 2: Live Preview & Active Announcements */}
        <div className="adm-col-side">
          {/* Live Preview Card */}
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name="sparkles" size={15} />
                <h4 style={{ margin: 0, fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                  پیش‌نمایش زنده در نمای کاربر
                </h4>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setPreviewExpanded(x => !x)}
                  style={{
                    fontSize: 11,
                    padding: '3px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--sep)',
                    background: previewExpanded ? 'var(--acc)' : 'var(--surface-2)',
                    color: previewExpanded ? '#fff' : 'var(--label)',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  {previewExpanded ? 'استیت باز شده' : 'استیت خلاصه'}
                </button>
                {previewDismissed && (
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(false)}
                    style={{
                      fontSize: 11,
                      padding: '3px 8px',
                      borderRadius: 6,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      cursor: 'pointer',
                    }}
                  >
                    نمایش مجدد
                  </button>
                )}
              </div>
            </div>

            <div style={{ fontSize: 11, color: 'var(--label-3)', marginBottom: 10 }}>
              قالب انتخابی: <strong>{displayModeLabels[displayMode]?.label}</strong> · مخاطب: <strong>{audienceLabels[targetAudience]}</strong>
            </div>

            {/* Preview Box Container */}
            {previewDismissed ? (
              <div
                style={{
                  padding: 20,
                  borderRadius: 14,
                  border: '1px dashed var(--sep)',
                  textAlign: 'center',
                  color: 'var(--label-3)',
                  fontSize: 12,
                }}
              >
                اعلان توسط کاربر بسته شد. برای تست مجدد روی «نمایش مجدد» کلیک کنید.
              </div>
            ) : displayMode === 'ticker' ? (
              /* Ticker Mode Preview */
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: activeCategory.bg,
                  border: `1px solid ${activeCategory.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: activeCategory.color,
                      flexShrink: 0,
                      boxShadow: `0 0 8px ${activeCategory.color}`,
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {title || 'عنوان نوار باریک فوری'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => setPreviewExpanded(x => !x)}
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: activeCategory.color,
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                      padding: '2px 4px',
                    }}
                  >
                    {previewExpanded ? 'بستن متن' : 'مشاهده کامل'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(true)}
                    style={{ background: 'transparent', border: 0, color: 'var(--label-3)', cursor: 'pointer', padding: 2 }}
                  >
                    <Icon name="x" size={13} />
                  </button>
                </div>
              </div>
            ) : displayMode === 'modal_popup' ? (
              /* Modal Mode Preview */
              <div
                style={{
                  padding: 16,
                  borderRadius: 16,
                  background: 'var(--surface)',
                  border: `2px solid ${activeCategory.color}`,
                  boxShadow: `0 8px 30px color-mix(in srgb, ${activeCategory.color} 25%, transparent)`,
                  position: 'relative',
                }}
              >
                <button
                  type="button"
                  onClick={() => setPreviewDismissed(true)}
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    borderRadius: 8,
                    padding: 4,
                    color: 'var(--label-2)',
                    cursor: 'pointer',
                  }}
                  title="بستن دیالوگ"
                >
                  <Icon name="x" size={14} />
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: activeCategory.color,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={activeCategory.icon} size={16} />
                  </div>
                  <div>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: activeCategory.color }}>
                      {activeCategory.label}
                    </span>
                    <h5 style={{ margin: 0, fontSize: 13.5, fontWeight: 800, color: 'var(--label)' }}>
                      {title || 'عنوان پاپ‌آپ سراسری'}
                    </h5>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, marginTop: 8 }}>
                  {previewExpanded
                    ? (content || 'متن کامل پیام در حالت پاپ‌آپ باز شده همراه با تمامی پاراگراف‌ها...')
                    : (content ? content.slice(0, 110) + (content.length > 110 ? '...' : '') : 'متن خلاصه پیام...')}
                </div>
                {content.length > 110 && (
                  <button
                    type="button"
                    onClick={() => setPreviewExpanded(x => !x)}
                    style={{
                      marginTop: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      color: activeCategory.color,
                      background: 'transparent',
                      border: 0,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {previewExpanded ? 'بستن متن کامل' : 'مشاهده کامل متن'}
                  </button>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  {ctaText && (
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: activeCategory.color,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 12,
                        border: 0,
                        cursor: 'pointer',
                      }}
                    >
                      {ctaText}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(true)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      color: 'var(--label)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    متوجه شدم
                  </button>
                </div>
              </div>
            ) : displayMode === 'card_highlight' ? (
              /* Card Highlight Preview */
              <div
                style={{
                  padding: 16,
                  borderRadius: 16,
                  background: `linear-gradient(135deg, ${activeCategory.bg}, var(--surface-2))`,
                  border: `1.5px solid ${activeCategory.color}`,
                  boxShadow: `0 4px 20px color-mix(in srgb, ${activeCategory.color} 20%, transparent)`,
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: activeCategory.color,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name={activeCategory.icon} size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 800, color: activeCategory.color }}>
                          {activeCategory.label}
                        </span>
                        {priority === 'urgent' && (
                          <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 800, background: 'color-mix(in srgb, var(--red) 15%, transparent)', padding: '1px 5px', borderRadius: 4 }}>
                            ⚡ فوری
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)', marginTop: 2 }}>
                        {title || 'عنوان کارت برجسته و هایلایت'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewDismissed(true)}
                    style={{ background: 'transparent', border: 0, color: 'var(--label-3)', cursor: 'pointer', padding: 4 }}
                  >
                    <Icon name="x" size={15} />
                  </button>
                </div>

                <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 8, lineHeight: 1.6 }}>
                  {previewExpanded
                    ? (content || 'متن کامل پیام با تمامی جزئیات و نکات ویژه برای کاربران...')
                    : (content ? content.slice(0, 110) + (content.length > 110 ? '...' : '') : 'متن پیام در کارت ویژه...')}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
                  {content.length > 110 ? (
                    <button
                      type="button"
                      onClick={() => setPreviewExpanded(x => !x)}
                      style={{
                        background: 'transparent',
                        border: 0,
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: activeCategory.color,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {previewExpanded ? 'بستن متن' : 'مشاهده کامل متن'}
                    </button>
                  ) : <div />}

                  {ctaText && (
                    <button
                      type="button"
                      style={{
                        padding: '6px 14px',
                        borderRadius: 8,
                        background: activeCategory.color,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 11.5,
                        border: 0,
                        cursor: 'pointer',
                      }}
                    >
                      {ctaText}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Standard Banner Mode Preview */
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: activeCategory.bg,
                  border: `1px solid ${activeCategory.color}`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: 'var(--surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: activeCategory.color,
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  <Icon name={activeCategory.icon} size={16} />
                </div>

                <div style={{ flex: 1, minWidth: 0, paddingLeft: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
                      {title || 'عنوان بنر بالای صفحه'}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        color: activeCategory.color,
                        background: 'var(--surface)',
                        padding: '1px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {activeCategory.label}
                    </span>
                    {priority === 'urgent' && (
                      <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 800, background: 'color-mix(in srgb, var(--red) 15%, transparent)', padding: '1px 5px', borderRadius: 4 }}>
                        فوری
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 4, lineHeight: 1.5 }}>
                    {previewExpanded
                      ? (content || 'متن کامل اعلان با تمام پاراگراف‌ها...')
                      : (content ? content.slice(0, 110) + (content.length > 110 ? '...' : '') : 'متن پیام اعلان عمومی...')}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                    {content.length > 110 && (
                      <button
                        type="button"
                        onClick={() => setPreviewExpanded(x => !x)}
                        style={{
                          background: 'transparent',
                          border: 0,
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: activeCategory.color,
                          cursor: 'pointer',
                          padding: 0,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <span>{previewExpanded ? 'بستن متن' : 'مشاهده کامل'}</span>
                        <Icon name={previewExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
                      </button>
                    )}

                    {ctaText && (
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--acc)' }}>
                        {ctaText} ←
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewDismissed(true)}
                  style={{
                    background: 'transparent',
                    border: 0,
                    color: 'var(--label-3)',
                    cursor: 'pointer',
                    padding: 4,
                    flexShrink: 0,
                  }}
                  title="بستن اعلان"
                >
                  <Icon name="x" size={15} />
                </button>
              </div>
            )}
          </div>

          {/* List of Previous Announcements */}
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>
                اعلانات و پیام‌های فعال ({toPersianDigits(announcements.length)})
              </h3>
              <button
                type="button"
                onClick={loadAnnouncements}
                style={{
                  background: 'transparent',
                  border: 0,
                  color: 'var(--label-3)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11.5,
                }}
              >
                <Icon name="reset" size={13} />
                <span>بروزرسانی</span>
              </button>
            </div>

            {loading ? (
              <div style={{ color: 'var(--label-3)', fontSize: 12 }}>درحال دریافت تاریخچه...</div>
            ) : announcements.length === 0 ? (
              <div style={{ color: 'var(--label-3)', fontSize: 12 }}>هنوز اعلان عمومی فعالی ثبت نشده است.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {announcements.map(a => {
                  const cat = categoryMeta[a.category] || categoryMeta.update
                  const isExpired = a.expiresAt && new Date(a.expiresAt).getTime() < Date.now()

                  return (
                    <div
                      key={a.id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        background: 'var(--surface-2)',
                        border: `1px solid ${isExpired ? 'var(--sep)' : cat.color}`,
                        opacity: isExpired ? 0.6 : 1,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span
                              style={{
                                fontSize: 10.5,
                                fontWeight: 800,
                                padding: '2px 7px',
                                borderRadius: 5,
                                background: cat.bg,
                                color: cat.color,
                              }}
                            >
                              {cat.label}
                            </span>
                            <span
                              style={{
                                fontSize: 10,
                                padding: '2px 6px',
                                borderRadius: 5,
                                background: 'var(--surface)',
                                color: 'var(--label-2)',
                              }}
                            >
                              {displayModeLabels[a.displayMode]?.label || 'بنر'}
                            </span>
                            <span
                              style={{
                                fontSize: 10,
                                padding: '2px 6px',
                                borderRadius: 5,
                                background: 'var(--surface)',
                                color: 'var(--label-2)',
                              }}
                            >
                              {audienceLabels[a.targetAudience] || 'همه'}
                            </span>
                            {a.priority === 'urgent' && (
                              <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 800 }}>⚡ فوری</span>
                            )}
                            {isExpired && (
                              <span style={{ fontSize: 10, color: 'var(--red)', fontWeight: 700 }}>منقضی شده</span>
                            )}
                          </div>
                          <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)', marginTop: 4 }}>
                            {a.title}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(a.id)}
                          style={{
                            background: 'transparent',
                            border: 0,
                            color: 'var(--red)',
                            cursor: 'pointer',
                            padding: 4,
                          }}
                          title="حذف اعلان"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>

                      <div style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.5 }}>
                        {a.content}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--label-3)', marginTop: 2, flexWrap: 'wrap', gap: 6 }}>
                        <div>
                          توسط {a.createdBy || 'مدیر'} · {new Date(a.createdAt).toLocaleDateString('fa-IR')}
                        </div>
                        {a.expiresAt && (
                          <div>
                            انقضا: {new Date(a.expiresAt).toLocaleDateString('fa-IR')} {new Date(a.expiresAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
