import React, { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { medalAssetUrl } from '../lib/social-profile-awards.js'
import { ProfileBox, ProfilePortal } from './ProfileBox.jsx'

function fmtNum(val, isFa) {
  const str = val >= 1000
    ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
    : String(val)
  return isFa ? toPersianDigits(str) : str
}

/** Interactive 3D-spin medal preview (drag to spin with metallic sheen & engraved back face) */
function SpinMedal3D({ award, handle, isFa }) {
  const [rot, setRot] = useState({ y: 0, x: 8 })
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef(null)

  const onPointerDown = e => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { x: e.clientX, y: e.clientY, startY: rot.y, startX: rot.x }
    setDragging(true)
  }

  const onPointerMove = e => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    setRot({
      y: dragRef.current.startY + dx * 1.15,
      x: Math.max(-28, Math.min(28, dragRef.current.startX - dy * 0.4)),
    })
  }

  const onPointerUp = () => {
    if (!dragRef.current) return
    dragRef.current = null
    setDragging(false)
    setRot(prev => ({
      y: Math.round(prev.y / 180) * 180,
      x: 8,
    }))
  }

  return (
    <div
      className="relative mx-auto select-none touch-none cursor-grab active:cursor-grabbing"
      style={{ width: 204, height: 204, perspective: 900 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        className="w-full h-full relative"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
          transition: dragging ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-full"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-4 rounded-full blur-2xl opacity-35"
            style={{ background: award.won ? award.accent : '#94A3B8' }}
          />
          <img
            src={medalAssetUrl(award.id, !award.won)}
            alt={award.name}
            draggable={false}
            className="relative w-44 h-44 object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
          />
        </div>

        {/* Back Engraved Metallic Face */}
        <div
          className="absolute inset-4 rounded-full flex flex-col items-center justify-center text-center p-5 border-2 shadow-xl"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: award.won
              ? 'radial-gradient(circle at 30% 25%, #3B3E47 0%, #1C1E24 65%, #111318 100%)'
              : 'radial-gradient(circle at 30% 25%, #2D3036 0%, #191B1F 100%)',
            borderColor: award.won ? `${award.accent}88` : 'rgba(255,255,255,0.12)',
          }}
        >
          {handle && (
            <div dir="ltr" className="text-[11px] font-bold text-white/55 tracking-wide">
              @{handle}
            </div>
          )}
          <div className="mt-1.5 text-[15px] font-black text-white leading-snug">
            {award.name}
          </div>
          <div className="mt-2 text-[10px] font-bold text-white/45 tracking-[0.22em] uppercase">
            BIOPAD
          </div>
        </div>
      </div>
    </div>
  )
}

/** Single Medal Detail Sheet */
export function MedalDetailModal({ award, handle, isFa = true, onTogglePin, onClose }) {
  useEffect(() => {
    if (!award) return
    const onKey = e => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [award, onClose])

  if (!award) return null
  const pct = Math.round((award.progress || 0) * 100)

  return (
    <ProfilePortal>
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        role="dialog"
        aria-modal="true"
        aria-label={award.name}
        className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-3"
        onClick={onClose}
      >
        <div
          className="w-full max-w-[400px] rounded-[28px] bg-[var(--surface-card)] border border-black/[0.06] dark:border-white/[0.1] p-5 pb-6 shadow-2xl text-center"
          onClick={e => e.stopPropagation()}
        >
          <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4" />

          <SpinMedal3D award={award} handle={handle} isFa={isFa} />

          <div className="mt-1 text-[11px] font-semibold text-[var(--label-3)]">
            {isFa ? 'برای چرخاندن مدال، آن را بکشید' : 'Drag medal to spin in 3D'}
          </div>

          <h3 className="mt-4 text-[20px] font-black text-[var(--label)]">{award.name}</h3>
          <p className="mt-1.5 px-3 text-[13px] font-medium text-[var(--label-2)] leading-relaxed">
            {award.line}
          </p>

          {award.won ? (
            <div className="mt-4 flex flex-col items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF9F1] dark:bg-emerald-500/15 text-[#15803D] dark:text-emerald-300 text-[11.5px] font-extrabold">
                <Icon name="checkCircle" style={{ fontSize: 13 }} />
                {isFa ? 'کسب شده' : 'Earned'}
              </span>
              {typeof onTogglePin === 'function' && (
                <button
                  type="button"
                  onClick={() => onTogglePin(award.id)}
                  className={`h-9 px-4 rounded-full text-[12px] font-extrabold transition-all cursor-pointer active:scale-95 ${
                    award.pinned
                      ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A]'
                      : 'bg-[var(--surface-3)] text-[var(--label)]'
                  }`}
                >
                  {award.pinned
                    ? (isFa ? 'پین شده روی پروفایل ✓' : 'Pinned on profile ✓')
                    : (isFa ? 'پین کردن روی پروفایل' : 'Pin to profile')}
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 max-w-[230px] mx-auto">
              <div className="w-full h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(4, pct)}%`,
                    background: award.accent,
                  }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11.5px] font-bold text-[var(--label-3)] tabular-nums">
                <span>{isFa ? `${toPersianDigits(pct)}٪` : `${pct}%`}</span>
                <span dir="ltr">{fmtNum(award.value, isFa)} / {fmtNum(award.goal, isFa)}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full h-11 rounded-2xl bg-[var(--surface-3)] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-[13px] font-extrabold text-[var(--label)] cursor-pointer transition-colors"
          >
            {isFa ? 'بستن' : 'Close'}
          </button>
        </div>
      </div>
    </ProfilePortal>
  )
}

/** Full Awards Gallery Modal (with pin mode, earned/locked filters, and per-medal progress) */
export function AwardsGalleryModal({
  awards,
  earnedAwards,
  lockedAwards,
  onSelectMedal,
  onTogglePin,
  onClose,
  isFa = true,
}) {
  const [picking, setPicking] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const total = awards.length
  const won = earnedAwards.length
  const pct = total ? Math.round((won / total) * 100) : 0

  const renderGrid = list => (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
      {list.map(a => {
        const itemPct = Math.round((a.progress || 0) * 100)
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => (picking && a.won ? onTogglePin?.(a.id) : onSelectMedal(a))}
            className={`relative rounded-[20px] p-2.5 flex flex-col items-center text-center transition-all cursor-pointer active:scale-95 border ${
              picking && a.pinned
                ? 'bg-[#0284C7]/10 border-[#0284C7]'
                : a.won
                  ? 'bg-[var(--surface-card)] border-black/[0.06] dark:border-white/[0.08] hover:border-amber-500/35'
                  : 'bg-[var(--surface-2)] border-black/[0.04] dark:border-white/[0.05]'
            }`}
          >
            {a.pinned && (
              <span className="absolute top-2 end-2 w-4 h-4 rounded-full bg-[#0284C7] text-white flex items-center justify-center">
                <Icon name="check" style={{ fontSize: 9 }} />
              </span>
            )}
            <div className="relative flex items-center justify-center w-14 h-14">
              {a.won && (
                <span
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full blur-md opacity-25"
                  style={{ background: a.accent }}
                />
              )}
              <img
                src={medalAssetUrl(a.id, !a.won)}
                alt={a.name}
                className="relative w-14 h-14 object-contain"
                loading="lazy"
              />
            </div>
            <span className="mt-1.5 text-[11px] font-bold text-[var(--label)] leading-tight line-clamp-2">
              {a.name}
            </span>
            {!a.won && (
              <div className="mt-1.5 w-full px-1">
                <div className="h-1 w-full rounded-full bg-black/[0.07] dark:bg-white/[0.09] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(4, itemPct)}%`, background: a.accent }}
                  />
                </div>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )

  const filterTabs = [
    { id: 'all', label: isFa ? `همه (${toPersianDigits(total)})` : `All (${total})` },
    { id: 'earned', label: isFa ? `کسب‌شده (${toPersianDigits(won)})` : `Earned (${won})` },
    { id: 'locked', label: isFa ? `در مسیر (${toPersianDigits(lockedAwards.length)})` : `In progress (${lockedAwards.length})` },
  ]

  const showEarned = (filter === 'all' || filter === 'earned') && earnedAwards.length > 0
  const showLocked = (filter === 'all' || filter === 'locked') && lockedAwards.length > 0

  return (
    <ProfilePortal>
      <div
        dir={isFa ? 'rtl' : 'ltr'}
        role="dialog"
        aria-modal="true"
        aria-label={isFa ? 'مدال‌ها و افتخارات' : 'Awards & Medals'}
        className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-[540px] max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--bg)] border border-black/[0.06] dark:border-white/[0.1] shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-black/[0.05] dark:border-white/[0.08] bg-[var(--surface-card)]">
            <div>
              <div className="text-[11px] font-bold text-[var(--label-3)]">
                {picking
                  ? (isFa ? 'مدال‌های دلخواه را برای نمایش در پروفایل انتخاب کنید' : 'Tap earned medals to pin on profile')
                  : (isFa ? 'تالار افتخارات بیوپاد' : 'BioPad Hall of Awards')}
              </div>
              <h2 className="text-[18px] font-black text-[var(--label)]">
                {isFa ? 'مدال‌ها و افتخارات' : 'Awards & Medals'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {won > 0 && typeof onTogglePin === 'function' && (
                <button
                  type="button"
                  onClick={() => setPicking(p => !p)}
                  className={`h-8 px-3 rounded-full text-[11.5px] font-extrabold transition-all cursor-pointer ${
                    picking
                      ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A]'
                      : 'bg-[var(--surface-3)] text-[var(--label)]'
                  }`}
                >
                  {picking ? (isFa ? 'تأیید' : 'Done') : (isFa ? 'پین پروفایل' : 'Pin')}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={isFa ? 'بستن' : 'Close'}
                className="w-8 h-8 rounded-full bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] cursor-pointer"
              >
                <Icon name="xmark" style={{ fontSize: 14 }} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Summary Card */}
            <div className="rounded-[24px] p-4 bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Icon name="medal" style={{ fontSize: 22 }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[28px] font-black text-[var(--label)] leading-none tabular-nums">
                      {isFa ? toPersianDigits(won) : won}
                    </span>
                    <span className="text-[14px] font-bold text-[var(--label-3)] tabular-nums">
                      / {isFa ? toPersianDigits(total) : total}
                    </span>
                  </div>
                  <div className="text-[10.5px] font-bold text-[var(--label-3)] mt-1">
                    {isFa ? 'مدال کسب‌شده' : 'EARNED'}
                  </div>
                </div>
                <span className="text-[15px] font-black text-[#0284C7] tabular-nums">
                  {isFa ? `${toPersianDigits(pct)}٪` : `${pct}%`}
                </span>
              </div>
              <div className="mt-3.5 h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#F59E0B] to-[#0284C7] transition-all duration-700"
                  style={{ width: `${Math.max(2, pct)}%` }}
                />
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {filterTabs.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`h-8 px-3.5 rounded-full text-[11.5px] font-extrabold transition-colors cursor-pointer shrink-0 ${
                    filter === tab.id
                      ? 'bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A]'
                      : 'bg-[var(--surface-card)] border border-[var(--sep)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {showEarned && (
              <div>
                <div className="flex items-center gap-2 mb-2.5 px-1">
                  <span className="text-[11px] font-extrabold text-[var(--label-3)]">
                    {isFa ? 'کسب‌شده' : 'EARNED'}
                  </span>
                  <span className="text-[11px] font-extrabold text-[var(--label-2)] tabular-nums">
                    {isFa ? toPersianDigits(earnedAwards.length) : earnedAwards.length}
                  </span>
                </div>
                {renderGrid(earnedAwards)}
              </div>
            )}

            {showLocked && (
              <div>
                <div className="flex items-center gap-2 mb-2.5 px-1">
                  <span className="text-[11px] font-extrabold text-[var(--label-3)]">
                    {isFa ? 'در مسیر کسب' : 'LOCKED'}
                  </span>
                  <span className="text-[11px] font-extrabold text-[var(--label-2)] tabular-nums">
                    {isFa ? toPersianDigits(lockedAwards.length) : lockedAwards.length}
                  </span>
                </div>
                {renderGrid(lockedAwards)}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProfilePortal>
  )
}

/**
 * Horizontal Medal Shelf Card (shared between SocialProfileView & StreakMilestonesView).
 * Keeps the exact ProfileBox + MedalDetailModal + AwardsGalleryModal flow while adding
 * earned accent glow, smooth scroll-snap, and inline progress bars for locked medals.
 */
export default function MedalShelfCard({
  shelfAwards = [],
  awardCount = 0,
  totalCount = null,
  onSelectMedal,
  onOpenAll,
  isFa = true,
  title,
  layout = 'shelf',
}) {
  const displayCount = totalCount
    ? (isFa ? `${toPersianDigits(awardCount)} / ${toPersianDigits(totalCount)}` : `${awardCount}/${totalCount}`)
    : (isFa ? toPersianDigits(awardCount) : String(awardCount))

  const isGrid = layout === 'grid'
  const visibleAwards = shelfAwards.slice(0, isGrid ? 8 : 12)

  return (
    <ProfileBox
      title={title || (isFa ? 'مدال‌ها و افتخارات' : 'Awards & Medals')}
      count={displayCount}
      onMore={onOpenAll}
      moreLabel={isFa ? 'مشاهده همه' : 'See all'}
      glowColor="rgba(245, 158, 11, 0.14)"
    >
      <div
        className={
          isGrid
            ? 'grid grid-cols-4 gap-x-2 gap-y-3.5 pb-1'
            : 'flex items-start gap-3 overflow-x-auto pb-1.5 no-scrollbar snap-x snap-mandatory'
        }
      >
        {visibleAwards.map(award => {
          const itemPct = Math.round((award.progress || 0) * 100)
          return (
            <button
              key={award.id}
              type="button"
              onClick={() => onSelectMedal(award)}
              className={`${
                isGrid ? 'min-w-0 w-full' : 'snap-start shrink-0 w-[72px]'
              } flex flex-col items-center text-center group cursor-pointer active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-500 rounded-2xl py-0.5`}
            >
              <div className="relative w-[58px] h-[58px] flex items-center justify-center">
                {award.won && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-1 rounded-full blur-md opacity-20 group-hover:opacity-40 transition-opacity"
                    style={{ background: award.accent }}
                  />
                )}
                <img
                  src={medalAssetUrl(award.id, !award.won)}
                  alt={award.name}
                  className="relative w-[54px] h-[54px] object-contain transition-transform duration-200 group-hover:scale-105"
                  loading="lazy"
                />
                {award.unseen && (
                  <span className="absolute top-0.5 end-0.5 w-2.5 h-2.5 rounded-full bg-[#0284C7] ring-2 ring-[var(--surface-card)]" />
                )}
                {award.pinned && !award.unseen && (
                  <span className="absolute bottom-0.5 end-0.5 w-4 h-4 rounded-full bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] flex items-center justify-center ring-2 ring-[var(--surface-card)]">
                    <Icon name="check" style={{ fontSize: 8 }} />
                  </span>
                )}
              </div>

              <span
                className={`mt-1.5 text-[10px] font-bold leading-[1.25] line-clamp-2 ${
                  award.won ? 'text-[var(--label-2)]' : 'text-[var(--label-3)]'
                }`}
              >
                {award.name}
              </span>

              {!award.won && itemPct > 0 && (
                <div className="mt-1 w-11 h-1 rounded-full bg-black/[0.07] dark:bg-white/[0.1] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(8, itemPct)}%`, background: award.accent }}
                  />
                </div>
              )}
            </button>
          )
        })}
      </div>
    </ProfileBox>
  )
}
