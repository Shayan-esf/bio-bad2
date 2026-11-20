import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

const TIME_PRESETS = [
  { time: '10:00', labelFa: '۱۰:۰۰ صبح', labelEn: '10:00 Morning' },
  { time: '14:00', labelFa: '۱۴:۰۰ ظهر', labelEn: '14:00 Noon' },
  { time: '17:30', labelFa: '۱۷:۳۰ عصر', labelEn: '17:30 Afternoon' },
  { time: '21:00', labelFa: '۲۱:۰۰ شب', labelEn: '21:00 Night' },
]

const LEAD_TIME_OPTIONS = [
  { value: 0, labelFa: 'همان لحظه' },
  { value: 15, labelFa: '۱۵ دقیقه قبل' },
  { value: 30, labelFa: '۳۰ دقیقه قبل' },
  { value: 60, labelFa: '۱ ساعت قبل' },
]

const INTERVAL_OPTIONS = [
  { value: 2, labelFa: 'هر ۲ روز (۴۸h استاندارد)' },
  { value: 3, labelFa: 'هر ۳ روز (۷۲h ریکاوری)' },
  { value: 7, labelFa: 'هفتگی (تثبیت)' },
]

export default function SolarTimeRunner({
  time = '18:00',
  leadTime = 30,
  intervalDays = 2,
  onChange,
  isFa = true,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const [hours, minutes] = useMemo(() => {
    const parts = (time || '18:00').split(':').map(Number)
    const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 18
    const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
    return [h, m]
  }, [time])

  const setTime = (newH, newM) => {
    const clampedH = Math.max(0, Math.min(23, newH))
    const clampedM = Math.max(0, Math.min(59, newM))
    const nextTime = `${String(clampedH).padStart(2, '0')}:${String(clampedM).padStart(2, '0')}`
    onChange?.({ time: nextTime, leadTime, intervalDays })
  }

  const handleStepHour = delta => {
    const nextH = (hours + delta + 24) % 24
    setTime(nextH, minutes)
  }

  const handleStepMinute = delta => {
    const nextM = (minutes + delta + 60) % 60
    setTime(hours, nextM)
  }

  const periodLabel = useMemo(() => {
    if (hours >= 5 && hours < 12) return isFa ? 'صبحگاهی' : 'Morning'
    if (hours >= 12 && hours < 16) return isFa ? 'ظهر' : 'Noon'
    if (hours >= 16 && hours < 20) return isFa ? 'عصر' : 'Evening'
    return isFa ? 'شب' : 'Night'
  }, [hours, isFa])

  const formattedTime = useMemo(() => {
    const hh = String(hours).padStart(2, '0')
    const mm = String(minutes).padStart(2, '0')
    return `${hh}:${mm}`
  }, [hours, minutes])

  return (
    <div className="mt-3 flex flex-col gap-2.5">
      <input
        type="time"
        className="sr-only"
        value={formattedTime}
        onChange={e => {
          const parts = (e.target.value || '').split(':').map(Number)
          if (parts.length === 2) setTime(parts[0], parts[1])
        }}
        aria-label={isFa ? 'ساعت یادآوری جلسه سولار' : 'Solar session reminder time'}
      />

      {/* Primary Priority: Clean Hero Time Display */}
      <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 transition-colors">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.18)', color: AMBER }}
            >
              <Icon name="clock" size={18} />
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5 font-mono">
                <span className="text-[26px] font-black leading-none tracking-tight text-[var(--label)]">
                  {isFa ? toPersianDigits(formattedTime) : formattedTime}
                </span>
                <span className=" hidden md:block rounded-md px-1.5 py-0.5 text-[9.5px] font-bold text-[#B45309] bg-amber-500/15 font-sans">
                  {periodLabel} · {isFa ? '۲۴ ساعته' : '24h'}
                </span>
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
                {leadTime > 0
                  ? isFa ? `هشدار ${n(leadTime)} دقیقه قبل از جلسه` : `Alert ${leadTime}m prior`
                  : isFa ? 'اعلام دقیق راس ساعت' : 'Alert on exact hour'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(prev => !prev)}
            aria-expanded={isOpen}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2 text-[11px] font-black text-[var(--label)] shadow-xs transition-colors active:scale-95"
          >
            <span>{isOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'تغییر ساعت' : 'Change')}</span>
            <Icon
              name="chevronDown"
              size={12}
              className={`text-[var(--label-3)] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Collapsible Clean Picker (Revealed only on click) */}
        {isOpen && (
          <div className="mt-3.5 border-t border-[var(--sep)] pt-3 animate-in fade-in duration-150 flex flex-col gap-3">
            {/* 1. Quick Presets (4 Most popular slots) */}
            <div>
              <div className="mb-1.5 text-[10px] font-bold text-[var(--label-3)]">
                {isFa ? 'ساعت‌های پرکاربرد (انتخاب سریع):' : 'Popular 24h slots:'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {TIME_PRESETS.map(preset => {
                  const active = time === preset.time
                  return (
                    <button
                      key={preset.time}
                      type="button"
                      onClick={() => onChange?.({ time: preset.time, leadTime, intervalDays })}
                      className={`flex min-h-9 items-center justify-center rounded-xl border text-[11px] font-bold transition-all active:scale-95 ${
                        active
                          ? 'border-amber-500 bg-amber-500 text-white font-black shadow-xs'
                          : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] hover:border-amber-500/40'
                      }`}
                    >
                      {isFa ? preset.labelFa : preset.labelEn}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 2. Custom 24-Hour Stepper */}
            <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3">
              <div className="text-center text-[10px] font-bold text-[var(--label-3)] mb-2">
                {isFa ? 'تنظیم دقیق ۲۴ ساعته' : 'Precise 24-hour stepper'}
              </div>

              <div className="flex items-center justify-center gap-4">
                {/* Hour */}
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepHour(1)}
                    className="grid h-7 w-11 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] font-black text-[var(--label)] active:scale-90"
                    aria-label={isFa ? 'افزایش ساعت' : 'Increase hour'}
                  >
                    +
                  </button>
                  <span className="font-mono text-[20px] font-black text-[var(--label)] min-w-8 text-center">
                    {isFa ? toPersianDigits(String(hours).padStart(2, '0')) : String(hours).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepHour(-1)}
                    className="grid h-7 w-11 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] font-black text-[var(--label)] active:scale-90"
                    aria-label={isFa ? 'کاهش ساعت' : 'Decrease hour'}
                  >
                    -
                  </button>
                  <span className="text-[9px] font-bold text-[var(--label-3)]">{isFa ? 'ساعت' : 'Hour'}</span>
                </div>

                <span className="text-[22px] font-black text-[var(--label-3)] pb-4">:</span>

                {/* Minute */}
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepMinute(5)}
                    className="grid h-7 w-11 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] font-black text-[var(--label)] active:scale-90"
                    aria-label={isFa ? 'افزایش دقیقه' : 'Increase minute'}
                  >
                    +
                  </button>
                  <span className="font-mono text-[20px] font-black text-[var(--label)] min-w-8 text-center">
                    {isFa ? toPersianDigits(String(minutes).padStart(2, '0')) : String(minutes).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepMinute(-5)}
                    className="grid h-7 w-11 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[13px] font-black text-[var(--label)] active:scale-90"
                    aria-label={isFa ? 'کاهش دقیقه' : 'Decrease minute'}
                  >
                    -
                  </button>
                  <span className="text-[9px] font-bold text-[var(--label-3)]">{isFa ? 'دقیقه' : 'Min'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Secondary Priority: Compact Advanced Settings Accordion */}
      <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
        <button
          type="button"
          onClick={() => setShowAdvanced(prev => !prev)}
          className="flex w-full items-center justify-between text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
        >
          <span className="flex items-center gap-1.5">
            <Icon name="sliders" size={13} className="text-[#B45309]" />
            <span>{isFa ? 'تنظیم فاصله جلسات و زمان هشدار' : 'Schedule intervals & alert timing'}</span>
          </span>
          <div className="flex items-center gap-1 text-[10px] text-[var(--label-3)]">
            <span>{isFa ? `${n(intervalDays)} روزه` : `${intervalDays}d`}</span>
            <Icon
              name="chevronDown"
              size={11}
              className={`transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}
            />
          </div>
        </button>

        {showAdvanced && (
          <div className="mt-2.5 border-t border-[var(--sep)] pt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px] animate-in fade-in duration-150">
            {/* Interval */}
            <div>
              <div className="mb-1 text-[9.5px] font-bold text-[var(--label-3)]">
                {isFa ? 'فاصله استراحت بین جلسات:' : 'Recovery interval:'}
              </div>
              <div className="grid grid-cols-3 gap-1">
                {INTERVAL_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange?.({ time, leadTime, intervalDays: opt.value })}
                    className={`rounded-lg py-1 text-center font-bold text-[10px] transition-colors ${
                      intervalDays === opt.value
                        ? 'border border-amber-500 bg-amber-500/15 text-[#B45309] font-black'
                        : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    {isFa ? opt.labelFa : `${opt.value}d`}
                  </button>
                ))}
              </div>
            </div>

            {/* Lead Time */}
            <div>
              <div className="mb-1 text-[9.5px] font-bold text-[var(--label-3)]">
                {isFa ? 'زمان هشدار لوسیون و آب:' : 'Pre-alert notice:'}
              </div>
              <div className="grid grid-cols-4 gap-1">
                {LEAD_TIME_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange?.({ time, leadTime: opt.value, intervalDays })}
                    className={`rounded-lg py-1 text-center font-bold text-[10px] transition-colors ${
                      leadTime === opt.value
                        ? 'border border-amber-500 bg-amber-500/15 text-[#B45309] font-black'
                        : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    {isFa ? opt.labelFa : `${opt.value}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
