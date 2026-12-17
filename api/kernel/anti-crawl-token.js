/* Proof-of-Work challenge, signed Client Attestation Token, and Per-Request Anti-Replay Signing.
 *
 * Each attested client receives:
 *  - `token` (X-Client-Token): HMAC-signed, bound to IP + User-Agent, finite use quota, 15m TTL
 *  - `proofKey`: ephemeral per-token secret used to sign every dataset request:
 *      X-Client-Sig = sha256(proofKey + ":" + METHOD + ":" + URL + ":" + X-Client-Ts + ":" + X-Client-Seq)
 * Replaying a captured request (duplicate/stale seq or expired ts) immediately revokes the token.
 */
import crypto from 'node:crypto';

const CHALLENGE_TTL_MS = 60_000;
const TOKEN_TTL_MS = 15 * 60_000;
const REQ_TS_WINDOW_MS = 35_000;
const DEFAULT_DIFFICULTY = 12;
const MAX_DIFFICULTY = 20;
const DEFAULT_MAX_USES = 80;
const MAX_ENTRIES = 10_000;

function shortHash(value, secret) {
  return crypto.createHmac('sha256', secret).update(String(value || '')).digest('base64url').slice(0, 16);
}

function hmacSign(payload, secret) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function hasLeadingZeroBits(buf, bits) {
  let remaining = bits;
  for (let i = 0; i < buf.length && remaining > 0; i++) {
    const byte = buf[i];
    if (remaining >= 8) {
      if (byte !== 0) return false;
      remaining -= 8;
    } else {
      return (byte & (0xff << (8 - remaining))) === 0;
    }
  }
  return remaining <= 0;
}

export function verifyPowSolution(nonce, solution, difficulty) {
  if (typeof nonce !== 'string' || !nonce || nonce.length > 64) return false;
  const sol = String(solution ?? '');
  if (!sol || sol.length > 48) return false;
  return hasLeadingZeroBits(crypto.createHash('sha256').update(`${nonce}:${sol}`).digest(), difficulty);
}

export function createAttestation({
  secret, now = Date.now, baseDifficulty = DEFAULT_DIFFICULTY,
  tokenTtlMs = TOKEN_TTL_MS, maxTokenUses = DEFAULT_MAX_USES,
}) {
  const key = Buffer.isBuffer(secret) ? secret : Buffer.from(String(secret || 'anticrawl-dev-secret'));
  const usedNonces = new Map();
  const tokenUses = new Map();
  const revoked = new Map();

  function pruneMap(map, cutoff) {
    for (const [k, v] of map) {
      const exp = typeof v === 'number' ? v : v.exp;
      if (exp <= cutoff) map.delete(k);
    }
    while (map.size >= MAX_ENTRIES) {
      const first = map.keys().next().value;
      if (first === undefined) break;
      map.delete(first);
    }
  }

  function deriveProofKey(jti) {
    return hmacSign(`pk:${jti}`, key).slice(0, 32);
  }

  function issueChallenge({ ip, ua, extraDifficulty = 0 }) {
    const t = now();
    const nonce = crypto.randomBytes(16).toString('base64url');
    const diff = Math.min(MAX_DIFFICULTY, Math.max(8, baseDifficulty + extraDifficulty));
    const sig = hmacSign(`ch:${nonce}.${t}.${diff}.${shortHash(ip, key)}.${shortHash(ua, key)}`, key);
    return { nonce, ts: t, diff, sig, ttlSec: Math.floor(CHALLENGE_TTL_MS / 1000) };
  }

  function attest({ nonce, ts, diff, sig, solution, ip, ua, quotaFactor = 1 }) {
    const t = now();
    const numTs = Number(ts);
    const numDiff = Number(diff);
    if (!nonce || !Number.isFinite(numTs) || !Number.isFinite(numDiff)) return { ok: false, reason: 'malformed_challenge' };
    if (t - numTs > CHALLENGE_TTL_MS || numTs - t > 10_000) return { ok: false, reason: 'challenge_expired' };
    if (numDiff < 8 || numDiff > MAX_DIFFICULTY) return { ok: false, reason: 'invalid_difficulty' };

    const ipH = shortHash(ip, key);
    const uaH = shortHash(ua, key);
    if (!safeEqual(sig, hmacSign(`ch:${nonce}.${numTs}.${numDiff}.${ipH}.${uaH}`, key))) {
      return { ok: false, reason: 'invalid_signature' };
    }
    if (usedNonces.has(nonce)) return { ok: false, reason: 'challenge_replayed' };
    if (!verifyPowSolution(nonce, solution, numDiff)) return { ok: false, reason: 'invalid_pow' };

    pruneMap(usedNonces, t);
    usedNonces.set(nonce, t + CHALLENGE_TTL_MS);

    const jti = crypto.randomBytes(12).toString('base64url');
    const exp = t + tokenTtlMs;
    const max = Math.max(8, Math.round(maxTokenUses * Math.min(1, Math.max(0.15, quotaFactor))));
    const payload = Buffer.from(JSON.stringify({ jti, iat: t, exp, ipH, uaH, max })).toString('base64url');
    const tokenSig = hmacSign(`tk:${payload}`, key);
    return {
      ok: true,
      token: `${payload}.${tokenSig}`,
      proofKey: deriveProofKey(jti),
      expiresIn: Math.floor(tokenTtlMs / 1000),
      maxUses: max,
    };
  }

  function verifyToken(token, { ip, ua, method = 'GET', rawUrl = '/', reqSig = '', reqTs = '', reqSeq = '' }) {
    if (typeof token !== 'string' || !token) return { ok: false, reason: 'missing_token' };
    const dot = token.indexOf('.');
    if (dot <= 0) return { ok: false, reason: 'malformed_token' };
    const payload = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    if (!safeEqual(sig, hmacSign(`tk:${payload}`, key))) return { ok: false, reason: 'invalid_token_sig' };

    let data;
    try { data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); }
    catch { return { ok: false, reason: 'corrupt_token' }; }

    const t = now();
    if (!data?.jti || typeof data.exp !== 'number' || data.exp <= t) return { ok: false, reason: 'token_expired' };
    if (revoked.has(data.jti)) return { ok: false, reason: 'token_revoked', cheat: true };
    if (!safeEqual(data.ipH, shortHash(ip, key)) || !safeEqual(data.uaH, shortHash(ua, key))) {
      return { ok: false, reason: 'token_binding_mismatch' };
    }

    let usage = tokenUses.get(data.jti);
    if (!usage) {
      pruneMap(tokenUses, t);
      usage = { count: 0, maxSeq: 0, seenSeqs: new Set(), exp: data.exp };
      tokenUses.set(data.jti, usage);
    }

    // Per-request cryptographic signature & sliding-window anti-replay verification.
    // Allows legitimate concurrent SPA fetch() calls to arrive slightly out of order
    // while still blocking any duplicate/replayed sequence number.
    if (reqSig || reqTs || reqSeq) {
      const tsNum = Number(reqTs);
      const seqNum = Number(reqSeq);
      if (!Number.isFinite(tsNum) || Math.abs(t - tsNum) > REQ_TS_WINDOW_MS) {
        return { ok: false, reason: 'request_ts_expired', cheat: true };
      }
      if (!Number.isInteger(seqNum) || seqNum <= 0 || usage.seenSeqs.has(seqNum) || seqNum < usage.maxSeq - 64) {
        pruneMap(revoked, t);
        revoked.set(data.jti, data.exp);
        return { ok: false, reason: 'request_replay_detected', cheat: true };
      }
      const expected = crypto.createHash('sha256')
        .update(`${deriveProofKey(data.jti)}:${method.toUpperCase()}:${rawUrl}:${tsNum}:${seqNum}`)
        .digest('hex');
      if (!safeEqual(reqSig, expected)) {
        pruneMap(revoked, t);
        revoked.set(data.jti, data.exp);
        return { ok: false, reason: 'request_sig_mismatch', cheat: true };
      }
      usage.seenSeqs.add(seqNum);
      if (seqNum > usage.maxSeq) {
        usage.maxSeq = seqNum;
        if (usage.seenSeqs.size > 128) {
          const floor = usage.maxSeq - 64;
          for (const s of usage.seenSeqs) if (s < floor) usage.seenSeqs.delete(s);
        }
      }
    }

    usage.count += 1;
    if (usage.count > (data.max || maxTokenUses)) return { ok: false, reason: 'token_quota_exceeded' };
    return { ok: true, remaining: Math.max(0, (data.max || maxTokenUses) - usage.count), signed: Boolean(reqSig) };
  }

  function sweep() {
    const t = now();
    pruneMap(usedNonces, t);
    pruneMap(tokenUses, t);
    pruneMap(revoked, t);
  }

  return { issueChallenge, attest, verifyToken, sweep };
}
