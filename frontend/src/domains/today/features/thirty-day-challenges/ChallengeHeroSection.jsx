import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import ChallengeGordolMascot from './ChallengeGordolMascot.jsx'

const INTENSITIES = [
  { key: 'lighter', label: 'سبک‌تر', icon: 'arrowDown' },
  { key: 'normal', label: 'استاندارد', icon: 'sparkles' },
  { key: 'harder', label: 'سخت‌تر', icon: 'flame' },
]

export default function ChallengeHeroSection({
  plan,
  challenge,
  selectedDay,
  intensity,
  handleIntensityChange,
}) {
  const isRestDay = Boolean(plan.isRestDay)
  const durationDays = Math.min(120, Math.max(1, Number(challenge?.durationDays) || 30))
  const week = Math.min(Math.ceil(durationDays / 7), Math.ceil(selectedDay / 7))

  return (
    <section className="relative mb-6 overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      {/* Soft biometric glow behind the mascot */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full blur-3xl ${
          'bg-black/5 dark:bg-white/5'
        }`}
      />

      <div className="relative flex items-center gap-4">
        {challenge?.gif ? (
          <div className="relative h-[104px] w-[104px] shrink-0 overflow-hidden rounded-2xl border border-[var(--border)]">
            <img
              src={publicMediaUrl(challenge.gif)}
              alt={challenge.title || 'گیف اختصاصی چالش'}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-1 right-1 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] font-black text-white">
              گیف مربی
            </span>
          </div>
        ) : (
          <div className="relative flex h-32 w-28 shrink-0 items-end justify-center overflow-hidden rounded-[24px] bg-[var(--surface-2)]">
            <div aria-hidden="true" className="absolute inset-x-3 top-3 aspect-square rounded-full bg-white/70 dark:bg-white/10" />
            <ChallengeGordolMascot size={112} className="relative translate-y-1" />
          </div>
        )}

        <div className="min-w-0 flex-1 text-start">
          <p className="m-0 text-base font-bold leading-relaxed text-[var(--label)]">{plan.categoryLabel}</p>
          <h1 className="mb-0 mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-2xl font-black leading-snug text-[var(--label)]">
            روز {toPersianDigits(selectedDay)}
            <span className="text-sm font-bold text-[var(--label-2)]">
              از {toPersianDigits(durationDays)}
            </span>
          </h1>
          <p className="mb-0 mt-2 inline-flex items-center rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-sm font-bold leading-snug text-[var(--label-2)]">
            {isRestDay ? 'روز ریکاوری' : `هفته ${toPersianDigits(week)}`}
          </p>

          {(challenge?.coachName || Number(challenge?.price) > 0) && <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-[var(--label-2)]">
            {challenge?.coachName && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Icon name="person" style={{ fontSize: 11 }} />
                اثر {challenge.coachName}
              </span>
            )}
            {Number(challenge?.price) > 0 && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Icon name="gift" style={{ fontSize: 11 }} />
                {toPersianDigits(Number(challenge.price).toLocaleString('fa-IR'))} تومان
              </span>
            )}
          </div>}
        </div>
      </div>

      {plan.quote && (
        <p className="relative mb-0 mt-4 text-sm font-medium leading-7 text-[var(--label-2)]">
          {plan.quote}
        </p>
      )}

      {/* Intensity segmented control */}
      <div
        role="group"
        aria-label="شدت تمرین"
        className="relative mt-4 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
      >
        {INTENSITIES.map(item => {
          const active = intensity === item.key
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => handleIntensityChange(item.key)}
              className={`flex h-11 cursor-pointer items-center justify-center gap-1 rounded-xl text-sm font-bold transition-colors ${
                active
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name={item.icon} style={{ fontSize: 12 }} />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
