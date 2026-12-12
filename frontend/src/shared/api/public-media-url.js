let serverBase = ''

export function setPublicMediaBase(base) {
  serverBase = base || ''
}

// Public uploads live on the API server. Packaged assets, private MediaRefs,
// local previews and external URLs use their own existing transports.
export function publicMediaUrl(url) {
  if (typeof url === 'string' && /^\/img\/challenge-banners\/(?:home-beginner|core|home-legs|cardio|flexibility|fatburn|home-fullbody|gym-fullbody|dumbbell|gym-legs|upper-lower|ppl|strength|shred|vtaper)\.png(?:[?#]|$)/.test(url)) {
    return url.replace(/\.png(?=[?#]|$)/, '.webp')
  }
  return serverBase && typeof url === 'string' && /^\/api\/exercise-media\/[a-z\d_.-]+(?:[?#]|$)/i.test(url)
    ? serverBase + url
    : url
}
