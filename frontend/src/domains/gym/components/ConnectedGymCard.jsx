import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FALLBACK_COVER, feeCompact } from '../lib/connected-gyms-data.js'

// The cover is full-bleed; its lower third dissolves into whatever the card body is,
// so the photo reads as part of the card rather than a tile floating inside it.
const PHOTO_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
}

// The cover keeps a little more of its darkening where the name sits, so the caption stays
// readable while the photo itself still dissolves into the card body.
const CAPTION_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 22%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 22%)',
}

export default function ConnectedGymCard({
  gym,
  isCurrent,
  isAdmin,
  onSelect,
  onEdit,
}) {
  const vip = Number(gym.vipPackagePrice || 0)
  const monthly = Number(gym.membershipFeeMonthly || 0)
  const discountPct = vip > 0 && monthly > 0 ? Math.max(0, Math.round(((vip - monthly) / vip) * 100)) : 0

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect() } }}
      className={`relative rounded-[26px] overflow-hidden cursor-pointer group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/15 active:scale-[0.99] ${
        isCurrent
          ? 'border border-blue-500/55 ring-2 ring-blue-500/20 bg-gradient-to-b from-blue-500/[0.10] via-[var(--surface)] to-[var(--surface)]'
          : 'border border-[var(--sep)] bg-gradient-to-b from-[var(--surface-2)] via-[var(--surface)] to-[var(--surface)] hover:border-blue-500/35'
      }`}
    >
      <div className="pointer-events-none absolute -top-10 end-4 w-36 h-36 rounded-full bg-blue-500/[0.10] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 start-2 w-40 h-28 rounded-full bg-indigo-500/[0.08] blur-3xl" />

      <div className="relative h-48">
        <img
          src={publicMediaUrl(gym.coverImage) || FALLBACK_COVER}
          alt={gym.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          style={PHOTO_FADE}
          loading="lazy"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
          style={CAPTION_FADE}
        />
        <div className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-16deg] opacity-0 group-hover:opacity-100 group-hover:left-[110%] transition-all duration-700 pointer-events-none" />

        {isCurrent && (
          <span className="absolute top-3 start-3 text-[9px] font-black px-2 py-1 rounded-full bg-blue-600/85 text-white shadow-md shadow-blue-900/30 backdrop-blur-md border border-white/15 inline-flex items-center gap-1">
            <Icon name="checkCircle" size={9} />
            باشگاه فعال شما
          </span>
        )}

        {isAdmin && (
          <span
            role="button"
            tabIndex={0}
            aria-label={`ویرایش ${gym.name}`}
            onClick={e => { e.stopPropagation(); onEdit() }}
            onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); onEdit() } }}
            className="absolute top-3 end-3 w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center backdrop-blur-md hover:bg-black/70 transition-colors cursor-pointer"
          >
            <Icon name="pencil" size={12} />
          </span>
        )}

        <div className="absolute bottom-3 inset-x-3.5 min-w-0 text-white">
          <div className="truncate text-[14px] font-black leading-6 drop-shadow-sm">{gym.name}</div>
          <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[10px] font-bold text-white/85">
            <Icon name="mapPin" size={9} className="shrink-0" />
            <span className="truncate">{gym.city}{gym.district ? ` · ${gym.district}` : ''}</span>
          </div>
        </div>
      </div>

      <div className="px-3.5 pt-2.5 pb-3">
        <div className="flex items-stretch gap-2">
          <div
            className="relative flex-1 min-w-0 overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-600/[0.18] via-indigo-500/[0.09] to-transparent px-3 py-2"
            title={gym.membershipFeeMonthly > 0 ? `${toPersianDigits(Number(gym.membershipFeeMonthly).toLocaleString('en-US'))} تومان در ماه` : undefined}
          >
            <span className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
            <span className="pointer-events-none absolute -top-6 -end-4 w-16 h-16 rounded-full bg-blue-500/25 blur-xl" />
            <span className="pointer-events-none absolute -bottom-8 start-6 w-20 h-14 rounded-full bg-indigo-500/15 blur-xl" />
            <span className="pointer-events-none absolute -end-1 bottom-0 text-blue-600/[0.09] dark:text-blue-400/[0.12] rotate-[-12deg]">
              <Icon name="tag" size={44} />
            </span>

            <div className="relative flex items-center justify-between gap-2 leading-none">
              <span className="text-[8.5px] font-bold text-[var(--label-3)]">شهریه ماهانه</span>
              {discountPct > 0 && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30">
                  <Icon name="tag" size={8} className="text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[8px] font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {toPersianDigits(discountPct)}٪
                  </span>
                </span>
              )}
            </div>
            <div className="relative flex items-baseline gap-1 mt-1 min-w-0">
              {gym.membershipFeeMonthly > 0 ? (
                <>
                  <span className="text-[16px] font-black text-[var(--label)] tabular-nums leading-none truncate">
                    {feeCompact(gym.membershipFeeMonthly)}
                  </span>
                  <span className="text-[8px] font-bold text-[var(--label-3)] shrink-0">تومان / ماه</span>
                </>
              ) : (
                <span className="text-[13px] font-black text-[var(--label-2)] leading-none">توافقی</span>
              )}
            </div>
          </div>

          <div className="relative shrink-0 w-[76px] overflow-hidden rounded-2xl border border-[var(--sep)] bg-gradient-to-b from-[var(--surface-2)] to-[var(--surface)] px-2.5 py-2 flex flex-col justify-between">
            <span className="pointer-events-none absolute inset-x-2.5 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            <div className="text-[8.5px] font-bold text-[var(--label-3)] leading-none text-center">مربی مستقر</div>
            <div className="flex items-center justify-center gap-1 mt-1 leading-none">
              <Icon name="users" size={12} className="text-indigo-500 dark:text-indigo-300" />
              <span className="text-[15px] font-black text-[var(--label)] tabular-nums leading-none">
                {toPersianDigits(gym.coachCount || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
