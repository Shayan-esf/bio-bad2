import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const formatUptimeFa = s => {
  if (!s || s < 60) return `${toPersianDigits(Math.floor(s || 0))} ثانیه`
  if (s < 3600) return `${toPersianDigits(Math.floor(s / 60))} دقیقه`
  if (s < 86400) return `${toPersianDigits(Math.floor(s / 3600))} ساعت`
  return `${toPersianDigits(Math.floor(s / 86400))} روز`
}
