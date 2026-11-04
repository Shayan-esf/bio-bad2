import { describe, expect, it } from 'vitest'
import {
  toLatinDigits, toDecimal, normalizePhone, isPhone, checkName, NAME_RE,
  checkPassword, PASSWORD_MIN, checkCode, INVITE_RE, PAIR_RE, CODE_RE,
  isServerAddress, checkBirthDate, checkInt, checkNumber, toNumber, fieldError,
} from './fields.js'
import { normalizePhone as serverNormalizePhone } from '@server/password.js'

describe('toLatinDigits', () => {
  it('folds the digits every Persian and Arabic keyboard produces', () => {
    expect(toLatinDigits('۰۹۱۲۳۴۵۶۷۸۹')).toBe('09123456789')
    expect(toLatinDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789')
    expect(toLatinDigits('a۱b٢')).toBe('a1b2')
    expect(toLatinDigits(null)).toBe('')
  })

  it('reads a Persian decimal sign as a point', () => {
    expect(toDecimal('۷۶٫۵')).toBe('76.5')
  })
})

describe('phone', () => {
  it('accepts an Iranian mobile in every form it is typed', () => {
    for (const raw of ['09123456789', '۰۹۱۲۳۴۵۶۷۸۹', '+98 912 345 67 89', '989123456789',
      '00989123456789', '9123456789', '(0912) 345-6789', '+۹۸۹۱۲۳۴۵۶۷۸۹']) {
      expect(isPhone(raw), raw).toBe(true)
    }
    expect(normalizePhone('+98 912 345 67 89')).toBe('09123456789')
  })

  it('refuses what is not a number', () => {
    for (const raw of ['', '123', '0912', '0812345678', '0912345678', 'abc', '0912345678a']) {
      expect(isPhone(raw), JSON.stringify(raw)).toBe(false)
    }
  })

  it('leaves a foreign number as the server stores it', () => {
    for (const raw of ['+14155552671', '+49 30 12345678', '00989123456789']) {
      expect(isPhone(raw), raw).toBe(true)
      const clean = normalizePhone(raw)
      expect(serverNormalizePhone(clean), raw).toBe(clean)
    }
  })

  it('hands the server the same string it would build itself', () => {
    for (const raw of ['09123456789', '۰۹۱۲۳۴۵۶۷۸۹', '+989123456789', '989123456789', '00989123456789']) {
      expect(normalizePhone(raw)).toBe(serverNormalizePhone(raw))
    }
  })
})

describe('name', () => {
  it('takes a name in either script, with the marks a name carries', () => {
    for (const raw of ['سامان', 'Ali Reza', 'علی‌رضا', "O'Brien", 'Ann-Lee', 'user_01', 'مربی ۲']) {
      expect(checkName(raw), raw).toBeNull()
    }
  })

  it('refuses the shapes an account is not', () => {
    expect(checkName('')?.code).toBe('name-empty')
    expect(checkName('   ')?.code).toBe('name-empty')
    expect(checkName('اب')?.code).toBe('name-too-short')
    expect(checkName('a'.repeat(41))?.code).toBe('name-too-long')
    expect(checkName('sam@x.com')?.code).toBe('name-chars')
    expect(checkName('۱۲۳۴')?.code).toBe('name-chars')
    expect(checkName('ناx‏')?.code).toBe('name-chars')
    expect(checkName('', { required: false })).toBeNull()
  })

  it('wants a letter at both ends', () => {
    expect(NAME_RE.test('Ali')).toBe(true)
    expect(NAME_RE.test('A')).toBe(true)
    expect(NAME_RE.test(' Ali ')).toBe(false)
    expect(NAME_RE.test('Ali.')).toBe(false)
    expect(NAME_RE.test('Ali/Reza')).toBe(false)
  })
})

describe('password', () => {
  it('measures length in characters, not code units', () => {
    expect(checkPassword('123456789')?.code).toBe('pw-too-short')
    expect(checkPassword('۱۲۳۴۵۶۷۸۹۰')).toBeNull()
    expect(checkPassword('🔑'.repeat(PASSWORD_MIN))).toBeNull()
    expect(checkPassword('🔑'.repeat(PASSWORD_MIN + 1))).toBeNull()
    expect(checkPassword('🔑'.repeat(300))?.code).toBe('pw-too-long')
    expect(checkPassword('          ')?.code).toBe('pw-empty')
    expect(checkPassword('', { required: false })).toBeNull()
  })
})

describe('codes', () => {
  it('takes the alphabet a pairing code is minted from, and nothing read wrong', () => {
    expect(checkCode('abcd2345', PAIR_RE)).toBeNull()
    for (const bad of ['ABCD2345I', 'ABCD234O', 'ABCD234', 'ABCD 2345!']) {
      expect(checkCode(bad, PAIR_RE), bad).not.toBeNull()
    }
    expect(checkCode('', PAIR_RE)?.code).toBe('code-empty')
  })

  it('keeps an invite code of the shape the console prints', () => {
    expect(INVITE_RE.test('1A2B3C4D5E6F7890')).toBe(true)
    expect(CODE_RE.test('RESET-42')).toBe(true)
    expect(CODE_RE.test('too long '.repeat(3))).toBe(false)
  })
})

describe('server address', () => {
  it('reads a host, a host with a port and a path, in either scheme', () => {
    for (const raw of ['gym.example.com', 'https://gym.example.com', 'http://gym.local:8787/prefix',
      '127.0.0.1:8787', 'localhost', '192.168.1.50']) {
      expect(isServerAddress(raw), raw).toBe(true)
    }
  })

  it('refuses the typos that cost a connect attempt', () => {
    for (const raw of ['', 'gym', 'gym .example.com', 'http://@evil.com', 'https://example.com:999999']) {
      expect(isServerAddress(raw), JSON.stringify(raw)).toBe(false)
    }
  })
})

describe('birth date', () => {
  it('takes both calendars and either separator', () => {
    for (const raw of ['1375/04/12', '۱۳۷۵/۰۴/۱۲', '1375-04-12', '1375.04.12', '1996-07-02', '1380/12/30']) {
      expect(checkBirthDate(raw), raw).toBeNull()
    }
    expect(checkBirthDate('')).toBeNull()
    expect(checkBirthDate('', { required: true })?.code).toBe('date-empty')
  })

  it('refuses a date that is not one', () => {
    expect(checkBirthDate('1375-04/12')?.code).toBe('date-bad')
    expect(checkBirthDate('75/04/12')?.code).toBe('date-bad')
    expect(checkBirthDate('1375/13/01')?.code).toBe('date-range')
    expect(checkBirthDate('1375/07/31')?.code).toBe('date-range')
    expect(checkBirthDate('1990/02/29')?.code).toBe('date-range')
    expect(checkBirthDate('2020-01-01')?.code).toBe('date-age')
    expect(checkBirthDate('1920-01-01')?.code).toBe('date-age')
    expect(checkBirthDate('1899-01-01')?.code).toBe('date-bad')
  })
})

describe('numbers', () => {
  it('holds the ranges the questionnaire’s own inputs promise', () => {
    expect(checkInt('۳', { min: 0, max: 60 })).toBeNull()
    expect(checkInt('61', { min: 0, max: 60 })?.code).toBe('int-bad')
    expect(checkInt('3.5', { min: 0, max: 60 })?.code).toBe('int-bad')
    expect(checkNumber('178', { min: 100, max: 250 })).toBeNull()
    expect(checkNumber('76٫5', { min: 30, max: 250 })).toBeNull()
    expect(checkNumber('251', { min: 30, max: 250 })?.code).toBe('num-bad')
    expect(checkNumber('abc', { min: 30, max: 250 })?.code).toBe('num-bad')
    expect(checkNumber('', { min: 30, max: 250 })).toBeNull()
    expect(toNumber('۷۶٫۵')).toBe(76.5)
    expect(toNumber('')).toBe(0)
  })
})

describe('fieldError', () => {
  it('words what a check answered, with the bounds it checked against', () => {
    expect(fieldError(checkNumber('251', { min: 30, max: 250 }))).toBe('Use a number between 30 and 250.')
    expect(fieldError(checkName('ab'))).toBe('A name needs at least 3 letters.')
    expect(fieldError(checkBirthDate('1375/07/31'))).toBe('That date does not exist in that month.')
    expect(fieldError('int-bad', 100, 250)).toContain('100')
    expect(fieldError('name-empty')).toBe('Enter a name')
    expect(fieldError(null)).toBe('')
  })
})
