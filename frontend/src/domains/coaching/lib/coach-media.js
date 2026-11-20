import { api } from '@shared/api/api.js'
import { fileToBase64 } from '@shared/lib/files.js'

export const GALLERY_MAX = 8
export const CERTIFICATES_MAX = 6

const isAllowedUrl = value => /^(https?:\/\/|\/(?!\/))/i.test(value)

const clean = (value, max) => String(value ?? '').trim().slice(0, max)

export function normalizeGallery(input) {
  const list = Array.isArray(input) ? input : input ? [input] : []
  const out = []
  const seen = new Set()
  for (const item of list) {
    const raw = typeof item === 'string' ? { url: item } : item || {}
    const url = clean(raw.url, 600)
    if (!url || !isAllowedUrl(url) || seen.has(url)) continue
    seen.add(url)
    const caption = clean(raw.caption, 120)
    out.push(caption ? { url, caption } : { url })
    if (out.length >= GALLERY_MAX) break
  }
  return out
}

export function normalizeCertificates(input) {
  const list = Array.isArray(input) ? input : input ? [input] : []
  const out = []
  const seen = new Set()
  for (const item of list) {
    const raw = typeof item === 'string' ? { title: item } : item || {}
    const title = clean(raw.title || raw.name, 120)
    if (!title) continue
    const issuer = clean(raw.issuer, 80)
    const year = clean(raw.year, 20)
    const url = clean(raw.url || raw.link, 600)
    const key = `${title}|${issuer}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({
      title,
      ...(issuer ? { issuer } : {}),
      ...(year ? { year } : {}),
      ...(url && isAllowedUrl(url) ? { url } : {}),
    })
    if (out.length >= CERTIFICATES_MAX) break
  }
  return out
}

export function parseGalleryText(value) {
  return normalizeGallery(
    String(value || '')
      .split(/\r?\n/)
      .map(line => {
        const [url, ...rest] = line.split('|')
        return { url: url.trim(), caption: rest.join('|').trim() }
      })
  )
}

export function parseCertificatesText(value) {
  return normalizeCertificates(
    String(value || '')
      .split(/\r?\n/)
      .map(line => {
        const [title = '', issuer = '', year = '', url = ''] = line.split('|')
        return {
          title: title.trim(),
          issuer: issuer.trim(),
          year: year.trim(),
          url: url.trim(),
        }
      })
  )
}

export function galleryToText(list) {
  return normalizeGallery(list)
    .map(item => (item.caption ? `${item.url} | ${item.caption}` : item.url))
    .join('\n')
}

export function certificatesToText(list) {
  return normalizeCertificates(list)
    .map(item => [item.title, item.issuer, item.year, item.url].filter(Boolean).join(' | '))
    .join('\n')
}

/**
 * Upload an image or document (PDF) for coach profile (portrait, gallery, certificate) directly to the server.
 * @param {File} file
 * @param {string} [name]
 * @returns {Promise<string>} public media URL
 */
export async function uploadCoachMedia(file, name = 'coach_media') {
  if (!file) throw new Error('فایلی برای آپلود انتخاب نشده است.')
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('حجم فایل نباید بیش از ۲۰ مگابایت باشد.')
  }
  const dataUri = await fileToBase64(file)
  const res = await api('/api/coach/media/upload', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim() || 'coach_media', data: dataUri }),
  })
  if (!res?.ok || !res?.url) {
    throw new Error(res?.error || 'خطا در آپلود فایل روی سرور')
  }
  return res.url
}

export const SPECIALTY_PRESETS = [
  'بدنسازی و هایپرتروفی',
  'کاهش وزن و لاغری',
  'کراس‌فیت و آمادگی جسمانی',
  'فیتنس و فرم‌دهی بانوان',
  'حرکات اصلاحی و پیلاتس',
  'پاورلیفتینگ و قدرت',
  'تغذیه ورزشی و مکمل',
]

export const SERVICE_PRESETS = [
  'طراحی برنامه تمرینی اختصاصی',
  'برنامه غذایی و رژیم هدفمند',
  'آنالیز ویدیویی فرم حرکات',
  'پشتیبانی مستقیم پیام‌رسان',
  'اصلاح ناهنجاری‌های قامتی',
  'جلسات تمرین خصوصی حضوری',
  'مشاوره تخصصی مکمل و پایش پیشرفت',
]

/**
 * Strips URLs, query params, and leading @ from social media handles.
 * @param {string} val
 * @returns {string} clean username/handle
 */
export function cleanSocialHandle(val) {
  if (!val) return ''
  let cleaned = String(val).trim()
  cleaned = cleaned.replace(/^https?:\/\/(www\.)?(instagram\.com|t\.me|telegram\.me|ble\.ir|bale\.ai|tiktok\.com)\//i, '')
  cleaned = cleaned.replace(/^@+/, '')
  cleaned = cleaned.split('?')[0].split('/')[0].trim()
  return cleaned
}

/**
 * Converts Persian/Arabic digits to ASCII and cleans telephone numbers.
 * @param {string} val
 * @returns {string} digits-only phone
 */
export function cleanPhoneNumber(val) {
  if (!val) return ''
  return String(val)
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[^\d+]/g, '')
    .trim()
}


