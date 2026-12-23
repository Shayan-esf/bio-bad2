/* SameSite=Lax keeps the session cookie off a genuinely cross-*site* request. It does not keep it
 * off a *sibling subdomain*: gym.example.com and anything-else.example.com are the same site, and
 * that is the ordinary self-hosting layout — one domain, one reverse proxy, several apps. Nothing
 * else in a request was being checked either; readBody() JSON.parse's the body whatever the
 * Content-Type claims, so a hostile page could reach the state-changing routes with a form-style
 * POST that needs no CORS preflight at all.
 *
 * So a state-changing request that came from a browser has to come from ORIGIN. The exemptions
 * below are not holes: each of those routes carries its own credential in the body (a WebAuthn
 * challenge id, a one-shot pairing code), none of them acts on the caller's existing session, and
 * they have to keep working from the mobile WebView, whose origin is never ORIGIN.
 *
 * The web password route is deliberately NOT here. The separate mobile password route returns a
 * bearer token instead of setting a cookie, so it has no ambient session for a hostile page to
 * switch; it still requires the account password and is used by the pinned native app.
 */
const CSRF_EXEMPT = new Set([
  'POST /api/register/options', 'POST /api/register/verify',
  'POST /api/login/options', 'POST /api/login/verify',
  'POST /api/pair/redeem', 'POST /api/login/password/mobile',
  'POST /api/client/attest',
  'POST /api/analytics/{path}',
])

const originsMatch = (a, b) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '')

export function createCsrf({ origin: instanceOrigin }) {
  return function csrfOk(req, key) {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return true
    if (CSRF_EXEMPT.has(key)) return true
    // The paired mobile app authenticates with a Bearer token. A browser never attaches one on its
    // own, so there is no ambient authority for a hostile page to borrow and no origin to check.
    if ((req.headers.authorization || '').startsWith('Bearer ')) return true
    // Sec-Fetch-Site is set by the browser itself and no page can forge it, and it states exactly
    // the property wanted here — more precisely than comparing origins can. 'same-origin' is the
    // app talking to its own backend; a hostile page reports 'cross-site'; a sibling subdomain,
    // the case SameSite=Lax misses entirely, reports 'same-site'. It is also what keeps the Vite
    // dev server working, where the page is on another port and its Origin is legitimately not
    // ORIGIN. Absent on older Safari and on proxies that strip it, hence the fallback below.
    const site = req.headers['sec-fetch-site']
    if (site) return site === 'same-origin' || site === 'none'
    const origin = req.headers.origin
    // No Origin header at all means no browser sent this — curl, a script, a monitoring check.
    // Browsers put an Origin on every state-changing request and a page cannot suppress it, so the
    // forgery this exists to stop always carries one.
    if (!origin) return true
    return originsMatch(origin, instanceOrigin)
  }
}
