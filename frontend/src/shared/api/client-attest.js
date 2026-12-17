/* Transparent browser Proof-of-Work attestation + Per-Request Anti-Replay Signing.
 *
 * 1. Collects lightweight browser integrity telemetry (detects headless/WebDriver automation).
 * 2. Solves the server's adaptive SHA-256 PoW challenge on demand (428 crawl_challenge_required).
 * 3. Stores the signed X-Client-Token + ephemeral proofKey and signs every dataset request with
 *    X-Client-Sig, X-Client-Ts, and a strictly monotonic X-Client-Seq to defeat replay/tampering.
 */
import { sha256HexJs } from './sha256.js'

const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null
const bootedAt = Date.now()
let interactionCount = 0

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  const bump = () => { if (interactionCount < 1000) interactionCount += 1 }
  for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart']) {
    window.addEventListener(ev, bump, { passive: true })
  }
}

function toUtf8Bytes(str) {
  if (encoder) return encoder.encode(str)
  const out = new Uint8Array(str.length)
  for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff
  return out
}

export function hexHasLeadingZeroBits(hex, bits) {
  let remaining = bits
  for (let i = 0; i < hex.length && remaining > 0; i++) {
    const nibble = parseInt(hex[i], 16)
    if (remaining >= 4) {
      if (nibble !== 0) return false
      remaining -= 4
    } else {
      const mask = (0xf << (4 - remaining)) & 0xf
      return (nibble & mask) === 0
    }
  }
  return remaining <= 0
}

export async function solvePowChallenge(challenge, { maxIterations = 2_000_000 } = {}) {
  if (!challenge || !challenge.nonce || !challenge.diff) return null
  const { nonce, diff } = challenge
  for (let n = 0; n < maxIterations; n++) {
    const solution = n.toString(36)
    const hex = sha256HexJs(toUtf8Bytes(`${nonce}:${solution}`))
    if (hexHasLeadingZeroBits(hex, diff)) return solution
    if ((n & 1023) === 1023) {
      await new Promise(resolve => setTimeout(resolve, 0))
    }
  }
  return null
}

const AUTOMATION_GLOBALS = [
  '__playwright', '__pw_manual', '__puppeteer_evaluation_script__',
  '_phantom', 'callPhantom', '__nightmare', 'domAutomation', 'domAutomationController',
]

export function collectEnvProof() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return null
  const automationGlobals = AUTOMATION_GLOBALS.filter(k => k in window)
  const scr = typeof screen !== 'undefined' ? screen : null
  return {
    webdriver: Boolean(navigator.webdriver),
    automationGlobals,
    screenW: Number(scr?.width) || 0,
    screenH: Number(scr?.height) || 0,
    languages: Array.isArray(navigator.languages) ? navigator.languages.length : (navigator.language ? 1 : 0),
    cores: Number(navigator.hardwareConcurrency) || 0,
    platform: String(navigator.platform || ''),
    interactions: interactionCount,
    uptimeMs: Math.max(0, Date.now() - bootedAt),
  }
}

let cachedToken = ''
let cachedProofKey = ''
let tokenSeq = 0
let tokenExpiresAt = 0
let inflight = null

export function getClientToken() {
  if (!cachedToken || Date.now() >= tokenExpiresAt - 10_000) return ''
  return cachedToken
}

export function clearClientToken() {
  cachedToken = ''
  cachedProofKey = ''
  tokenSeq = 0
  tokenExpiresAt = 0
}

export function buildSignedHeaders(method = 'GET', path = '/') {
  const token = getClientToken()
  if (!token) return {}
  if (!cachedProofKey) return { 'X-Client-Token': token }
  tokenSeq += 1
  const ts = String(Date.now())
  const seq = String(tokenSeq)
  const sig = sha256HexJs(toUtf8Bytes(`${cachedProofKey}:${String(method).toUpperCase()}:${path}:${ts}:${seq}`))
  return {
    'X-Client-Token': token,
    'X-Client-Ts': ts,
    'X-Client-Seq': seq,
    'X-Client-Sig': sig,
  }
}

export async function attestFromChallenge(challenge, attestUrl, baseHeaders = {}) {
  if (inflight) return inflight
  inflight = (async () => {
    const solution = await solvePowChallenge(challenge)
    if (!solution) return ''
    const resp = await fetch(attestUrl, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, baseHeaders),
      body: JSON.stringify({
        nonce: challenge.nonce,
        ts: challenge.ts,
        diff: challenge.diff,
        sig: challenge.sig,
        solution,
        env: collectEnvProof(),
      }),
    })
    if (!resp.ok) return ''
    const data = await resp.json().catch(() => null)
    if (data?.ok && data.token) {
      cachedToken = data.token
      cachedProofKey = String(data.proofKey || '')
      tokenSeq = 0
      tokenExpiresAt = Date.now() + Math.max(30, Number(data.expiresIn) || 900) * 1000
      return cachedToken
    }
    return ''
  })().finally(() => {
    inflight = null
  })
  return inflight
}
