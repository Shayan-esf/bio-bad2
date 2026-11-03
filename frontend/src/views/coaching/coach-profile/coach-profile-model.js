import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { normalizeCertificates, normalizeGallery } from '@domains/coaching/lib/coach-media.js'

// The photo dissolves into the page body, the same treatment the gym profile uses.
export const PHOTO_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
}

const CATEGORY_LABEL = {
  crossfit: { fa: 'کراس‌فیت و هایپرتروفی', en: 'CrossFit & hypertrophy' },
  corrective: { fa: 'اصلاحی و پیلاتس', en: 'Corrective & Pilates' },
  bodybuilding: { fa: 'فیزیک و بادی‌بیلدینگ', en: 'Physique & bodybuilding' },
}

export function toAsciiDigits(value) {
  return String(value || '')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
}

export function initialsOf(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
}

export function socialLinks(coach, isFa) {
  return [
    coach.instagram && {
      key: 'instagram',
      icon: 'instagram',
      label: isFa ? 'اینستاگرام' : 'Instagram',
      href: `https://instagram.com/${String(coach.instagram).replace('@', '').trim()}`,
      tone: 'bg-pink-500/12 text-pink-600 dark:text-pink-400',
    },
    coach.telegram && {
      key: 'telegram',
      icon: 'telegram',
      label: isFa ? 'تلگرام' : 'Telegram',
      href: `https://t.me/${String(coach.telegram).replace('@', '').trim()}`,
      tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400',
    },
    coach.whatsapp && {
      key: 'whatsapp',
      icon: 'whatsapp',
      label: isFa ? 'واتس‌اپ' : 'WhatsApp',
      href: `https://wa.me/${String(coach.whatsapp).replace(/\D/g, '')}`,
      tone: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    },
    coach.bale && {
      key: 'bale',
      icon: 'bale',
      label: isFa ? 'بله' : 'Bale',
      href: `https://ble.ir/${String(coach.bale).replace('@', '').trim()}`,
      tone: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    },
  ].filter(Boolean)
}

export function coachProfileDetail(coach, isFa) {
  const price = coach.monthlyPackagePrice || coach.sessionPrice || 0
  const services = Array.isArray(coach.services) ? coach.services.filter(Boolean) : []
  const packages = Array.isArray(coach.packages) ? coach.packages : []
  const galleryItems = normalizeGallery(coach.gallery || [])
  const gallery = galleryItems.length
    ? normalizeGallery([
      ...(coach.photoUrl ? [{ url: coach.photoUrl, caption: isFa ? 'عکس مربی' : 'Coach' }] : []),
      ...galleryItems,
    ])
    : []
  const certificates = normalizeCertificates(coach.certificates || [])
  const heroPhoto = coach.photoUrl || galleryItems[0]?.url || ''
  const specialtyChips = String(coach.specialty || '').split(/[،,]/).map(item => item.trim()).filter(Boolean)
  const category = CATEGORY_LABEL[coach.category] ? CATEGORY_LABEL[coach.category][isFa ? 'fa' : 'en'] : ''

  const capacity = Number(coach.maxCapacity) || 0
  const activeTrainees = Number(coach.activeTrainees) || 0
  const freeSeats = Math.max(0, capacity - activeTrainees)
  const capacityFull = capacity > 0 && freeSeats === 0
  const usedPct = capacity > 0 ? Math.min(100, Math.round((activeTrainees / capacity) * 100)) : 0

  const stats = [
    {
      icon: 'medal',
      label: isFa ? 'سابقه مربیگری' : 'Experience',
      value: isFa ? `${toPersianDigits(coach.experienceYears || 0)} سال` : `${coach.experienceYears || 0} yrs`,
    },
    {
      icon: 'calendar',
      label: isFa ? 'کلاس‌های فعال' : 'Classes',
      value: isFa ? `${toPersianDigits(coach.classesCount || 0)} کلاس` : String(coach.classesCount || 0),
    },
    {
      icon: 'figureStrength',
      label: isFa ? 'شاگردان موفق' : 'Trainees',
      value: isFa ? '+۱۵۰ نفر' : '+150 users',
    },
    {
      icon: 'star',
      label: isFa ? 'میزان رضایت' : 'Satisfaction',
      value: isFa ? '۹۹٪ رضایت' : '99% rating',
    },
  ]

  return {
    price, services, packages, gallery, certificates, heroPhoto, specialtyChips, category,
    capacity, activeTrainees, freeSeats, capacityFull, usedPct, stats
  }
}