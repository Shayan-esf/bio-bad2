/* The instance's configuration, read once at boot.
 *
 * Everything here comes from the environment (and a .env beside or one level above the process,
 * for a checkout run from api/). The values are deliberately plain and immutable: a test that
 * wants a different PORT or ORIGIN spawns a server with that env, it does not poke at a live one.
 */
import fs from 'node:fs'
import path from 'node:path'
import { log } from './log.js'

/** One .env body into the environment. `override` lets the file win over what the process already
 *  carries; without it a real environment keeps priority, which is what boot wants. */
function applyEnvText(env, content, override) {
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim()
      const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
      if (override || !env[k]) env[k] = v
    }
  }
}

/** The first file that exists out of `candidates` is the one that is read — and only that one. */
function readEnvFrom(env, candidates, override) {
  try {
    for (const envFile of candidates) {
      // Test subprocesses must never inherit the checkout's provider credentials from .env.
      if (env === process.env && env.NODE_TEST_CONTEXT && path.basename(envFile) === '.env') continue
      if (fs.existsSync(envFile)) {
        applyEnvText(env, fs.readFileSync(envFile, 'utf8'), override)
        return true
      }
    }
  } catch {}
  return false
}

/** Load .env from the working directory or its parent, without overriding real env vars. */
export function loadEnvFile(env = process.env, cwd = process.cwd()) {
  return readEnvFrom(env, [path.resolve(cwd, '.env'), path.resolve(cwd, '..', '.env')], false)
}

/** The assistant's seam: the same file read again while the process is already running, this time
 *  letting the file win, so an admin who edits .env mid-session is heard without a restart. */
export function reloadEnvFile(candidates) {
  return readEnvFrom(process.env, candidates, true)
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
    log.warn(`DEFAULT_LANG "${v.slice(0, 40)}" is not a language tag such as pt-BR or de — ignored`)
    return ''
  })()
  // Whether the address a request came from may be read from the headers a proxy sets. Only the
  // sign-in throttle asks (limitAddress below); the bundled compose file sets it, because the API
  // is reachable there only through the web container, which overwrites those headers.
  const TRUST_PROXY = /^(1|true|yes|on)$/i.test(env.TRUST_PROXY || '')
  // Signing in from the machine the API itself runs on, without a session — the convenience that
  // lets someone open the admin dashboard on their own laptop while they set the instance up. It is
  // a decision about the socket a request arrived on, so the socket is the only thing asked about:
  // a `Host: localhost` header is written by the client and says nothing about where the request
  // came from. Off under NODE_ENV=production, because a compose or k8s stack reaches the API
  // through a web container on the same host — every forwarded request then looks loopback, and the
  // convenience would hand super_admin to whoever can open the URL. ADMIN_LOCAL_AUTH=1 puts it back
  // on for an operator who is the only one who can curl that socket; =0 forces it off in dev.
  const ADMIN_LOCAL_AUTH_EXPLICIT = /^(1|true|yes|on)$/i.test(env.ADMIN_LOCAL_AUTH || '')
  const ADMIN_LOCAL_AUTH = ADMIN_LOCAL_AUTH_EXPLICIT
    ? true
    : !(/^(0|false|no|off)$/i.test(env.ADMIN_LOCAL_AUTH || '') || /^(production|prod)$/i.test(env.NODE_ENV || ''))
  // 90 days keeps someone who trains a few times a week permanently signed in without a stolen
  // cookie staying good for a year. Overridable because a family instance and one on the open
  // internet don't want the same number. Only affects cookies minted from now on — the expiry is
  // baked into each cookie when it's issued, so lowering this never cuts an existing session short.
  const SESSION_DAYS = Math.max(1, +(env.SESSION_DAYS || 90) || 90)
  const MAX_BODY = 5 * 1024 * 1024
  // Secure cookies require HTTPS; over plain http://localhost the flag would drop the cookie
  const SECURE = /^https:/i.test(ORIGIN) ? ' Secure;' : ''
  /* The Telegram mirror (modules/telegram-sync/) and anti-crawl guard configuration. */
  const TELEGRAM_SYNC = Object.freeze({
    url: env.TELEGRAM_SYNC_URL || '',
    secret: env.TELEGRAM_SYNC_SECRET || '',
    debounceMs: Math.max(10, +(env.TELEGRAM_SYNC_DEBOUNCE_MS || 60000) || 60000),
    minGapMs: Math.max(10, +(env.TELEGRAM_SYNC_MIN_GAP_MS || 300000) || 300000),
  })
  const ANTI_CRAWL = Object.freeze({
    enabled: !/^(0|false|no|off)$/i.test(env.ANTI_CRAWL || ''),
    strict: /^(1|true|yes|on)$/i.test(env.ANTI_CRAWL_STRICT || '') ? true : /^(0|false|no|off)$/i.test(env.ANTI_CRAWL_STRICT || '') ? false : (/^(production|prod)$/i.test(env.NODE_ENV || '') || /^https:/i.test(ORIGIN)),
    powDifficulty: Math.min(20, Math.max(8, +(env.ANTI_CRAWL_POW_DIFFICULTY || 12) || 12)),
  })

  return Object.freeze({
    PORT, DATA, RP_ID, ORIGIN, RP_NAME, ADMIN_UIDS, INVITE_ONLY, FIRST_USER_ADMIN,
    ALLOW_GUEST, PASSWORD_LOGIN, DEFAULT_LANG, TRUST_PROXY, ADMIN_LOCAL_AUTH, SESSION_DAYS, MAX_BODY, SECURE,
    TELEGRAM_SYNC, ANTI_CRAWL,
  })
}

/** Create the directories the data dir needs. Returns the exercise-media path it made. */
export function ensureDirs(config) {
  fs.mkdirSync(config.DATA, { recursive: true })
  const exerciseMediaDir = path.join(config.DATA, 'exercise-media')
  fs.mkdirSync(exerciseMediaDir, { recursive: true })
  return exerciseMediaDir
}

/* ---------- the only window onto the environment ----------
 *
 * `loadConfig` is what the boot reads once and hands to the wiring. These are for the code that
 * cannot be wired — a store that names its folder at import, a CLI that reads its mode when it
 * runs. Keep their defaults here.
 *
 * Every one of them reads the variable when it is called, which is when the caller read it before:
 * nothing here caches, so a test that sets `FIXTURE_MODE` and a route that answers `/api/version`
 * twice still see the value of the moment. */

/** The environment object itself, for the two callers that take a whole bag (config load, media limits). */
export const runtimeEnv = () => process.env

/** `process.env[name]`, or `fallback` when it is unset or empty — the `||` every store spelled itself. */
export function envValue(name, fallback = '') {
  const v = process.env[name]
  return v === undefined || v === '' ? fallback : v
}

/** The raw value, undefined left undefined: for a caller that passes it on rather than defaulting it. */
export const envRaw = name => process.env[name]

/** Switched on, in the one spelling the instance uses everywhere: 1, true, yes, on. */
export const envFlag = name => /^(1|true|yes|on)$/i.test(envValue(name))

/** `+(process.env[name] || fallback)` — the number the caller then clamps. NaN on garbage, as before. */
export const envNumber = (name, fallback) => +(process.env[name] || fallback)

/** DATA_DIR, the one name a dozen stores each defaulted to '/data' in their own words. */
export const dataDir = () => envValue('DATA_DIR', '/data')

/** The sanctioned exception: the admin's "use this provider now" has to reach the code that reads
 *  its key from the environment. Nothing else in api/ writes there. */
export function setEnvValue(name, value) {
  process.env[name] = value
  return value
}

/* Which variable each provider's key is kept in — the name the assistant and the calorie engine
   read when they decide how to call out. */
const PROVIDER_KEY_ENV = {
  gemini: 'GEMINI_API_KEY',
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  thk: 'THK_API_KEY',
  gonka: 'GONKA_API_KEY',
}

/** Reflect the admin's active AI provider into the environment the engines read. A field that is
 *  not set leaves its variable alone — saving a config with no key does not clear the running one. */
export function applyAiProviderEnv(provider, active) {
  if (!active) return
  if (active.key && PROVIDER_KEY_ENV[provider]) setEnvValue(PROVIDER_KEY_ENV[provider], active.key)
  if (active.baseUrl && provider === 'gemini') setEnvValue('GEMINI_BASE_URL', active.baseUrl)
  if (active.baseUrl && provider === 'gonka') setEnvValue('GONKA_BASE_URL', active.baseUrl)
  if (active.model) setEnvValue('AI_MODEL', active.model)
}
