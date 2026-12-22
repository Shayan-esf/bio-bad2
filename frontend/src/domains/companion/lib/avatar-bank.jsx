import { t } from '@shared/lib/i18n/i18n-core.js'
import React, { useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import { DEFAULT_AVATAR_ID } from '@shared/lib/profile/profile-model.js'

/**
 * Character Avatar Bank (بانک کاراکتری آواتار ورزشی بیوپاد)
 * Athletic and Iranian epic characters for profile avatars.
 */
export const AVATAR_CHARACTERS = [
  {
    id: 'lion_beast',
    nameFa: 'شیر میدان',
    titleEn: 'Apex Lion',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#F59E0B',
    bgGradient: 'from-amber-500 via-orange-600 to-amber-700',
    mottoFa: 'سلطان اراده و وزنه‌های سنگین',
  },
  {
    id: 'thunder_runner',
    feminine: true,
    nameFa: 'دونده صاعقه',
    titleEn: 'Thunder Runner',
    category: 'speed',
    categoryFa: 'سرعت و دویدن',
    accent: '#06B6D4',
    bgGradient: 'from-cyan-400 via-teal-500 to-blue-600',
    mottoFa: 'بادپا تا آخرین گام خط پایان',
  },
  {
    id: 'shadow_boxer',
    feminine: true,
    nameFa: 'مبارز رینگ',
    titleEn: 'Shadow Boxer',
    category: 'combat',
    categoryFa: 'بوکس و رزمی',
    accent: '#E44C57',
    bgGradient: 'from-red-700 via-neutral-800 to-black',
    mottoFa: 'تمرکز بی‌رحمانه در قلب رینگ',
  },
  {
    id: 'zen_lotus',
    feminine: true,
    nameFa: 'استاد ذن و یوگا',
    titleEn: 'Zen Lotus',
    category: 'mind_body',
    categoryFa: 'یوگا و پیلاتس',
    accent: '#8B5CF6',
    bgGradient: 'from-violet-500 via-purple-600 to-indigo-800',
    mottoFa: 'هماهنگی نفس، ذهن و مفاصل منعطف',
  },
  {
    id: 'mountain_cyclist',
    feminine: true,
    nameFa: 'رکاب‌زن کوهستان',
    titleEn: 'Mountain Cyclist',
    category: 'speed',
    categoryFa: 'دوچرخه‌سواری و استقامت',
    accent: '#EAB308',
    bgGradient: 'from-yellow-400 via-amber-500 to-orange-600',
    mottoFa: 'فتح قله‌ها پدال به پدال',
  },
  {
    id: 'ocean_diver',
    feminine: true,
    nameFa: 'شناگر اقیانوس',
    titleEn: 'Ocean Swimmer',
    category: 'speed',
    categoryFa: 'شنا و ورزش‌های آبی',
    accent: '#3B82F6',
    bgGradient: 'from-blue-400 via-sky-600 to-indigo-800',
    mottoFa: 'شنا در جریان امواج و ریه‌های پرتوان',
  },
  {
    id: 'coach_legend',
    feminine: true,
    nameFa: 'سرمربی ارشد',
    titleEn: 'Master Coach',
    category: 'mind_body',
    categoryFa: 'مربیگری و تاکتیک',
    accent: '#475569',
    bgGradient: 'from-slate-600 via-slate-800 to-slate-950',
    mottoFa: 'هدایت هوشمند و تبدیل شاگرد به قهرمان',
  },
  {
    id: 'alpha_wolf',
    nameFa: 'گرگ پیشاهنگ',
    titleEn: 'Alpha Wolf',
    category: 'beast',
    categoryFa: 'نمادین و تداوم',
    accent: '#6E78ED',
    bgGradient: 'from-slate-400 via-slate-600 to-zinc-800',
    mottoFa: 'استمرار و پایبندی سرسختانه به روتین',
  },
  {
    id: 'brown_bear',
    nameFa: 'خرس قهوه‌ای',
    titleEn: 'Brown Bear',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#64925B',
  },
  {
    id: 'falcon_strike',
    symbolic: true,
    nameFa: 'شاهین تیزبین',
    titleEn: 'Falcon Eye',
    category: 'speed',
    categoryFa: 'تمرکز و سرعت واکنش',
    accent: '#14B8A6',
    bgGradient: 'from-teal-400 via-emerald-600 to-slate-900',
    mottoFa: 'هدف‌گیری دقیق رکوردهای شخصی',
  },
  {
    id: 'cyber_gladiator',
    symbolic: true,
    nameFa: 'سایبورگ بیونیک',
    titleEn: 'Cyber Athlete',
    category: 'mind_body',
    categoryFa: 'هوش بیومتریک و آینده',
    accent: '#A855F7',
    bgGradient: 'from-fuchsia-500 via-purple-700 to-cyan-600',
    mottoFa: 'تمرین بهینه با اتکا به داده‌های حیاتی',
  },
  {
    id: 'spartan_warrior',
    nameFa: 'سلحشور اسپارتان',
    titleEn: 'Spartan Spirit',
    category: 'combat',
    categoryFa: 'انضباط و اراده جنگنده',
    accent: '#B45309',
    bgGradient: 'from-amber-700 via-red-800 to-stone-900',
    mottoFa: 'تسلیم نشدن حتی در خستگی مفرط',
  },
  {
    id: 'gordafarid',
    nameFa: 'گردآفرید',
    titleEn: 'Gordafarid',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#16B8A6',
    feminine: true,
  },
  {
    id: 'rudabeh',
    nameFa: 'رودابه',
    titleEn: 'Rudabeh',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#D943A5',
    feminine: true,
  },
  {
    id: 'tahmineh',
    nameFa: 'تهمینه',
    titleEn: 'Tahmineh',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#4364EB',
    feminine: true,
  },
  {
    id: 'farangis',
    nameFa: 'فرنگیس',
    titleEn: 'Farangis',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#1DBB7D',
    feminine: true,
  },
  {
    id: 'simorgh',
    symbolic: true,
    nameFa: 'سیمرغ',
    titleEn: 'Simorgh',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#E88722',
  },
  {
    id: 'rostam',
    nameFa: 'رستم',
    titleEn: 'Rostam',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#D87934',
  },
  {
    id: 'arash',
    nameFa: 'آرش کمانگیر',
    titleEn: 'Arash',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#2879DE',
  },
  {
    id: 'anahita',
    nameFa: 'آناهیتا',
    titleEn: 'Anahita',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#0DB8CD',
    feminine: true,
  },
  {
    id: 'winged_leopard',
    nameFa: 'پلنگ ایرانی',
    titleEn: 'Persian Leopard',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#209D9E',
  },
  {
    id: 'night_panther',
    nameFa: 'یوزپلنگ',
    titleEn: 'Cheetah',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#8666D5',
  },
  {
    id: 'mountain_ibex',
    nameFa: 'کل کوهی',
    titleEn: 'Mountain Ibex',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#25A8A0',
  },
  {
    id: 'moon_sprite',
    nameFa: 'ماهک',
    titleEn: 'Moon Spirit',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#6279EA',
  },
  {
    id: 'desert_fox',
    nameFa: 'روباه سرخ',
    titleEn: 'Red Fox',
    category: 'beast',
    categoryFa: 'نمادین',
    accent: '#DF7737',
  },
  {
    id: 'zal',
    nameFa: 'زال',
    titleEn: 'Zal',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#62B5CB',
  },
  {
    id: 'kaveh',
    nameFa: 'کاوه آهنگر',
    titleEn: 'Kaveh',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#DC603D',
  },
  {
    id: 'sohrab',
    nameFa: 'سهراب',
    titleEn: 'Sohrab',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#4365D9',
  },
  {
    id: 'esfandiar',
    nameFa: 'اسفندیار',
    titleEn: 'Esfandiar',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#37A87D',
  },
  {
    id: 'siyavash',
    nameFa: 'سیاوش',
    titleEn: 'Siyavash',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#329C82',
  },
  {
    id: 'fereydun',
    nameFa: 'فریدون',
    titleEn: 'Fereydun',
    category: 'iranian_epic',
    categoryFa: 'اساطیر ایران',
    accent: '#9564DD',
  },
]

/**
 * Character Avatar Visual Badge Component
 */
export function avatarArtworkUrl(id) {
  return `${import.meta.env.BASE_URL}img/profile-avatars/${id}.webp`
}

export function getAvatarCharacter(id) {
  return AVATAR_CHARACTERS.find(character => character.id === id) || AVATAR_CHARACTERS[0]
}

export function CharacterAvatar({
  id = DEFAULT_AVATAR_ID,
  src = null,
  size = 48,
  className = '',
  ring = true,
  interactive = false,
  onClick,
}) {
  if (src) {
    return (
      <div
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={onClick}
        onKeyDown={interactive ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } } : undefined}
        className={`relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${
          interactive ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform' : ''
        } ${className}`}
        style={{ width: size, height: size }}
        title="تصویر پروفایل"
      >
        <div
          className={`w-full h-full rounded-full overflow-hidden flex items-center justify-center shadow-xs ${
            ring ? 'ring-2 ring-offset-2 ring-offset-[var(--surface-card)]' : ''
          }`}
          style={{
            boxShadow: ring ? '0 0 10px rgba(2, 132, 199, 0.3)' : undefined,
            borderColor: ring ? '#0284C7' : undefined,
          }}
        >
          <img src={src} alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    )
  }

  const char = getAvatarCharacter(id)

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={interactive ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } } : undefined}
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${
        interactive ? 'cursor-pointer hover:scale-105 active:scale-95 transition-transform' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      title={char.nameFa}
    >
      <div
        className={`w-full h-full rounded-full overflow-hidden flex items-center justify-center shadow-xs ${
          ring ? 'ring-2 ring-offset-2 ring-offset-[var(--surface-card)]' : ''
        }`}
        style={{
          boxShadow: ring ? `0 0 10px ${char.accent}30` : undefined,
          borderColor: ring ? char.accent : undefined,
          background: `radial-gradient(circle at 45% 35%, ${char.accent}48, ${char.accent}20)`,
        }}
      >
        <img src={avatarArtworkUrl(char.id)} alt="" className="w-full h-full object-contain" decoding="async" />
      </div>
    </div>
  )
}

/* ---------- profile photo crop ---------- */

const CROP_MIN_STAGE = 208
const CROP_MAX_STAGE = 288
import { PhotoCropModal } from './AvatarCropModal.jsx'
export { PhotoCropModal }

export default CharacterAvatar
