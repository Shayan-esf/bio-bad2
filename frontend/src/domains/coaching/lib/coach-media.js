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
    const key = `${title}|${issuer}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ title, ...(issuer ? { issuer } : {}), ...(year ? { year } : {}) })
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
        const [title = '', issuer = '', year = ''] = line.split('|')
        return { title: title.trim(), issuer: issuer.trim(), year: year.trim() }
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
    .map(item => [item.title, item.issuer, item.year].filter(Boolean).join(' | '))
    .join('\n')
}
