import React from 'react'
import { CharacterAvatar } from '@domains/companion/index.js'
import { badgeColorOf, ProfileBox, ProfilePortal } from '@domains/profile/index.js'

export { ProfileBox, ProfilePortal }

export const DEFAULT_BANNER_URL = '/social-profile/banner_default.webp'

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

/** Use the same photo and character rendering as Account. */
export function SocialAvatar({ photoUrl, avatarId, size = 86, className = '', bordered = true }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 bg-[var(--surface-2)] ${
        bordered ? 'ring-[3.5px] ring-[var(--bg)] shadow-md' : ''
      } ${className}`}
    >
      <CharacterAvatar id={avatarId} src={typeof photoUrl === 'string' ? photoUrl.trim() : ''} size={size} ring={false} />
    </div>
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
