import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WEEK_DAYS_FA } from '@domains/nutrition/lib/diet/diet-service.js'
import { calculateCalorieBanking } from '@domains/nutrition/lib/diet/diet-tools-model.js'

const EXTRA_OPTIONS = [300, 500, 700, 900]

export default function CalorieBankingCard({
  plan,
  isFa = true,
  onApplyBanking = () => {},
}) {
  const [expanded, setExpanded] = useState(false)
  const [eventDayIdx, setEventDayIdx] = useState(6) // Friday default
  const [extraKcal, setExtraKcal] = useState(500)

  const preview = useMemo(
    () => calculateCalorieBanking(plan, { eventDayIdx, extraKcal }),
    [plan, eventDayIdx, extraKcal]
  )

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  return (
    <div
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all"
      data-tone="emerald"
    >
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        aria-expanded={expanded}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-start"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
            <Icon name="calendar" size={20} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="text-sm font-black text-[var(--label)]">
                {isFa ? 'بانک کالری و مدیریت مهمانی' : 'Weekly calorie banking'}
              </strong>
              <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                {isFa ? 'تراز هفتگی' : 'Balance'}
              </span>
            </div>
            <p className="mb-0 mt-0.5 text-[11.5px] text-[var(--label-2)]">
              {isFa
                ? 'ذخیرهٔ کالری برای روز مهمانی یا وعدهٔ آزاد بدون برهم‌خوردن میانگین هفته'
                : 'Shift calories to an event day while preserving your weekly total'}
            </p>
          </div>
        </div>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} />
        </span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3.5 border-t border-emerald-500/12 pt-3.5">
          {/* Event Day Picker */}
          <div>
            <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
              {isFa ? 'روز مهمانی یا وعدهٔ آزاد را انتخاب کنید' : 'Choose your event day'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WEEK_DAYS_FA.map(day => (
                <button
                  key={day.idx}
                  type="button"
                  onClick={() => setEventDayIdx(day.idx)}
                  className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                    eventDayIdx === day.idx
                      ? 'border-emerald-500 bg-emerald-600 text-white'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {day.name}
                </button>
              ))}
            </div>
          </div>

          {/* Extra Budget Picker */}
          <div>
            <div className="mb-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
              {isFa ? 'کالری اضافه برای روز انتخابی' : 'Extra calories for event day'}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {EXTRA_OPTIONS.map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setExtraKcal(val)}
                  className={`min-h-10 cursor-pointer rounded-xl border text-xs font-black tabular-nums transition-all ${
                    extraKcal === val
                      ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  +{fmt(val)}
                </button>
              ))}
            </div>
          </div>

          {/* 7-Day Redistribution Preview */}
          <div className="rounded-2xl bg-emerald-500/[0.06] p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
              <span>{isFa ? 'توزیع پیشنهادی هفته' : 'Proposed weekly split'}</span>
              <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
                {isFa ? `جمع هفته ثابت: ${fmt(preview.weeklyAfter)} kcal` : `Weekly total: ${preview.weeklyAfter}`}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {preview.days.map(d => (
                <div
                  key={d.idx}
                  className={`rounded-xl px-1 py-1.5 ${
                    d.isEvent
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[var(--surface-1)] text-[var(--label)]'
                  }`}
                >
                  <div className={`truncate text-[9.5px] font-bold ${d.isEvent ? 'text-white/85' : 'text-[var(--label-2)]'}`}>
                    {d.dayName.slice(0, 3)}
                  </div>
                  <div className="mt-0.5 text-[10.5px] font-black tabular-nums">
                    {fmt(d.nextKcal)}
                  </div>
                  <div className={`text-[9px] font-bold tabular-nums ${d.isEvent ? 'text-white/90' : 'text-[var(--label-3)]'}`}>
                    {d.delta >= 0 ? `+${fmt(d.delta)}` : fmt(d.delta)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onApplyBanking(preview)}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 text-xs font-black text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <Icon name="check" size={15} />
            <span>{isFa ? 'اعمال تراز جدید روی برنامهٔ هفته' : 'Apply balanced targets to week'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
