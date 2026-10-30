import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function formatToman(num) {
  if (!num) return '۰'
  return toPersianDigits(Number(num).toLocaleString('en-US'))
}
