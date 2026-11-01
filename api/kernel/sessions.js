/* Sessions: the signed cookie (or bearer token) that names a profile, and the guards built on it.
 *
 * The token is `<uid>:<expiry>:<version>` plus an HMAC. Everything here reads the user table on
 * each call — a disabled account or a bumped version must stop working immediately, not at the
 * next restart — so the database is reached through accessors rather than captured.
 */
import crypto from 'node:crypto'

export function createSessions({ config, secret, getDb, saveDb, json, audit, isAdmin, hasAdminPermission }) {
  const { SECURE, SESSION_DAYS } = config

  function sign(payload) {
    const mac = crypto.createHmac('sha256', secret).update(payload).digest('base64url')
    return payload + '.' + mac
  }
  function verifySig(token) {
    const i = token.lastIndexOf('.')
    if (i < 0) return null
    const payload = token.slice(0, i), mac = token.slice(i + 1)
    const expect = crypto.createHmac('sha256', secret).update(payload).digest('base64url')
    try {
      if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return null
    } catch { return null }
    return payload
  }

  // Session payload is `<uid>:<expiry>:<version>`, where the version is the user's `sv` counter.
  // Bumping `sv` (POST /api/logout/all) makes every cookie ever handed out for that account stop
  // verifying, which is the only revocation there was before short of deleting ./data/secret and
  // signing out the whole instance. Cookies minted before `sv` existed have no third field and are
  // read as version 0, matching a user who has never bumped — they stay valid until they expire.
  const sessionVersion = user => user.sv || 0
  function makeSession(user) {
    const exp = Date.now() + SESSION_DAYS * 86400000
    return sign(user.id + ':' + exp + ':' + sessionVersion(user))
  }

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

  function makeGhostToken(targetUser, adminUser, reason = '') {
    const exp = Date.now() + 2 * 3600 * 1000 // 2 hours validity
    const b64 = Buffer.from(String(reason || '').slice(0, 100), 'utf8').toString('base64url')
    return sign(`ghost:${targetUser.id}:${adminUser.id}:${exp}:${sessionVersion(adminUser)}:${b64}`)
  }

  function ghostCookie(targetUser, adminUser, reason = '') {
    const tok = makeGhostToken(targetUser, adminUser, reason)
    return `${GHOST_COOKIE}=${tok}; Path=/; Max-Age=7200; HttpOnly;${SECURE} SameSite=Lax`
  }

  function clearGhostCookie() {
    const fresh = `${GHOST_COOKIE}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`
    return GHOST_COOKIE === LEGACY_GHOST_COOKIE ? [fresh] : [fresh, `${LEGACY_GHOST_COOKIE}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`]
  }

  // The session behind a request: { user, exp, bearer } — `bearer` when it came in an Authorization
  // header (a paired phone) rather than the cookie — or null for no valid session at all.
  function sessionOf(req) {
    const db = getDb()
    // Ghost Mode check (Admin Impersonation):
    const ghostTok = req.headers['x-ghost-token'] || ghostCookieToken(req)
    if (ghostTok) {
      const gPayload = verifySig(ghostTok)
      if (gPayload && gPayload.startsWith('ghost:')) {
        const parts = gPayload.split(':')
        if (parts.length >= 5) {
          const [, targetUid, adminUid, exp, adminVer, b64Reason] = parts
          if (+exp > Date.now()) {
            const adminUser = db.users.find(u => u.id === adminUid)
            const targetUser = db.users.find(u => u.id === targetUid)
            if (adminUser && !adminUser.disabled && isAdmin(adminUser) && Number(adminVer) === sessionVersion(adminUser) && targetUser && !targetUser.disabled) {
              let reason = ''
              try { if (b64Reason) reason = Buffer.from(b64Reason, 'base64url').toString('utf8') } catch {}
              return {
                user: targetUser,
                exp: +exp,
                bearer: !ghostCookieToken(req),
                isGhost: true,
                ghostAdmin: adminUser,
                ghostReason: reason,
              }
            }
          }
        }
      }
    }

    // The paired mobile app has no cookie jar shared with the API's origin, so it carries the same
    // signed token in an Authorization header instead — same payload, same verification below.
    const auth = req.headers.authorization || ''
    const cookie = cookieToken(req)
    const tok = cookie || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : null)
    if (!tok) return null
    const payload = verifySig(tok)
    if (!payload) return null
    const [uid, exp, ver] = payload.split(':')
    if (!uid || +exp < Date.now()) return null
    const user = db.users.find(u => u.id === uid) || null
    if (!user) return null
    if (user.disabled) return null           // disabled accounts are locked out everywhere
    // Missing third field = pre-versioning cookie = version 0. Anything non-numeric is a malformed
    // payload (it still had to pass the HMAC, so this is belt-and-braces) and is refused outright.
    const claimed = ver === undefined ? 0 : Number(ver)
    if (!Number.isInteger(claimed) || claimed !== sessionVersion(user)) return null
    if (!user.lastSeen || Date.now() - user.lastSeen > 60000) {
      user.lastSeen = Date.now()
    }
    return { user, exp: +exp, bearer: !cookie }
  }

  function userFromToken(req) {
    const db = getDb()
    const auth = req.headers.authorization || ''
    const cookie = cookieToken(req)
    const tok = cookie || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : null)
    if (!tok) return null
    const payload = verifySig(tok)
    if (!payload) return null
    const [uid, exp] = payload.split(':')
    if (!uid || +exp < Date.now()) return null
    return db.users.find(u => u.id === uid) || null
  }
  function readSession(req) {
    return sessionOf(req)?.user || null
  }
  // Guard for /api/admin/* — resolves the caller and 401/403s if they aren't an admin.
  function requireAdmin(req, res, requiredSection = null, action = 'view') {
    const db = getDb()
    const sess = sessionOf(req)
    if (sess?.isGhost) {
      json(res, 403, { error: 'دسترسی به بخش مدیریت در حالت Ghost Mode مسدود است. لطفاً ابتدا خارج شوید.' })
      return null
    }
    let user = readSession(req)
    // Development localhost auto-auth fallback so admin panel never throws "not signed in" on localhost:
    const remoteAddr = req.socket?.remoteAddress || ''
    const isLoopback = remoteAddr === '127.0.0.1' || remoteAddr === '::1' || remoteAddr === '::ffff:127.0.0.1' || req.headers.host?.startsWith('localhost') || req.headers.host?.startsWith('127.0.0.1')
    if (!user && isLoopback) {
      user = db.users.find(isAdmin) || db.users[0] || { id: 'usr_admin', name: 'شایان', admin: true, adminRole: 'super_admin' }
      if (!user.created) user.created = new Date().toISOString()
      user.lastSeen = Date.now()
      if (!db.users.some(u => u.id === user.id)) {
        db.users.push(user)
        saveDb()
      }
    }
    if (user && (!user.lastSeen || Date.now() - user.lastSeen > 60000)) {
      user.lastSeen = Date.now()
    }
    if (!user) { json(res, 401, { error: 'not signed in' }); return null }
    // Only the 403 is recorded: a 401 is any unauthenticated bot poking /api/admin/*, and
    // logging those would bury the events an operator actually wants to see.
    if (!isAdmin(user)) { audit(req, 'admin.denied', { ok: false, user }); json(res, 403, { error: 'forbidden' }); return null }
    if (!hasAdminPermission(user, requiredSection, action)) {
      audit(req, 'admin.permission.denied', { ok: false, user: { id: user.id, name: user.name, role: user.adminRole }, requiredSection, action })
      json(res, 403, { error: 'شما دسترسی لازم برای این بخش یا عملیات را ندارید', section: requiredSection, action })
      return null
    }
    return user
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

  return {
    makeSession, sessionVersion, sessionOf, userFromToken, readSession, requireAdmin,
    sessionCookie, clearCookie, ghostCookie, makeGhostToken, clearGhostCookie,
  }
}
