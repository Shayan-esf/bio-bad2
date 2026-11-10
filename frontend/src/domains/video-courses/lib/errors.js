/* The api client rethrows the server's own error text. The kernel's catch-all answers English
   ("not found", "server error") and a browser's transport failure is English too; this screen is
   Persian, so those become one Persian sentence instead of leaking English into the UI. A route's
   own message (the course routes already word theirs in Persian) is passed through unchanged. */

const GENERIC_ENGLISH = /^(not found|server error|bad request|invalid json|body too large|failed to fetch|network error|load failed|fetch failed)$/i

export const COURSE_ERROR_FALLBACK = 'دوره‌ها در دسترس نیستند؛ لطفاً دوباره تلاش کنید.'

export function courseErrorMessage(err, fallback = COURSE_ERROR_FALLBACK) {
  const raw = String(err?.message || '').trim()
  return !raw || GENERIC_ENGLISH.test(raw) ? fallback : raw
}
