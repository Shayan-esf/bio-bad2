import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankOverlay from './BankOverlay.jsx'
import CustomExerciseMistakesAndParams from './CustomExerciseMistakesAndParams.jsx'
import { CustomExerciseMediaSection } from './CustomExerciseMediaSection.jsx'
import {
  BODY_PARTS_LIST,
  TARGET_MUSCLE_OPTIONS,
  EQUIPMENT_OPTIONS,
  createCustomExerciseDraft as createDraft,
} from './custom-exercise-options.js'

export { BODY_PARTS_LIST, TARGET_MUSCLE_OPTIONS, EQUIPMENT_OPTIONS }

const fa = toPersianDigits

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

            <CustomExerciseMediaSection
              draft={draft}
              setDraft={setDraft}
              activeMediaTab={activeMediaTab}
              setActiveMediaTab={setActiveMediaTab}
              mediaPreviewError={mediaPreviewError}
              setMediaPreviewError={setMediaPreviewError}
              isVideo={isVideo}
              fileInputRef={fileInputRef}
              onFileUpload={handleFileUpload}
              SectionHead={SectionHead}
              SECTION_CLASS={SECTION_CLASS}
              LABEL_CLASS={LABEL_CLASS}
              FIELD_CLASS={FIELD_CLASS}
            />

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

            <CustomExerciseMistakesAndParams
              draft={draft}
              setDraft={setDraft}
              updateMistake={updateMistake}
              removeMistake={removeMistake}
              addMistake={addMistake}
              SectionHead={SectionHead}
              SECTION_CLASS={SECTION_CLASS}
              LABEL_CLASS={LABEL_CLASS}
              FIELD_CLASS={FIELD_CLASS}
            />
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
