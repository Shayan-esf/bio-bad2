import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0))
  if (!sec) return '—'
  if (sec < 60) return `${toPersianDigits(sec)} ثانیه`
  const minutes = Math.round(sec / 60)
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest
    ? `${toPersianDigits(hours)} ساعت و ${toPersianDigits(rest)} دقیقه`
    : `${toPersianDigits(hours)} ساعت`
}

export function formatPrice(value) {
  const price = Number(value) || 0
  return price > 0 ? `${toPersianDigits(price.toLocaleString('en-US'))} تومان` : 'رایگان'
}

export function toMinutes(totalSeconds) {
  return Math.max(0, Math.round((Number(totalSeconds) || 0) / 60))
}
