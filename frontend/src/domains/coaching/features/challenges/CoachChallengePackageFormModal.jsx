import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import { ThirtyDayChallengeFlow } from '@domains/today/index.js'
import CoachChallengeProgramEditor from './CoachChallengeProgramEditor.jsx'
import ChallengeAttachmentsTab from './ChallengeAttachmentsTab.jsx'
import ChallengeFaqSection from './ChallengeFaqSection.jsx'
import { ChallengeCategoryAndScheduleFields, ChallengeMediaAndMetaFields, ChallengePresentationFields } from './ChallengeFormSections.jsx'
import { CATEGORIES, BADGE_TONES, MAX_MEDIA_BYTES, URL_PATTERN, PRICE_MAX, fieldClass, toLatinDigits, digitsOnly, FieldError, readAsDataUrl, splitList, normalizeProgram } from './challenge-package-form-helpers.js'

export default function CoachChallengePackageFormModal({
  coach,
  submission = null,
  seed = null,
  seedKind = 'preset',
  onClose,
  onSaved,
}) {
  const toast = useUI(s => s.toast)
  const source = submission || seed
  const [form, setForm] = useState(() => ({
    title: source?.title || '',
    subtitle: source?.subtitle || '',
    category: source?.category || 'fat_loss',
    categoryLabel: source?.categoryLabel || 'چربی‌سوزی و کات',
    level: source?.level || 'متوسط',
    durationDays: source?.durationDays ?? 30,
    daysPerWeek: source?.daysPerWeek ?? 4,
    sessionMinutes: source?.sessionMinutes ?? 35,
    participantsCount: source?.participantsCount ?? 0,
    equipment: source?.equipment || '',
    price: source?.price ?? '',
    image: source?.image || '',
    gif: source?.gif || '',
    videoUrl: source?.videoUrl || '',
    badge: source?.badge || 'پیشنهاد مربی',
    badgeTone: source?.badgeTone || 'cyan',
    accentColor: source?.accentColor || '#f59e0b',
    gradient: source?.gradient || '',
    tags: Array.isArray(source?.tags) ? source.tags.join('، ') : '',
    highlights: Array.isArray(source?.highlights) ? source.highlights.join('\n') : '',
    targetAudience: Array.isArray(source?.targetAudience) ? source.targetAudience.join('\n') : '',
    expectedOutcome: source?.expectedOutcome || '',
    coachNote: source?.coachNote || '',
    nutritionNote: source?.nutritionNote || '',
  }))
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'info' | 'presentation' | 'program' | 'attachments'
  const [previewOpen, setPreviewOpen] = useState(false)
  const [attachments, setAttachments] = useState(() => (Array.isArray(source?.attachments) ? source.attachments.map(a => ({ ...a })) : []))
  const [faqs, setFaqs] = useState(() => (Array.isArray(source?.faqs) ? source.faqs.map(f => ({ q: f?.q || '', a: f?.a || '' })) : []))
  const [program, setProgram] = useState(() => normalizeProgram(source?.program, source?.daysPerWeek))
  const [uploading, setUploading] = useState('')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  const addFaq = () => {
    setFaqs(prev => [...prev, { q: '', a: '' }])
  }
  const updateFaq = (index, patch) => {
    setFaqs(prev => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }
  const removeFaq = index => {
    setFaqs(prev => prev.filter((_, i) => i !== index))
  }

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

  const set = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const setNumber = (key, value, maxLength) => {
    set(key, digitsOnly(value).slice(0, maxLength))
  }

  const validateForm = () => {
    const next = {}
    const title = form.title.trim()
    const subtitle = form.subtitle.trim()
    const categoryLabel = form.categoryLabel.trim()
    const level = form.level.trim()
    const equipment = form.equipment.trim()
    const badge = form.badge.trim()
    const image = form.image.trim()
    const gif = form.gif.trim()
    const videoUrl = form.videoUrl.trim()
    const days = digitsOnly(form.daysPerWeek)
    const duration = digitsOnly(form.durationDays)
    const minutes = digitsOnly(form.sessionMinutes)
    const price = digitsOnly(form.price)

    if (!title) next.title = 'عنوان پکیج الزامی است'
    else if (title.length < 3) next.title = 'عنوان باید حداقل ۳ کاراکتر باشد'
    else if (title.length > 150) next.title = 'عنوان حداکثر ۱۵۰ کاراکتر است'

    if (subtitle.length > 300) next.subtitle = 'توضیح کوتاه حداکثر ۳۰۰ کاراکتر است'
    if (categoryLabel.length > 60) next.categoryLabel = 'برچسب دسته حداکثر ۶۰ کاراکتر است'
    if (level.length > 60) next.level = 'سطح دشواری حداکثر ۶۰ کاراکتر است'
    if (equipment.length > 120) next.equipment = 'تجهیزات حداکثر ۱۲۰ کاراکتر است'
    if (badge.length > 40) next.badge = 'برچسب کارت حداکثر ۴۰ کاراکتر است'

    if (!days || Number(days) < 1 || Number(days) > 7) next.daysPerWeek = 'عدد بین ۱ تا ۷ وارد کنید'
    if (!duration || Number(duration) < 7 || Number(duration) > 120) next.durationDays = 'عدد بین ۷ تا ۱۲۰ وارد کنید'
    if (!minutes || Number(minutes) < 5 || Number(minutes) > 180) next.sessionMinutes = 'عدد بین ۵ تا ۱۸۰ وارد کنید'
    if (price && Number(price) > PRICE_MAX) next.price = 'قیمت بیش از حد مجاز است'

    if (!gif && !image) next.image = 'یک گیف اختصاصی یا تصویر کاور بگذارید'
    else if (image && (!URL_PATTERN.test(image) || image.length > 500)) next.image = 'آدرس تصویر معتبر نیست'
    if (gif && (!URL_PATTERN.test(gif) || gif.length > 500)) next.gif = 'آدرس گیف معتبر نیست'
    if (videoUrl && (!URL_PATTERN.test(videoUrl) || videoUrl.length > 500)) next.videoUrl = 'آدرس ویدیو معتبر نیست'

    const tagList = splitList(form.tags)
    if (tagList.length > 12) next.tags = 'حداکثر ۱۲ برچسب مجاز است'
    else if (tagList.some(tag => tag.length > 30)) next.tags = 'هر برچسب حداکثر ۳۰ کاراکتر است'

    const highlightList = splitList(form.highlights, /\n+/)
    if (highlightList.length > 12) next.highlights = 'حداکثر ۱۲ سرفصل مجاز است'
    else if (highlightList.some(item => item.length > 160)) next.highlights = 'هر سرفصل حداکثر ۱۶۰ کاراکتر است'

    return next
  }

  const livePrice = useMemo(() => {
    const value = Number(form.price)
    return Number.isFinite(value) && value > 0 ? value : 0
  }, [form.price])

  const readiness = useMemo(() => {
    const hasMedia = Boolean(form.image.trim() || form.gif.trim() || form.videoUrl.trim())
    const hasCore = Boolean(form.title.trim().length >= 3 && hasMedia)
    const hasProgram = program.days.some(day => day.rest || (day.exercises || []).length > 0)
    const hasAudienceOrHighlights = splitList(form.targetAudience, /\n+/).length > 0 || splitList(form.highlights, /\n+/).length > 0
    const hasGuidance = Boolean(form.coachNote.trim() || form.nutritionNote.trim() || form.expectedOutcome.trim())
    const hasExtras = attachments.some(a => a.title.trim() && a.url.trim()) || faqs.some(f => f.q.trim() && f.a.trim())
    const checks = [
      { id: 'core', label: 'عنوان و کاور', done: hasCore },
      { id: 'program', label: 'برنامه روزها', done: hasProgram },
      { id: 'audience', label: 'مخاطب و ویژگی‌ها', done: hasAudienceOrHighlights },
      { id: 'guidance', label: 'پیام مربی و تغذیه', done: hasGuidance },
      { id: 'extras', label: 'فایل یا سوالات', done: hasExtras },
    ]
    const doneCount = checks.filter(c => c.done).length
    return { checks, percent: Math.round((doneCount / checks.length) * 100) }
  }, [form, program, attachments, faqs])

  const previewChallenge = useMemo(() => ({
    id: submission?.id || 'preview_ch',
    title: form.title.trim() || 'عنوان چالش',
    subtitle: form.subtitle.trim(),
    badge: form.badge.trim(),
    badgeTone: form.badgeTone || 'cyan',
    category: form.category,
    categoryLabel: form.categoryLabel.trim() || CATEGORIES.find(c => c.value === form.category)?.label || 'چالش ۳۰ روزه',
    level: form.level.trim() || 'متوسط',
    durationDays: Number(digitsOnly(form.durationDays)) || 30,
    daysPerWeek: Number(digitsOnly(form.daysPerWeek)) || 4,
    sessionMinutes: Number(digitsOnly(form.sessionMinutes)) || 30,
    participantsCount: Math.max(0, Number(digitsOnly(form.participantsCount)) || 0),
    equipment: form.equipment.trim(),
    image: form.image.trim() || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    gif: form.gif.trim(),
    videoUrl: form.videoUrl.trim(),
    price: livePrice,
    coachId: coach?.id,
    coachName: coach?.name || 'مربی شما',
    coachPhoto: coach?.photoUrl || coach?.avatarUrl,
    accentColor: form.accentColor || '#f59e0b',
    gradient: form.gradient.trim(),
    tags: splitList(form.tags),
    highlights: splitList(form.highlights, /\n+/),
    targetAudience: splitList(form.targetAudience, /\n+/),
    expectedOutcome: form.expectedOutcome.trim(),
    coachNote: form.coachNote.trim(),
    nutritionNote: form.nutritionNote.trim(),
    faqs: faqs.filter(f => f.q.trim() && f.a.trim()),
    program: program.days.some(day => day.rest || (day.exercises || []).length > 0) ? program : null,
    attachments: attachments.filter(a => a.title.trim() || a.url.trim()),
    active: true,
  }), [form, livePrice, coach, program, attachments, faqs, submission?.id])

  const handleUpload = async (file, kind) => {
    if (!file) return
    if (file.size > MAX_MEDIA_BYTES) {
      toast('حجم فایل باید کمتر از ۱۲ مگابایت باشد')
      return
    }
    if (kind === 'gif' && !['image/gif', 'image/webp'].includes(file.type)) {
      toast('برای گیف فقط فایل GIF یا WebP مجاز است')
      return
    }
    if (kind === 'image' && !file.type.startsWith('image/')) {
      toast('فایل انتخاب‌شده تصویر نیست')
      return
    }
    setUploading(kind)
    try {
      const data = await readAsDataUrl(file)
      const res = await api('/api/coach/media/upload', {
        method: 'POST',
        body: JSON.stringify({ data, name: file.name || `challenge_${kind}` }),
      })
      if (!res?.url) throw new Error('آپلود انجام نشد')
      set(kind, res.url)
      toast(kind === 'gif' ? 'گیف اختصاصی آپلود شد' : 'تصویر کاور آپلود شد')
    } catch (err) {
      toast(err.message || 'خطا در آپلود فایل')
    } finally {
      setUploading('')
    }
  }

  const handleSubmit = async event => {
    event.preventDefault()
    const validation = validateForm()
    setErrors(validation)
    if (Object.keys(validation).length > 0) {
      toast('لطفاً فیلدهای مشخص‌شده را اصلاح کنید')
      return
    }
    if (!coach?.id) {
      toast('پروفایل مربی پیدا نشد؛ دوباره وارد شوید')
      return
    }

    try {
      setSaving(true)
      const category = CATEGORIES.find(item => item.value === form.category)
      await api('/api/coach/thirty-day-challenges/submit', {
        method: 'POST',
        body: JSON.stringify({
          id: submission?.id || undefined,
          coachId: coach.id,
          userId: coach.userId || undefined,
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          category: form.category,
          categoryLabel: form.categoryLabel.trim() || category?.label || 'چالش ۳۰ روزه',
          level: form.level.trim(),
          durationDays: Number(digitsOnly(form.durationDays)) || 30,
          daysPerWeek: Number(digitsOnly(form.daysPerWeek)) || 4,
          sessionMinutes: Number(digitsOnly(form.sessionMinutes)) || 30,
          participantsCount: Math.max(0, Number(digitsOnly(form.participantsCount)) || 0),
          equipment: form.equipment.trim(),
          price: Math.max(0, Math.round(Number(digitsOnly(form.price)) || 0)),
          image: form.image.trim(),
          gif: form.gif.trim(),
          videoUrl: form.videoUrl.trim(),
          badge: form.badge.trim(),
          badgeTone: form.badgeTone,
          accentColor: form.accentColor,
          gradient: form.gradient.trim(),
          tags: splitList(form.tags),
          highlights: splitList(form.highlights, /\n+/),
          targetAudience: splitList(form.targetAudience, /\n+/),
          expectedOutcome: form.expectedOutcome.trim(),
          coachNote: form.coachNote.trim(),
          nutritionNote: form.nutritionNote.trim(),
          faqs: faqs.filter(f => f.q.trim() && f.a.trim()),
          program: program.days.some(day => day.rest || (day.exercises || []).length > 0) ? program : null,
          attachments: attachments.filter(a => a.title.trim() || a.url.trim()),
        }),
      })

      toast(submission
        ? 'تغییرات ذخیره و برای تایید ادمین ارسال شد'
        : 'چالش برای بررسی ادمین ارسال شد؛ پس از تایید در کاتالوگ منتشر می‌شود')
      onSaved?.()
      onClose?.()
    } catch (err) {
      toast(err.message || 'خطا در ثبت چالش')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[150] flex flex-col bg-[var(--surface)] text-start sm:items-center sm:justify-center sm:bg-black/60 sm:p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--surface)] shadow-2xl sm:h-auto sm:max-h-[min(92vh,calc(100dvh-24px))] sm:w-[min(94vw,640px)] sm:rounded-[26px] sm:border sm:border-[var(--border)]"
        onClick={event => event.stopPropagation()}
      >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 pb-3.5 pt-[max(14px,env(safe-area-inset-top))] sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Icon name="trophy" size={19} />
          </span>
          <div className="min-w-0">
            <h2 className="m-0 truncate text-sm font-black text-[var(--label)]">
              {submission
                ? 'ویرایش و ارسال مجدد پکیج'
                : seed
                  ? seedKind === 'duplicate'
                    ? 'ساخت نسخه جدید پکیج'
                    : 'ساخت پکیج از قالب آماده'
                  : 'ساخت پکیج چالش ۳۰ روزه'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[10.5px] font-bold text-[var(--label-3)]">
              {seed && !submission ? 'مشخصات و قیمت را متناسب با خودت تغییر بده' : 'برنامه، قیمت و گیف اختصاصی خودت را بساز'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[10.5px] font-black text-amber-600 dark:text-amber-300 transition-transform active:scale-[0.98]"
            title="مشاهده صفحه معرفی و دوره همانطور که شاگردان می‌بینند"
          >
            <Icon name="eye" size={13} />
            <span className="hidden sm:inline">پیش‌نمایش صفحه چالش</span>
            <span className="sm:hidden">پیش‌نمایش</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-3)] text-[var(--label-2)] hover:opacity-80"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="بخش‌های فرم پکیج چالش"
        className="flex border-b border-[var(--border)] bg-[var(--surface)] px-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          onClick={() => setActiveTab('all')}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[11.5px] font-black transition-colors ${
            activeTab === 'all'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="layers" size={13} />
          <span>همه بخش‌ها</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'info'}
          onClick={() => setActiveTab('info')}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[11.5px] font-black transition-colors ${
            activeTab === 'info'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="info" size={13} />
          <span>مشخصات و کاور</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'presentation'}
          onClick={() => setActiveTab('presentation')}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[11.5px] font-black transition-colors ${
            activeTab === 'presentation'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="sparkles" size={13} />
          <span>محتوای معرفی و سوالات</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'program'}
          onClick={() => setActiveTab('program')}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[11.5px] font-black transition-colors ${
            activeTab === 'program'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="dumbbell" size={13} />
          <span>برنامه روزها (صفحه دوره)</span>
          <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-black text-amber-600 dark:text-amber-400">
            {toPersianDigits(program.days.length)} روز
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'attachments'}
          onClick={() => setActiveTab('attachments')}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-[11.5px] font-black transition-colors ${
            activeTab === 'attachments'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-[var(--label-3)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="fileText" size={13} />
          <span>فایل‌ها و مستندات</span>
          {attachments.length > 0 && (
            <span className="rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-black text-blue-600 dark:text-blue-400">
              {toPersianDigits(attachments.length)}
            </span>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex-1 space-y-3.5 overflow-y-auto p-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:pb-4">
        {/* Coach Page Readiness Meter */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-[var(--label)]">امتیاز تکمیل صفحه چالش</span>
            <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10.5px] font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(readiness.percent)}٪
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
              style={{ width: `${readiness.percent}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {readiness.checks.map(check => (
              <span
                key={check.id}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                  check.done
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[var(--surface)] text-[var(--label-3)]'
                }`}
              >
                <Icon name={check.done ? 'check' : 'dot'} size={9} />
                <span>{check.label}</span>
              </span>
            ))}
          </div>
        </div>
        {(activeTab === 'all' || activeTab === 'info') && (
          <div className="space-y-3.5">
            {seed && !submission && seedKind !== 'duplicate' && (
          <div className="flex items-start gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/8 px-3 py-2.5">
            <Icon name="crown" size={14} className="mt-0.5 shrink-0 text-indigo-500" />
            <p className="m-0 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">
              این پکیج از قالب آماده «{seed.title}» شروع شده؛ برنامه، مشخصات، گیف و قیمت را متناسب با خودت تغییر بده.
            </p>
          </div>
        )}

        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">عنوان پکیج چالش *</label>
          <input
            type="text"
            value={form.title}
            onChange={event => set('title', event.target.value)}
            placeholder="مثال: چالش ۳۰ روزه تراش سیکس‌پک با کوچ اختصاصی"
            maxLength={150}
            aria-invalid={Boolean(errors.title)}
            className={`${fieldClass} ${errors.title ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.title} />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label)]">توضیح کوتاه</label>
          <input
            type="text"
            value={form.subtitle}
            onChange={event => set('subtitle', event.target.value)}
            placeholder="هدف این پکیج و سبک تمرینش را یک خطی بنویس"
            maxLength={300}
            aria-invalid={Boolean(errors.subtitle)}
            className={`${fieldClass} ${errors.subtitle ? 'border-rose-500/60' : ''}`}
          />
          <FieldError message={errors.subtitle} />
        </div>

        <ChallengeCategoryAndScheduleFields
          form={form}
          set={set}
          setForm={setForm}
          setNumber={setNumber}
          errors={errors}
        />

        <ChallengeMediaAndMetaFields
          form={form}
          set={set}
          errors={errors}
          uploading={uploading}
          handleUpload={handleUpload}
        />
      </div>
    )}

    {(activeTab === 'all' || activeTab === 'presentation') && (
      <ChallengePresentationFields
        form={form}
        set={set}
        faqs={faqs}
        addFaq={addFaq}
        removeFaq={removeFaq}
        updateFaq={updateFaq}
      />
    )}

    {(activeTab === 'all' || activeTab === 'program') && (
      <div className="space-y-3">
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 p-3">
          <CoachChallengeProgramEditor program={program} onChange={setProgram} />
        </div>
      </div>
    )}

    {(activeTab === 'all' || activeTab === 'attachments') && (
      <ChallengeAttachmentsTab
        attachments={attachments}
        addAttachment={addAttachment}
        updateAttachment={updateAttachment}
        removeAttachment={removeAttachment}
        handleAttachmentFile={async () => {}}
      />
    )}

        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5">
          <div className="min-w-0">
            <div className="text-[11px] font-black text-[var(--label)]">درآمد پکیج</div>
            <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
              {livePrice > 0
                ? `${formatToman(livePrice)} تومان برای هر شاگرد`
                : 'قیمت صفر یعنی نمایش رایگان در کاتالوگ'}
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10.5px] font-black text-emerald-700 dark:text-emerald-300">
            {toPersianDigits(Number(digitsOnly(form.durationDays)) || 30)} روزه
          </span>
        </div>

        <div className="rounded-xl border border-sky-500/20 bg-sky-500/8 px-3 py-2.5 text-[10.5px] leading-relaxed text-sky-800 dark:text-sky-300">
          پس از ارسال، ادمین پکیج را بررسی می‌کند. با تایید، کارت چالش در کاتالوگ «چالش‌های ۳۰ روزه» و صفحه امروز منتشر می‌شود.
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] py-2.5 text-xs font-black text-[var(--label)]"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-[2] rounded-xl bg-[var(--accent)] py-2.5 text-xs font-black text-[var(--on-acc)] shadow-md disabled:opacity-60"
          >
            {saving ? 'در حال ارسال...' : submission ? 'ذخیره و ارسال مجدد' : 'ارسال برای تایید ادمین'}
          </button>
        </div>
      </form>
      </div>

      {previewOpen && (
        <ThirtyDayChallengeFlow
          challenge={previewChallenge}
          previewMode
          close={() => setPreviewOpen(false)}
        />
      )}
    </div>
  )
}


