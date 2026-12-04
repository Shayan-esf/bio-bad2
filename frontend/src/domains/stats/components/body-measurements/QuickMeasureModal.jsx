import { useState } from 'react'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CalendarMonthModal from '@shared/ui/CalendarMonthModal.jsx'
import { validateHumanMetric, formatSolarDateSlash, measurementInputRange, measurementSuggestedValue, stepMeasurement } from '@domains/stats/lib/body-metrics.js'
import { toast } from '@domains/stats/lib/measurements-store.js'

export function QuickMeasureModal({ item, initialVal, isImperial, isFa, onClose, onSave, S }) {
  const [date, setDate] = useState(todayISO())
  const initialValue = initialVal ?? measurementSuggestedValue(item, isImperial)
  const [val, setVal] = useState(String(initialValue))
  const [syncBoth, setSyncBoth] = useState(true)
  const [showCalendar, setShowCalendar] = useState(false)
  const isBilateral = Boolean(item.side)
  const unitLabel = isImperial
    ? (item.isWeight ? (isFa ? 'پوند' : 'lb') : (isFa ? 'اینچ' : 'in'))
    : (item.isWeight ? (isFa ? 'کیلوگرم' : 'kg') : (isFa ? 'سانتی‌متر' : 'cm'))

  const adjustStep = delta => {
    setVal(value => String(stepMeasurement(value, initialValue, delta, item, isImperial)))
  }

  const handleSave = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      toast(isFa ? 'لطفاً تاریخ معتبری انتخاب کنید' : 'Please select a valid date')
      return
    }
    if (date > todayISO()) {
      toast(isFa ? 'تاریخ نمی‌تواند در آینده باشد' : 'Date cannot be in the future')
      return
    }
    const res = validateHumanMetric(val, item, isImperial, isFa)
    if (!res.valid) {
      toast(res.error)
      return
    }
    onSave({ date, num: res.value, syncBoth })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-5 shadow-2xl flex flex-col gap-4"
        style={{
          background: 'var(--surface)',
          border: 'var(--card-border)',
          color: 'var(--label)',
          boxShadow: 'var(--card-shadow)',
        }}
        onClick={e => e.stopPropagation()}
        dir={isFa ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid var(--border-hairline)' }}>
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--purple)' }}
            >
              <Icon name={item.icon || 'ruler'} style={{ fontSize: 16 }} />
            </span>
            <div>
              <h3 className="font-bold text-base" style={{ color: 'var(--label)', margin: 0 }}>
                {isFa ? `ثبت اندازه ${item.nameFa}` : `Log ${item.nameEn}`}
              </h3>
              <span className="text-[11px] font-mono lowercase" style={{ color: 'var(--label-3)' }}>
                {item.nameEn}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg cursor-pointer"
            style={{ color: 'var(--label-3)' }}
            aria-label="Close"
          >
            <Icon name="x" style={{ fontSize: 16 }} />
          </button>
        </div>

        {/* Persian Solar Hijri Date Selector Button */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: 'var(--label-2)' }}>{isFa ? 'تاریخ اندازه‌گیری' : 'Date'}</label>
          <button
            type="button"
            onClick={() => setShowCalendar(true)}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm flex items-center justify-between transition-all cursor-pointer group"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--label)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--purple)' }}
              >
                <Icon name="calendar" style={{ fontSize: 14 }} />
              </span>
              <span className="font-bold text-xs sm:text-sm" style={{ color: 'var(--label)' }}>
                {isFa ? formatPersianDateLong(date) : fmtDate(date, true)}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="font-mono text-xs px-2 py-0.5 rounded-md"
                style={{
                  background: 'rgba(139, 92, 246, 0.12)',
                  color: 'var(--purple)',
                  border: '1px solid rgba(139, 92, 246, 0.25)',
                }}
              >
                {isFa ? formatSolarDateSlash(date) : date}
              </span>
              <Icon name="chevronDown" style={{ fontSize: 12, color: 'var(--label-3)' }} />
            </div>
          </button>
        </div>

        {/* Persian Solar Hijri Calendar Modal */}
        <CalendarMonthModal
          isOpen={showCalendar}
          onClose={() => setShowCalendar(false)}
          selectedIso={date}
          onSelectIso={newIso => {
            if (newIso <= todayISO()) {
              setDate(newIso)
              setShowCalendar(false)
            } else {
              toast(isFa ? 'تاریخ نمی‌تواند در آینده باشد' : 'Date cannot be in the future')
            }
          }}
          S={S}
          tone="purple"
          title={isFa ? 'تقویم خورشیدی اندازه‌گیری' : 'Select Date'}
          disableFuture={true}
        />

        {/* Number Input & Stepper */}
        <span className="text-xs" style={{ color: 'var(--label-2)' }}>
          {initialVal == null
            ? (isFa ? 'مقدار پیشنهادی برای شروع' : 'Suggested starting value')
            : (isFa ? `آخرین اندازه ثبت‌شده · ${toPersianDigits(initialVal)} ${unitLabel}` : `Last recorded · ${initialVal} ${unitLabel}`)}
        </span>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--label-3)' }}>
            <span>{isFa ? 'مقدار اندازه' : 'Value'}</span>
            <span className="text-[11px]">
              {measurementInputRange(item, isImperial, isFa, unitLabel)}
            </span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => adjustStep(-1)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '-۱' : '-1'}
            </button>
            <button
              type="button"
              onClick={() => adjustStep(-0.5)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '-۰.۵' : '-0.5'}
            </button>

            <div className="relative flex-1 max-w-[130px]">
              <input
                type="text"
                inputMode="decimal"
                value={val}
                placeholder="0"
                onChange={e => setVal(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSave()
                }}
                className="w-full h-10 px-3 rounded-xl text-center text-lg font-bold focus:outline-none tabular-nums"
                style={{
                  background: 'var(--surface-input)',
                  border: '1px solid rgba(139, 92, 246, 0.45)',
                  color: 'var(--label)',
                }}
                onFocus={e => e.target.select()}
                autoFocus
              />
              <span
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] pointer-events-none"
                style={{ color: 'var(--label-3)' }}
              >
                {unitLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => adjustStep(+0.5)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '+۰.۵' : '+0.5'}
            </button>
            <button
              type="button"
              onClick={() => adjustStep(+1)}
              className="w-10 h-10 rounded-xl active:scale-95 text-xs font-bold cursor-pointer"
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--label)',
              }}
            >
              {isFa ? '+۱' : '+1'}
            </button>
          </div>
        </div>

        {/* Bilateral sync checkbox */}
        {isBilateral && (
          <label className="flex items-center gap-2 cursor-pointer text-xs select-none pt-1" style={{ color: 'var(--label-2)' }}>
            <input
              type="checkbox"
              checked={syncBoth}
              onChange={e => setSyncBoth(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 accent-purple-600 cursor-pointer"
            />
            <span>{isFa ? 'ثبت خودکار برای هر دو طرف (چپ و راست)' : 'Apply to both left & right sides'}</span>
          </label>
        )}

        <div className="flex items-center gap-2 mt-2 pt-2" style={{ borderTop: '1px solid var(--border-hairline)' }}>
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-10 rounded-xl text-xs font-semibold cursor-pointer transition-all"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--label-2)',
            }}
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 h-10 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
            style={{
              background: 'var(--purple)',
              color: '#ffffff',
              boxShadow: '0 2px 10px rgba(139, 92, 246, 0.35)',
            }}
          >
            <Icon name="check" style={{ fontSize: 15 }} />
            <span>{isFa ? 'ثبت و ذخیره اندازه' : 'Save measurement'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default QuickMeasureModal
