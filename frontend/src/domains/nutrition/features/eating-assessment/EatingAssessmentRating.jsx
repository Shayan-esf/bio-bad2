import React, { useId } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'

const STEPS = Array.from({ length: 11 }, (_, step) => step)
const TONES = [
  'text-amber-800 dark:text-amber-300',
  'text-sky-800 dark:text-sky-300',
  'text-teal-800 dark:text-teal-300',
  'text-emerald-800 dark:text-emerald-300',
]

const SCALES = {
  pattern: {
    labels: ['اطمینان کم', 'اطمینان متوسط', 'اطمینان خوب', 'اطمینان زیاد'],
    thresholds: [4, 6, 8],
    low: 'اصلاً مطمئن نیستم',
    high: 'کاملاً مطمئنم',
  },
  wellbeing: {
    labels: ['به‌ندرت', 'گاهی', 'اغلب', 'تقریباً همیشه'],
    thresholds: [3, 6, 8],
    low: 'اصلاً',
    high: 'همیشه',
  },
}

export default function EatingAssessmentRating({ question, value, onChange, index, total, scale }) {
  const headingId = useId()
  const answered = value != null
  const score = answered ? Number(value) : 5
  const { thresholds, labels, low, high } = SCALES[scale]
  const tone = answered ? thresholds.filter(threshold => score >= threshold).length : -1
  const status = answered ? labels[tone] : 'هنوز پاسخ ندادی'

  function selectScore(next) {
    if (answered && next === score) return
    vibrate(8)
    onChange(next)
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-slate-900">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-semibold">
        <span className="text-slate-500 dark:text-slate-400">
          پرسش {toPersianDigits(index + 1)} از {toPersianDigits(total)}
        </span>
        <span className={TONES[tone] || 'text-slate-500 dark:text-slate-400'}>{status}</span>
      </div>
      <h3 id={headingId} className="eating-assessment-question text-slate-900 dark:text-slate-100">{question.title}</h3>
      <div data-tone={tone} className="eating-assessment-rating rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
        {answered && (
          <div className={`mb-1 text-sm font-bold tabular-nums ${TONES[tone]}`}>
            {toPersianDigits(score)} از ۱۰
          </div>
        )}
        <div className="flex justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>{low}</span><span>{high}</span>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={score}
          onChange={event => selectScore(Number(event.currentTarget.value))}
          onClick={event => selectScore(Number(event.currentTarget.value))}
          aria-labelledby={headingId}
          aria-valuetext={answered ? `${toPersianDigits(score)} از ۱۰، ${status}` : status}
          dir="rtl"
          style={{ '--rating-fill': `${answered ? score * 10 : 0}%` }}
          className="eating-assessment-range my-1 h-9 w-full cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        />
        <div className="grid grid-cols-11 gap-0.5" role="group" aria-labelledby={headingId}>
          {STEPS.map(step => (
            <button key={step} type="button" aria-pressed={answered && step === score}
              onClick={() => selectScore(step)}
              className={`min-h-8 rounded-md text-xs font-bold focus-visible:outline-2 focus-visible:outline-sky-600 ${
                answered && step === score
                  ? `bg-white shadow-sm ring-1 ring-current dark:bg-slate-700 ${TONES[tone]}`
                  : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}>
              {toPersianDigits(step)}
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}
