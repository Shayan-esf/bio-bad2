import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'

/**
 * Full-bleed hero spotlight card for the featured or top-matched coach.
 */
export default function SuggestedCoachCard({
  coach,
  matchPct = null,
  reasons = [],
  personalized = false,
  featured = false,
  isFa = true,
  onOpen,
}) {
  if (!coach) return null

  const reason = reasons[0]
  const cardPhoto = coach.cardPhotoUrl || coach.photoUrl
  const specialtyChips = String(coach.specialty || '')
    .split(/[،,]/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, 2)

  return (
    <button
      type="button"
      onClick={() => onOpen?.(coach)}
      className="group relative mb-4 block w-full overflow-hidden rounded-[28px] border border-amber-500/35 bg-stone-950 text-start shadow-lg shadow-amber-500/10 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400/60 hover:shadow-xl hover:shadow-amber-500/18 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70"
    >
      <div className="relative h-60 sm:h-72 w-full overflow-hidden">
        {cardPhoto ? (
          <img
            src={cardPhoto}
            alt={coach.name}
            className="absolute inset-0 h-full w-full object-cover object-[center_18%] transition-transform duration-700 group-hover:scale-[1.04]"
            loading="eager"
            decoding="async"
          />
        ) : coach.avatarId ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-600 via-orange-700 to-stone-950">
            <CharacterAvatar id={coach.avatarId} size={96} ring={false} />
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-600 via-orange-700 to-stone-950 text-white/25">
            <Icon name="personCircle" size={88} />
          </div>
        )}

        {/* Editorial gradient scrim for crisp text contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />

        {/* Top spotlight bar */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-black/45 px-3 py-1.5 text-[11px] font-black text-amber-300 backdrop-blur-md">
            <Icon name="sparkles" size={12} className="shrink-0" />
            <span>
              {featured
                ? (isFa ? 'مربی ویژه بیوپاد' : 'Featured BioPad coach')
                : personalized
                ? t('Based on your profile')
                : t('BioPad’s top pick')}
            </span>
          </span>

          {matchPct != null && (
            <span className="inline-flex items-baseline gap-1 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-white backdrop-blur-md tabular-nums">
              <span className="text-sm font-black leading-none">
                {isFa ? `${toPersianDigits(matchPct)}٪` : `${matchPct}%`}
              </span>
              <span className="text-[10px] font-bold text-white/80">
                {t('match')}
              </span>
            </span>
          )}
        </div>

        {/* Bottom hero content */}
        <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5 flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1 text-white">
            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate text-[22px] sm:text-[26px] font-black leading-tight drop-shadow-sm">
                {coach.name}
              </span>
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm"
                aria-label={t('BioPad verified')}
              >
                <Icon name="check" size={11} />
              </span>
            </div>

            {specialtyChips.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {specialtyChips.map(chip => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-white/95 backdrop-blur-xs"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}

            {reason && (
              <p className="m-0 mt-2 line-clamp-1 text-[12px] font-medium text-white/80">
                {reason}
              </p>
            )}
          </div>

          <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-black text-stone-950 shadow-md shadow-amber-500/25 transition-colors group-hover:bg-amber-400">
            <span>{isFa ? 'مشاهده پروفایل' : 'View profile'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} />
          </span>
        </div>
      </div>
    </button>
  )
}
