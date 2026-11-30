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
  const participants = Number(challenge?.participantsCount) || 0
  const durationDays = Math.min(120, Math.max(1, Number(challenge?.durationDays) || 30))
  const week = Math.min(Math.ceil(durationDays / 7), Math.ceil(selectedDay / 7))

  return (
    <section className="relative mb-4 overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
      {/* Soft biometric glow behind the mascot */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full blur-3xl ${
          isRestDay ? 'bg-emerald-400/25' : 'bg-sky-400/25'
        }`}
      />

      <div className="relative flex items-center gap-3">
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
          <ChallengeGordolMascot size={104} className="shrink-0" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-1 text-[10.5px] font-black ${
                isRestDay
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                  : 'bg-sky-500/12 text-sky-700 dark:text-sky-400'
              }`}
            >
              {plan.categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-1 text-[10.5px] font-bold text-[var(--label-2)]">
              <Icon name={isRestDay ? 'moon' : 'calendar'} style={{ fontSize: 11 }} />
              {isRestDay ? 'ریکاوری' : `هفته ${toPersianDigits(week)}`}
            </span>
          </div>

          <h1 className="mt-2 mb-1 text-[26px] font-black leading-none tracking-tight text-[var(--label)]">
            روز {toPersianDigits(selectedDay)}
            <span className="mr-1 align-baseline text-xs font-bold text-[var(--label-3)]">
              از {toPersianDigits(durationDays)}
            </span>
          </h1>

          {plan.dayTitle && (
            <p className="m-0 mt-1 text-[12px] font-black text-[var(--label)]">
              برنامه امروز: {plan.dayTitle}
            </p>
          )}

          <p className="m-0 text-[11.5px] font-bold leading-relaxed text-[var(--label-2)]">
            {plan.quote}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] font-bold text-[var(--label-3)]">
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
            {participants > 0 && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Icon name="users" style={{ fontSize: 11 }} />
                {toPersianDigits(participants.toLocaleString('fa-IR'))} نفر همراهت
              </span>
            )}
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Icon name="repeat" style={{ fontSize: 11 }} />
              {isRestDay
                ? `${toPersianDigits(plan.mainExercises.length)} حرکت کششی`
                : `${toPersianDigits(plan.roundsCount)} دور تمرین`}
            </span>
          </div>
        </div>
      </div>

      {/* Intensity segmented control */}
      <div
        role="group"
        aria-label="شدت تمرین"
        className="relative mt-3 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
      >
        {INTENSITIES.map(item => {
          const active = intensity === item.key
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => handleIntensityChange(item.key)}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl text-[11.5px] font-black transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--on-acc)] shadow-xs'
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
