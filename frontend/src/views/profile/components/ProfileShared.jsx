import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CharacterAvatar } from '@domains/companion/index.js'
import { badgeColorOf } from '@domains/profile/index.js'

/**
 * Renders profile modals directly into document.body above #tabbar (z-50)
 * and locks background scroll while open.
 */
export function ProfilePortal({ children }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  if (typeof document === 'undefined') return null
  return createPortal(children, document.body)
}

export const DEFAULT_BANNER_URL = '/social-profile/banner_default.jpg'
export const DEFAULT_AVATAR_URL = '/social-profile/profile_default.jpg'

/** Seal-check verified badge matching GymMane's PhosphorIconsFill.sealCheck */
export function VerifiedBadge({ badge = 'blue', size = 18, className = '' }) {
  const color = badgeColorOf(badge)
  if (!color) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-label="verified"
    >
      <path
        d="M12 1.8 14.6 3.5l3.1-.3 1.3 2.8 2.8 1.3-.3 3.1L23.2 13l-1.7 2.6.3 3.1-2.8 1.3-1.3 2.8-3.1-.3L12 24.2l-2.6-1.7-3.1.3-1.3-2.8-2.8-1.3.3-3.1L.8 13l1.7-2.6-.3-3.1L5 6l1.3-2.8 3.1.3L12 1.8Z"
        fill={color}
      />
      <path
        d="m8.3 12.6 2.5 2.5 5-5.3"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Circular profile avatar: custom photo > character avatar > default portrait */
export function SocialAvatar({ photoUrl, avatarId, size = 86, className = '', bordered = true }) {
  const hasPhoto = Boolean(photoUrl && String(photoUrl).trim())
  const hasCustomCharacter = !hasPhoto && Boolean(avatarId && avatarId !== 'gym_titan')

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 bg-[var(--surface-2)] ${
        bordered ? 'ring-[3.5px] ring-[var(--bg)] shadow-md' : ''
      } ${className}`}
    >
      {hasPhoto ? (
        <img
          src={photoUrl}
          alt=""
          className="w-full h-full object-cover block"
          onError={e => {
            e.currentTarget.src = DEFAULT_AVATAR_URL
          }}
        />
      ) : hasCustomCharacter ? (
        <CharacterAvatar id={avatarId} size={size} ring={false} />
      ) : (
        <img
          src={DEFAULT_AVATAR_URL}
          alt=""
          className="w-full h-full object-cover block"
        />
      )}
    </div>
  )
}

/**
 * Double-shell GymMane _box card harmonized with BioPad's Ever Health Design System:
 * Outer luminescent card + inner recessed tray with atmospheric glow + bottom title/count/see-all bar.
 */
export function ProfileBox({
  title,
  count = null,
  onMore = null,
  moreLabel = 'مشاهده همه',
  glowColor = 'rgba(2, 132, 199, 0.08)',
  children,
}) {
  return (
    <section className="relative rounded-[28px] p-1.5 bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)] overflow-hidden">
      <div
        className="relative rounded-[22px] px-3.5 pt-4 pb-3 overflow-hidden bg-gradient-to-b from-[#F4F6FA] to-[#FFFFFF] dark:from-[#101216] dark:to-[#181B22] border border-black/[0.03] dark:border-white/[0.04]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -end-10 w-44 h-44 rounded-full blur-3xl opacity-80"
          style={{ background: glowColor }}
        />
        <div className="relative">{children}</div>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-[14px] font-extrabold text-[var(--label)] truncate">{title}</h2>
          {count !== null && count !== undefined && (
            <span className="text-[13px] font-extrabold text-[var(--label-3)] tabular-nums">
              {count}
            </span>
          )}
        </div>
        {typeof onMore === 'function' && (
          <button
            type="button"
            onClick={onMore}
            className="h-7 px-3 rounded-full bg-[var(--surface-3)] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] active:scale-95 text-[11.5px] font-extrabold text-[var(--label)] transition-all cursor-pointer shrink-0"
          >
            {moreLabel}
          </button>
        )}
      </div>
    </section>
  )
}

/** Resizes an uploaded image File to a lightweight JPEG DataURL for local persistence. */
export function compressImageFile(file, maxWidth = 1280, maxHeight = 800, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Read failed'))
    reader.onload = () => {
      const rawUrl = reader.result
      const img = new Image()
      img.onerror = () => resolve(typeof rawUrl === 'string' ? rawUrl : '')
      img.onload = () => {
        try {
          let { width, height } = img
          const ratio = Math.min(maxWidth / width, maxHeight / height, 1)
          width = Math.max(1, Math.round(width * ratio))
          height = Math.max(1, Math.round(height * ratio))
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (!ctx) return resolve(typeof rawUrl === 'string' ? rawUrl : '')
          ctx.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL('image/jpeg', quality))
        } catch {
          resolve(typeof rawUrl === 'string' ? rawUrl : '')
        }
      }
      img.src = rawUrl
    }
    reader.readAsDataURL(file)
  })
}
