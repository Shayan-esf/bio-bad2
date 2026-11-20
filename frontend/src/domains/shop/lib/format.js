import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Formats a numeric price into Persian Toman string (e.g. ۳,۸۵۰,۰۰۰ تومان)
 */
export function fmtToman(price) {
  const num = Number(price)
  if (!Number.isFinite(num) || num <= 0) return 'رایگان'
  const withCommas = Math.round(num).toLocaleString('en-US')
  return `${toPersianDigits(withCommas)} تومان`
}

/**
 * Calculates discount percentage between original price and seller price.
 */
export function calcDiscount(originalPrice, currentPrice) {
  const orig = Number(originalPrice)
  const curr = Number(currentPrice)
  if (!Number.isFinite(orig) || !Number.isFinite(curr) || orig <= curr || orig <= 0) {
    return 0
  }
  return Math.round(((orig - curr) / orig) * 100)
}
