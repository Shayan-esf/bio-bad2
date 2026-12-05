import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { TEMPTATION_ITEMS } from '@domains/nutrition/lib/temptations/temptations-model.js'

const URGE_SECONDS = 180
const SURF_ITEMS = TEMPTATION_ITEMS.filter(item => item.id !== 'no_refusal')

function formatCountdown(totalSec) {
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return `${toPersianDigits(String(mins).padStart(2, '0'))}:${toPersianDigits(String(secs).padStart(2, '0'))}`
}

export default function TemptationsUrgeSurfCard({ onCompleteResistance }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(URGE_SECONDS)
  const [activeItemId, setActiveItemId] = useState('sweets')

  useEffect(() => {
    if (!isRunning) return undefined
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setIsRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isRunning])

  const activeItem = SURF_ITEMS.find(item => item.id === activeItemId) || SURF_ITEMS[0]
  const progressPct = Math.round(((URGE_SECONDS - secondsLeft) / URGE_SECONDS) * 100)

  const handleStartToggle = () => {
    if (!isOpen) {
      setIsOpen(true)
      setSecondsLeft(URGE_SECONDS)
      setIsRunning(true)
      return
    }
    setIsOpen(false)
    setIsRunning(false)
  }

  const handleMarkResisted = () => {
    onCompleteResistance?.(activeItem.id)
    setIsRunning(false)
    setSecondsLeft(URGE_SECONDS)
    setIsOpen(false)
  }

  return (
    <section
      className="card emerald rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-[var(--surface-1)] to-emerald-500/[0.03] p-4 shadow-sm"
      data-tone="emerald"
      aria-label="کمک فوری در لحظه وسوسه"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CardIcon name="clock" tone="emerald" size="md" />
          <div className="min-w-0">
            <h2 className="!m-0 !text-sm !font-black leading-tight text-[var(--label)]">
              الان وسوسه شدم!
            </h2>
            <p className="mb-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              موج هوس معمولاً ظرف ۳ دقیقه فروکش می‌کند؛ تایمر را بزن.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartToggle}
          aria-expanded={isOpen}
          className={`shrink-0 cursor-pointer rounded-xl px-3 py-2 text-xs font-black transition-all active:scale-[0.98] ${
            isOpen
              ? 'border border-emerald-500/25 bg-[var(--surface-1)] text-emerald-700 dark:text-emerald-300'
              : 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
          }`}
        >
          {isOpen ? 'بستن' : 'شروع ۳ دقیقه'}
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 space-y-3 border-t border-emerald-500/15 pt-3.5">
          {/* Timer & Breathing Row */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-[var(--surface-1)] p-3.5">
            <div>
              <span className="block text-[10.5px] font-bold text-[var(--label-2)]">
                زمان باقی‌مانده تا عبور موج
              </span>
              <div className="mt-1 text-2xl font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                {formatCountdown(secondsLeft)}
              </div>
              <span className="mt-0.5 block text-[10.5px] font-medium text-[var(--label-3)]">
                تنفس آرام: ۴ ثانیه دم · ۴ ثانیه مکث · ۴ ثانیه بازدم
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsRunning(r => !r)}
                aria-label={isRunning ? 'توقف تایمر' : 'ادامه تایمر'}
                className="grid size-10 cursor-pointer place-items-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-700"
              >
                <Icon name={isRunning ? 'pause' : 'play'} size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRunning(false)
                  setSecondsLeft(URGE_SECONDS)
                }}
                aria-label="بازنشانی تایمر"
                className="grid size-10 cursor-pointer place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
              >
                <Icon name="refresh" size={14} />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 overflow-hidden rounded-full bg-emerald-500/15">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500 dark:bg-emerald-400"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Craving Category & Healthy Swap */}
          <div className="space-y-2">
            <span className="block text-[11px] font-bold text-[var(--label-2)]">
              الان بیشتر هوس چه چیزی داری؟
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SURF_ITEMS.map(item => {
                const selected = item.id === activeItemId
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveItemId(item.id)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                      selected
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label-2)] hover:border-emerald-500/35'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            {activeItem?.healthySwap && (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-3 text-xs">
                <span className="block text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-300">
                  جایگزین هوشمند پیشنهادی:
                </span>
                <p className="mb-0 mt-1 text-[11.5px] font-semibold leading-5 text-[var(--label)]">
                  {activeItem.healthySwap}
                </p>
              </div>
            )}
          </div>

          {/* Complete Resistance CTA */}
          <button
            type="button"
            onClick={handleMarkResisted}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-xs font-black text-white shadow-xs transition-colors hover:bg-emerald-700 active:scale-[0.99]"
          >
            <Icon name="checkCircle" size={15} />
            <span>موج وسوسه رد شد — ثبت مقاومت (+{toPersianDigits(activeItem.points)} امتیاز)</span>
          </button>
        </div>
      )}
    </section>
  )
}
