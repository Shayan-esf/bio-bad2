import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import Icon from './Icon.jsx'
import Cute3dMascotSvg from './Cute3dMascotSvg.jsx'
import PageHeader from './PageHeader.jsx'

const COUNTDOWN_STORAGE_KEY = 'biopod_launch_countdown_target_v1'
const DEFAULT_DAYS = 20
const MS_IN_DAY = 24 * 60 * 60 * 1000

function toFaNum(val) {
  if (val === null || val === undefined) return ''
  const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return String(val).replace(/[0-9]/g, d => faDigits[+d])
}

function getOrInitTargetTimestamp(days = DEFAULT_DAYS) {
  try {
    const stored = localStorage.getItem(COUNTDOWN_STORAGE_KEY)
    if (stored) {
      const parsed = parseInt(stored, 10)
      if (!isNaN(parsed) && parsed > Date.now()) {
        return parsed
      }
    }
  } catch {}

  const newTarget = Date.now() + days * MS_IN_DAY
  try {
    localStorage.setItem(COUNTDOWN_STORAGE_KEY, String(newTarget))
  } catch {}
  return newTarget
}

export function use20DayCountdown(initialDays = DEFAULT_DAYS) {
  const [targetTime] = useState(() => getOrInitTargetTimestamp(initialDays))
  const [timeLeft, setTimeLeft] = useState(() => {
    const diff = Math.max(0, targetTime - Date.now())
    return {
      totalMs: diff,
      days: Math.floor(diff / MS_IN_DAY),
      hours: Math.floor((diff % MS_IN_DAY) / (60 * 60 * 1000)),
      minutes: Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000)),
      seconds: Math.floor((diff % (60 * 1000)) / 1000),
      isExpired: diff <= 0,
    }
  })

  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.max(0, targetTime - Date.now())
      setTimeLeft({
        totalMs: diff,
        days: Math.floor(diff / MS_IN_DAY),
        hours: Math.floor((diff % MS_IN_DAY) / (60 * 60 * 1000)),
        minutes: Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000)),
        seconds: Math.floor((diff % (60 * 1000)) / 1000),
        isExpired: diff <= 0,
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [targetTime])

  const totalDuration = initialDays * MS_IN_DAY
  const elapsed = Math.max(0, totalDuration - timeLeft.totalMs)
  const progressPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)))

  return { ...timeLeft, progressPercent }
}

function CountdownDigitCard({ value, label, tone = 'blue' }) {
  const padded = String(value).padStart(2, '0')
  const faValue = toFaNum(padded)

  const toneText = {
    blue: 'text-blue-600 dark:text-blue-400',
    sky: 'text-sky-600 dark:text-sky-400',
    cyan: 'text-cyan-600 dark:text-cyan-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
  }[tone] || 'text-blue-600 dark:text-blue-400'

  return (
    <div
      className="flex flex-col items-center justify-center p-1 sm:p-1.5 rounded-lg bg-[var(--surface)] border border-black/8 dark:border-white/10 shadow-2xs transition-transform"
    >
      <div
        className={`text-[14px] sm:text-[16px] font-black font-mono tracking-tight leading-none ${toneText}`}
      >
        {faValue}
      </div>
      <div className="text-[8px] sm:text-[9px] font-bold text-[var(--label-2)] mt-0.5 uppercase">
        {label}
      </div>
    </div>
  )
}

/**
 * ComingSoonView
 * High-tech BioPad 20-day Countdown & Coming Soon Component
 * Supports both standalone page mode and blurred overlay card mode.
 */
export default function ComingSoonView({
  title = 'این بخش به زودی فعال می‌شود',
  subtitle = 'قابلیت‌های این بخش در حال آماده‌سازی نهایی است و به زودی منتشر خواهد شد.',
  badgeText = 'به زودی فعال می‌شود • شمارش معکوس انتشار',
  features = [],
  isOverlay = false,
  onBack,
  onClose,
  showClose = true,
  adminToolbar = null,
  headerTitle = null,
}) {
  const nav = useNavigate()
  const countdown = use20DayCountdown(20)
  const profileGender = useStore(s => s.profile?.gender)
  const [mascotGender, setMascotGender] = useState(profileGender === 'male' ? 'male' : 'female')

  const handleClose = () => {
    if (onClose) {
      onClose()
    } else if (onBack) {
      onBack()
    } else if (window.history.length > 1) {
      nav(-1)
    } else {
      nav('/home')
    }
  }

  // Content Card (Capped at 65vh max height and compact inside)
  const cardContent = (
    <div
      className={`w-full max-w-sm sm:max-w-md max-h-[65vh] overflow-y-auto no-scrollbar bg-[var(--surface)] border border-black/10 dark:border-white/10 rounded-[22px] p-3 sm:p-3.5 shadow-2xl relative overflow-hidden text-center select-none ${
        isOverlay ? 'w-full' : 'mx-auto my-3'
      }`}
      style={{ direction: 'rtl' }}
    >
      {/* Top subtle color accent line */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-400" />

      {/* Close button ✕ (Top-Left corner) */}
      {showClose && (
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer z-30 active:scale-90 shadow-2xs border border-black/5 dark:border-white/10"
          title="بستن"
          aria-label="بستن"
        >
          <Icon name="x" size={12} />
        </button>
      )}

      {/* 1. Compact 3D Companion Mascot */}
      <div className="flex flex-col items-center justify-center mb-1">
        <div className="relative inline-flex items-center justify-center p-1 rounded-full bg-[var(--surface-2)] border border-black/5 dark:border-white/10 shadow-inner">
          <Cute3dMascotSvg gender={mascotGender} size={58} />
        </div>
        {/* Subtle mascot theme switcher */}
        <div className="inline-flex items-center gap-0.5 mt-0.5 p-0.5 rounded-full bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-[9px]">
          <button
            type="button"
            onClick={() => setMascotGender('female')}
            className={`px-2 py-0.5 rounded-full font-bold transition-all cursor-pointer ${
              mascotGender === 'female'
                ? 'bg-[var(--surface)] text-rose-600 dark:text-rose-400 border border-black/10 dark:border-white/10 shadow-2xs'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            🌸 دختر
          </button>
          <button
            type="button"
            onClick={() => setMascotGender('male')}
            className={`px-2 py-0.5 rounded-full font-bold transition-all cursor-pointer ${
              mascotGender === 'male'
                ? 'bg-[var(--surface)] text-sky-600 dark:text-sky-400 border border-black/10 dark:border-white/10 shadow-2xs'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            ⚡ پسر
          </button>
        </div>
      </div>

      {/* 2. Release Status Badge */}
      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/25 text-[9.5px] font-black mb-1">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping inline-block" />
        <span>{badgeText}</span>
      </div>

      {/* 3. Title & Description */}
      <h2 className="text-[13.5px] sm:text-[15px] font-black text-[var(--label)] leading-snug tracking-tight mb-0.5">
        {title}
      </h2>
      <p className="text-[10px] sm:text-[10.5px] text-[var(--label-2)] leading-relaxed max-w-xs mx-auto mb-2 font-medium line-clamp-2">
        {subtitle}
      </p>

      {/* 4. Compact 20-Day Countdown Box */}
      <div className="rounded-xl p-2 bg-[var(--surface-2)] border border-black/6 dark:border-white/8 mb-2 relative">
        <div className="flex items-center justify-between text-[10px] font-black text-[var(--label)] mb-1.5 px-0.5">
          <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
            <Icon name="clock" size={11} />
            <span>زمان باقی‌مانده تا راه‌اندازی رسمی:</span>
          </div>
          <span className="font-mono text-[9.5px] px-1.5 py-0.2 rounded-full bg-[var(--surface)] border border-black/6 dark:border-white/8 text-blue-600 dark:text-blue-400 font-bold">
            {toFaNum(20)} روز کاری
          </span>
        </div>

        {/* 4 Unit Digit Cards: Days, Hours, Minutes, Seconds */}
        <div className="grid grid-cols-4 gap-1 sm:gap-1.5">
          <CountdownDigitCard value={countdown.days} label="روز" tone="blue" />
          <CountdownDigitCard value={countdown.hours} label="ساعت" tone="sky" />
          <CountdownDigitCard value={countdown.minutes} label="دقیقه" tone="cyan" />
          <CountdownDigitCard value={countdown.seconds} label="ثانیه" tone="emerald" />
        </div>

        {/* Development progress bar */}
        <div className="mt-1.5 pt-1 border-t border-black/[0.04] dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">
            <span>تکمیل زیرساخت:</span>
            <span className="font-mono text-blue-600 dark:text-blue-400 font-black">
              {toFaNum(countdown.progressPercent)}٪
            </span>
          </div>
          <div className="w-full h-1 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${Math.max(12, countdown.progressPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 5. Planned Capabilities Preview (Compact 2-Column Grid) */}
      {features && features.length > 0 && (
        <div className="text-start">
          <div className="text-[9px] font-black text-[var(--label-3)] mb-1 flex items-center gap-1 px-0.5">
            <Icon name="sparkles" size={10} className="text-blue-500" />
            <span>امکانات در دست توسعه:</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {features.slice(0, 4).map((feat, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[var(--surface-2)] border border-black/5 dark:border-white/5 shadow-2xs"
                title={feat.title}
              >
                <div className="w-4 h-4 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Icon name={feat.icon || 'bolt'} size={9.5} />
                </div>
                <div className="text-[9.5px] font-bold text-[var(--label)] leading-tight truncate">
                  {feat.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  // Overlay Mode: floating card capped at 65vh, centered with generous padding
  if (isOverlay) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm pointer-events-auto"
        style={{ direction: 'rtl' }}
      >
        <div className="w-full max-w-sm sm:max-w-md flex flex-col items-center">
          {adminToolbar && (
            <div className="w-full mb-1.5 text-start">
              {adminToolbar}
            </div>
          )}
          {cardContent}
        </div>
      </div>
    )
  }

  // Standalone Page Mode
  return (
    <div
      className="page view-enter p-3 sm:p-4 max-w-xl mx-auto pb-28 text-start select-none"
      style={{ direction: 'rtl' }}
    >
      <PageHeader
        title={headerTitle || title}
        subtitle="این بخش در نسخه پایدار به‌زودی فعال خواهد شد"
        icon="sparkles"
        iconColor="blue"
        onBack={handleClose}
      />
      {adminToolbar}
      {cardContent}
    </div>
  )
}
