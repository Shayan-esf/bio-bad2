import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { formatToman } from '@domains/coaching/lib/format.js'

const PHOTO_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 38%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 38%)',
}

/**
 * Resolves the single secondary metric to display beside price without inventing fake counts.
 */
function secondaryMetricOf(coach, isFa) {
  const online = Number(coach.onlineTrainees) || 0
  if (online > 0) {
    return {
      icon: 'sparkles',
      label: t('Online Trainees'),
      value: `+${toPersianDigits(online)}`,
    }
  }
  const years = Number(coach.experienceYears) || 0
  if (years > 0) {
    return {
      icon: 'medal',
      label: t('Experience'),
      value: isFa ? `${toPersianDigits(years)} سال` : `${years} yrs`,
    }
  }
  const capacity = Number(coach.maxCapacity) || 0
  if (capacity > 0) {
    const active = Number(coach.activeTrainees) || 0
    const free = Math.max(0, capacity - active)
    return {
      icon: 'users',
      label: t('Intake Capacity'),
      value: free > 0
        ? (isFa ? `${toPersianDigits(free)} خالی` : `${free} open`)
        : t('Full'),
    }
  }
  return null
}

/**
 * Catalogue card for a dedicated coach on the coaches directory page.
 */
export default function CoachCatalogCard({
  coach,
  isCurrent = false,
  hasPendingHere = false,
  isFa = true,
  onOpen,
}) {
  const price = coach.monthlyPackagePrice || coach.sessionPrice || 0
  const capacity = Number(coach.maxCapacity) || 0
  const activeTrainees = Number(coach.activeTrainees) || 0
  const freeSeats = Math.max(0, capacity - activeTrainees)
  const isFull = capacity > 0 && freeSeats === 0
  const metric = secondaryMetricOf(coach, isFa)
  const specialtyChips = String(coach.specialty || '')
    .split(/[،,]/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 2)

  return (
    <button
      type="button"
      onClick={() => onOpen?.(coach)}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[24px] text-start transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/12 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 ${
        isCurrent
          ? 'border border-emerald-500/55 ring-2 ring-emerald-500/20 bg-gradient-to-b from-emerald-500/[0.08] via-[var(--surface)] to-[var(--surface)]'
          : hasPendingHere
          ? 'border border-amber-500/55 ring-2 ring-amber-500/20 bg-gradient-to-b from-amber-500/[0.08] via-[var(--surface)] to-[var(--surface)]'
          : 'border border-[var(--sep)] bg-[var(--surface)] hover:border-amber-500/40'
      }`}
    >
      {/* Cover photo */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-[var(--surface-2)]">
        {(coach.cardPhotoUrl || coach.photoUrl) ? (
          <img
            src={coach.cardPhotoUrl || coach.photoUrl}
            alt={coach.name}
            className="absolute inset-0 h-full w-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.04]"
            style={PHOTO_FADE}
            loading="lazy"
            decoding="async"
          />
        ) : coach.avatarId ? (
          <div
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900"
            style={PHOTO_FADE}
          >
            <CharacterAvatar id={coach.avatarId} size={70} ring={false} />
          </div>
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 text-white/25"
            style={PHOTO_FADE}
          >
            <Icon name="personCircle" size={68} />
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
          style={PHOTO_FADE}
        />

        {/* Primary status badge */}
        <div className="absolute top-3 start-3 flex items-center gap-1.5">
          {isCurrent ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-emerald-600/90 px-2.5 py-1 text-[9.5px] font-black text-white shadow-sm backdrop-blur-md">
              <Icon name="checkCircle" size={10} />
              {t('Your coach')}
            </span>
          ) : hasPendingHere ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[9.5px] font-black text-stone-950 shadow-sm backdrop-blur-md">
              <Icon name="hourglass" size={10} />
              {t('Pending')}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[9.5px] font-black text-stone-950 shadow-sm backdrop-blur-md">
              <Icon name="shield" size={10} />
              {t('Certified')}
            </span>
          )}
        </div>

        {/* Capacity status pill */}
        {capacity > 0 && !isCurrent && (
          <span
            className={`absolute top-3 end-3 rounded-full border px-2 py-0.5 text-[9px] font-black backdrop-blur-md ${
              isFull
                ? 'border-rose-400/30 bg-rose-600/85 text-white'
                : 'border-white/20 bg-black/45 text-white/95'
            }`}
          >
            {isFull ? t('Full') : (isFa ? `${toPersianDigits(freeSeats)} جای خالی` : `${freeSeats} open`)}
          </span>
        )}

        {/* Name & specialty chips */}
        <div className="absolute inset-x-3.5 bottom-3 min-w-0 text-white">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate text-[15.5px] font-black drop-shadow-sm">{coach.name}</span>
            <span
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs"
              aria-label={t('BioPad verified')}
            >
              <Icon name="check" size={9} />
            </span>
          </div>
          {specialtyChips.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {specialtyChips.map(chip => (
                <span
                  key={chip}
                  className="rounded-full border border-white/15 bg-white/12 px-2 py-0.5 text-[9.5px] font-bold text-amber-100 backdrop-blur-xs"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-3.5 pt-2 pb-3.5">
        {coach.bio && (
          <p className="m-0 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--label-2)]">
            {coach.bio}
          </p>
        )}

        {/* Aligned bottom metrics row */}
        <div className="mt-auto pt-3 flex items-stretch gap-2">
          <div className="min-w-0 flex-1 rounded-2xl border border-amber-500/25 bg-amber-500/[0.08] px-3 py-2">
            <div className="text-[9.5px] font-bold leading-none text-[var(--label-3)]">
              {t('Monthly')}
            </div>
            <div className="mt-1 flex items-baseline gap-1 min-w-0">
              <span className="truncate text-[16px] font-black tabular-nums leading-none text-[var(--label)]">
                {formatToman(price)}
              </span>
              <span className="shrink-0 text-[9.5px] font-bold text-[var(--label-3)]">
                {t('Toman / mo')}
              </span>
            </div>
          </div>

          {metric && (
            <div className="flex w-[86px] shrink-0 flex-col items-center justify-center rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 px-2 py-2 text-center">
              <span className="text-[9px] font-bold leading-none text-amber-600 dark:text-amber-400 truncate max-w-full">
                {metric.label}
              </span>
              <span className="mt-1 flex items-center gap-1 text-[13px] font-black tabular-nums leading-none text-[var(--label)]">
                <Icon name={metric.icon} size={11} className="shrink-0 text-amber-500" />
                {metric.value}
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  )
}
