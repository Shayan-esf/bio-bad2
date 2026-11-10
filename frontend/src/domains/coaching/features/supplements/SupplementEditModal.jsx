import { useState, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import {
  QUICK_TIMING_PRESETS,
  QUICK_DOSAGE_PRESETS,
  QUICK_METHOD_PRESETS,
} from '../../../nutrition/lib/supplements/supplement-catalog.js'

const EASE = [0.22, 1, 0.36, 1]
const fieldClass =
  'min-h-12 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[16px] font-bold text-[var(--label)] transition-colors placeholder:font-medium placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none sm:text-[12.5px]'
const chipClass =
  'inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center whitespace-nowrap rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11.5px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-[0.97]'

const SCHEDULE_OPTIONS = [
  { id: 'everyday', label: 'همه روزها (روزانه)' },
  { id: 'workout_days', label: 'فقط روزهای تمرین' },
  { id: 'rest_days', label: 'فقط روزهای استراحت' },
]

export default function SupplementEditModal({
  isOpen,
  onClose,
  supplement,
  onSave,
  isNew = false,
}) {
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [timing, setTiming] = useState('')
  const [method, setMethod] = useState('')
  const [scheduleDays, setScheduleDays] = useState('everyday') // 'everyday' | 'workout_days' | 'rest_days'
  const [notes, setNotes] = useState('')
  const reduce = useReducedMotion()

  useEffect(() => {
    if (supplement) {
      setName(supplement.name || '')
      setDosage(supplement.dosage || supplement.defaultDosage || '')
      setTiming(supplement.timing || supplement.defaultTiming || '')
      setMethod(supplement.method || supplement.defaultMethod || '')
      setScheduleDays(supplement.scheduleDays || 'everyday')
      setNotes(supplement.notes || '')
    } else {
      setName('')
      setDosage('')
      setTiming('')
      setMethod('')
      setScheduleDays('everyday')
      setNotes('')
    }
  }, [supplement, isOpen])

  const handleSave = e => {
    e?.preventDefault()
    if (!name.trim()) return

    onSave({
      ...(supplement || {}),
      name: name.trim(),
      dosage: dosage.trim() || '۱ وعده استاندارد',
      timing: timing.trim() || 'طبق برنامه',
      method: method.trim() || 'همراه با آب',
      scheduleDays,
      notes: notes.trim(),
    })
    onClose()
  }

  const quickFields = [
    {
      id: 'dosage',
      label: 'مقدار مصرف',
      hint: 'انتخاب سریع یا تایپ دستی',
      value: dosage,
      setValue: setDosage,
      placeholder: 'مقدار مصرف مکمل را وارد کنید...',
      presets: QUICK_DOSAGE_PRESETS.slice(0, 6),
      railLabel: 'مقادیر مصرف پیشنهادی',
    },
    {
      id: 'timing',
      label: 'زمان مصرف',
      hint: 'زمان‌بندی بیولوژیک',
      value: timing,
      setValue: setTiming,
      placeholder: 'زمان مصرف مکمل را وارد کنید...',
      presets: QUICK_TIMING_PRESETS.slice(0, 6),
      railLabel: 'زمان‌های مصرف پیشنهادی',
    },
    {
      id: 'method',
      label: 'نحوه مصرف',
      hint: 'دستورالعمل جذب',
      value: method,
      setValue: setMethod,
      placeholder: 'نحوه مصرف مکمل را وارد کنید...',
      presets: QUICK_METHOD_PRESETS.slice(0, 4),
      railLabel: 'روش‌های مصرف پیشنهادی',
    },
  ]

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="supplement-edit"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          onClick={onClose}
          role="presentation"
          className="fixed inset-0 z-[9998] flex items-end justify-center bg-black/60 backdrop-blur-xs select-text sm:items-center sm:p-4"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 26, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 26 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="supplement-edit-title"
            className="flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-3xl border border-[var(--sep)] bg-[var(--surface)] font-sans text-start shadow-2xl sm:rounded-3xl"
          >
            <div className="flex shrink-0 items-start justify-between gap-2 border-b border-[var(--sep)] px-4 pb-3 pt-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--amber)]/14 text-[var(--amber)]">
                  <Icon name="bolt" size={17} />
                </span>
                <div className="min-w-0">
                  <h3
                    id="supplement-edit-title"
                    className="m-0 line-clamp-2 text-[13px] font-black leading-5 text-[var(--label)]"
                  >
                    {isNew ? 'افزودن مکمل به برنامه' : `ویرایش مکمل ${name || 'ورزشی'}`}
                  </h3>
                  <p className="m-0 mt-0.5 line-clamp-2 text-[10.5px] font-semibold leading-4 text-[var(--label-3)]">
                    تنظیم دقیق دوز، زمان مصرف و نحوه مصرف علمی شاگرد
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="بستن پنجره مکمل"
                className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-[0.96]"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
              <div className="dossier-scroll-y flex min-h-0 flex-1 flex-col gap-3 border-b border-[var(--sep)] px-4 py-3.5">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="supplement-name" className="text-[11.5px] font-black text-[var(--label)]">
                    نام مکمل <span className="text-[var(--red)]">*</span>
                  </label>
                  <input
                    id="supplement-name"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="نام مکمل را وارد کنید..."
                    required
                    className={fieldClass}
                  />
                </div>

                {quickFields.map(field => (
                  <div key={field.id} className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <label htmlFor={`supplement-${field.id}`} className="text-[11.5px] font-black text-[var(--label)]">
                        {field.label}
                      </label>
                      <span className="shrink-0 text-[10px] font-semibold text-[var(--label-3)]">{field.hint}</span>
                    </div>

                    <input
                      id={`supplement-${field.id}`}
                      type="text"
                      value={field.value}
                      onChange={e => field.setValue(e.target.value)}
                      placeholder={field.placeholder}
                      className={fieldClass}
                    />

                    <DossierChipRail ariaLabel={field.railLabel}>
                      {field.presets.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => field.setValue(preset)}
                          className={chipClass}
                        >
                          {preset}
                        </button>
                      ))}
                    </DossierChipRail>
                  </div>
                ))}

                <div className="flex min-w-0 flex-col gap-1.5">
                  <span className="text-[11.5px] font-black text-[var(--label)]">تواتر و روزهای مصرف</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SCHEDULE_OPTIONS.map(item => {
                      const active = scheduleDays === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setScheduleDays(item.id)}
                          aria-pressed={active}
                          className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-1.5 text-center text-[10.5px] font-extrabold leading-4 transition-colors active:scale-[0.97] ${
                            active
                              ? 'border-[var(--amber)] bg-[var(--amber)]/14 text-[var(--label)]'
                              : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                          }`}
                        >
                          {item.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor="supplement-notes" className="text-[11.5px] font-black text-[var(--label)]">
                    یادداشت یا هشدار اختصاصی مربی (اختیاری)
                  </label>
                  <input
                    id="supplement-notes"
                    type="text"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="مثلاً: همراه با آزمایش دوره‌ای کبد یا عدم تداخل با دارو..."
                    className={fieldClass}
                  />
                </div>
              </div>

              <div
                className="flex shrink-0 items-center gap-2 px-4 pt-3"
                style={{ paddingBottom: 'calc(12px + var(--sab, 0px))' }}
              >
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-12 flex-1 cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[12.5px] font-extrabold text-[var(--label-2)] transition-colors active:scale-[0.98] sm:flex-none sm:px-5"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-12 flex-[2] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] text-[13px] font-black text-[#20160a] transition-transform active:scale-[0.98] sm:flex-none sm:px-6"
                >
                  <Icon name="check" size={15} />
                  <span>ذخیره مکمل</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
