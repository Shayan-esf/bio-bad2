// Mobile auth and sync sessions. Production APKs use the server URL pinned into the build; pairing
// remains only for unpinned/dev builds. Password auth issues the same bearer session directly.
//
// Passkeys can't be used from inside the app's own WebView (its origin never matches the
// server's RP_ID), so auth here is a short one-time code redeemed from an already signed-in
// browser tab (Settings → "Pair the mobile app") for a bearer token — see api/server.js's
// /api/pair/create + /api/pair/redeem.
import { pairRedeem, setRemoteAuth } from '@shared/api/api.js'
import { loadRemoteFile, saveRemoteFile, MOBILE, SERVER_URL } from '@app/lib/mobile.js'
import { clearCfAccess } from '@shared/api/cf-access.js'
import { isSecureStorageAvailable, secureGet, secureRemove, secureSet } from '@shared/lib/secure-storage.js'

const REMOTE_TOKEN_KEY = 'auth.remoteToken'

async function persistRemote(record) {
  const token = typeof record?.token === 'string' ? record.token : ''
  if (token && await isSecureStorageAvailable()) {
    const stored = await secureSet(REMOTE_TOKEN_KEY, token)
    if (stored) {
      const { token: _dropped, ...safeRecord } = record
      await saveRemoteFile({ ...safeRecord, tokenInSecureStorage: true })
      return
    }
  }
  await saveRemoteFile(record)
}

// Accepts what someone actually types: bare host, no scheme, trailing slash, stray whitespace.
// Defaults to https:// (self-hosting docs already push for HTTPS; the one exception, localhost,
// still parses fine without a scheme). Returns null for anything that isn't a usable URL at all.
export function normalizeServerUrl(raw) {
  const s = String(raw || '').trim()
  if (!s) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'https://' + s
  try {
    const u = new URL(withScheme)
    if (!u.hostname) return null
    const origin = u.origin
    if (MOBILE && SERVER_URL && origin !== SERVER_URL) return null
    return origin
  } catch (e) { return null }
}

export async function loadRemote() {
  const saved = await loadRemoteFile()
  // Ignore an old local/other-server choice in a pinned build. The onboarding then asks for a
  // pairing code for the configured server, while leaving the phone's mirrored data intact.
  if (MOBILE && SERVER_URL && (saved?.mode !== 'remote' || normalizeServerUrl(saved.base) !== SERVER_URL)) return null
  if (!saved || saved.mode !== 'remote') return saved
  if (saved.tokenInSecureStorage) {
    const token = await secureGet(REMOTE_TOKEN_KEY)
    return { ...saved, token: token || null }
  }
  if (saved.token && await isSecureStorageAvailable()) {
    const stored = await secureSet(REMOTE_TOKEN_KEY, saved.token)
    if (stored) {
      const { token, ...safeSaved } = saved
      await saveRemoteFile({ ...safeSaved, tokenInSecureStorage: true })
      return { ...safeSaved, tokenInSecureStorage: true, token }
    }
  }
  return saved
}

export async function chooseLocal() {
  await secureRemove(REMOTE_TOKEN_KEY)
  await saveRemoteFile({ mode: 'local' })
}

// The server's Cloudflare Access token goes with it (shared/api/cf-access.js).
export async function forgetRemote() {
  await secureRemove(REMOTE_TOKEN_KEY)
  await saveRemoteFile({ mode: 'local' })
  setRemoteAuth('', null)
  await clearCfAccess()
}

// The server renewed the token (GET /api/me hands one out once the old is past half its life):
// every request from now on carries it, and the pairing file keeps it for the next start. The
// old one stays valid until its own expiry, so a write that fails here costs nothing but a
// renewal on a later start.
export async function renewToken(remote, token) {
  setRemoteAuth(remote.base, token)
  await persistRemote({ ...remote, token })
}

// Store a direct mobile password login as the same signed remote session used after pairing.
export async function saveRemoteLogin(user, token) {
  if (!MOBILE || !SERVER_URL || !token) throw new Error('This build cannot save a mobile server login')
  setRemoteAuth(SERVER_URL, token)
  await persistRemote({ mode: 'remote', base: SERVER_URL, token, user })
}

// Pairing is retained for unpinned/dev builds. Production BioPad uses saveRemoteLogin after password sign-in.
export async function connect(rawUrl, code) {
  const base = normalizeServerUrl(rawUrl)
  if (!base) throw new Error('Enter a valid server address')
  const { token, user } = await pairRedeem(base, String(code || '').trim())
  setRemoteAuth(base, token)
  await persistRemote({ mode: 'remote', base, token, user })
  return user
}
