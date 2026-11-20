import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'

// One coach, chosen for this user, sitting directly above the search/filter bar. The whole card
// is the button — it opens the same profile page the catalogue cards open. It carries a face,
// a name and the match score: the catalogue below already sells price and capacity.
export default function SuggestedCoachCard({ coach, matchPct = null, reasons = [], personalized = false, isFa = true, onOpen }) {
  if (!coach) return null

  const reason = reasons[0]
  const cardPhoto = coach.cardPhotoUrl || coach.photoUrl

  return (
    <button
      type="button"
      onClick={() => onOpen?.(coach)}
      className="group relative mb-3.5 w-full cursor-pointer overflow-hidden rounded-[26px] border border-amber-500/35 bg-[var(--surface)] text-start shadow-sm transition-all hover:border-amber-500/60 hover:shadow-lg hover:shadow-amber-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
    >
      <span className="pointer-events-none absolute -top-10 -end-6 h-32 w-32 rounded-full bg-amber-500/[0.13] blur-3xl" />

      <div className="relative flex min-h-[148px] items-stretch gap-3.5 sm:min-h-[196px] sm:gap-4">
        <div className="relative w-[132px] shrink-0 self-stretch overflow-hidden bg-[var(--surface-2)] sm:w-[188px]">
          {cardPhoto ? (
            <img
              src={cardPhoto}
              alt={coach.name}
              className="absolute inset-0 h-full w-full object-cover object-[center_22%] transition-transform duration-500 group-hover:scale-[1.06]"
              loading="lazy"
            />
          ) : coach.avatarId ? (
            <span className="absolute inset-0 flex items-center justify-center">
              <CharacterAvatar id={coach.avatarId} size={72} ring={false} />
            </span>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-[var(--label-3)]">
              <Icon name="personCircle" size={42} />
            </span>
          )}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <span className="pointer-events-none absolute inset-y-0 end-0 w-px bg-gradient-to-b from-transparent via-amber-500/45 to-transparent" />
        </div>

        <div className="min-w-0 flex-1 py-3.5 pe-1 sm:py-5">
          <div className="flex items-center gap-1 text-[10px] font-black text-amber-600 sm:text-[11px] dark:text-amber-300">
            <Icon name="sparkles" size={11} className="shrink-0" />
            <span className="truncate">
              {personalized
                ? (isFa ? 'بر اساس پروفایل شما' : 'Based on your profile')
                : (isFa ? 'منتخب مربیان بیوپاد' : 'BioPad’s top pick')}
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="min-w-0 truncate text-[16px] font-black leading-tight text-[var(--label)] sm:text-[19px]">{coach.name}</span>
            <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white sm:h-5 sm:w-5">
              <Icon name="check" size={10} />
            </span>
          </div>
          <div className="mt-1 truncate text-[11.5px] font-bold text-[var(--label-2)] sm:text-[12.5px]">{coach.specialty}</div>

          {reason && (
            <div className="mt-2 line-clamp-2 text-[11px] font-bold leading-snug text-amber-800/90 sm:text-[11.5px] dark:text-amber-200/90">
              {reason}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-center justify-center gap-1 pe-3.5 text-center sm:pe-4">
          {matchPct != null ? (
            <>
              <span className="text-[24px] font-black leading-none tabular-nums text-[var(--label)] sm:text-[28px]">
                {isFa ? toPersianDigits(matchPct) : matchPct}
                <span className="text-[13px] sm:text-[15px]">٪</span>
              </span>
              <span className="text-[9.5px] font-bold leading-tight text-[var(--label-3)] sm:text-[10px]">
                {isFa ? 'تطابق با شما' : 'match'}
              </span>
            </>
          ) : (
            <span className="text-[10px] font-black leading-tight text-amber-600 dark:text-amber-300">
              {isFa ? 'منتخب ما' : 'Our pick'}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}
