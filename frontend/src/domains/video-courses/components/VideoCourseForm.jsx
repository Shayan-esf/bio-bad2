import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { parseVideoSource } from '../lib/video-source.js'
import { formatDuration } from '../lib/format.js'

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
  accentColor: '#8b5cf6',
}

let localKey = 0
const nextKey = () => `s_${++localKey}`

const splitList = value => String(value || '').split(',').map(item => item.trim()).filter(Boolean)

function fromInitial(initial) {
  if (!initial) return { fields: { ...EMPTY }, tags: '', highlights: '', faqs: [], sessions: [], attachments: [] }
  const fields = {}
  for (const key of Object.keys(EMPTY)) fields[key] = initial[key] === undefined || initial[key] === null ? EMPTY[key] : String(initial[key])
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

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-extrabold text-[var(--label-2)]">
        <span>{label}</span>
        {hint && <span className="text-[9.5px] font-bold text-[var(--label-3)]">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--purple)]/60'
const areaClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[11.5px] font-bold leading-relaxed text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--purple)]/60'

function SourceHint({ url }) {
  if (!url.trim()) return null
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
    <span className={`mt-1 flex items-center gap-1 text-[9.5px] font-bold ${good ? 'text-[var(--green)]' : 'text-amber-600 dark:text-amber-400'}`}>
      <Icon name={good ? 'checkCircle' : 'warning'} size={10} />
      <span>{label}</span>
    </span>
  )
}

export default function VideoCourseForm({ mode = 'admin', initial = null, onSubmit, busy = false, submitLabel = 'ذخیره دوره' }) {
  const [{ fields, tags, highlights, faqs, sessions, attachments = [] }, setState] = useState(() => fromInitial(initial))
  const [error, setError] = useState('')

  const setField = (key, value) => setState(prev => ({ ...prev, fields: { ...prev.fields, [key]: value } }))
  const setSessions = updater => setState(prev => ({ ...prev, sessions: updater(prev.sessions) }))
  const setFaqs = updater => setState(prev => ({ ...prev, faqs: updater(prev.faqs) }))
  const setAttachments = updater => setState(prev => ({ ...prev, attachments: updater(prev.attachments || []) }))

  const chapterOptions = [...new Set(sessions.map(s => s.chapter.trim()).filter(Boolean))]

  const addSession = () => setSessions(list => [
    ...list,
    {
      _key: nextKey(),
      title: '',
      chapter: '',
      description: '',
      videoUrl: '',
      textContent: '',
      attachmentUrl: '',
      attachmentTitle: '',
      attachmentType: 'pdf',
      minutes: '',
      isPreview: false,
    },
  ])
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

  const submit = event => {
    event.preventDefault()
    if (!fields.title.trim()) { setError('عنوان دوره الزامی است.'); return }
    const filled = sessions.filter(session => session.title.trim())
    if (sessions.length > filled.length) { setError('هر جلسه باید عنوان داشته باشد.'); return }
    const invalidAttachment = attachments.find(att => (att.title.trim() && !att.url.trim()) || (!att.title.trim() && att.url.trim()))
    if (invalidAttachment) { setError('برای هر فایل ضمیمه، هم عنوان و هم لینک دانلود الزامی است.'); return }
    setError('')
    onSubmit({
      ...fields,
      title: fields.title.trim(),
      price: Math.max(0, Math.round(Number(fields.price) || 0)),
      tags: splitList(tags),
      highlights: splitList(highlights),
      faqs: faqs.filter(faq => faq.q.trim() && faq.a.trim()).map(faq => ({ q: faq.q.trim(), a: faq.a.trim() })),
      sessions: filled.map(session => ({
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
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="m-0 text-[12.5px] font-black text-[var(--label)]">اطلاعات دوره</h3>

        <Field label="عنوان دوره">
          <input value={fields.title} onChange={event => setField('title', event.target.value)} className={inputClass} maxLength={150} placeholder="مثلاً: تمرین با وزن بدن در ۴ هفته" />
        </Field>

        <Field label="زیرعنوان" hint="حداکثر ۳۰۰ حرف">
          <input value={fields.subtitle} onChange={event => setField('subtitle', event.target.value)} className={inputClass} maxLength={300} placeholder="یک جمله درباره این دوره" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="دسته">
            <input value={fields.category} onChange={event => setField('category', event.target.value)} className={inputClass} maxLength={30} placeholder="strength" />
          </Field>
          <Field label="نام دسته">
            <input value={fields.categoryLabel} onChange={event => setField('categoryLabel', event.target.value)} className={inputClass} maxLength={60} placeholder="قدرتی" />
          </Field>
          <Field label="سطح">
            <input value={fields.level} onChange={event => setField('level', event.target.value)} className={inputClass} maxLength={60} placeholder="مبتدی" />
          </Field>
          <Field label="نشان" hint="اختیاری">
            <input value={fields.badge} onChange={event => setField('badge', event.target.value)} className={inputClass} maxLength={40} placeholder="پرفروش" />
          </Field>
          <Field label="قیمت (تومان)" hint="۰ = رایگان">
            <input type="number" inputMode="numeric" min="0" value={fields.price} onChange={event => setField('price', event.target.value)} className={inputClass} placeholder="۰" />
          </Field>
          <Field label="رنگ دوره">
            <input type="color" value={fields.accentColor} onChange={event => setField('accentColor', event.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1" />
          </Field>
        </div>

        <Field label="توضیحات">
          <textarea value={fields.description} onChange={event => setField('description', event.target.value)} rows={4} className={areaClass} maxLength={4000} placeholder="این دوره برای چه کسی است و چه چیزی به او می‌دهد؟" />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="لینک تصویر کاور">
            <input value={fields.coverImage} onChange={event => setField('coverImage', event.target.value)} className={inputClass} maxLength={500} placeholder="https://…" dir="ltr" />
          </Field>
          <Field label="ویدیو معرفی">
            <input value={fields.introVideoUrl} onChange={event => setField('introVideoUrl', event.target.value)} className={inputClass} maxLength={500} placeholder="https://…" dir="ltr" />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="برچسب‌ها" hint="با کاما جدا کن">
            <input value={tags} onChange={event => setState(prev => ({ ...prev, tags: event.target.value }))} className={inputClass} placeholder="قدرت، وزن بدن" />
          </Field>
          <Field label="نکات برجسته" hint="با کاما جدا کن">
            <input value={highlights} onChange={event => setState(prev => ({ ...prev, highlights: event.target.value }))} className={inputClass} placeholder="بدون تجهیزات، ۲۰ دقیقه‌ای" />
          </Field>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-[12.5px] font-black text-[var(--label)]">جلسات دوره</h3>
          <span className="text-[10px] font-bold text-[var(--label-3)]">{sessions.length} جلسه</span>
        </div>

        {sessions.length === 0 && (
          <p className="m-0 rounded-xl bg-[var(--surface-2)] px-3 py-3 text-[10.5px] font-bold text-[var(--label-3)]">
            هنوز جلسه‌ای اضافه نشده است. ویدیو را هرجا میزبانی می‌کنی، فقط لینکش را اینجا بگذار.
          </p>
        )}

        <datalist id="vc-chapter-options">
          {chapterOptions.map(title => <option key={title} value={title} />)}
        </datalist>

        <div className="space-y-3">
          {sessions.map((session, index) => (
            <div key={session._key} className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
              <div className="flex items-center gap-1.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[var(--purple)]/12 text-[10px] font-black text-[var(--purple)]">
                  {(index + 1).toLocaleString('fa-IR')}
                </span>
                <span className="min-w-0 flex-1 truncate text-[10.5px] font-bold text-[var(--label-2)]">
                  {session.title || 'جلسه بدون عنوان'}
                  {Number(session.minutes) > 0 && ` · ${formatDuration(Number(session.minutes) * 60)}`}
                </span>
                <button type="button" onClick={() => moveSession(session._key, -1)} disabled={index === 0} className="grid h-7 w-7 place-items-center rounded-lg text-[var(--label-2)] disabled:opacity-30" aria-label="جابه‌جایی به بالا">
                  <Icon name="chevronUp" size={13} />
                </button>
                <button type="button" onClick={() => moveSession(session._key, 1)} disabled={index === sessions.length - 1} className="grid h-7 w-7 place-items-center rounded-lg text-[var(--label-2)] disabled:opacity-30" aria-label="جابه‌جایی به پایین">
                  <Icon name="chevronDown" size={13} />
                </button>
                <button type="button" onClick={() => removeSession(session._key)} className="grid h-7 w-7 place-items-center rounded-lg text-rose-500" aria-label="حذف جلسه">
                  <Icon name="trash" size={13} />
                </button>
              </div>

              <input value={session.title} onChange={event => updateSession(session._key, { title: event.target.value })} className={inputClass} maxLength={160} placeholder="عنوان جلسه" />
              <input value={session.chapter} onChange={event => updateSession(session._key, { chapter: event.target.value })} className={inputClass} maxLength={120} list="vc-chapter-options" placeholder="فصل (اختیاری — جلسات هم‌فصل گروه می‌شوند)" />
              <div>
                <input value={session.videoUrl} onChange={event => updateSession(session._key, { videoUrl: event.target.value })} className={inputClass} maxLength={500} placeholder="لینک ویدیو (mp4، یوتیوب، آپارات…)" dir="ltr" />
                <SourceHint url={session.videoUrl} />
              </div>
              <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                <input type="number" inputMode="numeric" min="0" value={session.minutes} onChange={event => updateSession(session._key, { minutes: event.target.value })} className={inputClass} placeholder="مدت (دقیقه)" />
                <label className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[10.5px] font-bold text-[var(--label-2)]">
                  <input type="checkbox" checked={session.isPreview} onChange={event => updateSession(session._key, { isPreview: event.target.checked })} className="accent-[var(--purple)]" />
                  <span>پیش‌نمایش رایگان</span>
                </label>
              </div>
              <textarea value={session.description} onChange={event => updateSession(session._key, { description: event.target.value })} rows={2} className={areaClass} maxLength={800} placeholder="توضیح کوتاه جلسه (اختیاری)" />
              <Field label="محتوای متنی درس" hint="اختیاری — کنار ویدیو یا به‌تنهایی">
                <textarea value={session.textContent} onChange={event => updateSession(session._key, { textContent: event.target.value })} rows={5} className={areaClass} maxLength={20000} placeholder="متن درس را اینجا بنویس؛ با یک خط خالی بین پاراگراف‌ها جدا کن. این جلسه حتی بدون ویدیو هم قابل مطالعه است." />
              </Field>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 space-y-2">
                <div className="flex items-center gap-1.5 text-[10.5px] font-black text-[var(--label)]">
                  <Icon name="fileText" size={12} className="text-blue-500" />
                  <span>فایل تکمیلی یا داکیومنت اختصاصی این جلسه (اختیاری)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-2">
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
          ))}
        </div>

        <button type="button" onClick={addSession} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border)] py-2.5 text-[11px] font-black text-[var(--label-2)] active:scale-[0.99]">
          <Icon name="plus" size={13} />
          <span>افزودن جلسه</span>
        </button>
      </section>

      {/* Attachments & Documents */}
      <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-500/10 text-blue-500">
              <Icon name="fileText" size={15} />
            </span>
            <div>
              <h3 className="m-0 text-[13px] font-black text-[var(--label)]">فایل‌ها و مستندات ضمیمه</h3>
              <p className="m-0 text-[10px] font-bold text-[var(--label-3)]">
                جزوه PDF، اسلایدها، فایل تمرینی یا لینک‌های دانلودی کمکی دوره
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[10px] font-black text-[var(--label-2)]">
            {toPersianDigits(attachments.length)} فایل
          </span>
        </div>

        {attachments.length === 0 ? (
          <p className="m-0 rounded-xl bg-[var(--surface-2)] p-3 text-center text-[11px] font-bold text-[var(--label-3)]">
            هنوز فایلی برای دانلود اضافه نشده است (اختیاری).
          </p>
        ) : (
          <div className="space-y-3">
            {attachments.map((att, index) => (
              <div key={att._key} className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-lg bg-[var(--surface-3)] text-[10px] font-black text-[var(--label-2)]">
                      {toPersianDigits(index + 1)}
                    </span>
                    <span className="text-[11px] font-extrabold text-[var(--label)]">
                      {att.title || 'فایل بدون عنوان'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att._key)}
                    className="rounded-lg p-1.5 text-[var(--label-3)] hover:text-rose-500"
                    title="حذف فایل"
                  >
                    <Icon name="xmark" size={13} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_130px_auto]">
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
                  <label className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-[10.5px] font-bold text-[var(--label-2)]">
                    <input
                      type="checkbox"
                      checked={att.isPreview}
                      onChange={event => updateAttachment(att._key, { isPreview: event.target.checked })}
                      className="accent-blue-500"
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
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border)] py-2.5 text-[11px] font-black text-[var(--label-2)] active:scale-[0.99]"
        >
          <Icon name="plus" size={13} />
          <span>افزودن فایل ضمیمه / داکیومنت</span>
        </button>
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="m-0 text-[12.5px] font-black text-[var(--label)]">سوالات متداول</h3>
          <button type="button" onClick={() => setFaqs(list => [...list, { q: '', a: '' }])} className="inline-flex items-center gap-1 text-[10.5px] font-black text-[var(--purple)]">
            <Icon name="plus" size={12} />
            <span>افزودن</span>
          </button>
        </div>

        {faqs.length === 0 && <p className="m-0 text-[10.5px] font-bold text-[var(--label-3)]">سوالی ثبت نشده است.</p>}

        {faqs.map((faq, index) => (
          <div key={index} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <div className="flex items-center gap-2">
              <input value={faq.q} onChange={event => setFaqs(list => list.map((item, i) => (i === index ? { ...item, q: event.target.value } : item)))} className={inputClass} maxLength={200} placeholder="سوال" />
              <button type="button" onClick={() => setFaqs(list => list.filter((_, i) => i !== index))} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-rose-500" aria-label="حذف سوال">
                <Icon name="xmark" size={13} />
              </button>
            </div>
            <textarea value={faq.a} onChange={event => setFaqs(list => list.map((item, i) => (i === index ? { ...item, a: event.target.value } : item)))} rows={2} className={areaClass} maxLength={1000} placeholder="پاسخ" />
          </div>
        ))}
      </section>

      {error && (
        <p className="m-0 flex items-center gap-1.5 rounded-xl bg-rose-500/10 px-3 py-2.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
          <Icon name="warning" size={13} />
          <span>{error}</span>
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--purple)] text-[13px] font-black text-white transition-transform active:scale-[0.99] disabled:opacity-60"
      >
        {busy ? 'در حال ذخیره…' : submitLabel}
      </button>

      {mode === 'coach' && (
        <p className="m-0 text-center text-[10px] font-bold leading-relaxed text-[var(--label-3)]">
          دوره پس از تایید ادمین در کاتالوگ منتشر می‌شود.
        </p>
      )}
    </form>
  )
}
