/* The token a session is made of: `<uid>:<expiry>:<version>` — and for Ghost Mode,
 * `ghost:<target>:<admin>:<expiry>:<version>:<reason>` — each with an HMAC over the instance
 * secret. Pure signing: no cookies, no requests, no user table. The same token answers a browser
 * cookie and a paired phone's Authorization header, so the shape lives in exactly one place.
 */
import crypto from 'node:crypto'

export function createSessionTokens({ secret, SESSION_DAYS }) {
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

  function makeGhostToken(targetUser, adminUser, reason = '') {
    const exp = Date.now() + 2 * 3600 * 1000 // 2 hours validity
    const b64 = Buffer.from(String(reason || '').slice(0, 100), 'utf8').toString('base64url')
    return sign(`ghost:${targetUser.id}:${adminUser.id}:${exp}:${sessionVersion(adminUser)}:${b64}`)
  }

  return { verifySig, sessionVersion, makeSession, makeGhostToken }
}
