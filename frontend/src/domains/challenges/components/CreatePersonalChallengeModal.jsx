import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CHALLENGE_CATEGORIES } from '../lib/challenges-model.js'

const PRESETS = [
  { title: '۱۴ روز بدون قند و شیرینی', category: 'streak', targetValue: 14, targetUnit: 'روز', durationDays: 14 },
  { title: '۱۲ جلسه تمرین منظم ماهانه', category: 'workout_count', targetValue: 12, targetUnit: 'جلسه', durationDays: 30 },
  { title: '۲ کیلوگرم کاهش وزن سالم', category: 'weight_loss', targetValue: 2, targetUnit: 'کیلوگرم', durationDays: 30 },
  { title: '۲۱ روز پیوستگی و استریک', category: 'streak', targetValue: 21, targetUnit: 'روز', durationDays: 21 },
]

const DURATION_OPTIONS = [7, 14, 21, 30]

const DEFAULT_UNIT = {
  streak: 'روز',
  workout_count: 'جلسه',
  weight_loss: 'کیلوگرم',
  pr_record: 'کیلوگرم',
}

export default function CreatePersonalChallengeModal({ isOpen, onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('streak')
  const [targetValue, setTargetValue] = useState('14')
  const [durationDays, setDurationDays] = useState(14)

  if (!isOpen) return null

  const applyPreset = preset => {
    setTitle(preset.title)
    setCategory(preset.category)
    setTargetValue(String(preset.targetValue))
    setDurationDays(preset.durationDays)
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (!title.trim()) return
    onCreate?.({
      title: title.trim(),
      category,
      targetValue: Number(targetValue) || 14,
      targetUnit: DEFAULT_UNIT[category] || 'روز',
      durationDays,
    })
    setTitle('')
    onClose?.()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-black/10 bg-[var(--surface)] p-4 shadow-2xl sm:p-5 dark:border-white/10"
        dir="rtl"
        onClick={e => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CardIcon name="trophy" tone="blue" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-[var(--label)]">ساخت چالش شخصی جدید</h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                هدف شخصی خودت را تعریف کن و روزانه پیگیری کن
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-8 cursor-pointer items-center justify-center rounded-xl bg-black/[0.05] text-[var(--label-2)] dark:bg-white/[0.08]"
          >
            <Icon name="xmark" size={15} />
          </button>
        </div>

        {/* Quick Presets */}
        <div className="mb-4">
          <div className="mb-1.5 text-[11px] font-bold text-[var(--label-2)]">پیشنهادهای آماده:</div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map(p => (
              <button
                key={p.title}
                type="button"
                onClick={() => applyPreset(p)}
                className="cursor-pointer rounded-full border border-blue-500/20 bg-blue-500/[0.08] px-2.5 py-1 text-[10.5px] font-bold text-blue-700 transition-colors hover:bg-blue-500/15 dark:text-blue-300"
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--label)]">عنوان چالش</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="مثلاً: ۱۴ روز پیاده‌روی صبحگاهی"
              className="min-h-11 w-full rounded-xl border border-black/10 bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-blue-600 focus:outline-none dark:border-white/10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--label)]">دسته‌بندی</label>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(CHALLENGE_CATEGORIES).map(cat => {
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-500/12 text-blue-700 dark:text-blue-300'
                        : 'border-black/10 bg-[var(--surface-2)] text-[var(--label-2)] dark:border-white/10'
                    }`}
                  >
                    <Icon name={cat.icon} size={13} />
                    <span className="truncate">{cat.labelFa}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--label)]">
                مقدار هدف ({DEFAULT_UNIT[category]})
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={targetValue}
                onChange={e => setTargetValue(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-black/10 bg-[var(--surface-2)] px-3 text-xs font-black tabular-nums text-[var(--label)] focus:border-blue-600 focus:outline-none dark:border-white/10"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--label)]">مدت دوره</label>
              <div className="grid grid-cols-4 gap-1">
                {DURATION_OPTIONS.map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationDays(d)}
                    className={`min-h-11 cursor-pointer rounded-xl text-xs font-black tabular-nums transition-colors ${
                      durationDays === d
                        ? 'bg-blue-700 text-white'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    {toPersianDigits(d)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 text-xs font-black text-white shadow-sm transition-colors hover:bg-blue-600 disabled:opacity-50"
          >
            <Icon name="check" size={15} />
            <span>ساخت و شروع چالش شخصی</span>
          </button>
        </form>
      </div>
    </div>
  )
}
