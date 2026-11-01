/* The instance's configuration, read once at boot.
 *
 * Everything here comes from the environment (and a .env beside or one level above the process,
 * for a checkout run from api/). The values are deliberately plain and immutable: a test that
 * wants a different PORT or ORIGIN spawns a server with that env, it does not poke at a live one.
 */
import fs from 'node:fs'
import path from 'node:path'

/** Load .env from the working directory or its parent, without overriding real env vars. */
export function loadEnvFile(env = process.env, cwd = process.cwd()) {
  try {
    const envCandidates = [
      path.resolve(cwd, '.env'),
      path.resolve(cwd, '..', '.env'),
    ]
    for (const envFile of envCandidates) {
      if (fs.existsSync(envFile)) {
        const content = fs.readFileSync(envFile, 'utf8')
        for (const line of content.split('\n')) {
          const trimmed = line.trim()
          if (!trimmed || trimmed.startsWith('#')) continue
          const eq = trimmed.indexOf('=')
          if (eq > 0) {
            const k = trimmed.slice(0, eq).trim()
            const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
            if (!env[k]) env[k] = v
          }
        }
        break
      }
    }
  } catch {}
}

export function loadConfig(env = process.env) {
  const PORT = +(env.PORT || 3000)
  const DATA = env.DATA_DIR || '/data'
  const RP_ID = env.RP_ID || 'localhost'
  const ORIGIN = env.ORIGIN || 'http://localhost:8080'
  const RP_NAME = env.RP_NAME || 'openGym'
  // Admin dashboard (issue): admins are matched by uid (or the admin flag FIRST_USER_ADMIN sets);
  // INVITE_ONLY gates new signups behind a code the admin generates. Off by default, so a fresh
  // self-hosted instance stays open.
  const ADMIN_UIDS = (env.ADMIN_UIDS || '').split(',').map(s => s.trim()).filter(Boolean)
  const INVITE_ONLY = /^(1|true|yes|on)$/i.test(env.INVITE_ONLY || '')
  // The first profile made on an instance with no profiles at all becomes its admin (#328), so a
  // fresh install has someone who can open the admin dashboard without editing ADMIN_UIDS and
  // restarting. Stored on the user record (user.admin), which isAdmin already honours. It is
  // decided at the moment of registration only: an instance that already has profiles changes
  // nothing on upgrade. Default OFF: an existing instance with no profiles yet (guest-only, or phones
  // kept local) would otherwise hand admin to whoever signs up first after the upgrade.
  // FIRST_USER_ADMIN=1 turns it on for a fresh install.
  const FIRST_USER_ADMIN = /^(1|true|yes|on)$/i.test(env.FIRST_USER_ADMIN || '')
  // Guest mode ("Continue without account") keeps everything in the browser and never touches this
  // server — but on an instance meant for a known set of people, an entrance nobody can walk back
  // out of is still the wrong front door (#42). Default ON, so existing instances are unchanged;
  // the polarity is inverted from INVITE_ONLY because the safe default here is the permissive one.
  const ALLOW_GUEST = !/^(0|false|no|off)$/i.test(env.ALLOW_GUEST || '')
  // Name-and-password sign-in next to passkeys (#118). Off by default: it adds a second way into
  // every account that opts in, so an instance has to ask for it. While it is off every password
  // route answers 404 and the app shows none of it; hashes already stored stay where they are.
  const PASSWORD_LOGIN = /^(1|true|yes|on)$/i.test(env.PASSWORD_LOGIN || '')
  // The language the sign-in screen, and every profile that never picked one, starts in (#303) —
  // for an instance whose people share a language. Only a tag's shape is checked here; the app
  // matches it against the languages it has and ignores one it does not know. Unset, it is left
  // out of /api/config and the app behaves as before.
  const DEFAULT_LANG = (() => {
    const v = String(env.DEFAULT_LANG || 'fa').trim()
    if (!v) return ''
    if (/^[A-Za-z]{2,3}([-_][A-Za-z0-9]{2,8})?$/.test(v)) return v
    console.warn(`DEFAULT_LANG "${v.slice(0, 40)}" is not a language tag such as pt-BR or de — ignored`)
    return ''
  })()
  // Whether the address a request came from may be read from the headers a proxy sets. Only the
  // sign-in throttle asks (limitAddress below); the bundled compose file sets it, because the API
  // is reachable there only through the web container, which overwrites those headers.
  const TRUST_PROXY = /^(1|true|yes|on)$/i.test(env.TRUST_PROXY || '')
  // 90 days keeps someone who trains a few times a week permanently signed in without a stolen
  // cookie staying good for a year. Overridable because a family instance and one on the open
  // internet don't want the same number. Only affects cookies minted from now on — the expiry is
  // baked into each cookie when it's issued, so lowering this never cuts an existing session short.
  const SESSION_DAYS = Math.max(1, +(env.SESSION_DAYS || 90) || 90)
  const MAX_BODY = 5 * 1024 * 1024
  // Secure cookies require HTTPS; over plain http://localhost the flag would drop the cookie
  const SECURE = /^https:/i.test(ORIGIN) ? ' Secure;' : ''

  return Object.freeze({
    PORT, DATA, RP_ID, ORIGIN, RP_NAME, ADMIN_UIDS, INVITE_ONLY, FIRST_USER_ADMIN,
    ALLOW_GUEST, PASSWORD_LOGIN, DEFAULT_LANG, TRUST_PROXY, SESSION_DAYS, MAX_BODY, SECURE,
  })
}

/** Create the directories the data dir needs. Returns the exercise-media path it made. */
export function ensureDirs(config) {
  fs.mkdirSync(config.DATA, { recursive: true })
  const exerciseMediaDir = path.join(config.DATA, 'exercise-media')
  fs.mkdirSync(exerciseMediaDir, { recursive: true })
  return exerciseMediaDir
}
