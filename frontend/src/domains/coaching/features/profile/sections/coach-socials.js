import { toAsciiDigits } from '@shared/lib/i18n/persian-date.js'

export function getCoachSocialsList(coach, isFa = true) {
  if (!coach) return []
  return [
    coach.instagram && {
      key: 'instagram',
      platform: isFa ? 'اینستاگرام' : 'Instagram',
      handle: coach.instagram.startsWith('@') ? coach.instagram : `@${coach.instagram}`,
      rawHandle: coach.instagram.replace('@', '').trim(),
      href: `https://instagram.com/${coach.instagram.replace('@', '').trim()}`,
      actionLabel: isFa ? 'مشاهده پیج' : 'Open Page',
      hint: isFa ? 'ویدیوهای تمرینی و لایوهای اصلاحی' : 'Daily workout tutorials',
      icon: 'instagram',
      accent: 'border-pink-500/30 bg-gradient-to-br from-pink-500/10 via-[var(--surface-2)] to-transparent text-pink-500',
      btnTone: 'bg-gradient-to-r from-pink-600 to-rose-500 text-white',
    },
    coach.telegram && {
      key: 'telegram',
      platform: isFa ? 'تلگرام' : 'Telegram',
      handle: coach.telegram.startsWith('@') ? coach.telegram : `@${coach.telegram}`,
      rawHandle: coach.telegram.replace('@', '').trim(),
      href: `https://t.me/${coach.telegram.replace('@', '').trim()}`,
      actionLabel: isFa ? 'ورود به کانال' : 'Join Channel',
      hint: isFa ? 'ارسال گزارش و پشتیبانی اختصاصی' : 'Direct student channel',
      icon: 'telegram',
      accent: 'border-sky-500/30 bg-gradient-to-br from-sky-500/10 via-[var(--surface-2)] to-transparent text-sky-500',
      btnTone: 'bg-sky-500 text-white',
    },
    coach.whatsapp && {
      key: 'whatsapp',
      platform: isFa ? 'واتس‌اپ' : 'WhatsApp',
      handle: coach.whatsapp,
      rawHandle: toAsciiDigits(coach.whatsapp).replace(/\D/g, ''),
      href: `https://wa.me/${toAsciiDigits(coach.whatsapp).replace(/\D/g, '')}`,
      actionLabel: isFa ? 'پیام مستقیم' : 'Chat',
      hint: isFa ? 'پاسخ‌گویی به سوالات قبل از ثبت‌نام' : 'Quick inquiry chat',
      icon: 'whatsapp',
      accent: 'border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-[var(--surface-2)] to-transparent text-emerald-500',
      btnTone: 'bg-emerald-600 text-white',
    },
    coach.bale && {
      key: 'bale',
      platform: isFa ? 'پیام‌رسان بله' : 'Bale',
      handle: coach.bale.startsWith('@') ? coach.bale : `@${coach.bale}`,
      rawHandle: coach.bale.replace('@', '').trim(),
      href: `https://ble.ir/${coach.bale.replace('@', '').trim()}`,
      actionLabel: isFa ? 'کانال رسمی' : 'Open Bale',
      hint: isFa ? 'پیام‌رسان داخلی با تعرفه آزاد' : 'Official Iranian channel',
      icon: 'bale',
      accent: 'border-teal-500/30 bg-gradient-to-br from-teal-500/10 via-[var(--surface-2)] to-transparent text-teal-500',
      btnTone: 'bg-teal-600 text-white',
    },
  ].filter(Boolean)
}
