import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankOverlay from './BankOverlay.jsx'

const fa = toPersianDigits

export const BODY_PARTS_LIST = [
  { id: 'chest', label: 'سینه', defaultTg: 'pectorals' },
  { id: 'back', label: 'پشت و زیربغل', defaultTg: 'lats' },
  { id: 'shoulders', label: 'سرشانه و دلتوئید', defaultTg: 'delts' },
  { id: 'arms', label: 'بازو (جلو و پشت)', defaultTg: 'biceps' },
  { id: 'legs', label: 'پا و باسن', defaultTg: 'quads' },
  { id: 'core', label: 'شکم و فیله', defaultTg: 'abs' },
  { id: 'cardio', label: 'کاردیو و تمرینات تنفسی', defaultTg: 'cardiovascular system' },
]

export const TARGET_MUSCLE_OPTIONS = {
  chest: [
    { id: 'pectorals', label: 'سینه کامل (Pectorals)' },
    { id: 'upper chest', label: 'بالا سینه (Clavicular)' },
    { id: 'lower chest', label: 'زیر سینه (Sternal/Costal)' },
  ],
  back: [
    { id: 'lats', label: 'زیربغل / لاتیسیموس (Lats)' },
    { id: 'upper back', label: 'بخش بالایی پشت / رومبوئید' },
    { id: 'traps', label: 'کول / ذوزنقه‌ای (Traps)' },
    { id: 'spine', label: 'فیله و راست‌کننده ستون فقرات' },
  ],
  shoulders: [
    { id: 'delts', label: 'سرشانه عمومی (Deltoids)' },
    { id: 'anterior deltoid', label: 'دلتوئید قدامی / جلوی سرشانه' },
    { id: 'lateral deltoid', label: 'دلتوئید جانبی / سرشانه بغل' },
    { id: 'posterior deltoid', label: 'دلتوئید خلفی / پشت سرشانه' },
  ],
  arms: [
    { id: 'biceps', label: 'جلو بازو (Biceps)' },
    { id: 'triceps', label: 'پشت بازو (Triceps)' },
    { id: 'brachialis', label: 'براکیالیس (Brachialis)' },
    { id: 'forearms', label: 'ساعد (Forearms)' },
  ],
  legs: [
    { id: 'quads', label: 'چهارسر ران (Quads)' },
    { id: 'hamstrings', label: 'پشت پا / همسترینگ (Hamstrings)' },
    { id: 'glutes', label: 'باسن / سرینی (Glutes)' },
    { id: 'calves', label: 'ساق پا (Calves)' },
    { id: 'adductors', label: 'داخل ران (Adductors)' },
    { id: 'abductors', label: 'خارج ران (Abductors)' },
  ],
  core: [
    { id: 'abs', label: 'راست شکمی / سیکس‌پک (Abs)' },
    { id: 'obliques', label: 'مورب شکمی / پهلوها (Obliques)' },
    { id: 'core', label: 'عضلات مرکزی عمقی (Core)' },
    { id: 'lower back', label: 'گودی کمر / فیله' },
  ],
  cardio: [
    { id: 'cardiovascular system', label: 'سیستم قلبی‌عروقی و تنفسی' },
  ],
}

export const EQUIPMENT_OPTIONS = [
  { id: 'dumbbell', label: 'دمبل' },
  { id: 'barbell', label: 'هالتر' },
  { id: 'cable', label: 'سیم‌کش' },
  { id: 'leverage machine', label: 'دستگاه اهرمی / ماشینی' },
  { id: 'smith machine', label: 'دستگاه اسمیت' },
  { id: 'body weight', label: 'وزن بدن' },
  { id: 'kettlebell', label: 'کتل‌بل' },
  { id: 'band', label: 'کش مقاومتی' },
  { id: 'ez barbell', label: 'هالتر EZ' },
]

const createDraft = () => ({
  name: '',
  nameEn: '',
  bp: 'chest',
  tg: 'pectorals',
  primaries: ['pectorals'],
  secondaries: [],
  eq: 'dumbbell',
  mediaType: 'url', // 'url' | 'upload'
  gifUrl: '',
  cues: [''],
  mistakes: [''],
  tempo: '3-0-1-0',
  rest: 90,
  desc: '',
})

const SECTION_CLASS =
  'space-y-3.5 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-sm sm:p-5'
// 16px on phones stops iOS Safari from zooming the whole panel when a field gets focus.
const FIELD_CLASS =
  'h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-base font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] sm:text-xs'
const LABEL_CLASS = 'mb-1.5 block text-[11px] font-bold text-[var(--label-2)]'

const SECTION_TONES = {
  amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  rose: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
}

function SectionHead({ icon, tone = 'amber', children }) {
  return (
    <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-xl ${SECTION_TONES[tone]}`}>
        <Icon name={icon} size={14} />
      </span>
      <span className="min-w-0">{children}</span>
    </div>
  )
}

export default function CreateCustomExerciseModal({
  isOpen,
  onClose,
  onSave,
  initialItem = null,
  saving = false,
}) {
  const [draft, setDraft] = useState(createDraft)
  const [error, setError] = useState('')
  const [activeMediaTab, setActiveMediaTab] = useState('url')
  const [mediaPreviewError, setMediaPreviewError] = useState(false)
  const fileInputRef = useRef(null)
  const nameInputRef = useRef(null)

  const isEdit = Boolean(initialItem?.id)

  useEffect(() => {
    if (!isOpen) return
    if (initialItem) {
      const p = initialItem.payload || initialItem
      const initialCues = Array.isArray(p.cues?.fa)
        ? p.cues.fa
        : Array.isArray(p.cues)
        ? p.cues
        : ['']
      const initialMistakes = Array.isArray(p.mistakes?.fa)
        ? p.mistakes.fa
        : Array.isArray(p.mistakes)
        ? p.mistakes
        : ['']
      const mediaUrl = p.gifUrl || p.media?.url || ''

      setDraft({
        name: p.name || p.n || initialItem.title || '',
        nameEn: p.nameEn || '',
        bp: p.bp || 'chest',
        tg: p.tg || 'pectorals',
        primaries: Array.isArray(p.primaries) && p.primaries.length ? p.primaries : [p.tg || 'pectorals'],
        secondaries: Array.isArray(p.secondaries) ? p.secondaries : [],
        eq: p.eq || 'dumbbell',
        mediaType: mediaUrl.startsWith('data:') ? 'upload' : 'url',
        gifUrl: mediaUrl,
        cues: initialCues.length ? initialCues : [''],
        mistakes: initialMistakes.length ? initialMistakes : [''],
        tempo: p.tempo || '3-0-1-0',
        rest: Number(p.rest) || 90,
        desc: p.desc || '',
      })
      setActiveMediaTab(mediaUrl.startsWith('data:') ? 'upload' : 'url')
    } else {
      setDraft(createDraft())
      setActiveMediaTab('url')
    }
    setError('')
    setMediaPreviewError(false)
  }, [isOpen, initialItem])

  const targetMuscleList = useMemo(() => {
    return TARGET_MUSCLE_OPTIONS[draft.bp] || TARGET_MUSCLE_OPTIONS.chest
  }, [draft.bp])

  const handleBpChange = newBp => {
    const list = TARGET_MUSCLE_OPTIONS[newBp] || TARGET_MUSCLE_OPTIONS.chest
    const defaultTg = list[0]?.id || 'pectorals'
    setDraft(prev => ({
      ...prev,
      bp: newBp,
      tg: defaultTg,
      primaries: [defaultTg],
      secondaries: [],
    }))
  }

  const handleFileUpload = e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 20 * 1024 * 1024) {
      setError('حجم فایل انتخابی بیش از ۲۰ مگابایت است. لطفاً فایل سبک‌تری انتخاب کنید.')
      return
    }
    setError('')
    setMediaPreviewError(false)
    const reader = new FileReader()
    reader.onload = evt => {
      const result = evt.target?.result
      if (typeof result === 'string') {
        setDraft(prev => ({ ...prev, gifUrl: result }))
      }
    }
    reader.onerror = () => {
      setError('خطا در خواندن فایل گیف/ویدیو.')
    }
    reader.readAsDataURL(file)
  }

  const isVideo = useMemo(() => {
    const url = draft.gifUrl?.toLowerCase() || ''
    return url.endsWith('.mp4') || url.endsWith('.webm') || url.startsWith('data:video')
  }, [draft.gifUrl])

  // Cues manipulation
  const updateCue = (index, value) => {
    setDraft(prev => {
      const next = [...prev.cues]
      next[index] = value
      return { ...prev, cues: next }
    })
  }

  const addCue = () => {
    setDraft(prev => ({ ...prev, cues: [...prev.cues, ''] }))
  }

  const removeCue = index => {
    setDraft(prev => ({
      ...prev,
      cues: prev.cues.filter((_, i) => i !== index),
    }))
  }

  // Mistakes manipulation
  const updateMistake = (index, value) => {
    setDraft(prev => {
      const next = [...prev.mistakes]
      next[index] = value
      return { ...prev, mistakes: next }
    })
  }

  const addMistake = () => {
    setDraft(prev => ({ ...prev, mistakes: [...prev.mistakes, ''] }))
  }

  const removeMistake = index => {
    setDraft(prev => ({
      ...prev,
      mistakes: prev.mistakes.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (saving) return

    const name = draft.name.trim()
    if (!name) {
      setError('نام فارسی حرکت را وارد کنید.')
      nameInputRef.current?.focus()
      return
    }

    const cleanCues = draft.cues.map(c => c.trim()).filter(Boolean)
    const cleanMistakes = draft.mistakes.map(m => m.trim()).filter(Boolean)

    const exercisePayload = {
      id: initialItem?.payload?.id || initialItem?.id || `cex_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      n: name,
      nameEn: draft.nameEn.trim(),
      bp: draft.bp,
      tg: draft.tg,
      primaries: [draft.tg],
      secondaries: draft.secondaries,
      eq: draft.eq,
      gifUrl: draft.gifUrl.trim(),
      media: draft.gifUrl.trim()
        ? {
            url: draft.gifUrl.trim(),
            kind: isVideo ? 'video' : 'gif',
          }
        : undefined,
      cues: cleanCues.length ? { fa: cleanCues } : undefined,
      mistakes: cleanMistakes.length ? { fa: cleanMistakes } : undefined,
      tempo: draft.tempo.trim() || '3-0-1-0',
      rest: Number(draft.rest) || 90,
      desc: draft.desc.trim(),
      custom: true,
      isCoachExercise: true,
    }

    const bankRecord = {
      kind: 'exercise',
      title: name,
      subtitle: draft.nameEn.trim() || targetMuscleList.find(t => t.id === draft.tg)?.label || draft.tg,
      source: 'custom_coach',
      payload: exercisePayload,
      ...(isEdit ? { id: initialItem.id } : {}),
    }

    onSave?.(bankRecord)
  }

  return (
    <BankOverlay
      open={isOpen}
      onClose={onClose}
      label={isEdit ? 'ویرایش حرکت اختصاصی مربی' : 'ثبت حرکت و گیف اختصاصی مربی'}
      full
    >
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
        {/* Header */}
        <header className="flex items-center gap-2.5 border-b border-[var(--sep)] bg-gradient-to-l from-amber-500/12 via-transparent to-transparent px-3 pb-2.5 pt-[calc(var(--sat)+10px)] sm:gap-3 sm:px-6 sm:pb-3 sm:pt-[calc(var(--sat)+12px)]">
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فرم"
            className="bank-lift grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-[13px] font-black text-[var(--label)] sm:text-base">
              {isEdit ? 'ویرایش حرکت اختصاصی' : 'حرکت و گیف اختصاصی مربی'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[10.5px] font-bold text-[var(--label-3)]">
              فقط برای شما و شاگردان شما
            </p>
          </div>
        </header>

        {/* Body */}
        <div className="bank-scroll-y min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl space-y-3.5 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6">
            {/* Section 1: Names */}
            <div className={SECTION_CLASS}>
              <SectionHead icon="barbell">مشخصات حرکت</SectionHead>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cex-name" className={LABEL_CLASS}>
                    نام فارسی حرکت <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="cex-name"
                    ref={nameInputRef}
                    type="text"
                    value={draft.name}
                    onChange={e => {
                      setDraft(prev => ({ ...prev, name: e.target.value }))
                      setError('')
                    }}
                    placeholder="مثال: پرس بالا سینه دمبل"
                    className={`${FIELD_CLASS} focus:border-amber-500`}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="cex-name-en" className={LABEL_CLASS}>
                    نام انگلیسی (اختیاری)
                  </label>
                  <input
                    id="cex-name-en"
                    type="text"
                    dir="ltr"
                    value={draft.nameEn}
                    onChange={e => setDraft(prev => ({ ...prev, nameEn: e.target.value }))}
                    placeholder="Incline DB Press"
                    className={`${FIELD_CLASS} text-left focus:border-amber-500`}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Custom GIF / Video with Live Preview */}
            <div className={SECTION_CLASS}>
              <SectionHead icon="video">گیف یا ویدیوی تکنیک</SectionHead>

              <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1 text-[11px] font-bold sm:max-w-xs">
                <button
                  type="button"
                  aria-pressed={activeMediaTab === 'url'}
                  onClick={() => setActiveMediaTab('url')}
                  className={`bank-lift h-9 rounded-xl transition-all ${
                    activeMediaTab === 'url'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  لینک (URL)
                </button>
                <button
                  type="button"
                  aria-pressed={activeMediaTab === 'upload'}
                  onClick={() => setActiveMediaTab('upload')}
                  className={`bank-lift h-9 rounded-xl transition-all ${
                    activeMediaTab === 'upload'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  آپلود فایل
                </button>
              </div>

              <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_184px] lg:items-start">
                <div className="min-w-0 space-y-3">
                  {activeMediaTab === 'url' ? (
                    <div>
                      <label htmlFor="cex-media-url" className={LABEL_CLASS}>
                        آدرس مستقیم گیف یا ویدیو
                      </label>
                      <div className="relative" dir="ltr">
                        <input
                          id="cex-media-url"
                          type="url"
                          value={draft.gifUrl}
                          onChange={e => {
                            setDraft(prev => ({ ...prev, gifUrl: e.target.value }))
                            setMediaPreviewError(false)
                          }}
                          placeholder="https://example.com/exercise.gif"
                          className={`${FIELD_CLASS} pe-9 text-left focus:border-amber-500`}
                        />
                        {draft.gifUrl && (
                          <button
                            type="button"
                            aria-label="پاک کردن آدرس رسانه"
                            onClick={() => {
                              setDraft(prev => ({ ...prev, gifUrl: '' }))
                              setMediaPreviewError(false)
                            }}
                            className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] hover:text-[var(--label)]"
                          >
                            <Icon name="xmark" size={14} />
                          </button>
                        )}
                      </div>
                      <p className="m-0 mt-1.5 text-[10.5px] font-medium text-[var(--label-3)]">
                        لینک مستقیم GIF، MP4 یا تصویر متحرک.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/gif,image/webp,video/mp4,video/webm"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="bank-lift flex w-full items-center gap-2.5 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] p-2.5 text-start transition-colors hover:border-amber-500/50 hover:bg-amber-500/5"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          <Icon name="arrowUp" size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-black text-[var(--label)]">
                            انتخاب فایل از دستگاه
                          </span>
                          <span className="mt-0.5 block text-[10px] font-medium text-[var(--label-3)]">
                            GIF, MP4, WebM — حداکثر ۲۰ مگابایت
                          </span>
                        </span>
                      </button>
                    </div>
                  )}

                  <p className="m-0 flex items-start gap-1.5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
                    <Icon name="info" size={13} className="mt-0.5 shrink-0" />
                    <span>این گیف فقط برای شما و شاگردانی که این حرکت را دارند نمایش داده می‌شود.</span>
                  </p>
                </div>

                {/* Live Preview */}
                <div className="flex items-center gap-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5 lg:flex-col lg:items-stretch lg:gap-2">
                  <div className="relative grid aspect-square w-[76px] shrink-0 place-items-center overflow-hidden rounded-xl bg-black/5 dark:bg-black/30 lg:w-full">
                    {draft.gifUrl && !mediaPreviewError ? (
                      isVideo ? (
                        <video
                          src={publicMediaUrl(draft.gifUrl)}
                          autoPlay
                          loop
                          muted
                          playsInline
                          onError={() => setMediaPreviewError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={publicMediaUrl(draft.gifUrl)}
                          alt="پیش‌نمایش گیف مربی"
                          onError={() => setMediaPreviewError(true)}
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <Icon name="image" size={22} className="opacity-40" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 lg:text-center">
                    <p className="m-0 text-[11px] font-black text-[var(--label)]">پیش‌نمایش زنده</p>
                    <p className="m-0 mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
                      {mediaPreviewError
                        ? 'فایل قابل نمایش نیست'
                        : draft.gifUrl
                          ? isVideo
                            ? 'ویدیو آماده پخش'
                            : 'گیف آماده نمایش'
                          : 'هنوز رسانه‌ای اضافه نشده'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Anatomy & Equipment */}
            <div className={SECTION_CLASS}>
              <SectionHead icon="dumbbell">آناتومی و تجهیزات</SectionHead>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label htmlFor="cex-body-part" className={LABEL_CLASS}>
                    بخش بدن
                  </label>
                  <select
                    id="cex-body-part"
                    value={draft.bp}
                    onChange={e => handleBpChange(e.target.value)}
                    className={`${FIELD_CLASS} focus:border-amber-500`}
                  >
                    {BODY_PARTS_LIST.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cex-target" className={LABEL_CLASS}>
                    عضله هدف
                  </label>
                  <select
                    id="cex-target"
                    value={draft.tg}
                    onChange={e => setDraft(prev => ({ ...prev, tg: e.target.value, primaries: [e.target.value] }))}
                    className={`${FIELD_CLASS} focus:border-amber-500`}
                  >
                    {targetMuscleList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cex-equipment" className={LABEL_CLASS}>
                    تجهیزات
                  </label>
                  <select
                    id="cex-equipment"
                    value={draft.eq}
                    onChange={e => setDraft(prev => ({ ...prev, eq: e.target.value }))}
                    className={`${FIELD_CLASS} focus:border-amber-500`}
                  >
                    {EQUIPMENT_OPTIONS.map(eq => (
                      <option key={eq.id} value={eq.id}>
                        {eq.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 4: Dos & Form Cues */}
            <div className="space-y-3.5 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 sm:p-5">
              <SectionHead icon="check" tone="emerald">
                بایدها و نکات فرم
              </SectionHead>
              <p className="m-0 text-[10.5px] font-medium text-[var(--label-2)]">
                در صفحه حرکت با تیک سبز نمایش داده می‌شود.
              </p>

              <div className="space-y-2">
                {draft.cues.map((cue, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                      {fa(idx + 1)}
                    </span>
                    <input
                      type="text"
                      value={cue}
                      onChange={e => updateCue(idx, e.target.value)}
                      placeholder="مثال: کتف‌ها را عقب و پایین قفل کنید."
                      aria-label={`نکته فرم ${idx + 1}`}
                      className={`${FIELD_CLASS} min-w-0 flex-1 focus:border-emerald-500`}
                    />
                    {draft.cues.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCue(idx)}
                        title="حذف این نکته"
                        aria-label="حذف این نکته"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addCue}
                className="bank-lift flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-emerald-500/40 bg-emerald-500/5 text-xs font-black text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
              >
                <Icon name="plus" size={14} />
                <span>افزودن نکته</span>
              </button>
            </div>

            {/* Section 5: Don'ts & Common Mistakes */}
            <div className="space-y-3.5 rounded-3xl border border-rose-500/20 bg-rose-500/5 p-3.5 sm:p-5">
              <SectionHead icon="xmark" tone="rose">
                نبایدها و اشتباهات رایج
              </SectionHead>
              <p className="m-0 text-[10.5px] font-medium text-[var(--label-2)]">
                در صفحه حرکت با هشدار قرمز نمایش داده می‌شود.
              </p>

              <div className="space-y-2">
                {draft.mistakes.map((mistake, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-500/15 text-[11px] font-black text-rose-600 dark:text-rose-400">
                      {fa(idx + 1)}
                    </span>
                    <input
                      type="text"
                      value={mistake}
                      onChange={e => updateMistake(idx, e.target.value)}
                      placeholder="مثال: قوس دادن شدید به کمر."
                      aria-label={`خطای رایج ${idx + 1}`}
                      className={`${FIELD_CLASS} min-w-0 flex-1 focus:border-rose-500`}
                    />
                    {draft.mistakes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMistake(idx)}
                        title="حذف این خطای رایج"
                        aria-label="حذف این خطای رایج"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addMistake}
                className="bank-lift flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-rose-500/40 bg-rose-500/5 text-xs font-black text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
              >
                <Icon name="plus" size={14} />
                <span>افزودن خطای رایج</span>
              </button>
            </div>

            {/* Section 6: Training Parameters & Coach Notes */}
            <div className={SECTION_CLASS}>
              <SectionHead icon="sliders">پارامترها و توضیحات مربی</SectionHead>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="cex-tempo" className={LABEL_CLASS}>
                    تمپو (Tempo)
                  </label>
                  <input
                    id="cex-tempo"
                    type="text"
                    dir="ltr"
                    value={draft.tempo}
                    onChange={e => setDraft(prev => ({ ...prev, tempo: e.target.value }))}
                    placeholder="3-0-1-0"
                    className={`${FIELD_CLASS} text-left font-mono focus:border-amber-500`}
                  />
                </div>

                <div>
                  <label htmlFor="cex-rest" className={LABEL_CLASS}>
                    استراحت (ثانیه)
                  </label>
                  <input
                    id="cex-rest"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="5"
                    value={draft.rest}
                    onChange={e => setDraft(prev => ({ ...prev, rest: e.target.value }))}
                    placeholder="90"
                    className={`${FIELD_CLASS} focus:border-amber-500`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cex-desc" className={LABEL_CLASS}>
                  توضیحات مربی
                </label>
                <textarea
                  id="cex-desc"
                  rows={3}
                  value={draft.desc}
                  onChange={e => setDraft(prev => ({ ...prev, desc: e.target.value }))}
                  placeholder="راهنمای اختصاصی برای اجرای بهتر این حرکت..."
                  className="min-h-[88px] w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-base font-bold leading-relaxed text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-amber-500 sm:text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-3 pb-[calc(10px+var(--sab))] pt-2.5 backdrop-blur-md sm:px-6 sm:pb-[calc(12px+var(--sab))] sm:pt-3">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2">
            {error && (
              <p role="alert" className="m-0 me-auto w-full text-[11px] font-bold text-rose-500 sm:w-auto">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="bank-lift h-11 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label-2)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-amber-600 px-5 text-xs font-black text-white shadow-md shadow-amber-600/25 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <Icon name={saving ? 'clock' : 'check'} size={15} />
              <span>
                {saving
                  ? 'در حال ذخیره…'
                  : isEdit
                    ? 'ذخیره تغییرات'
                    : 'ذخیره در بانک حرکات'}
              </span>
            </button>
          </div>
        </footer>
      </form>
    </BankOverlay>
  )
}
