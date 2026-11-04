// The rules behind the boxes a person types their own details into: signing up, signing in and
// the onboarding questionnaire. Each rule is written so that what passes here is what the server
// (api/password.js) takes — where the two disagree the server still decides, and an input that
// slips through only costs one round trip. Messages come back as codes and are worded by
// fieldError() in the UI language.
import { t } from '@shared/lib/i18n/i18n.js'
import { getPersianDate } from '@shared/lib/i18n/persian-date.js'

/* ------------------------------------------------------------------ messages --------------
   A check answers null when the box is fine and { code, args } when it is not; fieldError()
   words that in the UI language. The English is the source string and the key the packs
   translate (data/i18n/locales), so nothing is worded twice. A bare code works too, for a rule
   with no bounds to repeat. */
const err = (code, ...args) => ({ code, args })

const TEXT = {
  'name-empty': 'Enter a name',
  'name-too-short': 'A name needs at least {0} letters.',
  'name-too-long': 'A name is at most {0} characters.',
  'name-chars': 'A name uses letters, numbers, spaces, dots, dashes and underscores.',
  'pw-empty': 'Enter your password.',
  'pw-too-short': 'Use at least {0} characters.',
  'pw-too-long': 'That password is too long.',
  'code-empty': 'Enter the code.',
  'code-bad': 'That code has characters a code never has.',
  'url-bad': 'That is not a server address (e.g. gym.example.com).',
  'pair-bad': 'The pairing code is the 8 characters shown under “Pair the mobile app” on the site.',
  'date-empty': 'Enter your birth date.',
  'date-bad': 'Write the birth date as {0} or {1}.',
  'date-range': 'That date does not exist in that month.',
  'date-age': 'That puts the age outside {0} to {1} years.',
  'int-bad': 'Use a whole number between {0} and {1}.',
  'num-bad': 'Use a number between {0} and {1}.',
}

export function fieldError(failure, ...bare) {
  if (!failure) return ''
  const code = typeof failure === 'string' ? failure : failure.code
  const args = typeof failure === 'string' ? bare : failure.args ?? []
  return t(TEXT[code] ?? code, ...args)
}

/* ------------------------------------------------------------------ digits ----------------
   People type phones and heights with the keyboard they were given: ۰۹۱۲ and ٠٩١٢ are the same
   number as 0912, and the decimal sign on a Persian keyboard is ٫, not ".". */
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const toLatinDigits = s => String(s ?? '')
  .replace(/[۰-۹]/g, d => String(PERSIAN_DIGITS.indexOf(d)))
  .replace(/[٠-٩]/g, d => String(ARABIC_DIGITS.indexOf(d)))

// The decimal sign a Persian keyboard gives is ٫, not ".".
export const toDecimal = s => toLatinDigits(s).replace('٫', '.')

/* ------------------------------------------------------------------ phone -----------------
   The stored form is the one api/password.js normalizePhone() gives: Iranian mobiles as 09…,
   anything else kept as it was typed, without spaces, dashes or brackets. */
export const IR_MOBILE_RE = /^09\d{9}$/
export const ANY_PHONE_RE = /^\+?\d{10,15}$/

export function normalizePhone(raw) {
  let s = toLatinDigits(raw).replace(/[\s\-()]/g, '')
  if (!s) return ''
  if (s.startsWith('00989') && s.length === 14) s = '0' + s.slice(4)
  else if (s.startsWith('+989') && s.length === 13) s = '0' + s.slice(3)
  else if (s.startsWith('989') && s.length === 12) s = '0' + s.slice(2)
  else if (s.startsWith('9') && s.length === 10) s = '0' + s
  return s
}

export const isPhone = raw => {
  const s = normalizePhone(raw)
  // A number typed with a leading 0 is an Iranian one, so it has to be a 09 mobile; anything
  // else is read as international and goes to the server's looser length rule.
  if (s.startsWith('0')) return IR_MOBILE_RE.test(s)
  return IR_MOBILE_RE.test(s) || ANY_PHONE_RE.test(s)
}

/* ------------------------------------------------------------------ names -----------------
   A name in any script, with the marks a real name carries: the half-space Persian uses (‌),
   the apostrophe of O'Brien, the hyphen of a double surname, and the vowel signs of Arabic. */
const NAME_CHARS = String.raw`\p{L}\p{N}\p{M} .'\u200C_-`
export const NAME_RE = new RegExp(`^[\\p{L}\\p{N}](?:[${NAME_CHARS}]*[\\p{L}\\p{N}])?$`, 'u')
export const NAME_MIN = 3
export const NAME_MAX = 40

export function checkName(raw, { min = NAME_MIN, max = NAME_MAX, required = true } = {}) {
  const s = String(raw ?? '').normalize('NFKC').trim()
  if (!s) return required ? err('name-empty') : null
  const len = [...s].length
  if (len < min) return err('name-too-short', min)
  if (len > max) return err('name-too-long', max)
  if (!NAME_RE.test(s) || !/\p{L}/u.test(s)) return err('name-chars')
  return null
}

/* ------------------------------------------------------------------ password --------------
   Length is the whole rule here (api/password.js MIN_LENGTH / MAX_LENGTH); the guesses at what
   people type are the server's job. */
export const PASSWORD_MIN = 10
export const PASSWORD_MAX = 256

export function checkPassword(raw, { min = PASSWORD_MIN, required = true } = {}) {
  const s = String(raw ?? '')
  const len = [...s].length
  if (!len || !s.trim()) return required ? err('pw-empty') : null
  if (len < min) return err('pw-too-short', min)
  if (len > PASSWORD_MAX) return err('pw-too-long')
  return null
}

/* ------------------------------------------------------------------ codes -----------------
   Invite codes are 16 hex characters and are compared as exact strings by the server, so the
   rule here only keeps a stray space out of the box. A pairing code is minted from
   'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' — no 0, O, 1 or I, because it is read off a screen. */
export const INVITE_RE = /^[A-Z0-9-]{4,40}$/
export const PAIR_RE = /^[A-HJ-NP-Z2-9]{8}$/
export const CODE_RE = /^[A-Z0-9-]{4,20}$/

export function checkCode(raw, re) {
  const s = String(raw ?? '').trim().toUpperCase()
  if (!s) return err('code-empty')
  return re.test(s) ? null : err('code-bad')
}

/* ------------------------------------------------------------------ server address --------
   The app takes "gym.example.com", "https://gym.example.com:8443/prefix" or a LAN ip; the
   scheme is added by normalizeServerUrl() when it is missing. */
export const HOST_RE = /^(?:https?:\/\/)?(?:localhost|\[(?:[0-9a-f:]+)\]|(?:[\w-]+\.)+[a-z]{2,}|\d{1,3}(?:\.\d{1,3}){3})(?::\d{1,5})?(?:\/\S*)?$/i

export const isServerAddress = raw => {
  const s = String(raw ?? '').trim()
  return !!s && HOST_RE.test(s)
}

/* ------------------------------------------------------------------ birthday --------------
   Both calendars the app reads back (shared/lib/profile/profile-metrics.js takes a Solar Hijri
   year as 1300–1450 and anything later as Gregorian), written with / - or . as the separator.
   The separator has to be the same one twice, so 1375/04-12 is a mistake and not a date. */
const BIRTH_RE = /^(\d{4})([/.\-])(\d{1,2})\2(\d{1,2})$/
const JALALI_MIN = 1301
const JALALI_MAX = 1450
export const MIN_AGE = 12
export const MAX_AGE = 100
// The two ways the questionnaire says to write a birthday, and the one it stores.
export const BIRTH_EXAMPLES = ['1375/04/12', '1996-07-02']

export function checkBirthDate(raw, { required = false } = {}) {
  const s = toLatinDigits(raw).trim()
  if (!s) return required ? err('date-empty') : null
  const m = BIRTH_RE.exec(s)
  if (!m) return err('date-bad', BIRTH_EXAMPLES[0], BIRTH_EXAMPLES[1])
  const year = Number(m[1]), month = Number(m[3]), day = Number(m[4])
  const gregorian = year >= 1700
  if (!gregorian && (year < JALALI_MIN || year > JALALI_MAX)) return err('date-bad', BIRTH_EXAMPLES[0], BIRTH_EXAMPLES[1])
  if (gregorian && (year < 1900 || year > new Date().getFullYear())) return err('date-bad', BIRTH_EXAMPLES[0], BIRTH_EXAMPLES[1])
  if (month < 1 || month > 12) return err('date-range')
  // Jalali months 1–6 hold 31 days and 7–12 hold 30; Esfand's 29 or 30 depends on the leap
  // rule, so both are let through rather than refusing a real birthday.
  const days = gregorian ? new Date(Date.UTC(year, month, 0)).getUTCDate() : (month <= 6 ? 31 : 30)
  if (day < 1 || day > days) return err('date-range')
  const now = new Date()
  const notYet = month > now.getMonth() + 1 || (month === now.getMonth() + 1 && day > now.getDate())
  const age = gregorian
    ? now.getFullYear() - year - (notYet ? 1 : 0)
    : getPersianDate(now).year - year
  if (age < MIN_AGE || age > MAX_AGE) return err('date-age', MIN_AGE, MAX_AGE)
  return null
}

/* ------------------------------------------------------------------ numbers ---------------
   Height, weight and years of training: the ranges the questionnaire's own inputs already
   advertise (min/max on the box), written down once so the saved value matches the hint. */
export const INT_RE = /^\d{1,3}$/
export const DEC_RE = /^\d{1,3}(?:\.\d{1,2})?$/
// The ranges the questionnaire's boxes advertise as min/max, in one place so the hint and the
// rule that blocks the save say the same thing.
export const HEIGHT_RANGE = { min: 100, max: 250 }
export const WEIGHT_RANGE = { min: 30, max: 250 }
export const EXPERIENCE_RANGE = { min: 0, max: 60 }

export function checkInt(raw, { min = 0, max = 999, required = false } = {}) {
  const s = toLatinDigits(raw).trim()
  if (!s) return required ? err('int-bad', min, max) : null
  if (!INT_RE.test(s)) return err('int-bad', min, max)
  const n = Number(s)
  return n >= min && n <= max ? null : err('int-bad', min, max)
}

export function checkNumber(raw, { min = 0, max = 999, required = false } = {}) {
  const s = toDecimal(raw).trim()
  if (!s) return required ? err('num-bad', min, max) : null
  if (!DEC_RE.test(s)) return err('num-bad', min, max)
  const n = Number(s)
  return n >= min && n <= max ? null : err('num-bad', min, max)
}

export const toNumber = raw => Number(toDecimal(raw)) || 0
