import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminAnnouncementsTab() {
  const toast = useUI(s => s.toast)
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  // Draft form
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('update') // update | maintenance | promo | alert
  const [priority, setPriority] = useState('normal') // normal | urgent
  const [sendPush, setSendPush] = useState(true)
  const [submitting, setSubmitting] = useState(false)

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

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return toast('عنوان و متن پیام الزامی است.')
    try {
      setSubmitting(true)
      const res = await api('/api/admin/announcements/new', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          category,
          priority,
          sendPush,
        }),
      })
      toast(sendPush ? `اعلان ثبت و برای ${toPersianDigits(res.pushedCount || 0)} دستگاه ارسال شد!` : 'اعلان عمومی در سیستم ثبت شد.')
      setTitle('')
      setContent('')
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

  const categoryLabels = {
    update: { label: 'بروزرسانی سیستم', color: '#0284c7', icon: 'sparkles' },
    maintenance: { label: 'تعمیرات و نگهداری', color: '#eab308', icon: 'wrench' },
    promo: { label: 'جشنواره و تخفیف', color: '#10b981', icon: 'star' },
    alert: { label: 'اطلاعیه مهم و فوری', color: '#ef4444', icon: 'warning' },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Intro Banner */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #0284c7, #8b5cf6)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px color-mix(in srgb, #0284c7 30%, transparent)',
            }}
          >
            <Icon name="bell" size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>سیستم اعلان همگانی و وب‌پوش سراسری</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              ارسال پیام‌های سراسری، اطلاعیه‌ها و پوش‌نوتیفیکیشن لحظه‌ای به تمام ورزشکاران و مربیان پلتفرم بیوپاد.
            </div>
          </div>
        </div>
      </div>

      <div className="adm-desktop-grid">
        {/* Column 1: Compose New Broadcast Form */}
        <div className="adm-col-main">
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>ایجاد و ارسال پیام همگانی جدید</h3>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                  عنوان پیام
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: برگزاری مسابقات جایزه بزرگ کراس‌فیت بیوپاد"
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

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                  متن پیام و جزئیات اطلاعیه
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="متن کامل اطلاعیه برای نمایش به کاربران..."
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    دسته‌بندی پیام
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <option value="update">بروزرسانی و ویژگی جدید</option>
                    <option value="maintenance">تعمیرات سرور و اختلال</option>
                    <option value="promo">جشنواره، کوپن و مسابقه</option>
                    <option value="alert">هشدار مهم و ضروری</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
                    سطح اولویت
                  </label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--sep)',
                      background: 'var(--surface-2)',
                      color: 'var(--label)',
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <option value="normal">عادی (اطلاع‌رسانی عمومی)</option>
                    <option value="urgent">فوری و پررنگ (پین در بالای صفحه)</option>
                  </select>
                </div>
              </div>

              {/* Web-Push Checkbox */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'color-mix(in srgb, var(--acc) 10%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--acc) 25%, transparent)',
                }}
              >
                <input
                  type="checkbox"
                  id="sendPushCheck"
                  checked={sendPush}
                  onChange={e => setSendPush(e.target.checked)}
                  style={{ width: 18, height: 18, cursor: 'pointer' }}
                />
                <label htmlFor="sendPushCheck" style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)', cursor: 'pointer' }}>
                  ارسال وب‌پوش نوتیفیکیشن فوری (Web-Push) به تلفن‌همراه و دسکتاپ کلیه کاربران
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn primary"
                style={{
                  padding: '12px 20px',
                  borderRadius: 12,
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: submitting ? 'wait' : 'pointer',
                }}
              >
                <Icon name="rocket" size={16} />
                <span>{submitting ? 'درحال مخابره پیام...' : 'انتشار رسمی اعلان در شبکه بیوپاد'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Column 2: Live Preview & Existing Announcements */}
        <div className="adm-col-side">
          {/* Live Preview Card */}
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14, color: 'var(--label-2)' }}>پیش‌نمایش بنر کاربر (Live Preview)</h4>
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: priority === 'urgent' ? 'color-mix(in srgb, var(--red) 12%, transparent)' : 'var(--surface-2)',
                border: `1px solid ${priority === 'urgent' ? 'color-mix(in srgb, var(--red) 30%, transparent)' : 'var(--sep)'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: categoryLabels[category]?.color || '#0284c7',
                    color: '#fff',
                  }}
                >
                  {categoryLabels[category]?.label || 'اعلان'}
                </span>
                {priority === 'urgent' && (
                  <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 800 }}>⚡ فوری</span>
                )}
              </div>
              <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
                {title || 'عنوان پیام در اینجا قرار می‌گیرد'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4, lineHeight: 1.5 }}>
                {content || 'متن کامل پیام اعلان عمومی به همراه نکات برای ورزشکاران...'}
              </div>
            </div>
          </div>

          {/* List of Previous Announcements */}
          <div className="card" style={{ margin: 0, padding: 20 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>تاریخچه اعلانات فعال ({toPersianDigits(announcements.length)})</h3>
            {loading ? (
              <div style={{ color: 'var(--label-3)', fontSize: 12 }}>درحال دریافت...</div>
            ) : announcements.length === 0 ? (
              <div style={{ color: 'var(--label-3)', fontSize: 12 }}>هنوز اعلانی ثبت نشده است.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {announcements.map(a => (
                  <div
                    key={a.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--label)' }}>{a.title}</span>
                      <button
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
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--label-2)', lineHeight: 1.4 }}>{a.content}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
                      ثبت‌شده توسط {a.createdBy} · {new Date(a.createdAt).toLocaleDateString('fa-IR')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
