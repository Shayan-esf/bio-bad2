import { t } from '@shared/lib/i18n/i18n-core.js'
import { toAsciiDigits } from '@shared/lib/i18n/persian-date.js'

export function getCoachSocialsList(coach, isFa = true) {
  if (!coach) return []
  return [
    coach.instagram && {
      key: 'instagram',
      platform: t("Instagram"),
      handle: coach.instagram.startsWith('@') ? coach.instagram : `@${coach.instagram}`,
      rawHandle: coach.instagram.replace('@', '').trim(),
      href: `https://instagram.com/${coach.instagram.replace('@', '').trim()}`,
      actionLabel: t("Open Page"),
      hint: t("Daily workout tutorials"),
      icon: 'instagram',
      accent: 'border-pink-500/30 bg-gradient-to-br from-pink-500/10 via-[var(--surface-2)] to-transparent text-pink-500',
      btnTone: 'bg-gradient-to-r from-pink-600 to-rose-500 text-white',
    },
    coach.telegram && {
      key: 'telegram',
      platform: t("Telegram"),
      handle: coach.telegram.startsWith('@') ? coach.telegram : `@${coach.telegram}`,
      rawHandle: coach.telegram.replace('@', '').trim(),
      href: `https://t.me/${coach.telegram.replace('@', '').trim()}`,
      actionLabel: t("Join Channel"),
      hint: t("Direct student channel"),
      icon: 'telegram',
      accent: 'border-sky-500/30 bg-gradient-to-br from-sky-500/10 via-[var(--surface-2)] to-transparent text-sky-500',
      btnTone: 'bg-sky-500 text-white',
    },
    coach.whatsapp && {
      key: 'whatsapp',
      platform: t("WhatsApp"),
      handle: coach.whatsapp,
      rawHandle: toAsciiDigits(coach.whatsapp).replace(/\D/g, ''),
      href: `https://wa.me/${toAsciiDigits(coach.whatsapp).replace(/\D/g, '')}`,
      actionLabel: t("Chat"),
      hint: t("Quick inquiry chat"),
      icon: 'whatsapp',
      accent: 'border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-[var(--surface-2)] to-transparent text-emerald-500',
      btnTone: 'bg-emerald-600 text-white',
    },
    coach.bale && {
      key: 'bale',
      platform: t("Bale"),
      handle: coach.bale.startsWith('@') ? coach.bale : `@${coach.bale}`,
      rawHandle: coach.bale.replace('@', '').trim(),
      href: `https://ble.ir/${coach.bale.replace('@', '').trim()}`,
      actionLabel: t("Open Bale"),
      hint: t("Official Iranian channel"),
      icon: 'bale',
      accent: 'border-teal-500/30 bg-gradient-to-br from-teal-500/10 via-[var(--surface-2)] to-transparent text-teal-500',
      btnTone: 'bg-teal-600 text-white',
    },
  ].filter(Boolean)
}
