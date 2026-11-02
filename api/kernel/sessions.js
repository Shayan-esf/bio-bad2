/* Sessions: the signed cookie (or bearer token) that names a profile, and the guards built on it.
 *
 * The token is `<uid>:<expiry>:<version>` plus an HMAC. Everything here reads the user table on
 * each call — a disabled account or a bumped version must stop working immediately, not at the
 * next restart — so the database is reached through accessors rather than captured.
 *
 * The signing lives in ./session-token.js and the cookie names in ./session-cookies.js. What is
 * left here is the request-facing half: which profile a request belongs to, and whether it may
 * reach the admin.
 */
import { createSessionTokens } from './session-token.js'
import { createSessionCookies } from './session-cookies.js'

export function createSessions({ config, secret, getDb, saveDb, json, audit, isAdmin, hasAdminPermission }) {
  const { SECURE, SESSION_DAYS, ADMIN_LOCAL_AUTH } = config
  const { verifySig, sessionVersion, makeSession, makeGhostToken } = createSessionTokens({ secret, SESSION_DAYS })
  const { cookieToken, ghostCookieToken, ghostCookie, clearGhostCookie, sessionCookie, clearCookie } =
    createSessionCookies({ SECURE, SESSION_DAYS, makeSession, makeGhostToken })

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
  /* The instance's own machine, allowed to open the admin dashboard before anyone has signed in —
     config.ADMIN_LOCAL_AUTH says when that exists at all. Only the socket a request arrived on
     answers where it came from: `Host` is written by whoever sent the request, and a web container
     on the same host forwards everything from a loopback address, so neither the header nor a
     same-host guess about the operator is evidence of one. The user is the first admin the store
     has, or its first profile, or a record made here so an instance with no profiles has a way in —
     and that last one is saved, because a dashboard that opens a door the store cannot name has the
     door close on the next restart. */
  function localAdmin(req) {
    if (!ADMIN_LOCAL_AUTH) return null
    const addr = req.socket?.remoteAddress || ''
    if (addr !== '127.0.0.1' && addr !== '::1' && addr !== '::ffff:127.0.0.1') return null
    const db = getDb()
    const user = db.users.find(isAdmin) || db.users[0] || { id: 'usr_admin', name: 'شایان', admin: true, adminRole: 'super_admin' }
    if (!db.users.some(u => u.id === user.id)) {
      if (!user.created) user.created = new Date().toISOString()
      db.users.push(user)
      saveDb()
    }
    user.lastSeen = Date.now()
    return user
  }

  // Guard for /api/admin/* — resolves the caller and 401/403s if they aren't an admin.
  function requireAdmin(req, res, requiredSection = null, action = 'view') {
    const sess = sessionOf(req)
    if (sess?.isGhost) {
      json(res, 403, { error: 'دسترسی به بخش مدیریت در حالت Ghost Mode مسدود است. لطفاً ابتدا خارج شوید.' })
      return null
    }
    let user = readSession(req)
    if (!user) user = localAdmin(req)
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

  return {
    makeSession, sessionVersion, sessionOf, userFromToken, readSession, localAdmin, requireAdmin,
    sessionCookie, clearCookie, ghostCookie, makeGhostToken, clearGhostCookie,
  }
}
