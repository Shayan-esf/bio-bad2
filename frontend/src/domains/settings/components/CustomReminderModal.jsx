import React, { useState, useEffect } from 'react'
import SettingsIllustration from './SettingsIllustration.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export const CUSTOM_REMINDER_CATEGORIES = [
  { id: 'supplement', titleFa: 'مکمل و دارو', titleEn: 'Supplements', illustration: 'pill', tint: '#8b5cf6' },
  { id: 'water', titleFa: 'نوشیدن آب', titleEn: 'Hydration', illustration: 'water', tint: '#0284c7' },
  { id: 'meal', titleFa: 'تغذیه و میان‌وعده', titleEn: 'Meal', illustration: 'meal', tint: 'var(--blue)' },
  { id: 'workout', titleFa: 'تمرین و کشش', titleEn: 'Workout', illustration: 'workout', tint: '#f59e0b' },
  { id: 'sleep', titleFa: 'خواب و استراحت', titleEn: 'Sleep & Rest', illustration: 'theme-moon', tint: '#6366f1' },
  { id: 'custom', titleFa: 'سایر یادآورها', titleEn: 'Custom', illustration: 'reminders', tint: '#ec4899' },
]

export const REMINDER_PRESETS = [
  { titleFa: 'مصرف کراتین / مکمل', titleEn: 'Creatine / Supplement', category: 'supplement', time: '12:00' },
  { titleFa: 'نوشیدن ۲ لیوان آب', titleEn: 'Drink 2 glasses of water', category: 'water', time: '10:00' },
  { titleFa: 'میان‌وعده قبل تمرین', titleEn: 'Pre-workout snack', category: 'meal', time: '16:00' },
  { titleFa: 'کشش و موبیلیتی', titleEn: 'Stretching & Mobility', category: 'workout', time: '08:30' },
  { titleFa: 'خواب و خاموشی', titleEn: 'Bedtime & Wind-down', category: 'sleep', time: '23:00' },
]

export function CustomReminderModal({ isOpen, initialData, onClose, onSave, isFa }) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [category, setCategory] = useState(initialData?.category || 'supplement')
  const [time, setTime] = useState(initialData?.time || '10:00')
  const [days, setDays] = useState(initialData?.days || [0, 1, 2, 3, 4, 5, 6])
  const [note, setNote] = useState(initialData?.note || '')

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '')
      setCategory(initialData.category || 'supplement')
      setTime(initialData.time || '10:00')
      setDays(initialData.days || [0, 1, 2, 3, 4, 5, 6])
      setNote(initialData.note || '')
    } else {
      setTitle('')
      setCategory('supplement')
      setTime('10:00')
      setDays([0, 1, 2, 3, 4, 5, 6])
      setNote('')
    }
  }, [initialData, isOpen])

  if (!isOpen) return null

  const dayButtons = [
    { id: 6, labelFa: 'شنبه', labelEn: 'Sat' },
    { id: 0, labelFa: 'یکشنبه', labelEn: 'Sun' },
    { id: 1, labelFa: 'دوشنبه', labelEn: 'Mon' },
    { id: 2, labelFa: 'سه‌شنبه', labelEn: 'Tue' },
    { id: 3, labelFa: 'چهارشنبه', labelEn: 'Wed' },
    { id: 4, labelFa: 'پنجشنبه', labelEn: 'Thu' },
    { id: 5, labelFa: 'جمعه', labelEn: 'Fri' },
  ]

  const toggleDay = dayId => {
    if (days.includes(dayId)) {
      if (days.length > 1) {
        setDays(days.filter(d => d !== dayId))
      }
    } else {
      setDays([...days, dayId])
    }
  }

  const handleApplyPreset = preset => {
    setTitle(isFa ? preset.titleFa : preset.titleEn)
    setCategory(preset.category)
    setTime(preset.time)
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      id: initialData?.id || 'cr_' + Date.now(),
      title: title.trim(),
      category,
      time,
      days,
      note: note.trim(),
      on: initialData?.on !== undefined ? initialData.on : true,
      updatedAt: Date.now(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[var(--surface)] border border-[var(--sep)] rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--sep)] mb-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[var(--acc)]/10 text-[var(--acc)] flex items-center justify-center">
              <Icon name="bell" size={16} />
            </span>
            <h3 className="font-extrabold text-[15px] text-[var(--label)]">
              {initialData ? t("Edit Reminder Event") : t("New Reminder Event")}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {!initialData && (
          <div className="mb-4">
            <label className="text-[11.5px] font-bold text-[var(--label-2)] block mb-1.5">
              {t("Quick Presets:")}
            </label>
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
              {REMINDER_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] text-[11px] font-semibold text-[var(--label)] whitespace-nowrap active:scale-95 transition-transform hover:bg-[var(--surface-3)] cursor-pointer"
                >
                  {isFa ? p.titleFa : p.titleEn}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1">
              {t("Reminder Title *")}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t("e.g. Creatine, drink water...")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] text-[var(--label)] focus:outline-hidden focus:border-[var(--acc)]"
            />
          </div>

          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1.5">
              {t("Category:")}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CUSTOM_REMINDER_CATEGORIES.map(cat => {
                const isSelected = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--acc)] bg-[var(--acc)]/10 text-[var(--acc)]'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    <SettingsIllustration name={cat.illustration} size={26} />
                    <span className="truncate max-w-full">{isFa ? cat.titleFa : cat.titleEn}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1">
              {t("Reminder Time:")}
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={e => setTime(e.target.value)}
              className="timef w-full px-3.5 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[14px] text-[var(--label)] font-bold dir-ltr"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-bold text-[var(--label-2)]">
                {t("Repeat Days:")}
              </label>
              <button
                type="button"
                onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}
                className="text-[11px] font-bold text-[var(--acc)] hover:underline cursor-pointer"
              >
                {t("Every day")}
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {dayButtons.map(d => {
                const active = days.includes(d.id)
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDay(d.id)}
                    className={`py-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--acc)] text-white shadow-xs'
                        : 'bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? d.labelFa : d.labelEn}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[12px] font-bold text-[var(--label-2)] block mb-1">
              {t("Notes (optional):")}
            </label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={t("e.g. With a glass of water")}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[12.5px] text-[var(--label)] focus:outline-hidden focus:border-[var(--acc)]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[12.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
            >
              {t("Cancel")}
            </button>
            <button
              type="submit"
              className="btn btn-primary px-5 py-2 rounded-xl text-[13px] font-bold shadow-xs active:scale-95 transition-transform cursor-pointer"
            >
              {t("Save Reminder")}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
