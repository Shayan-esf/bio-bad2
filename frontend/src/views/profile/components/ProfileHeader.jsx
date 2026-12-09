import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { DEFAULT_BANNER_URL, SocialAvatar, VerifiedBadge } from './ProfileShared.jsx'

/**
 * Full-bleed collapsing sticky profile header matching GymMane's _ProfileHeader:
 * - 100% edge-to-edge tappable banner with bottom fade into canvas
 * - Floating circular Back + Share + Settings controls
 * - Morphing grabber chevron (pull down or tap for Monthly Recap)
 * - Overlapping 86px avatar + "ویرایش پروفایل" & "خلاصه ماه" pills + Name + Verified Badge + @handle + Bio
 * - Compact frosted glass top bar appearing smoothly on scroll
 */
export default function ProfileHeader({
  displayName,
  handle,
  bio,
  badge,
  photoUrl,
  avatarId,
  bannerUrl,
  scrollY = 0,
  pullProgress = 0,
  onBack,
  onSettings,
  onShareProfile,
  onPickBanner,
  onEditProfile,
  onOpenRecap,
  isFa = true,
}) {
  const collapseRange = 155
  const shrunk = Math.min(1, Math.max(0, scrollY / collapseRange))
  const barOpacity = Math.min(1, Math.max(0, (shrunk - 0.62) / 0.38))
  const headerFade = Math.min(1, Math.max(0, 1 - shrunk * 1.45))

  const grabT = Math.min(1, Math.max(0, pullProgress * 2.2))
  const lift = 4.5 * grabT
  const half = 15 - 3.5 * grabT

  return (
    <>
      {/* Sticky top navigation & compact bar */}
      <div className="sticky top-0 z-30 pointer-events-none">
        <div
          className="relative px-4 pt-[calc(var(--sat,0px)+10px)] pb-2.5 transition-colors"
          style={{
            backgroundColor: barOpacity > 0.02
              ? `color-mix(in srgb, var(--bg) ${Math.round(barOpacity * 88)}%, transparent)`
              : 'transparent',
            backdropFilter: barOpacity > 0.05 ? `blur(${Math.round(barOpacity * 16)}px)` : 'none',
            WebkitBackdropFilter: barOpacity > 0.05 ? `blur(${Math.round(barOpacity * 16)}px)` : 'none',
            borderBottom: barOpacity > 0.5 ? '1px solid var(--sep)' : '1px solid transparent',
          }}
        >
          <div className="mx-auto max-w-[920px] flex items-center justify-between gap-2">
            {/* Back button */}
            <button
              type="button"
              onClick={onBack}
              aria-label={isFa ? 'بازگشت' : 'Back'}
              className="pointer-events-auto w-9 h-9 rounded-full bg-black/42 hover:bg-black/58 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer border border-white/15 shadow-sm"
            >
              <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 17 }} />
            </button>

            {/* Compact identity on scroll */}
            <div
              className="flex items-center gap-2 max-w-[54%] transition-transform duration-150"
              style={{
                opacity: barOpacity,
                transform: `translateY(${(1 - barOpacity) * 7}px)`,
              }}
            >
              <SocialAvatar photoUrl={photoUrl} avatarId={avatarId} size={26} bordered={false} />
              <span className="text-[14.5px] font-black text-[var(--label)] truncate">
                {displayName}
              </span>
              <VerifiedBadge badge={badge} size={14} />
            </div>

            {/* Share + Settings buttons */}
            <div className="pointer-events-auto flex items-center gap-2">
              {typeof onShareProfile === 'function' && (
                <button
                  type="button"
                  onClick={onShareProfile}
                  aria-label={isFa ? 'اشتراک‌گذاری پروفایل' : 'Share profile'}
                  className="w-9 h-9 rounded-full bg-black/42 hover:bg-black/58 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer border border-white/15 shadow-sm"
                >
                  <Icon name="share" style={{ fontSize: 15 }} />
                </button>
              )}
              <button
                type="button"
                onClick={onSettings}
                aria-label={isFa ? 'تنظیمات' : 'Settings'}
                className="w-9 h-9 rounded-full bg-black/42 hover:bg-black/58 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer border border-white/15 shadow-sm"
              >
                <Icon name="gear" style={{ fontSize: 17 }} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-bleed Cover Banner pulled behind sticky bar */}
      <div className="relative -mt-[calc(var(--sat,0px)+58px)]">
        <div
          role="button"
          tabIndex={0}
          onClick={onPickBanner}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onPickBanner?.()
            }
          }}
          aria-label={isFa ? 'تغییر تصویر کاور پروفایل' : 'Change profile banner'}
          className="relative h-[224px] sm:h-[256px] w-full overflow-hidden cursor-pointer group bg-[var(--surface-2)]"
        >
          <img
            src={bannerUrl || DEFAULT_BANNER_URL}
            alt=""
            onError={e => {
              e.currentTarget.src = DEFAULT_BANNER_URL
            }}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            style={{
              transform: pullProgress > 0 ? `scale(${1 + 0.28 * pullProgress})` : undefined,
              filter: pullProgress > 0 ? `blur(${Math.round(10 * pullProgress)}px)` : undefined,
            }}
          />
          {/* Top readability scrim + Bottom seamless fade into BioPad canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 34%, color-mix(in srgb, var(--bg) 38%, transparent) 74%, var(--bg) 100%)',
            }}
          />
        </div>

        {/* Centered inner identity block */}
        <div className="mx-auto max-w-[920px]">
          {/* Center Grabber chevron */}
          <div
            className="relative -mt-4 flex justify-center z-10"
            style={{ opacity: headerFade }}
          >
            <button
              type="button"
              onClick={onOpenRecap}
              title={isFa ? 'بکش پایین یا بزن برای خلاصه ماهانه' : 'Pull down or tap for monthly recap'}
              className="px-4 py-1 rounded-full flex items-center gap-1.5 group cursor-pointer active:scale-95 transition-transform"
            >
              <svg width="42" height="16" viewBox="0 0 42 16" fill="none">
                <path
                  d={`M ${21 - half} ${8 - lift} L 21 ${8 + lift} L ${21 + half} ${8 - lift}`}
                  stroke="currentColor"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[var(--label)] opacity-25 group-hover:opacity-55 transition-opacity"
                />
              </svg>
            </button>
          </div>

          {/* Overlapping Avatar + Action Pills */}
          <div
            className="relative px-5 -mt-12 flex items-end justify-between gap-3"
            style={{ opacity: pullProgress > 0.02 ? 0 : headerFade }}
          >
            <button
              type="button"
              onClick={onEditProfile}
              aria-label={isFa ? 'ویرایش عکس پروفایل' : 'Edit profile photo'}
              className="cursor-pointer active:scale-95 transition-transform"
            >
              <SocialAvatar photoUrl={photoUrl} avatarId={avatarId} size={86} />
            </button>

            <div className="flex items-center gap-2 pb-1">
              <button
                type="button"
                onClick={onOpenRecap}
                className="h-[30px] px-3 rounded-full bg-[var(--surface-card)] hover:bg-[var(--surface-3)] border border-black/[0.07] dark:border-white/[0.1] active:scale-95 flex items-center gap-1.5 text-[11.5px] font-extrabold text-[var(--label-2)] transition-all cursor-pointer shadow-2xs"
              >
                <Icon name="sparkles" style={{ fontSize: 12 }} />
                <span>{isFa ? 'خلاصه ماه' : 'Recap'}</span>
              </button>
              <button
                type="button"
                onClick={onEditProfile}
                className="h-[30px] px-3 rounded-full bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/[0.1] dark:hover:bg-white/[0.15] border border-black/[0.08] dark:border-white/[0.12] active:scale-95 flex items-center gap-1.5 text-[11.5px] font-extrabold text-[var(--label-2)] transition-all cursor-pointer"
              >
                <Icon name="pencil" style={{ fontSize: 11.5 }} />
                <span>{isFa ? 'ویرایش پروفایل' : 'Edit profile'}</span>
              </button>
            </div>
          </div>

          {/* Full Name + Verified Badge + @handle + Bio */}
          <div className="px-5 mt-3.5" style={{ opacity: headerFade }}>
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="text-[24px] font-black text-[var(--label)] tracking-tight leading-tight truncate">
                {displayName}
              </h1>
              <VerifiedBadge badge={badge} size={19} />
            </div>
            <div
              dir="ltr"
              className="mt-0.5 text-[13.5px] font-semibold text-[var(--label-2)] truncate"
              style={{ textAlign: isFa ? 'right' : 'left' }}
            >
              @{handle}
            </div>
            {bio && String(bio).trim() && (
              <p className="mt-2 text-[13px] font-medium text-[var(--label-2)] leading-relaxed max-w-[520px]">
                {bio}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
