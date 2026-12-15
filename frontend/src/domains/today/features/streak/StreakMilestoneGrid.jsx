import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfilePortal } from '@domains/profile/index.js'
import { STREAK_MILESTONES } from './streak-milestones.js'
import StreakMilestoneBadge3D from './StreakMilestoneBadge3D.jsx'
import StreakHeroBadge3D from './StreakHeroBadge3D.jsx'

export default function StreakMilestoneGrid({
  sessionStreak = 0,
  currentTierId = 'starter',
  isFa = true,
}) {
  const [previewTier, setPreviewTier] = useState(null)
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  useEffect(() => {
    if (!previewTier) return
    const onKey = e => { if (e.key === 'Escape') setPreviewTier(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewTier])

  const unlockedCount = STREAK_MILESTONES.filter(m => sessionStreak >= m.days).length

  return (
    <section aria-labelledby="streak-milestones-grid-title">
      <div className="flex items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2">
          <h2
            id="streak-milestones-grid-title"
            className="m-0 text-[15px] font-extrabold text-[var(--label)]"
          >
            {isFa ? 'نشان‌های ردهٔ پیوستگی' : 'Streak Milestones'}
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] font-extrabold text-[var(--label-2)] tabular-nums">
            {fmt(unlockedCount)} / {fmt(STREAK_MILESTONES.length)}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[var(--label-3)]">
          {isFa ? 'لمس برای نمای ۳بعدی' : 'Tap for 3D view'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {STREAK_MILESTONES.map(tier => {
          const unlocked = sessionStreak >= tier.days
          const isCurrent = tier.id === currentTierId
          const title = isFa ? tier.titleFa : tier.titleEn
          const sub = isFa
            ? `${fmt(tier.days)} جلسه پیوسته`
            : `${tier.days}-session streak`

          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setPreviewTier(tier)}
              aria-haspopup="dialog"
              style={{ '--streak-accent': tier.accent }}
              className={`group relative flex min-w-0 cursor-pointer flex-col items-center rounded-[20px] border px-1.5 pt-2 pb-3.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-emerald-500 sm:px-2 ${
                unlocked
                  ? 'bg-[var(--surface-card)] shadow-sm'
                  : 'bg-[var(--surface-2)]/55'
              } ${
                isCurrent ? 'border-[var(--streak-accent)]' : 'border-[var(--sep)] hover:border-[var(--streak-accent)]'
              }`}
            >
              <div
                className="relative grid h-24 w-full grid-cols-1 grid-rows-1 place-items-center px-1 sm:h-28"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--streak-accent)_18%,transparent),transparent_68%)]"
                />
                <StreakMilestoneBadge3D
                  tier={tier}
                  unlocked={unlocked}
                  size={100}
                  className="relative motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105"
                />
                {isCurrent && (
                  <span className="absolute start-0 top-0 rounded-full bg-[var(--surface-card)] px-1.5 py-0.5 text-[9px] font-black text-[var(--label)] ring-1 ring-[var(--streak-accent)]">
                    {isFa ? 'فعلی' : 'Now'}
                  </span>
                )}
              </div>
              {!unlocked && (
                <span className="pointer-events-none absolute end-1.5 top-1.5 z-10 grid size-6 place-items-center rounded-full bg-linear-to-b from-slate-700 to-slate-950 text-white shadow-sm ring-1 ring-slate-600 ring-inset dark:ring-slate-400">
                  <Icon name="lock" size={15} style={{ strokeWidth: 2.5 }} />
                  <span className="sr-only">{isFa ? 'قفل‌شده' : 'Locked'}</span>
                </span>
              )}

              <span className="mt-2 text-[12px] font-extrabold leading-tight text-[var(--label)]">
                {title}
              </span>

              <span
                className={`relative mt-1 text-[10px] font-bold leading-tight tabular-nums ${
                  unlocked
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--label-3)] opacity-75'
                }`}
              >
                {sub}
              </span>
            </button>
          )
        })}
      </div>

      {/* 3D Tier Preview Modal */}
      {previewTier && (
        <ProfilePortal>
          <div
            dir={isFa ? 'rtl' : 'ltr'}
            role="dialog"
            aria-modal="true"
            aria-label={isFa ? previewTier.titleFa : previewTier.titleEn}
            className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-3"
            onClick={() => setPreviewTier(null)}
          >
            <div
              className="w-full max-w-[390px] rounded-[28px] bg-[var(--surface-card)] border border-[var(--sep)] p-5 pb-6 shadow-2xl text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-2" />

              <StreakHeroBadge3D
                tier={previewTier}
                streakCount={previewTier.days}
                unlocked={sessionStreak >= previewTier.days}
                size={136}
                showRays={sessionStreak >= previewTier.days}
                isFa={isFa}
              />

              <div className="text-[11px] font-semibold text-[var(--label-3)]">
                {isFa ? 'برای چرخاندن نشان ۳بعدی، آن را بکشید' : 'Drag badge to spin in 3D'}
              </div>

              <h3 className="mt-3 text-[20px] font-black text-[var(--label)]">
                {isFa ? previewTier.titleFa : previewTier.titleEn}
              </h3>

              <p className="mt-1 text-[12.5px] font-semibold text-[var(--label-2)]">
                {isFa
                  ? `نیازمند ${fmt(previewTier.days)} جلسه پیوسته`
                  : `Requires a ${previewTier.days}-session streak`}
              </p>

              {sessionStreak >= previewTier.days ? (
                <div className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EAF9F1] dark:bg-emerald-500/15 text-[#15803D] dark:text-emerald-300 text-[12px] font-extrabold">
                  <Icon name="checkCircle" size={14} />
                  <span>{isFa ? 'این رده را باز کرده‌اید' : 'Milestone unlocked'}</span>
                </div>
              ) : (
                <div className="mt-4 max-w-[230px] mx-auto">
                  <div className="h-2 w-full rounded-full bg-[var(--surface-3)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(4, Math.min(100, Math.round((sessionStreak / previewTier.days) * 100)))}%`,
                        background: previewTier.accent,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11.5px] font-bold text-[var(--label-3)] tabular-nums">
                    <span>
                      {isFa
                        ? `${fmt(previewTier.days - sessionStreak)} جلسه باقی‌مانده`
                        : `${previewTier.days - sessionStreak} left`}
                    </span>
                    <span dir="ltr">
                      {fmt(sessionStreak)} / {fmt(previewTier.days)}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setPreviewTier(null)}
                className="mt-5 w-full h-11 rounded-2xl bg-[var(--surface-3)] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[13px] font-extrabold text-[var(--label)] cursor-pointer transition-colors"
              >
                {isFa ? 'بستن' : 'Close'}
              </button>
            </div>
          </div>
        </ProfilePortal>
      )}
    </section>
  )
}
