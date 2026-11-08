import { describe, it, expect, vi } from 'vitest'
import {
  normalizeGallery,
  normalizeCertificates,
  parseGalleryText,
  parseCertificatesText,
  galleryToText,
  certificatesToText,
  uploadCoachMedia,
  cleanSocialHandle,
  cleanPhoneNumber,
} from '@domains/coaching/lib/coach-media.js'

describe('coach-media', () => {
  it('cleans social handles by stripping urls, @ and query parameters', () => {
    expect(cleanSocialHandle('https://instagram.com/my_coach/?igsh=123')).toBe('my_coach')
    expect(cleanSocialHandle('@telegram_channel')).toBe('telegram_channel')
    expect(cleanSocialHandle('https://t.me/fitness_pro')).toBe('fitness_pro')
    expect(cleanSocialHandle('https://ble.ir/bale_coach/')).toBe('bale_coach')
    expect(cleanSocialHandle('')).toBe('')
  })

  it('cleans phone numbers and converts Persian digits to ASCII', () => {
    expect(cleanPhoneNumber('۰۹۱۲۳۴۵۶۷۸۹')).toBe('09123456789')
    expect(cleanPhoneNumber('+۹۸-۹۱۲-۳۴۵-۶۷۸۹')).toBe('+989123456789')
    expect(cleanPhoneNumber('0912 345 6789')).toBe('09123456789')
  })
  it('normalizes gallery items up to GALLERY_MAX', () => {
    const list = [
      { url: 'https://example.com/1.jpg', caption: 'Photo 1' },
      { url: 'https://example.com/2.jpg', caption: 'Photo 2' },
      { url: 'https://example.com/1.jpg' }, // duplicate ignored
      { url: 'invalid-url' }, // rejected
    ]
    const normalized = normalizeGallery(list)
    expect(normalized).toHaveLength(2)
    expect(normalized[0]).toEqual({ url: 'https://example.com/1.jpg', caption: 'Photo 1' })
    expect(normalized[1]).toEqual({ url: 'https://example.com/2.jpg', caption: 'Photo 2' })
  })

  it('serializes and parses gallery text round-trip', () => {
    const items = [
      { url: 'https://example.com/a.jpg', caption: 'Title A' },
      { url: 'https://example.com/b.jpg' },
    ]
    const text = galleryToText(items)
    const parsed = parseGalleryText(text)
    expect(parsed).toEqual(items)
  })

  it('normalizes certificates with title, issuer, year, and url', () => {
    const list = [
      { title: 'Cert 1', issuer: 'Federation', year: '1402', url: 'https://example.com/cert1.pdf' },
      { title: 'Cert 2', issuer: 'Academy' },
      { title: '' }, // empty title dropped
      { title: 'Cert 1', issuer: 'Federation' }, // duplicate key dropped
    ]
    const normalized = normalizeCertificates(list)
    expect(normalized).toHaveLength(2)
    expect(normalized[0]).toEqual({
      title: 'Cert 1',
      issuer: 'Federation',
      year: '1402',
      url: 'https://example.com/cert1.pdf',
    })
    expect(normalized[1]).toEqual({
      title: 'Cert 2',
      issuer: 'Academy',
    })
  })

  it('serializes and parses certificates text with optional url', () => {
    const certs = [
      { title: 'Fitness L1', issuer: 'IFBB', year: '2023', url: 'https://example.com/doc.pdf' },
      { title: 'CrossFit L2', issuer: 'CrossFit HQ', year: '2024' },
    ]
    const text = certificatesToText(certs)
    const parsed = parseCertificatesText(text)
    expect(parsed).toEqual(certs)
  })

  it('throws on missing or oversized files in uploadCoachMedia', async () => {
    await expect(uploadCoachMedia(null)).rejects.toThrow('فایلی برای آپلود انتخاب نشده است.')
    const largeFile = new File(['x'.repeat(100)], 'test.jpg')
    Object.defineProperty(largeFile, 'size', { value: 25 * 1024 * 1024 })
    await expect(uploadCoachMedia(largeFile)).rejects.toThrow('حجم فایل نباید بیش از ۲۰ مگابایت باشد.')
  })
})
