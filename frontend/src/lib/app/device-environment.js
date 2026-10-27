/**
 * Zero-friction device & environment telemetry.
 * Automatically infers user locale, timezone, theme preference, and circadian hints
 * without requiring any prompts, permissions, or manual form inputs.
 */

export function inferDeviceEnvironment() {
  let timeZone = 'Asia/Tehran'
  let isDark = false
  let languages = ['fa']

  if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Tehran'
    } catch {}
  }

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {}
  }

  if (typeof navigator !== 'undefined') {
    try {
      languages = Array.isArray(navigator.languages) && navigator.languages.length
        ? [...navigator.languages]
        : [navigator.language || 'fa']
    } catch {}
  }

  const isFa = languages.some(l => typeof l === 'string' && l.toLowerCase().startsWith('fa'))
  const isTehranZone = String(timeZone || '').toLowerCase().includes('tehran')
  const isIranContext = isFa || isTehranZone

  return {
    timeZone,
    isDark,
    languages,
    isIranContext,
    preferredCalendar: isIranContext ? 'jalali' : 'gregorian'
  }
}
