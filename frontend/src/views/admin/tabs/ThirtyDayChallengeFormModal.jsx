import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import React, { useState, useMemo } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CoachChallengeProgramEditor } from '@domains/coaching/index.js'
import { ThirtyDayChallengeFlow } from '@domains/today/index.js'
import CustomSelect from '../components/CustomSelect.jsx'

const CATEGORY_OPTIONS = [
  { value: 'fat_loss', label: 'چربی‌سوزی و کات' },
  { value: 'core', label: 'فرم‌دهی شکم و پهلو' },
  { value: 'hypertrophy', label: 'حجم و هایپرتروفی' },
  { value: 'lower_body', label: 'پایین‌تنه و سرینی' },
  { value: 'calisthenics', label: 'کالیستنیکس و وزن بدن' },
  { value: 'general', label: 'عمومی' },
]

const BADGE_TONES = [
  { value: 'amber', label: 'کهربایی' },
  { value: 'emerald', label: 'زمردی' },
  { value: 'cyan', label: 'فیروزه‌ای' },
  { value: 'purple', label: 'بنفش' },
  { value: 'rose', label: 'گل‌گونه' },
]

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 10,
  background: 'var(--surface-2)',
  border: '1.5px solid var(--sep)',
  fontSize: 13,
  color: 'var(--label)',
  outline: 'none',
  boxSizing: 'border-box',
}

export function ThirtyDayChallengeFormModal({ challenge, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [form, setForm] = useState(() => ({
    title: challenge?.title || '',
    subtitle: challenge?.subtitle || '',
    badge: challenge?.badge || '',
    badgeTone: challenge?.badgeTone || 'amber',
    category: challenge?.category || 'fat_loss',
    categoryLabel: challenge?.categoryLabel || '',
    level: challenge?.level || '',
    durationDays: challenge?.durationDays ?? 30,
    daysPerWeek: challenge?.daysPerWeek ?? 4,
    sessionMinutes: challenge?.sessionMinutes ?? 35,
    participantsCount: challenge?.participantsCount ?? 0,
    equipment: challenge?.equipment || '',
    image: challenge?.image || '',
    gif: challenge?.gif || '',
    videoUrl: challenge?.videoUrl || '',
    price: challenge?.price ?? 0,
    accentColor: challenge?.accentColor || '#f59e0b',
    gradient: challenge?.gradient || '',
    tags: Array.isArray(challenge?.tags) ? challenge.tags.join('، ') : '',
    highlights: Array.isArray(challenge?.highlights) ? challenge.highlights.join('\n') : '',
    active: challenge ? challenge.active !== false : true,
  }))
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'info' | 'program' | 'attachments'
  const [previewOpen, setPreviewOpen] = useState(false)
  const [program, setProgram] = useState(() => challenge?.program ? JSON.parse(JSON.stringify(challenge.program)) : {
    days: Array.from({ length: challenge?.daysPerWeek || 4 }, (_, i) => ({
      id: `day_${i + 1}`,
      title: '',
      targetMuscles: '',
      rest: false,
      rounds: 2,
      exercises: [],
      note: '',
    })),
    notes: '',
  })
  const [attachments, setAttachments] = useState(() => (Array.isArray(challenge?.attachments) ? challenge.attachments.map(a => ({ ...a })) : []))
  const [saving, setSaving] = useState(false)

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const splitList = raw => raw
    .split(/[,،\n]/)
    .map(t => t.trim())
    .filter(Boolean)

  const addAttachment = () => {
    setAttachments(prev => [
      ...prev,
      { id: `att_${Date.now()}`, title: '', url: '', description: '', type: 'pdf', isPreview: false },
    ])
  }
  const updateAttachment = (index, patch) => {
    setAttachments(prev => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }
  const removeAttachment = index => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
  }

  const previewChallenge = useMemo(() => ({
    id: challenge?.id || 'preview_ch',
    title: form.title || 'عنوان چالش',
    subtitle: form.subtitle,
    badge: form.badge,
    badgeTone: form.badgeTone || 'amber',
    category: form.category,
    categoryLabel: form.categoryLabel || CATEGORY_OPTIONS.find(c => c.value === form.category)?.label,
    level: form.level,
    durationDays: Math.min(120, Math.max(7, Math.round(Number(form.durationDays) || 30))),
    daysPerWeek: Number(form.daysPerWeek) || 4,
    sessionMinutes: Number(form.sessionMinutes) || 35,
    participantsCount: Math.max(0, Math.round(Number(form.participantsCount) || 0)),
    equipment: form.equipment,
    image: form.image || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    gif: form.gif,
    videoUrl: form.videoUrl.trim(),
    price: Math.max(0, Math.round(Number(form.price) || 0)),
    accentColor: form.accentColor,
    gradient: form.gradient,
    tags: splitList(form.tags),
    highlights: form.highlights.split(/\n+/).map(t => t.trim()).filter(Boolean),
    program: program?.days?.some(d => d.rest || (d.exercises || []).length > 0) ? program : null,
    attachments: attachments.filter(a => a.title?.trim() || a.url?.trim()),
    active: form.active,
  }), [form, challenge?.id, program, attachments])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast('لطفاً عنوان چالش را وارد کنید')
      return
    }
    if (!form.image.trim()) {
      toast('آدرس تصویر کاور چالش الزامی است')
      return
    }

    try {
      setSaving(true)
      const payload = {
        id: challenge?.id || undefined,
        title: form.title,
        subtitle: form.subtitle,
        badge: form.badge,
        badgeTone: form.badgeTone,
        category: form.category,
        categoryLabel: form.categoryLabel || CATEGORY_OPTIONS.find(c => c.value === form.category)?.label,
        level: form.level,
        durationDays: Math.min(120, Math.max(7, Math.round(Number(form.durationDays) || 30))),
        daysPerWeek: Number(form.daysPerWeek) || 4,
        sessionMinutes: Number(form.sessionMinutes) || 35,
        participantsCount: Math.max(0, Math.round(Number(form.participantsCount) || 0)),
        equipment: form.equipment,
        image: form.image,
        gif: form.gif,
        videoUrl: form.videoUrl.trim(),
        price: Math.max(0, Math.round(Number(form.price) || 0)),
        accentColor: form.accentColor,
        gradient: form.gradient,
        tags: splitList(form.tags),
        highlights: form.highlights.split(/\n+/).map(t => t.trim()).filter(Boolean),
        active: form.active,
        program: program?.days?.some(d => d.rest || (d.exercises || []).length > 0) ? program : null,
        attachments: attachments.filter(a => a.title?.trim() || a.url?.trim()),
      }

      await api('/api/admin/thirty-day-challenges/save', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      toast(challenge ? 'چالش ۳۰ روزه با موفقیت بروزرسانی شد' : 'چالش ۳۰ روزه جدید با موفقیت ایجاد شد')
      onSaved()
      onClose()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره چالش')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(92vw, 560px)',
        maxHeight: 'min(90vh, calc(100dvh - 24px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--sep)',
          background: 'var(--surface-2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
              color: 'var(--acc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Icon name="trophy" size={17} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                {challenge ? 'ویرایش چالش ۳۰ روزه' : 'ایجاد چالش ۳۰ روزه جدید'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                کاتالوگ چالش‌های آماده صفحه امروز
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--label-3)',
                cursor: 'pointer',
                padding: 4,
                order: 2,
              }}
            >
              <Icon name="xmark" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 10,
                background: 'color-mix(in srgb, var(--acc) 12%, transparent)',
                color: 'var(--acc)',
                border: '1px solid color-mix(in srgb, var(--acc) 30%, transparent)',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                order: 1,
              }}
            >
              <Icon name="eye" size={14} />
              <span>پیش‌نمایش صفحه چالش</span>
            </button>
          </div>
        </div>

        {/* Tabs Bar */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--sep)', background: 'var(--surface)', padding: '0 16px', overflowX: 'auto', gap: 8 }}>
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 12px',
              border: 'none',
              borderBottom: activeTab === 'all' ? '2px solid var(--acc)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'all' ? 'var(--acc)' : 'var(--label-3)',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Icon name="layers" size={13} />
            <span>همه بخش‌ها</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 12px',
              border: 'none',
              borderBottom: activeTab === 'info' ? '2px solid var(--acc)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'info' ? 'var(--acc)' : 'var(--label-3)',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Icon name="info" size={13} />
            <span>مشخصات و کاور</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('program')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 12px',
              border: 'none',
              borderBottom: activeTab === 'program' ? '2px solid var(--acc)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'program' ? 'var(--acc)' : 'var(--label-3)',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Icon name="dumbbell" size={13} />
            <span>برنامه روزها (صفحه دوره)</span>
            <span style={{ borderRadius: 10, background: 'color-mix(in srgb, var(--acc) 15%, transparent)', padding: '1px 6px', fontSize: 10, fontWeight: 800, color: 'var(--acc)' }}>
              {toPersianDigits(program.days.length)} روز
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('attachments')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 12px',
              border: 'none',
              borderBottom: activeTab === 'attachments' ? '2px solid var(--acc)' : '2px solid transparent',
              background: 'transparent',
              color: activeTab === 'attachments' ? 'var(--acc)' : 'var(--label-3)',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <Icon name="fileText" size={13} />
            <span>فایل‌ها و مستندات</span>
            {attachments.length > 0 && (
              <span style={{ borderRadius: 10, background: 'color-mix(in srgb, #3b82f6 15%, transparent)', padding: '1px 6px', fontSize: 10, fontWeight: 800, color: '#3b82f6' }}>
                {toPersianDigits(attachments.length)}
              </span>
            )}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(activeTab === 'all' || activeTab === 'info') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="adm-field-label">عنوان چالش *</label>
            <input
              type="text"
              placeholder="مثال: چالش ۳۰ روزه کات و چربی‌سوزی پیشرفته"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label className="adm-field-label">زیرعنوان (توضیح کوتاه)</label>
            <input
              type="text"
              placeholder="یک خط درباره هدف و سبک تمرینات این چالش"
              value={form.subtitle}
              onChange={e => set('subtitle', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">دسته چالش</label>
              <CustomSelect
                value={form.category}
                onChange={e => {
                  const opt = CATEGORY_OPTIONS.find(c => c.value === e.target.value)
                  setForm(prev => ({ ...prev, category: e.target.value, categoryLabel: prev.categoryLabel || opt?.label || '' }))
                }}
                options={CATEGORY_OPTIONS}
              />
            </div>
            <div>
              <label className="adm-field-label">برچسب دسته (نمایشی)</label>
              <input
                type="text"
                placeholder="چربی‌سوزی و کات"
                value={form.categoryLabel}
                onChange={e => set('categoryLabel', e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">سطح دشواری</label>
              <input
                type="text"
                placeholder="مثال: متوسط تا پیشرفته"
                value={form.level}
                onChange={e => set('level', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="adm-field-label">تجهیزات مورد نیاز</label>
              <input
                type="text"
                placeholder="مثال: دمبل و وزن بدن"
                value={form.equipment}
                onChange={e => set('equipment', e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">مدت چالش (روز)</label>
              <input
                type="number"
                dir="ltr"
                min="7"
                max="120"
                value={form.durationDays}
                onChange={e => set('durationDays', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="adm-field-label">روز تمرین در هفته</label>
              <input
                type="number"
                dir="ltr"
                min="1"
                max="7"
                value={form.daysPerWeek}
                onChange={e => set('daysPerWeek', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="adm-field-label">مدت هر جلسه (دقیقه)</label>
              <input
                type="number"
                dir="ltr"
                min="5"
                max="180"
                value={form.sessionMinutes}
                onChange={e => set('sessionMinutes', e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="adm-field-label">تعداد شرکت‌کنندگان (نمایشی)</label>
            <input
              type="number"
              dir="ltr"
              min="0"
              step="1"
              placeholder="0 = بدون نمایش آمار شرکت‌کنندگان"
              value={form.participantsCount}
              onChange={e => set('participantsCount', e.target.value)}
              style={inputStyle}
            />
            <div style={{ marginTop: 6, fontSize: 11, color: 'var(--label-3)', lineHeight: 1.7 }}>
              فقط برای نمایش «X نفر تاکنون شرکت کرده‌اند» در صفحه معرفی؛ صفر یعنی این بخش نمایش داده نشود.
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">برچسب روی کارت (مثل «محبوب‌ترین چالش»)</label>
              <input
                type="text"
                placeholder="محبوب‌ترین چالش"
                value={form.badge}
                onChange={e => set('badge', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="adm-field-label">رنگ برچسب</label>
              <CustomSelect
                value={form.badgeTone}
                onChange={e => set('badgeTone', e.target.value)}
                options={BADGE_TONES}
              />
            </div>
          </div>

          <div>
            <label className="adm-field-label">آدرس تصویر کاور *</label>
            <input
              type="url"
              dir="ltr"
              placeholder="https://images.unsplash.com/..."
              value={form.image}
              onChange={e => set('image', e.target.value)}
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
              required
            />
          </div>

          <div>
            <label className="adm-field-label">آدرس گیف اختصاصی (اختیاری)</label>
            <input
              type="url"
              dir="ltr"
              placeholder="https://.../challenge.gif"
              value={form.gif}
              onChange={e => set('gif', e.target.value)}
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
            />
            {form.gif ? (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={publicMediaUrl(form.gif)}
                  alt="پیش‌نمایش گیف چالش"
                  style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--sep)' }}
                />
                <button
                  type="button"
                  onClick={() => set('gif', '')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--label-3)', fontSize: 12, cursor: 'pointer' }}
                >
                  حذف گیف
                </button>
              </div>
            ) : null}
          </div>

          <div>
            <label className="adm-field-label">آدرس ویدیو معرفی (اختیاری)</label>
            <input
              type="url"
              dir="ltr"
              placeholder="https://.../challenge-intro.mp4"
              value={form.videoUrl}
              onChange={e => set('videoUrl', e.target.value)}
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
            />
            <div style={{ marginTop: 6, fontSize: 11, color: 'var(--label-3)', lineHeight: 1.7 }}>
              در صفحه معرفی چالش، بالای بنر پخش می‌شود؛ اگر خالی باشد همان تصویر کاور نمایش داده می‌شود.
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">قیمت پکیج (تومان)</label>
              <input
                type="number"
                dir="ltr"
                min="0"
                step="1000"
                placeholder="0 = رایگان"
                value={form.price}
                onChange={e => set('price', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="adm-field-label">مربی سازنده</label>
              <div style={{
                ...inputStyle,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: challenge?.coachName ? 'var(--label)' : 'var(--label-3)',
              }}>
                <span>{challenge?.coachName || 'بدون مربی (کاتالوگ رسمی)'}</span>
                {challenge?.coachName ? <Icon name="person" size={13} /> : null}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">رنگ تأکید</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(form.accentColor) ? form.accentColor : '#f59e0b'}
                  onChange={e => set('accentColor', e.target.value)}
                  style={{ width: 40, height: 40, padding: 2, cursor: 'pointer', background: 'var(--surface-2)', border: '1px solid var(--sep)', borderRadius: 10 }}
                />
                <input
                  type="text"
                  dir="ltr"
                  value={form.accentColor}
                  onChange={e => set('accentColor', e.target.value)}
                  style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
                />
              </div>
            </div>
            <div>
              <label className="adm-field-label">گرادیان (class تزئینی)</label>
              <input
                type="text"
                dir="ltr"
                placeholder="from-amber-500/30 via-orange-600/20 to-transparent"
                value={form.gradient}
                onChange={e => set('gradient', e.target.value)}
                style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 11.5 }}
              />
            </div>
          </div>

          <div>
            <label className="adm-field-label">برچسب‌های کوچک (با ویرگول جدا کنید)</label>
            <input
              type="text"
              placeholder="مثال: HIIT، چربی‌سوزی، شکم و پهلو"
              value={form.tags}
              onChange={e => set('tags', e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label className="adm-field-label">نکات برجسته چالش (هر خط یک نکته)</label>
            <textarea
              rows={3}
              placeholder={'۴ جلسه در هفته، جلسات ۳۵ دقیقه‌ای\nترکیب حرکات قدرتی با فواصل استراحت کوتاه'}
              value={form.highlights}
              onChange={e => set('highlights', e.target.value)}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.8 }}
            />
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            borderRadius: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>نمایش در اپلیکیشن</div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>چالش‌های غیرفعال در کاروسل صفحه امروز دیده نمی‌شوند</div>
            </div>
            <input
              type="checkbox"
              checked={form.active}
              onChange={e => set('active', e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer', accentColor: 'var(--acc)' }}
            />
          </div>
        </div>
      )}

      {(activeTab === 'all' || activeTab === 'program') && (
        <div style={{ borderRadius: 14, border: '1px solid color-mix(in srgb, var(--acc) 25%, transparent)', background: 'color-mix(in srgb, var(--acc) 6%, transparent)', padding: '14px' }}>
          <CoachChallengeProgramEditor program={program} onChange={setProgram} />
        </div>
      )}

      {(activeTab === 'all' || activeTab === 'attachments') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>فایل‌ها و مستندات ضمیمه چالش</div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>جزوه PDF، اسلایدها یا فایل‌های دانلودی اختصاصی</div>
            </div>
            <button
              type="button"
              onClick={addAttachment}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 10,
                background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
                color: 'var(--acc)',
                border: 'none',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              <Icon name="plus" size={13} />
              <span>افزودن فایل</span>
            </button>
          </div>

          {attachments.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', borderRadius: 12, border: '1.5px dashed var(--sep)', color: 'var(--label-3)', fontSize: 12 }}>
              هنوز فایلی اضافه نشده است. با دکمه بالا می‌توانید جزوه یا لینک اضافه کنید.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {attachments.map((att, index) => (
                <div key={att.id || index} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
                      فایل {toPersianDigits(index + 1)}: {att.title || 'بدون عنوان'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--label-3)', cursor: 'pointer', padding: 4 }}
                    >
                      <Icon name="xmark" size={14} />
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 8 }}>
                    <input
                      type="text"
                      placeholder="عنوان فایل (مثال: جزوه راهنمای چالش.pdf)"
                      value={att.title}
                      onChange={e => updateAttachment(index, { title: e.target.value })}
                      style={inputStyle}
                    />
                    <select
                      value={att.type || 'pdf'}
                      onChange={e => updateAttachment(index, { type: e.target.value })}
                      style={inputStyle}
                    >
                      <option value="pdf">PDF (جزوه)</option>
                      <option value="doc">Word / سند</option>
                      <option value="zip">ZIP (فشرده)</option>
                      <option value="link">لینک خارجی</option>
                    </select>
                  </div>

                  <input
                    type="url"
                    dir="ltr"
                    placeholder="https://... لینک مستقیم دانلود فایل"
                    value={att.url}
                    onChange={e => updateAttachment(index, { url: e.target.value })}
                    style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }}
                  />

                  <input
                    type="text"
                    placeholder="توضیح کوتاه درباره این فایل (اختیاری)"
                    value={att.description || ''}
                    onChange={e => updateAttachment(index, { description: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

          {/* Submit buttons */}
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 2,
                padding: '11px',
                borderRadius: 12,
                background: 'var(--acc)',
                color: 'var(--on-acc)',
                border: 'none',
                fontSize: 13,
                fontWeight: 800,
                cursor: saving ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Icon name="check" size={15} />
              <span>{saving ? 'در حال ثبت...' : (challenge ? 'ذخیره تغییرات' : 'ایجاد چالش')}</span>
            </button>
          </div>
        </form>

        {previewOpen && (
          <ThirtyDayChallengeFlow
            challenge={previewChallenge}
            close={() => setPreviewOpen(false)}
          />
        )}
    </div>
  )
}
