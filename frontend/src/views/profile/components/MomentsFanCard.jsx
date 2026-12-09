import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { mediaStore } from '@domains/media/lib/media-store.js'
import { ProfilePortal } from './ProfileShared.jsx'

const FAN_TURNS = [-3.6, 2.6, -1.8, 3.2]

/** Full Moments Gallery & Lightbox Modal (portaled above #tabbar) */
export function MomentsGalleryModal({
  socialMoments = [],
  onAddPhoto,
  onDeleteMoment,
  onOpenProgressPhotos,
  onClose,
  isFa = true,
}) {
  const [activePhoto, setActivePhoto] = useState(null)

  return (
    <ProfilePortal>
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-[560px] max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg)] border border-black/[0.06] dark:border-white/[0.1] shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          <div className="px-5 pt-4 pb-3 flex items-center justify-between bg-[var(--surface-card)] border-b border-black/[0.05] dark:border-white/[0.08]">
            <div>
              <div className="text-[11px] font-bold text-[var(--label-3)]">
                {isFa ? 'پروفایل' : 'Profile'}
              </div>
              <h2 className="text-[18px] font-black text-[var(--label)]">
                {isFa ? 'لحظه‌ها و عکس‌ها' : 'Snapshots'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAddPhoto}
                className="h-8 px-3 rounded-full bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Icon name="camera" style={{ fontSize: 13 }} />
                <span>{isFa ? 'افزودن' : 'Add'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] cursor-pointer"
              >
                <Icon name="xmark" style={{ fontSize: 14 }} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {socialMoments.length > 0 ? (
              <div className="grid grid-cols-3 gap-2.5">
                {socialMoments.map(m => (
                  <div
                    key={m.id}
                    className="relative aspect-[3/4] rounded-[18px] overflow-hidden bg-[var(--surface-2)] group border border-black/[0.05] dark:border-white/[0.08]"
                  >
                    <button
                      type="button"
                      onClick={() => setActivePhoto(m)}
                      className="w-full h-full block cursor-pointer"
                    >
                      <img src={m.url} alt="" className="w-full h-full object-cover block" />
                    </button>
                    {typeof onDeleteMoment === 'function' && (
                      <button
                        type="button"
                        onClick={() => onDeleteMoment(m.id)}
                        aria-label={isFa ? 'حذف عکس' : 'Delete photo'}
                        className="absolute top-2 end-2 w-7 h-7 rounded-full bg-black/55 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Icon name="trash" style={{ fontSize: 12 }} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-[13px] font-semibold text-[var(--label-2)]">
                  {isFa ? 'هنوز عکسی در لحظه‌های پروفایل ثبت نکرده‌اید.' : 'No profile snapshots uploaded yet.'}
                </p>
              </div>
            )}

            {typeof onOpenProgressPhotos === 'function' && (
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onOpenProgressPhotos()
                }}
                className="w-full py-3 px-4 rounded-2xl bg-[var(--surface-card)] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[12.5px] font-bold text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
              >
                <span>{isFa ? 'مشاهده گالری کامل عکس‌های پیشرفت تمرین' : 'Open full workout progress photos gallery'}</span>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 14 }} />
              </button>
            )}
          </div>
        </div>

        {/* Lightbox preview */}
        {activePhoto && (
          <div
            className="fixed inset-0 z-[98] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setActivePhoto(null)}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              className="absolute top-4 end-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
            >
              <Icon name="xmark" style={{ fontSize: 16 }} />
            </button>
            <img
              src={activePhoto.url}
              alt=""
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
              onClick={e => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    </ProfilePortal>
  )
}

/**
 * Resolves up to 4 newest photos from profile.socialMoments + BioPad's workout progress photos
 * and renders GymMane's signature 4-card rotated polaroid fan.
 */
export default function MomentsFanCard({
  socialMoments = [],
  progressPhotos = [],
  onAddPhoto,
  onOpenAll,
  isFa = true,
}) {
  const [resolvedUrls, setResolvedUrls] = useState([])

  useEffect(() => {
    let alive = true
    const heldHashes = []

    ;(async () => {
      const urls = []
      for (const m of socialMoments) {
        if (m?.url) urls.push({ key: m.id || m.url, url: m.url })
        if (urls.length >= 4) break
      }
      if (urls.length < 4) {
        for (const p of progressPhotos) {
          if (urls.length >= 4) break
          const hash = p?.m?.hash
          if (!hash) continue
          const u = await mediaStore.url(hash).catch(() => null)
          if (u) {
            heldHashes.push(hash)
            urls.push({ key: p.key, url: u })
          }
        }
      }
      if (alive) setResolvedUrls(urls)
      else heldHashes.forEach(h => mediaStore.release(h))
    })()

    return () => {
      alive = false
      heldHashes.forEach(h => mediaStore.release(h))
    }
  }, [socialMoments, progressPhotos])

  const totalCount = socialMoments.length + progressPhotos.length
  const isEmpty = resolvedUrls.length === 0

  return (
    <section className="px-0.5">
      <div className="flex items-center justify-between gap-2 px-1 mb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[11px] font-extrabold text-[var(--label-3)] tracking-wider uppercase">
            {isFa ? 'لحظه‌ها و عکس‌ها' : 'SNAPSHOTS'}
          </h2>
          {totalCount > 0 && (
            <span className="text-[11px] font-extrabold text-[var(--label-2)] tabular-nums">
              {isFa ? toPersianDigits(totalCount) : totalCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {totalCount > 0 && (
            <button
              type="button"
              onClick={onAddPhoto}
              className="h-7 w-7 rounded-full bg-[var(--surface-card)] border border-black/[0.06] dark:border-white/[0.09] hover:bg-[var(--surface-3)] active:scale-95 flex items-center justify-center text-[var(--label)] transition-all cursor-pointer"
              aria-label={isFa ? 'افزودن عکس' : 'Add photo'}
              title={isFa ? 'افزودن عکس' : 'Add photo'}
            >
              <Icon name="camera" style={{ fontSize: 13 }} />
            </button>
          )}
          {totalCount > 0 && typeof onOpenAll === 'function' && (
            <button
              type="button"
              onClick={onOpenAll}
              className="h-7 px-3 rounded-full bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08] hover:bg-[var(--surface-3)] active:scale-95 text-[11.5px] font-extrabold text-[var(--label)] transition-all cursor-pointer"
            >
              {isFa ? 'مشاهده همه' : 'See all'}
            </button>
          )}
        </div>
      </div>

      {/* 4-card rotated polaroid fan */}
      <div
        role="button"
        tabIndex={0}
        onClick={isEmpty ? onAddPhoto : onOpenAll}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            ;(isEmpty ? onAddPhoto : onOpenAll)?.()
          }
        }}
        className="relative h-[162px] sm:h-[176px] w-full flex items-center justify-center cursor-pointer group active:scale-[0.985] transition-transform"
      >
        <div className="relative flex items-center justify-center w-full max-w-[360px] h-full">
          {[0, 1, 2, 3].map(i => {
            const shot = resolvedUrls[i]
            const offsetPct = (i - 1.5) * 66
            return (
              <div
                key={shot?.key || `ghost-${i}`}
                style={{
                  transform: `translateX(${offsetPct}px) translateY(${i % 2 === 1 ? 6 : -2}px) rotate(${FAN_TURNS[i]}deg)`,
                  zIndex: i + 1,
                }}
                className={`absolute w-[104px] h-[138px] sm:w-[114px] sm:h-[150px] p-[2.5px] rounded-[18px] transition-transform duration-300 group-hover:scale-[1.02] ${
                  shot
                    ? 'bg-white dark:bg-[#232732] shadow-[0_8px_20px_rgba(0,0,0,0.14)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.45)]'
                    : 'bg-white/65 dark:bg-white/[0.08] border border-black/[0.05] dark:border-white/[0.07] opacity-65 shadow-[0_6px_16px_rgba(0,0,0,0.06)]'
                }`}
              >
                <div className="w-full h-full rounded-[15.5px] overflow-hidden bg-[var(--surface-2)]">
                  {shot ? (
                    <img
                      src={shot.url}
                      alt=""
                      className="w-full h-full object-cover block"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-b from-black/[0.02] to-black/[0.06] dark:from-white/[0.02] dark:to-white/[0.05]" />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {isEmpty && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <span className="h-9 px-4 rounded-full bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] text-[12.5px] font-extrabold shadow-[0_10px_24px_rgba(0,0,0,0.28)] flex items-center gap-2">
              <Icon name="camera" style={{ fontSize: 15 }} />
              <span>{isFa ? 'افزودن عکس' : 'Add photo'}</span>
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
