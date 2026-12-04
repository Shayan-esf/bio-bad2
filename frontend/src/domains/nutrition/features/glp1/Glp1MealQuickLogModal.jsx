import React, { useId, useState, useMemo } from 'react'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { QUICK_FOOD_PRESETS, generateMealFeedback } from '../../lib/glp1/glp1-feedback.js'

export default function Glp1MealQuickLogModal({
  isOpen,
  onClose,
  onSave,
  todayProtein = 0,
  targetProtein = 120,
  phase = 'steady',
  symptoms = {},
}) {
  const [description, setDescription] = useState('')
  const [portion, setPortion] = useState('medium') // small | medium | large
  const [customProtein, setCustomProtein] = useState('')
  const [digestion, setDigestion] = useState('comfortable')
  const titleId = useId()

  const portionMultipliers = {
    small: 0.7,
    medium: 1.0,
    large: 1.3,
  }

  // Calculate estimated protein
  const calculatedProtein = useMemo(() => {
    if (customProtein !== '' && !Number.isNaN(Number(customProtein))) {
      return Number(customProtein)
    }
    // Match preset if exists in description
    const matched = QUICK_FOOD_PRESETS.find(p => description.includes(p.nameFa.split(' ')[0]))
    return matched ? Math.round(matched.defaultProtein * (portionMultipliers[portion] || 1.0)) : null
  }, [description, customProtein, portion])

  // Real-time nutritionist feedback
  const feedback = useMemo(() => {
    return generateMealFeedback({
      description,
      portion,
      proteinGrams: calculatedProtein,
      phase,
      symptoms,
      totalDailyProtein: todayProtein,
      targetProtein,
    })
  }, [description, portion, calculatedProtein, phase, symptoms, todayProtein, targetProtein])

  if (!isOpen) return null
  const validProtein = calculatedProtein === null || (Number.isFinite(calculatedProtein) && calculatedProtein >= 0)
  const showFeedback = description.trim() && validProtein && calculatedProtein !== null && targetProtein > 0

  const handleSelectPreset = preset => {
    setDescription(preset.nameFa)
    setCustomProtein('')
  }

  const handleSave = () => {
    if (!description.trim() || !validProtein) return
    onSave?.({
      description: description.trim(),
      portion,
      proteinEstimateGrams: calculatedProtein,
      digestionFeeling: digestion,
      feedback: showFeedback ? feedback.nextStepAdviceFa : '',
      date: todayISO(),
    })
    setDescription('')
    setCustomProtein('')
    onClose?.()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      dir="rtl"
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId}
        onKeyDown={event => { if (event.key === 'Escape') onClose?.() }}
        className="w-full max-w-lg bg-(--surface-1) text-(--label) rounded-3xl border border-(--sep) shadow-2xl p-4 sm:p-5 max-h-[90dvh] overflow-y-auto overscroll-contain">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-(--sep) mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Icon name="utensils" size={18} />
            </div>
            <div>
              <h3 id={titleId} className="font-bold text-base text-(--label)">ثبت وعده و همراه تغذیه</h3>
              <p className="text-[11px] text-(--label-3)">مسیر اختصاصی GLP-1 · توجه به پروتئین و گوارش</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="size-11 shrink-0 rounded-full flex items-center justify-center text-(--label-2) hover:bg-(--surface-2) transition-colors"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Input: What did you eat? */}
        <div className="mb-3.5">
          <label className="block text-xs font-semibold text-(--label-2) mb-1.5">
            چی خوردی و حدوداً چقدر؟
          </label>
          <input
            type="text"
            aria-label="شرح وعده"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="مثلاً فیله مرغ با کمی برنج یا شیک پروتئین..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-(--surface-2) border border-(--sep) text-sm text-(--label) placeholder:text-(--label-3) focus:outline-hidden focus:border-purple-500 transition-colors"
            autoFocus
          />
        </div>

        {/* Quick Food Chips */}
        <div className="mb-4">
          <span className="text-[11px] text-(--label-3) block mb-1.5">انتخاب سریع غذاهای سازگار با GLP-1:</span>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pe-1">
            {QUICK_FOOD_PRESETS.map(food => (
              <button
                key={food.id}
                type="button"
                onClick={() => handleSelectPreset(food)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-(--surface-2) hover:bg-purple-500/10 text-(--label-2) hover:text-purple-700 dark:hover:text-purple-300 border border-(--sep) transition-colors"
              >
                {food.nameFa}
              </button>
            ))}
          </div>
        </div>

        {/* Portion Selector */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-(--label-2) mb-2">
            حجم خورده‌شده (متناسب با سیری)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'small', label: 'کم (چند لقمه/سبک)' },
              { id: 'medium', label: 'متوسط (معمول)' },
              { id: 'large', label: 'کامل (سیرکننده)' },
            ].map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPortion(p.id)}
                className={`py-2 px-2 text-xs rounded-xl border text-center transition-colors ${
                  portion === p.id
                    ? 'border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300 font-semibold'
                    : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Protein Calculation */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-(--surface-2) border border-(--sep) mb-4">
          <div>
            <span className="text-xs font-semibold text-(--label)">پروتئین تخمینی وعده</span>
            <p className="text-[11px] text-(--label-2)">مقدار را در صورت نیاز وارد کنید.</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              step="any"
              aria-label="پروتئین وعده به گرم"
              value={customProtein !== '' ? customProtein : calculatedProtein ?? ''}
              onChange={e => setCustomProtein(e.target.value)}
              className="w-16 px-2 py-1 text-center font-mono tabular-nums font-semibold text-sm bg-(--surface-1) rounded-lg border border-(--sep)"
            />
            <span className="text-xs text-(--label-2)">گرم</span>
          </div>
        </div>

        {/* Next Step Guidance Preview */}
        {showFeedback && <div
          className={`p-4 rounded-2xl border mb-5 text-start ${
            feedback.rating === 'needs_protein'
              ? 'bg-amber-500/5 border-amber-500/25'
              : 'bg-purple-500/5 border-purple-500/25'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                feedback.rating === 'needs_protein' ? 'bg-amber-500' : 'bg-purple-500'
              }`}
            />
            <span className="text-xs font-semibold text-(--label)">راهنمایی برای قدم بعدی</span>
          </div>
          <p className="text-xs text-(--label-2) leading-relaxed mb-2">{feedback.messageFa}</p>
          <div className="flex items-start gap-2 text-[11px] font-medium text-purple-800 dark:text-purple-300 bg-purple-500/10 p-2.5 rounded-xl">
            <Icon name="info" size={14} className="shrink-0 mt-0.5" />
            <span>{feedback.nextStepAdviceFa}</span>
          </div>
        </div>}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-(--label-2) hover:text-(--label) transition-colors"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!description.trim() || !validProtein}
            className="min-h-11 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold text-xs disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ثبت وعده
          </button>
        </div>
      </div>
    </div>
  )
}
