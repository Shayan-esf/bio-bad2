import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import SolarTimeRunner from './SolarTimeRunner.jsx'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

// The next-session schedule block. When the package belongs to a coach, the block says so:
// the trainee should know the next session is part of a coach's programme, not a solo log.
export default function SolarReminderCard({
  isFa = true,
  nextLabel = '',
  reminder = { on: false, time: '18:00', leadTime: 30, intervalDays: 2 },
  coachName = '',
  onToggle,
  onTimeChange,
}) {
  const [showPrepTips, setShowPrepTips] = useState(false)

  const handleToggle = () => {
    onToggle?.({ on: !reminder.on })
  }

  const handleTimeChange = patch => {
    onTimeChange?.(patch)
  }

  return (
    <section
      className={`mb-4 rounded-2xl border transition-all duration-200 ${
        reminder.on
          ? 'border-amber-500/30 shadow-xs shadow-amber-500/5'
          : 'border-[var(--sep)]'
      } bg-[var(--surface)] p-4`}
      style={{
        background: reminder.on
          ? 'linear-gradient(165deg, rgba(245,158,11,0.08), var(--surface) 60%)'
          : 'var(--surface)',
      }}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors"
            style={{
              background: reminder.on ? 'rgba(245,158,11,0.22)' : 'rgba(245,158,11,0.12)',
              color: '#B45309',
            }}
          >
            <Icon name={reminder.on ? 'bell' : 'bellSlash'} size={17} />
            {reminder.on && (
              <span className="absolute -top-0.5 -end-0.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-[var(--surface)]" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[13.5px] font-black text-[var(--label)]">
                {isFa ? 'زمان‌بندی جلسه سولار بعدی' : 'Next solar session'}
              </span>
         
            </div>
            <div className="mt-0.5 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
              {coachName && (
                <span className="me-1.5 inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[9.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
                  <Icon name="person" size={10} />
                  {isFa ? `با مربی ${coachName}` : `with ${coachName}`}
                </span>
              )}
              {nextLabel}
            </div>
          </div>
        </div>

        {/* Toggle Switch Button */}
        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={reminder.on}
          className={`flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[10.5px] font-black transition-all active:scale-95 ${
            reminder.on
              ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/20'
              : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-[var(--label-2)]'
          }`}
        >
          <Icon name={reminder.on ? 'bell' : 'bellSlash'} size={12} />
          <span>
            {reminder.on
              ? isFa
                ? `یادآور ${n(reminder.time || '18:00')}`
                : `Reminder ${reminder.time || '18:00'}`
              : isFa
                ? 'یادآور خاموش'
                : 'Reminder off'}
          </span>
        </button>
      </div>

      {/* Expandable Interactive Time Runner & Steppers */}
      {reminder.on && (
        <SolarTimeRunner
          time={reminder.time || '18:00'}
          leadTime={reminder.leadTime ?? 30}
          intervalDays={reminder.intervalDays ?? 2}
          onChange={handleTimeChange}
          isFa={isFa}
        />
      )}

      {/* Smart Skin Prep Quick Guide */}
      <div className="mt-3 border-t border-[var(--sep)]/80 pt-2.5">
        <button
          type="button"
          onClick={() => setShowPrepTips(prev => !prev)}
          className="flex w-full items-center justify-between text-[10.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)] focus:outline-none"
        >
          <span className="flex items-center gap-1.5">
            <Icon name="sparkles" size={13} className="text-amber-500" />
            <span>{isFa ? 'چک‌لیست و توصیه‌های هوشمند قبل از جلسه' : 'Smart pre-session checklist'}</span>
          </span>
          <Icon
            name={showPrepTips ? 'chevronUp' : 'chevronDown'}
            size={13}
            className="text-[var(--label-3)]"
          />
        </button>

        {showPrepTips && (
          <div className="mt-2 grid grid-cols-1 gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2 text-[10px] text-[var(--label-2)] animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Icon name="drop" size={12} />
              </span>
              <span>{isFa ? 'نوشیدن حداقل ۵۰۰ میلی‌لیتر آب ۳۰ دقیقه قبل از دستگاه' : 'Drink at least 500ml water 30 min before exposure'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Icon name="shield" size={12} />
              </span>
              <span>{isFa ? 'استفاده از لوسیون مخصوص برنزه‌کننده و محافظ لب' : 'Apply tanning lotion and lip protection'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Icon name="sun" size={12} />
              </span>
              <span>{isFa ? 'استفاده الزامی از عینک محافظ UV استاندارد' : 'Mandatory standard UV eye protection goggles'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <p className="m-0 mt-2.5 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
        {isFa
          ? 'یادآور در مرکز اعلان‌ها نمایش داده می‌شود و روی موبایل به‌صورت اعلان سیستمی هم می‌آید؛ فقط در صورتی که جلسه امروز ثبت نشده باشد.'
          : 'The reminder appears in the notification centre and as a native alert on mobile — only when today’s session is not logged yet.'}
      </p>
    </section>
  )
}
