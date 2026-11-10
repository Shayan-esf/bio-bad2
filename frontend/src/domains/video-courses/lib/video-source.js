/* Where a course session actually plays. The host decides the player, and an embed URL is rebuilt
   from the parsed id — a raw link never becomes an iframe src, so a pasted `javascript:` or an
   arbitrary origin cannot ride in on the admin form. */

const NATIVE_FILE = /\.(mp4|webm|ogg|ogv|mov|m4v)$/i
const YOUTUBE_HOST = /(?:^|\.)(?:youtube\.com|youtube-nocookie\.com|youtu\.be)$/i
const VIMEO_HOST = /(?:^|\.)vimeo\.com$/i
const APARAT_HOST = /(?:^|\.)aparat\.com$/i
const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/
const APARAT_ID = /^[A-Za-z0-9]{5,40}$/

function youtubeId(url) {
  const host = url.hostname.toLowerCase()
  let id = ''
  if (host === 'youtu.be' || host === 'www.youtu.be') id = url.pathname.split('/')[1] || ''
  else {
    const match = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/)
    id = match ? match[1] : url.searchParams.get('v') || ''
  }
  return YOUTUBE_ID.test(id) ? id : ''
}

function vimeoId(url) {
  const match = url.pathname.match(/(\d{5,})/)
  return match ? match[1] : ''
}

function aparatId(url) {
  const match = url.pathname.match(/^\/(?:v|embed)\/([^/?#]+)/)
  return match && APARAT_ID.test(match[1]) ? match[1] : ''
}

export function parseVideoSource(value) {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!raw) return { kind: 'none', src: '' }
  if (raw.startsWith('/')) return { kind: 'native', src: raw }

  let url
  try { url = new URL(raw) } catch { return { kind: 'external', src: raw } }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { kind: 'external', src: raw }

  const host = url.hostname.toLowerCase()
  if (YOUTUBE_HOST.test(host)) {
    const id = youtubeId(url)
    return id ? { kind: 'youtube', src: `https://www.youtube.com/embed/${id}` } : { kind: 'external', src: raw }
  }
  if (VIMEO_HOST.test(host)) {
    const id = vimeoId(url)
    return id ? { kind: 'vimeo', src: `https://player.vimeo.com/video/${id}` } : { kind: 'external', src: raw }
  }
  if (APARAT_HOST.test(host)) {
    const id = aparatId(url)
    return id
      ? { kind: 'aparat', src: `https://www.aparat.com/video/video/embed/videohash/${id}/vt/frame` }
      : { kind: 'external', src: raw }
  }
  // .m3u8 needs hls.js, which is not shipped; it opens outside the app instead of dangling.
  if (NATIVE_FILE.test(url.pathname)) return { kind: 'native', src: raw }
  return { kind: 'external', src: raw }
}

export function isEmbed(kind) {
  return kind === 'youtube' || kind === 'vimeo' || kind === 'aparat'
}
