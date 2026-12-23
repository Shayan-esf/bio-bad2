/* Signed, short-lived URLs and hotlink protection for /api/exercise-media/{file}.
 *
 * HTML <img> and <video> tags cannot send custom X-Client-Token headers. Signing
 * media URLs at read time with HMAC-SHA256 + expiry prevents extracted URLs from
 * being reused or hotlinked outside the app while keeping canonical paths in db.
 */
import crypto from 'node:crypto';

const MEDIA_PREFIX = '/api/exercise-media/';
const DEFAULT_TTL_SEC = 3600;
const MOBILE_ORIGINS = new Set(['https://localhost', 'capacitor://localhost']);
const MEDIA_FIELDS = new Set([
  'url', 'mediaUrl', 'gifUrl', 'videoUrl', 'imageUrl', 'thumbnailUrl', 'posterUrl', 'media',
]);

function normalizeOrigin(raw) {
  try {
    return raw ? new URL(String(raw)).origin : '';
  } catch {
    return '';
  }
}

function isMobileOrigin(origin) {
  return Boolean(origin && MOBILE_ORIGINS.has(origin));
}

function isMobileClient(req) {
  const auth = String(req?.headers?.authorization || '');
  const client = String(req?.headers?.['x-app-client'] || '');
  const origin = normalizeOrigin(req?.headers?.origin);
  return auth.startsWith('Bearer ') || client === 'opengym-mobile' || isMobileOrigin(origin);
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createMediaSigner({
  secret, origin = '', strict = false, ttlSec = DEFAULT_TTL_SEC, now = Date.now,
} = {}) {
  const key = Buffer.isBuffer(secret) ? secret : Buffer.from(String(secret || 'media-sign-dev'));
  const appOrigin = normalizeOrigin(origin);
  const defaultTtl = Math.max(60, Number(ttlSec) || DEFAULT_TTL_SEC);

  function computeSig(filename, exp) {
    return crypto
      .createHmac('sha256', key)
      .update(`em:${filename}:${exp}`)
      .digest('base64url')
      .slice(0, 22);
  }

  function signUrl(rawUrl, opts = {}) {
    if (typeof rawUrl !== 'string' || !rawUrl.startsWith(MEDIA_PREFIX)) return rawUrl;
    const qIdx = rawUrl.indexOf('?');
    const base = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
    const filename = base.slice(MEDIA_PREFIX.length);
    if (!filename || filename.includes('/')) return rawUrl;
    const ttl = Math.max(60, Number(opts.ttlSec) || defaultTtl);
    const exp = Math.floor(now() / 1000) + ttl;
    const sig = computeSig(filename, exp);
    const params = new URLSearchParams(qIdx >= 0 ? rawUrl.slice(qIdx + 1) : '');
    params.set('exp', String(exp));
    params.set('sig', sig);
    return `${base}?${params.toString()}`;
  }

  function signValue(value, opts) {
    if (!value) return value;
    if (typeof value === 'string') return signUrl(value, opts);
    if (Array.isArray(value)) return value.map(item => signValue(item, opts));
    if (typeof value !== 'object') return value;
    const out = { ...value };
    for (const [k, v] of Object.entries(out)) {
      if (MEDIA_FIELDS.has(k) && typeof v === 'string') {
        out[k] = signUrl(v, opts);
      } else if (k === 'images' && Array.isArray(v)) {
        out[k] = v.map(item => (typeof item === 'string' ? signUrl(item, opts) : item));
      } else if (v && typeof v === 'object' && MEDIA_FIELDS.has(k)) {
        out[k] = signValue(v, opts);
      }
    }
    return out;
  }

  function signExercises(exercises, opts = {}) {
    if (!Array.isArray(exercises)) return exercises;
    return exercises.map(ex => signValue(ex, opts));
  }

  function verifyUrl(filename, reqUrl) {
    let url = null;
    try { url = new URL(reqUrl || '/', 'http://x'); } catch { return { ok: false, reason: 'bad_url' }; }
    const expRaw = url.searchParams.get('exp');
    const sig = url.searchParams.get('sig');
    if (!expRaw && !sig) {
      return strict ? { ok: false, reason: 'missing_sig' } : { ok: true, unsigned: true };
    }
    if (!expRaw || !sig || !/^\d+$/.test(expRaw)) {
      return { ok: false, reason: 'invalid_sig_params' };
    }
    const exp = Number(expRaw);
    const nowSec = Math.floor(now() / 1000);
    if (exp < nowSec) return { ok: false, reason: 'sig_expired' };
    const expected = computeSig(filename, exp);
    if (!safeEqual(sig, expected)) return { ok: false, reason: 'sig_mismatch' };
    return { ok: true, exp };
  }

  function allowedOrigin(req) {
    const reqOrigin = normalizeOrigin(req?.headers?.origin);
    if (!reqOrigin) return '';
    if (isMobileOrigin(reqOrigin)) return reqOrigin;
    if (appOrigin && reqOrigin === appOrigin) return reqOrigin;
    const host = String(req?.headers?.host || '').trim().toLowerCase();
    if (host) {
      try {
        if (new URL(reqOrigin).host.toLowerCase() === host) return reqOrigin;
      } catch {}
    }
    return '';
  }

  function isHotlink(req) {
    if (isMobileClient(req)) return false;
    const fetchSite = String(req?.headers?.['sec-fetch-site'] || '').toLowerCase();
    if (fetchSite === 'cross-site') return true;
    const referer = String(req?.headers?.referer || '').trim();
    if (!referer) return false;
    const refOrigin = normalizeOrigin(referer);
    if (!refOrigin) return true;
    if (isMobileOrigin(refOrigin)) return false;
    if (appOrigin && refOrigin === appOrigin) return false;
    const host = String(req?.headers?.host || '').trim().toLowerCase();
    if (host) {
      try {
        if (new URL(refOrigin).host.toLowerCase() === host) return false;
      } catch {}
    }
    return true;
  }

  return { signUrl, signExercises, verifyUrl, allowedOrigin, isHotlink };
}
