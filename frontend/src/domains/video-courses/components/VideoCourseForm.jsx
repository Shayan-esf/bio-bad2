import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { parseVideoSource } from '../lib/video-source.js'
import { formatDuration, formatPrice } from '../lib/format.js'
import VideoEmbed from './VideoEmbed.jsx'

const EMPTY = {
  title: '',
  subtitle: '',
  description: '',
  badge: '',
  category: '',
  categoryLabel: '',
  level: '',
  coverImage: '',
  introVideoUrl: '',
  price: '',
  accentColor: '#155dfc',
}

const CATEGORY_PRESETS = [
  { id: 'strength', label: 'قدرتی' },
  { id: 'fat_loss', label: 'چربی‌سوزی' },
  { id: 'cardio', label: 'هوازی' },
  { id: 'mobility', label: 'انعطاف و اصلاحی' },
  { id: 'core', label: 'میان‌تنه' },
  { id: 'nutrition', label: 'تغذیه ورزشی' },
]

const LEVEL_PRESETS = ['مبتدی', 'متوسط', 'پیشرفته', 'همه سطوح']
const PRICE_PRESETS = [0, 99000, 199000, 390000]
const ACCENT_SWATCHES = ['#155dfc', '#15803d', '#7131f5', '#f97316', '#ec4899', '#0ea5e9']

let localKey = 0
const nextKey = () => `s_${++localKey}`

const splitList = value => String(value || '').split(/[,،]/).map(item => item.trim()).filter(Boolean)

function fromInitial(initial) {
  if (!initial) return { fields: { ...EMPTY }, tags: '', highlights: '', faqs: [], sessions: [], attachments: [] }
  const fields = {}
  for (const key of Object.keys(EMPTY)) {
    fields[key] = initial[key] === undefined || initial[key] === null ? EMPTY[key] : String(initial[key])
  }
  if (fields.price === '0') fields.price = ''
  return {
    fields,
    tags: (initial.tags || []).join('، '),
    highlights: (initial.highlights || []).join('، '),
    faqs: (initial.faqs || []).map(faq => ({ q: faq.q || '', a: faq.a || '' })),
    sessions: (initial.sessions || []).map(session => ({
      _key: nextKey(),
      title: session.title || '',
      chapter: session.chapter || '',
      description: session.description || '',
      videoUrl: session.videoUrl || '',
      textContent: session.textContent || '',
      attachmentUrl: session.attachmentUrl || '',
      attachmentTitle: session.attachmentTitle || '',
      attachmentType: session.attachmentType || 'pdf',
      minutes: Math.round((Number(session.durationSec) || 0) / 60) || '',
      isPreview: !!session.isPreview,
    })),
    attachments: (initial.attachments || []).map(att => ({
      _key: nextKey(),
      title: att.title || '',
      url: att.url || '',
      description: att.description || '',
      type: att.type || 'pdf',
      isPreview: !!att.isPreview,
    })),
  }
}

function SectionHeader({ icon, iconBg, iconColor, title, subtitle, badge }) {
  return (
    <div className="flex items-center justify-between gap-2.5">
      <div className="flex items-center gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          <Icon name={icon} size={18} />
        </span>
        <div>
          <h3 className="m-0 text-[15px] font-black text-[var(--label)]">{title}</h3>
          {subtitle && <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">{subtitle}</p>}
        </div>
      </div>
      {badge && (
        <span className="shrink-0 rounded-full bg-[var(--surface-3)] px-2.5 py-1 text-[10.5px] font-black text-[var(--label-2)]">
          {badge}
        </span>
      )}
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[11.5px] font-extrabold text-[var(--label-2)]">
        <span>{label}</span>
        {hint && <span className="text-[10px] font-bold text-[var(--label-3)]">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-[12.5px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)] focus:bg-[var(--surface)]'
const areaClass =
  'w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3 text-[12.5px] font-bold leading-relaxed text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)] focus:bg-[var(--surface)]'

function SourceHint({ url }) {
  if (!String(url || '').trim()) return null
  const source = parseVideoSource(url)
  const label = {
    native: 'فایل مستقیم — داخل برنامه پخش می‌شود',
    youtube: 'یوتیوب — داخل برنامه پخش می‌شود',
    vimeo: 'ویمئو — داخل برنامه پخش می‌شود',
    aparat: 'آپارات — داخل برنامه پخش می‌شود',
    external: 'لینک خارجی — فقط باز شدن در مرورگر',
  }[source.kind]
  const good = source.kind !== 'external'
  return (
    <span className={`mt-1.5 flex items-center gap-1.5 text-[10.5px] font-bold ${good ? 'text-[#15803d] dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
      <Icon name={good ? 'checkCircle' : 'warning'} size={12} />
      <span>{label}</span>
    </span>
  )
}

export default function VideoCourseForm({
  mode = 'admin',
  initial = null,
  onSubmit,
  onPreview,
  busy = false,
  submitLabel = 'ذخیره دوره',
}) {
  const [{ fields, tags, highlights, faqs, sessions, attachments = [] }, setState] = useState(() => fromInitial(initial))
  const [error, setError] = useState('')
  const [coverBroken, setCoverBroken] = useState(false)
  const [showIntroPreview, setShowIntroPreview] = useState(false)
  const [collapsedSessions, setCollapsedSessions] = useState(() => new Set())

  const setField = (key, value) => {
    if (key === 'coverImage') setCoverBroken(false)
    setState(prev => ({ ...prev, fields: { ...prev.fields, [key]: value } }))
  }
  const setSessions = updater => setState(prev => ({ ...prev, sessions: updater(prev.sessions) }))
  const setFaqs = updater => setState(prev => ({ ...prev, faqs: updater(prev.faqs) }))
  const setAttachments = updater => setState(prev => ({ ...prev, attachments: updater(prev.attachments || []) }))

  const chapterOptions = [...new Set(sessions.map(s => s.chapter.trim()).filter(Boolean))]
  const totalDurationSec = useMemo(
    () => sessions.reduce((sum, s) => sum + Math.max(0, Math.round(Number(s.minutes) || 0) * 60), 0),
    [sessions]
  )

  const toggleSessionCollapse = key => {
    setCollapsedSessions(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const addSession = () => {
    const key = nextKey()
    setSessions(list => [
      ...list,
      {
        _key: key,
        title: '',
        chapter: list.length ? list[list.length - 1].chapter || '' : '',
        description: '',
        videoUrl: '',
        textContent: '',
        attachmentUrl: '',
        attachmentTitle: '',
        attachmentType: 'pdf',
        minutes: '',
        isPreview: list.length === 0,
      },
    ])
  }

  const duplicateSession = key => {
    setSessions(list => {
      const idx = list.findIndex(item => item._key === key)
      if (idx < 0) return list
      const src = list[idx]
      const copy = [...list]
      copy.splice(idx + 1, 0, {
        ...src,
        _key: nextKey(),
        title: src.title ? `${src.title} (کپی)` : '',
      })
      return copy
    })
  }

  const updateSession = (key, patch) => setSessions(list => list.map(item => (item._key === key ? { ...item, ...patch } : item)))
  const removeSession = key => setSessions(list => list.filter(item => item._key !== key))
  const moveSession = (key, delta) => setSessions(list => {
    const index = list.findIndex(item => item._key === key)
    const next = index + delta
    if (index < 0 || next < 0 || next >= list.length) return list
    const copy = [...list]
    const [item] = copy.splice(index, 1)
    copy.splice(next, 0, item)
    return copy
  })

  const addAttachment = () => setAttachments(list => [
    ...list,
    { _key: nextKey(), title: '', url: '', description: '', type: 'pdf', isPreview: false },
  ])
  const updateAttachment = (key, patch) => setAttachments(list => list.map(item => (item._key === key ? { ...item, ...patch } : item)))
  const removeAttachment = key => setAttachments(list => list.filter(item => item._key !== key))

  const buildPayload = () => {
    const filled = sessions.filter(session => session.title.trim())
    return {
      ...fields,
      title: fields.title.trim(),
      price: Math.max(0, Math.round(Number(fields.price) || 0)),
      tags: splitList(tags),
      highlights: splitList(highlights),
      faqs: faqs.filter(faq => faq.q.trim() && faq.a.trim()).map(faq => ({ q: faq.q.trim(), a: faq.a.trim() })),
      sessions: filled.map((session, i) => ({
        id: `preview_${i + 1}`,
        title: session.title.trim(),
        chapter: session.chapter.trim(),
        description: session.description.trim(),
        videoUrl: session.videoUrl.trim(),
        textContent: session.textContent.trim(),
        attachmentUrl: (session.attachmentUrl || '').trim(),
        attachmentTitle: (session.attachmentTitle || '').trim(),
        attachmentType: (session.attachmentType || 'pdf').trim(),
        durationSec: Math.max(0, Math.round(Number(session.minutes) || 0) * 60),
        isPreview: !!session.isPreview,
      })),
      attachments: attachments
        .filter(att => att.title.trim() || att.url.trim())
        .map(att => ({
          title: att.title.trim(),
          url: att.url.trim(),
          description: att.description.trim(),
          type: att.type.trim() || 'pdf',
          isPreview: !!att.isPreview,
        })),
    }
  }

  const submit = event => {
    event.preventDefault()
    if (!fields.title.trim()) { setError('عنوان دوره الزامی است.'); return }
    const filled = sessions.filter(session => session.title.trim())
    if (sessions.length > filled.length) { setError('هر جلسه باید عنوان داشته باشد.'); return }
    const invalidAttachment = attachments.find(att => (att.title.trim() && !att.url.trim()) || (!att.title.trim() && att.url.trim()))
    if (invalidAttachment) { setError('برای هر فایل ضمیمه، هم عنوان و هم لینک دانلود الزامی است.'); return }
    setError('')
    const payload = buildPayload()
    onSubmit({
      ...payload,
      sessions: payload.sessions.map(({ id: _dropId, ...rest }) => rest),
    })
  }

  const readiness = useMemo(() => {
    const checks = [
      { id: 'title', label: 'عنوان و زیرعنوان کامل', ok: !!fields.title.trim() && !!fields.subtitle.trim() },
      { id: 'cover', label: 'تصویر کاور جذاب', ok: !!fields.coverImage.trim() && !coverBroken },
      { id: 'intro', label: 'ویدیو معرفی دوره', ok: !!fields.introVideoUrl.trim() },
      { id: 'sessions', label: 'حداقل یک جلسه با ویدیو یا متن', ok: sessions.some(s => s.title.trim() && (s.videoUrl.trim() || s.textContent.trim())) },
      { id: 'preview', label: 'حداقل یک پیش‌نمایش رایگان', ok: Number(fields.price) <= 0 || sessions.some(s => s.isPreview) },
    ]
    const done = checks.filter(c => c.ok).length
    return { checks, done, total: checks.length, percent: Math.round((done / checks.length) * 100) }
  }, [fields, sessions, coverBroken])

  const jumpTo = id => {
    if (typeof document === 'undefined') return
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <form onSubmit={submit} className="space-y-4" dir="rtl">
      {/* Sticky Quick Jump Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[
          { id: 'vcf-basic', label: 'اطلاعات پایه' },
          { id: 'vcf-media', label: 'رسانه و ظاهر' },
          { id: 'vcf-sessions', label: `جلسات (${toPersianDigits(sessions.length)})` },
          { id: 'vcf-attachments', label: `فایل‌ها (${toPersianDigits(attachments.length)})` },
          { id: 'vcf-faq', label: `سوالات (${toPersianDigits(faqs.length)})` },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => jumpTo(tab.id)}
            className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Section 1: Basic Info */}
      <section id="vcf-basic" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <SectionHeader
          icon="book"
          iconBg="#e0f2fe"
          iconColor="#0ea5e9"
          title="اطلاعات دوره"
          subtitle="عنوان، دسته‌بندی، سطح و قیمت‌گذاری"
        />

        <Field label="عنوان دوره">
          <input
            value={fields.title}
            onChange={event => setField('title', event.target.value)}
            className={inputClass}
            maxLength={150}
            placeholder="مثلاً: تمرین با وزن بدن در ۴ هفته"
          />
        </Field>

        <Field label="زیرعنوان" hint="حداکثر ۳۰۰ حرف">
          <input
            value={fields.subtitle}
            onChange={event => setField('subtitle', event.target.value)}
            className={inputClass}
            maxLength={300}
            placeholder="یک جمله درباره نتیجه این دوره"
          />
        </Field>

        {/* Quick Category Chips */}
        <div>
          <span className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-3)]">انتخاب سریع دسته‌بندی</span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_PRESETS.map(cat => {
              const active = fields.category === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setState(prev => ({
                    ...prev,
                    fields: { ...prev.fields, category: cat.id, categoryLabel: cat.label },
                  }))}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition-colors ${
                    active
                      ? 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] ring-1 ring-[var(--border)]'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="دسته">
            <input value={fields.category} onChange={event => setField('category', event.target.value)} className={inputClass} maxLength={30} placeholder="strength" />
          </Field>
          <Field label="نام دسته">
            <input value={fields.categoryLabel} onChange={event => setField('categoryLabel', event.target.value)} className={inputClass} maxLength={60} placeholder="قدرتی" />
          </Field>
        </div>

        {/* Level & Badge */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Field label="سطح">
              <input value={fields.level} onChange={event => setField('level', event.target.value)} className={inputClass} maxLength={60} placeholder="مبتدی" />
            </Field>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {LEVEL_PRESETS.map(lvl => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setField('level', lvl)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    fields.level === lvl ? 'bg-[var(--brand-blue)] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <Field label="نشان" hint="اختیاری">
            <input value={fields.badge} onChange={event => setField('badge', event.target.value)} className={inputClass} maxLength={40} placeholder="پرفروش" />
          </Field>
        </div>

        {/* Price with Live Preview */}
        <div>
          <Field label="قیمت (تومان)" hint={Number(fields.price) > 0 ? formatPrice(fields.price) : '۰ = رایگان'}>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={fields.price}
              onChange={event => setField('price', event.target.value)}
              className={inputClass}
              placeholder="۰"
            />
          </Field>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PRICE_PRESETS.map(val => (
              <button
                key={val}
                type="button"
                onClick={() => setField('price', val ? String(val) : '')}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  (Number(fields.price) || 0) === val
                    ? 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
                    : 'bg-[var(--surface-3)] text-[var(--label-2)]'
                }`}
              >
                {val === 0 ? 'رایگان' : formatPrice(val)}
              </button>
            ))}
          </div>
        </div>

        <Field label="توضیحات">
          <textarea
            value={fields.description}
            onChange={event => setField('description', event.target.value)}
            rows={4}
            className={areaClass}
            maxLength={4000}
            placeholder="این دوره برای چه کسی است و چه چیزی به او می‌دهد؟"
          />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="برچسب‌ها" hint="با کاما جدا کن">
            <input value={tags} onChange={event => setState(prev => ({ ...prev, tags: event.target.value }))} className={inputClass} placeholder="قدرت، وزن بدن" />
          </Field>
          <Field label="نکات برجسته" hint="با کاما جدا کن">
            <input value={highlights} onChange={event => setState(prev => ({ ...prev, highlights: event.target.value }))} className={inputClass} placeholder="بدون تجهیزات، ۲۰ دقیقه‌ای" />
          </Field>
        </div>
      </section>

      {/* Section 2: Media & Visual Appearance */}
      <section id="vcf-media" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <SectionHeader
          icon="image"
          iconBg="#f3e8ff"
          iconColor="#7131f5"
          title="رسانه و ظاهر دوره"
          subtitle="تصویر کاور، ویدیو معرفی و رنگ شاخص"
        />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="space-y-2">
            <Field label="لینک تصویر کاور">
              <input
                value={fields.coverImage}
                onChange={event => setField('coverImage', event.target.value)}
                className={inputClass}
                maxLength={500}
                placeholder="https://…"
                dir="ltr"
              />
            </Field>
            {fields.coverImage.trim() && (
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]">
                {!coverBroken ? (
                  <img
                    src={publicMediaUrl(fields.coverImage)}
                    alt="پیش‌نمایش کاور"
                    onError={() => setCoverBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-rose-500">
                    <Icon name="warning" size={18} />
                    <span className="text-[10.5px] font-bold">تصویر بارگذاری نشد؛ لینک را بررسی کن.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Field label="ویدیو معرفی">
              <input
                value={fields.introVideoUrl}
                onChange={event => setField('introVideoUrl', event.target.value)}
                className={inputClass}
                maxLength={500}
                placeholder="https://…"
                dir="ltr"
              />
            </Field>
            <SourceHint url={fields.introVideoUrl} />
            {fields.introVideoUrl.trim() && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowIntroPreview(v => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface-3)] px-3 py-1.5 text-[11px] font-extrabold text-[var(--label)]"
                >
                  <Icon name={showIntroPreview ? 'xmark' : 'play'} size={12} />
                  <span>{showIntroPreview ? 'بستن تست پخش' : 'تست پخش ویدیو معرفی'}</span>
                </button>
                {showIntroPreview && (
                  <div className="mt-2">
                    <VideoEmbed url={fields.introVideoUrl} title="ویدیو معرفی" poster={fields.coverImage} rounded="rounded-2xl" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Accent Color Swatches */}
        <div>
          <span className="mb-2 block text-[11.5px] font-extrabold text-[var(--label-2)]">رنگ دوره</span>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_SWATCHES.map(color => (
              <button
                key={color}
                type="button"
                aria-label={`رنگ ${color}`}
                onClick={() => setField('accentColor', color)}
                className={`h-8 w-8 rounded-full transition-transform ${
                  fields.accentColor === color ? 'scale-110 ring-2 ring-[var(--label)] ring-offset-2 ring-offset-[var(--surface)]' : ''
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            <input
              type="color"
              aria-label="انتخاب رنگ دلخواه"
              value={fields.accentColor}
              onChange={event => setField('accentColor', event.target.value)}
              className="h-8 w-10 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-0.5"
            />
          </div>
        </div>
      </section>

      {/* Section 3: Sessions */}
      <section id="vcf-sessions" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <SectionHeader
          icon="layers"
          iconBg="#dcfce7"
          iconColor="#15803d"
          title="جلسات دوره"
          subtitle={totalDurationSec > 0 ? `مدت کل: ${formatDuration(totalDurationSec)}` : 'ویدیو، درس متنی یا فایل تمرینی'}
          badge={`${toPersianDigits(sessions.length)} جلسه`}
        />

        {sessions.length === 0 && (
          <p className="m-0 rounded-2xl bg-[var(--surface-2)] px-4 py-4 text-center text-[11.5px] font-bold text-[var(--label-3)]">
            هنوز جلسه‌ای اضافه نشده است. ویدیو را هرجا میزبانی می‌کنی، فقط لینکش را اینجا بگذار.
          </p>
        )}

        <datalist id="vc-chapter-options">
          {chapterOptions.map(title => <option key={title} value={title} />)}
        </datalist>

        <div className="space-y-3">
          {sessions.map((session, index) => {
            const collapsed = collapsedSessions.has(session._key)
            return (
              <div key={session._key} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]">
                {/* Session Card Header */}
                <div className="flex items-center gap-2 p-3">
                  <button
                    type="button"
                    onClick={() => toggleSessionCollapse(session._key)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-[var(--brand-blue)]/15 text-[11px] font-black text-[var(--brand-blue)]">
                      {toPersianDigits(index + 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[12.5px] font-black text-[var(--label)]">
                          {session.title || 'جلسه بدون عنوان'}
                        </span>
                        {session.isPreview && (
                          <span className="shrink-0 rounded-full bg-[#eaf9f1] px-2 py-0.5 text-[9px] font-black text-[#15803d]">
                            رایگان
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[var(--label-3)]">
                        {session.chapter && <span>{session.chapter}</span>}
                        {Number(session.minutes) > 0 && <span>· {formatDuration(Number(session.minutes) * 60)}</span>}
                        {session.videoUrl.trim() && <span>· ویدیو</span>}
                        {session.textContent.trim() && <span>· متن</span>}
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => duplicateSession(session._key)}
                      className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-[var(--surface)]"
                      aria-label="کپی جلسه"
                      title="کپی جلسه"
                    >
                      <Icon name="copy" size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSession(session._key, -1)}
                      disabled={index === 0}
                      className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-[var(--surface)] disabled:opacity-30"
                      aria-label="جابه‌جایی به بالا"
                    >
                      <Icon name="chevronUp" size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSession(session._key, 1)}
                      disabled={index === sessions.length - 1}
                      className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-[var(--surface)] disabled:opacity-30"
                      aria-label="جابه‌جایی به پایین"
                    >
                      <Icon name="chevronDown" size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSession(session._key)}
                      className="grid h-8 w-8 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                      aria-label="حذف جلسه"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>

                {/* Session Body */}
                {!collapsed && (
                  <div className="space-y-2.5 border-t border-[var(--border)] bg-[var(--surface)]/55 p-3">
                    <input
                      value={session.title}
                      onChange={event => updateSession(session._key, { title: event.target.value })}
                      className={inputClass}
                      maxLength={160}
                      placeholder="عنوان جلسه"
                    />
                    <input
                      value={session.chapter}
                      onChange={event => updateSession(session._key, { chapter: event.target.value })}
                      className={inputClass}
                      maxLength={120}
                      list="vc-chapter-options"
                      placeholder="فصل (اختیاری — جلسات هم‌فصل گروه می‌شوند)"
                    />
                    <div>
                      <input
                        value={session.videoUrl}
                        onChange={event => updateSession(session._key, { videoUrl: event.target.value })}
                        className={inputClass}
                        maxLength={500}
                        placeholder="لینک ویدیو (mp4، یوتیوب، آپارات…)"
                        dir="ltr"
                      />
                      <SourceHint url={session.videoUrl} />
                    </div>
                    <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        value={session.minutes}
                        onChange={event => updateSession(session._key, { minutes: event.target.value })}
                        className={inputClass}
                        placeholder="مدت (دقیقه)"
                      />
                      <label className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11.5px] font-bold text-[var(--label)]">
                        <input
                          type="checkbox"
                          checked={session.isPreview}
                          onChange={event => updateSession(session._key, { isPreview: event.target.checked })}
                          className="accent-[var(--brand-blue)]"
                        />
                        <span>پیش‌نمایش رایگان</span>
                      </label>
                    </div>
                    <textarea
                      value={session.description}
                      onChange={event => updateSession(session._key, { description: event.target.value })}
                      rows={2}
                      className={areaClass}
                      maxLength={800}
                      placeholder="توضیح کوتاه جلسه (اختیاری)"
                    />
                    <Field label="محتوای متنی درس" hint="اختیاری — کنار ویدیو یا به‌تنهایی">
                      <textarea
                        value={session.textContent}
                        onChange={event => updateSession(session._key, { textContent: event.target.value })}
                        rows={4}
                        className={areaClass}
                        maxLength={20000}
                        placeholder="متن درس را اینجا بنویس؛ با یک خط خالی بین پاراگراف‌ها جدا کن."
                      />
                    </Field>

                    <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
                        <Icon name="fileText" size={13} className="text-[var(--brand-blue)]" />
                        <span>فایل تکمیلی اختصاصی این جلسه (اختیاری)</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_136px]">
                        <input
                          value={session.attachmentTitle || ''}
                          onChange={event => updateSession(session._key, { attachmentTitle: event.target.value })}
                          className={inputClass}
                          maxLength={160}
                          placeholder="عنوان فایل این جلسه (مثال: برگه تمرین جلسه.pdf)"
                        />
                        <select
                          value={session.attachmentType || 'pdf'}
                          onChange={event => updateSession(session._key, { attachmentType: event.target.value })}
                          className={inputClass}
                        >
                          <option value="pdf">PDF (جزوه)</option>
                          <option value="doc">Word / سند</option>
                          <option value="zip">ZIP (فشرده)</option>
                          <option value="audio">فایل صوتی</option>
                          <option value="link">لینک خارجی</option>
                        </select>
                      </div>
                      <input
                        value={session.attachmentUrl || ''}
                        onChange={event => updateSession(session._key, { attachmentUrl: event.target.value })}
                        className={inputClass}
                        maxLength={500}
                        placeholder="لینک دانلود فایل این جلسه (https://...)"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <button
          type="button"
          onClick={addSession}
          className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] transition-colors hover:border-[var(--brand-blue)] active:scale-[0.99]"
        >
          <Icon name="plus" size={14} />
          <span>افزودن جلسه</span>
        </button>
      </section>

      {/* Section 4: Course Attachments & Documents */}
      <section id="vcf-attachments" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <SectionHeader
          icon="fileText"
          iconBg="#e0f2fe"
          iconColor="#155dfc"
          title="فایل‌ها و مستندات ضمیمه"
          subtitle="جزوه PDF، اسلایدها، فایل تمرینی یا لینک‌های دانلودی دوره"
          badge={`${toPersianDigits(attachments.length)} فایل`}
        />

        {attachments.length === 0 ? (
          <p className="m-0 rounded-2xl bg-[var(--surface-2)] p-3.5 text-center text-[11.5px] font-bold text-[var(--label-3)]">
            هنوز فایلی برای دانلود اضافه نشده است (اختیاری).
          </p>
        ) : (
          <div className="space-y-3">
            {attachments.map((att, index) => (
              <div key={att._key} className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-lg bg-[var(--surface-3)] text-[10.5px] font-black text-[var(--label-2)]">
                      {toPersianDigits(index + 1)}
                    </span>
                    <span className="text-[12px] font-extrabold text-[var(--label)]">
                      {att.title || 'فایل بدون عنوان'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att._key)}
                    className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-3)] hover:text-rose-500"
                    title="حذف فایل"
                  >
                    <Icon name="xmark" size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_136px_auto]">
                  <input
                    value={att.title}
                    onChange={event => updateAttachment(att._key, { title: event.target.value })}
                    className={inputClass}
                    maxLength={160}
                    placeholder="عنوان فایل یا جزوه دوره (مثال: جزوه اصول تمرین.pdf)"
                  />
                  <select
                    value={att.type}
                    onChange={event => updateAttachment(att._key, { type: event.target.value })}
                    className={inputClass}
                  >
                    <option value="pdf">PDF (کتابچه/جزوه)</option>
                    <option value="doc">Word / سند</option>
                    <option value="zip">ZIP (فایل فشرده)</option>
                    <option value="audio">فایل صوتی / پادکست</option>
                    <option value="link">لینک خارجی / داکیومنت</option>
                  </select>
                  <label className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px] font-bold text-[var(--label-2)]">
                    <input
                      type="checkbox"
                      checked={att.isPreview}
                      onChange={event => updateAttachment(att._key, { isPreview: event.target.checked })}
                      className="accent-[var(--brand-blue)]"
                    />
                    <span>دانلود رایگان (پیش‌نمایش)</span>
                  </label>
                </div>

                <input
                  value={att.url}
                  onChange={event => updateAttachment(att._key, { url: event.target.value })}
                  className={inputClass}
                  maxLength={500}
                  placeholder="لینک مستقیم دانلود فایل دوره (https://...)"
                  dir="ltr"
                />

                <input
                  value={att.description}
                  onChange={event => updateAttachment(att._key, { description: event.target.value })}
                  className={inputClass}
                  maxLength={300}
                  placeholder="توضیح کوتاه درباره این فایل (اختیاری)"
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addAttachment}
          className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] transition-colors hover:border-[var(--brand-blue)] active:scale-[0.99]"
        >
          <Icon name="plus" size={14} />
          <span>افزودن فایل ضمیمه / داکیومنت</span>
        </button>
      </section>

      {/* Section 5: FAQs */}
      <section id="vcf-faq" className="space-y-3.5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <SectionHeader
            icon="chat"
            iconBg="#ffedd5"
            iconColor="#f97316"
            title="سوالات متداول"
            subtitle="پاسخ به تردیدهای رایج پیش از ثبت‌نام"
          />
          <button
            type="button"
            onClick={() => setFaqs(list => [...list, { q: '', a: '' }])}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-[var(--surface-3)] px-3 text-[11px] font-black text-[var(--label)]"
          >
            <Icon name="plus" size={13} />
            <span>افزودن</span>
          </button>
        </div>

        {faqs.length === 0 && <p className="m-0 text-[11.5px] font-bold text-[var(--label-3)]">سوالی ثبت نشده است.</p>}

        {faqs.map((faq, index) => (
          <div key={index} className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <div className="flex items-center gap-2">
              <input
                value={faq.q}
                onChange={event => setFaqs(list => list.map((item, i) => (i === index ? { ...item, q: event.target.value } : item)))}
                className={inputClass}
                maxLength={200}
                placeholder="سوال"
              />
              <button
                type="button"
                onClick={() => setFaqs(list => list.filter((_, i) => i !== index))}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                aria-label="حذف سوال"
              >
                <Icon name="xmark" size={14} />
              </button>
            </div>
            <textarea
              value={faq.a}
              onChange={event => setFaqs(list => list.map((item, i) => (i === index ? { ...item, a: event.target.value } : item)))}
              rows={2}
              className={areaClass}
              maxLength={1000}
              placeholder="پاسخ"
            />
          </div>
        ))}
      </section>

      {/* Quality / Readiness Checklist for Coach */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon name="sparkles" size={16} className="text-[var(--brand-blue)]" />
            <span className="text-[13px] font-black text-[var(--label)]">آمادگی انتشار دوره</span>
          </div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-black"
            style={
              readiness.percent >= 80
                ? { backgroundColor: '#eaf9f1', color: '#15803d' }
                : { backgroundColor: '#fef3c7', color: '#b45309' }
            }
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: readiness.percent >= 80 ? '#22c55e' : '#f59e0b' }}
            />
            <span>{toPersianDigits(readiness.done)} از {toPersianDigits(readiness.total)}</span>
          </span>
        </div>

        <ul className="m-0 mt-3 grid list-none gap-1.5 p-0 sm:grid-cols-2">
          {readiness.checks.map(item => (
            <li
              key={item.id}
              className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] font-bold ${
                item.ok ? 'bg-[#eaf9f1]/60 text-[#15803d] dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
              }`}
            >
              <Icon name={item.ok ? 'checkCircle' : 'info'} size={13} className="shrink-0" />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {error && (
        <p className="m-0 flex items-center gap-2 rounded-2xl bg-rose-500/10 px-4 py-3 text-[12px] font-bold text-rose-600 dark:text-rose-400">
          <Icon name="warning" size={15} />
          <span>{error}</span>
        </p>
      )}

      {/* Action Footer */}
      <div className="flex flex-col gap-2 sm:flex-row">
        {onPreview && (
          <button
            type="button"
            onClick={() => onPreview(buildPayload())}
            className="flex h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 text-[13px] font-black text-[var(--label)] transition-transform active:scale-[0.99] sm:w-auto"
          >
            <Icon name="play" size={15} className="text-[var(--brand-blue)]" />
            <span>پیش‌نمایش شاگرد</span>
          </button>
        )}

        <button
          type="submit"
          disabled={busy}
          className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0a090a] text-[13.5px] font-black text-white shadow-sm transition-transform active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:text-[#0a090a]"
        >
          {busy ? 'در حال ذخیره…' : submitLabel}
        </button>
      </div>

      {mode === 'coach' && (
        <p className="m-0 text-center text-[11px] font-bold leading-relaxed text-[var(--label-3)]">
          دوره پس از تایید ادمین در کاتالوگ منتشر می‌شود.
        </p>
      )}
    </form>
  )
}
