let serverBase = ''

export function setPublicMediaBase(base) {
  serverBase = base || ''
}

// Public uploads live on the API server. Packaged assets, private MediaRefs,
// local previews and external URLs use their own existing transports.
export function publicMediaUrl(url) {
  return serverBase && typeof url === 'string' && /^\/api\/exercise-media\/[a-z\d_.-]+(?:[?#]|$)/i.test(url)
    ? serverBase + url
    : url
}
