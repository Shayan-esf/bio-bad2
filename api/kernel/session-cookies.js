/* The cookie half of a session: the names a browser may carry, the one way to read a value off a
 * request without letting a shadowing cookie win, and the Set-Cookie strings that hand a session
 * out or retire it. It asks ./session-token.js for the value that goes inside them.
 */
export function createSessionCookies({ SECURE, SESSION_DAYS, makeSession, makeGhostToken }) {
  // With the __Host- prefix the *browser* guarantees the cookie is host-only (no Domain attribute
  // is even allowed) — which is what stops a sibling subdomain, e.g. anything-else.example.com
  // against gym.example.com, from planting a second session cookie for the shared parent domain
  // and having it shadow the real one. The prefix also requires Secure, so it only works on an
  // https ORIGIN; over plain http://localhost the old name stays, and localhost has no sibling
  // subdomains to worry about. Both names are accepted on the way in, so upgrading an instance
  // does not sign anybody out — they move onto the prefixed cookie at their next sign-in.
  const COOKIE = SECURE ? '__Host-gymsid' : 'gymsid'
  const LEGACY_COOKIE = 'gymsid'

  // Every value for a given name, in the order the browser sent them. Not an object: reducing
  // duplicates to one entry silently picks a winner, and picking the *last* one handed a shadowing
  // cookie the session outright.
  function cookieValues(req, name) {
    const out = []
    for (const c of (req.headers.cookie || '').split(';')) {
      const i = c.indexOf('=')
      if (i < 0) continue
      if (c.slice(0, i).trim() === name) out.push(c.slice(i + 1).trim())
    }
    return out
  }
  function cookieToken(req) {
    for (const name of (COOKIE === LEGACY_COOKIE ? [COOKIE] : [COOKIE, LEGACY_COOKIE])) {
      const vals = cookieValues(req, name)
      if (!vals.length) continue
      // Two different values under one name is not something a browser does on its own — it means
      // somebody else got to set one. There is no safe way to guess which is the real session, so
      // refuse both: a signed-out user signs back in, a shadowing attempt gets nothing.
      if (vals.some(v => v !== vals[0])) return null
      return vals[0]
    }
    return null
  }
  const GHOST_COOKIE = SECURE ? '__Host-gymghost' : 'gymghost'
  const LEGACY_GHOST_COOKIE = 'gymghost'

  function ghostCookieToken(req) {
    for (const name of (GHOST_COOKIE === LEGACY_GHOST_COOKIE ? [GHOST_COOKIE] : [GHOST_COOKIE, LEGACY_GHOST_COOKIE])) {
      const vals = cookieValues(req, name)
      if (!vals.length) continue
      if (vals.some(v => v !== vals[0])) return null
      return vals[0]
    }
    return null
  }

  function ghostCookie(targetUser, adminUser, reason = '') {
    const tok = makeGhostToken(targetUser, adminUser, reason)
    return `${GHOST_COOKIE}=${tok}; Path=/; Max-Age=7200; HttpOnly;${SECURE} SameSite=Lax`
  }

  function clearGhostCookie() {
    const fresh = `${GHOST_COOKIE}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`
    return GHOST_COOKIE === LEGACY_GHOST_COOKIE ? [fresh] : [fresh, `${LEGACY_GHOST_COOKIE}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`]
  }

  const expireCookie = name => `${name}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`
  function sessionCookie(user) {
    const fresh = `${COOKIE}=${makeSession(user)}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly;${SECURE} SameSite=Lax`
    // Signing in also retires any pre-upgrade cookie, so nobody is left carrying an unprefixed one
    // (or a shadowing copy of it) alongside the new session.
    return COOKIE === LEGACY_COOKIE ? [fresh] : [fresh, expireCookie(LEGACY_COOKIE)]
  }
  const clearCookie = COOKIE === LEGACY_COOKIE
    ? [expireCookie(LEGACY_COOKIE)]
    : [expireCookie(COOKIE), expireCookie(LEGACY_COOKIE)]

  return { cookieToken, ghostCookieToken, ghostCookie, clearGhostCookie, sessionCookie, clearCookie }
}
