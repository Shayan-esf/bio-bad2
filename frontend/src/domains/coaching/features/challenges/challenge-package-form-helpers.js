import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export const CATEGORIES = [
  { value: 'fat_loss', label: 'چربی‌سوزی و کات', color: '#f59e0b' },
  { value: 'core', label: 'فرم‌دهی شکم و پهلو', color: '#10b981' },
  { value: 'hypertrophy', label: 'حجم و هایپرتروفی', color: '#06b6d4' },
  { value: 'lower_body', label: 'پایین‌تنه و سرینی', color: '#a855f7' },
  { value: 'calisthenics', label: 'کالیستنیکس و وزن بدن', color: '#f43f5e' },
  { value: 'general', label: 'عمومی', color: '#64748b' },
]

export const BADGE_TONES = [
  { value: 'amber', label: 'کهربایی' },
  { value: 'emerald', label: 'زمردی' },
  { value: 'cyan', label: 'فیروزه‌ای' },
  { value: 'purple', label: 'بنفش' },
  { value: 'rose', label: 'گل‌گونه' },
]

export const MAX_MEDIA_BYTES = 12 * 1024 * 1024
export const URL_PATTERN = /^(https?:\/\/[^\s]+|\/[^\s]*)$/i
export const PRICE_MAX = 500000000

export const fieldClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--surface-sunken)] px-3.5 py-2.5 text-xs font-bold text-[var(--label)] outline-hidden transition-colors focus:border-[var(--accent)]'

export const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
export const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export function toLatinDigits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, digit => String(FA_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String(AR_DIGITS.indexOf(digit)))
}

export function digitsOnly(value) {
  return toLatinDigits(value).replace(/[^\d]/g, '')
}

export function FieldError({ message }) {
  if (!message) return null
  return React.createElement('p', { className: 'm-0 mt-1 text-[10.5px] font-bold text-rose-600 dark:text-rose-400' }, message)
}

export function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('خواندن فایل ناموفق بود'))
    reader.readAsDataURL(file)
  })
}

export function splitList(raw, separator = /[,،\n]/) {
  return String(raw || '')
    .split(separator)
    .map(part => part.trim())
    .filter(Boolean)
}

export const PROGRAM_MAX_DAYS = 7

const blankProgramDay = index => ({
  id: `day_init_${index}`,
  title: '',
  targetMuscles: '',
  rest: false,
  rounds: 2,
  exercises: [],
  note: ''
})

// A submission keeps its own programme. Duplicating a package or editing a rejected one starts
// from that saved programme; a blank package starts with one tab per weekly session.
export function normalizeProgram(raw, daysPerWeek) {
  const saved = Array.isArray(raw?.days) ? raw.days : []
  if (saved.length > 0) {
    return {
      days: saved.map((day, index) => ({
        id: day?.id || `day_saved_${index + 1}`,
        title: day?.title || '',
        targetMuscles: day?.targetMuscles || '',
        rest: day?.rest === true,
        rounds: Number(day?.rounds) || 2,
        exercises: (Array.isArray(day?.exercises) ? day.exercises : []).map(exercise => ({ ...exercise })),
        note: day?.note || ''
      })),
      notes: raw?.notes || ''
    }
  }
  const count = Math.min(PROGRAM_MAX_DAYS, Math.max(1, Number(daysPerWeek) || 4))
  return {
    days: Array.from({ length: count }, (_, index) => blankProgramDay(index + 1)),
    notes: ''
  }
}

