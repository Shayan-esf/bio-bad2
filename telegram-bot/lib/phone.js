// Phone normalization. A standalone copy of api/password.js#normalizePhone — the bot deploys
// separately from the app and cannot import from it, but the two MUST agree: the bot's lookup key
// is whatever the app stored, so a difference here means an athlete who exists is told they do not.
// test/phone.test.js asserts this copy against the app's own table of cases.

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/**
 * Normalizes a phone number to the app's canonical form (`09xxxxxxxxx` for Iranian numbers).
 * Persian/Arabic digits become ASCII, whitespace and `-()` are stripped, and the four Iranian
 * international spellings (`00989…`, `+989…`, `989…`, bare `9…`) fold back to `09…`.
 * Returns null for anything that is not a phone number at all.
 *
 * @param {unknown} raw
 * @returns {string|null}
 */
export function normalizePhone(raw) {
  if (typeof raw !== 'string') return null
  let s = raw.trim()
  for (let i = 0; i < 10; i++) {
    s = s.replaceAll(PERSIAN_DIGITS[i], String(i)).replaceAll(ARABIC_DIGITS[i], String(i))
  }
  s = s.replace(/[\s\-()]/g, '')
  if (!s) return null
  if (s.startsWith('00989') && s.length === 14) {
    s = '0' + s.slice(4)
  } else if (s.startsWith('+989') && s.length === 13) {
    s = '0' + s.slice(3)
  } else if (s.startsWith('989') && s.length === 12) {
    s = '0' + s.slice(2)
  } else if (s.startsWith('9') && s.length === 10) {
    s = '0' + s
  }
  if (/^09\d{9}$/.test(s)) return s
  if (/^\+?\d{10,15}$/.test(s)) return s
  return null
}

/** True for the canonical Iranian mobile shape the club actually stores. */
export const isIranianMobile = phone => typeof phone === 'string' && /^09\d{9}$/.test(phone)