/* Binary media magic-byte sniffing, MP4 box inspection, and referenced-hash scanner. */
import fs from 'node:fs';
import { MEDIA_TYPES } from './media-config.js';

const MB = 1024 * 1024;
const MOOV_MAX = 8 * MB;
const MAX_BOXES = 10000;
export const HASH_RE = /^[0-9a-f]{64}$/;

const MP4_BRANDS = new Set([
  'isom', 'iso2', 'iso3', 'iso4', 'iso5', 'iso6', 'mp41', 'mp42', 'avc1', 'M4V ', 'M4VP',
  'dash', 'mmp4', 'MSNV', '3gp4', '3gp5', '3gp6', '3g2a'
]);

// An EBML variable-length integer at b[i]. IDs keep their length marker, sizes drop it.
function vint(b, i, keepMarker) {
  if (i >= b.length || b[i] === 0) return null;
  const first = b[i];
  let len = 1;
  while (!(first & (0x80 >> (len - 1)))) len++;
  if (i + len > b.length) return null;
  let v = keepMarker ? first : first & (0xff >> len);
  for (let k = 1; k < len; k++) v = v * 256 + b[i + k];
  return { value: v, len };
}
// The DocType of an EBML header ('webm', 'matroska'), read off the header's children.
function ebmlDocType(b) {
  const hs = vint(b, 4, false);
  if (!hs) return null;
  let i = 4 + hs.len;
  const end = Math.min(b.length, i + hs.value);
  while (i < end) {
    const id = vint(b, i, true);
    const sz = id && vint(b, i + id.len, false);
    if (!sz) return null;
    const body = i + id.len + sz.len;
    if (id.value === 0x4282) {
      if (body + sz.value > b.length) return null;
      return Buffer.from(b.subarray(body, body + sz.value)).toString('latin1').replace(/\0+$/, '');
    }
    i = body + sz.value;
  }
  return null;
}

/**
 * What a file is, from its first bytes alone — never from its name or a declared type.
 * Returns { mime, kind, category, ext } or null. The client's sniffKind() follows the same rules
 * and additionally reads HEIC/AVIF, which it only ever re-encodes; the server refuses them.
 */
export function sniffMedia(head) {
  const b = Buffer.isBuffer(head) ? head : Buffer.from(head || []);
  const as = mime => ({ mime, ...MEDIA_TYPES[mime] });
  const at = (off, ...bytes) => bytes.every((x, i) => b[off + i] === x);
  const ascii = (off, len) => b.length >= off + len ? b.toString('latin1', off, off + len) : '';
  if (at(0, 0xff, 0xd8, 0xff)) return as('image/jpeg');
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return as('image/png');
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return as('image/gif');
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') return as('image/webp');
  if (ascii(4, 4) === 'ftyp') {
    const brand = ascii(8, 4);
    if (brand === 'qt  ') return as('video/quicktime');
    if (MP4_BRANDS.has(brand)) return as('video/mp4');
    return null;       // HEIC/AVIF stills, M4A audio and every brand nobody vouched for
  }
  if (at(0, 0x1a, 0x45, 0xdf, 0xa3)) return ebmlDocType(b) === 'webm' ? as('video/webm') : null;
  return null;
}

/* ---------------------------------------------------------------- MP4 / MOV */

function readAt(fd, pos, len) {
  const buf = Buffer.alloc(len);
  return fs.readSync(fd, buf, 0, len, pos) === len ? buf : null;
}
// The box whose header starts at `pos`, which must end by `end`. size 1 = a 64-bit size follows,
// size 0 = the box runs to `end`. Anything that would reach outside its parent is a broken file.
function boxAt(fd, pos, end) {
  if (end - pos < 8) return null;
  const h = readAt(fd, pos, Math.min(16, end - pos));
  if (!h) return null;
  let size = h.readUInt32BE(0);
  let headerLen = 8;
  if (size === 1) {
    if (h.length < 16) return null;
    size = u64(h, 8);
    if (size === Number.MAX_SAFE_INTEGER) return null;
    headerLen = 16;
  } else if (size === 0) size = end - pos;
  if (size < headerLen || pos + size > end) return null;
  return { type: h.toString('latin1', 4, 8), body: pos + headerLen, bodyLen: size - headerLen, end: pos + size };
}
// A 64-bit field as a Number, clamped: nothing in a real file comes near 2^53, and all ones (the
// "unknown" marker) has to stay recognisable after the conversion.
const u64 = (buf, off) => { const v = buf.readBigUInt64BE(off); return v > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(v); };
// A duration field that says "unknown": zero (fragmented files) or all ones.
const unknownDur = (d, version) => d === 0 || d === (version === 1 ? Number.MAX_SAFE_INTEGER : 0xffffffff);

/**
 * The brand and length of an MP4/MOV, read from box headers with positioned reads — the moov
 * may sit at the very end (a file written without "fast start"), and the file is never loaded.
 * Returns { brand, durationSec } — durationSec null when the file does not say — or null for
 * anything that is not a well-formed file: no ftyp first, no moov, no mvhd, a zero timescale, a
 * box that overruns its parent, more than 10k boxes, or a moov over 8 MB.
 */
export function mp4Info(fd, size) {
  try {
    let pos = 0, count = 0, brand = null, moov = null;
    while (pos < size) {
      if (++count > MAX_BOXES) return null;
      const b = boxAt(fd, pos, size);
      if (!b) return null;
      if (count === 1) {
        if (b.type !== 'ftyp' || b.bodyLen < 4) return null;
        brand = readAt(fd, b.body, 4).toString('latin1');
      }
      if (b.type === 'moov') { moov = b; break; }
      pos = b.end;
    }
    if (!moov || moov.bodyLen + 8 > MOOV_MAX) return null;
    let timescale = 0, dur = null, fragDur = null, sawMvhd = false;
    pos = moov.body;
    while (pos < moov.end) {
      if (++count > MAX_BOXES) return null;
      const b = boxAt(fd, pos, moov.end);
      if (!b) return null;
      if (b.type === 'mvhd' && !sawMvhd) {
        sawMvhd = true;
        const v = readAt(fd, b.body, Math.min(b.bodyLen, 32));
        if (!v || v.length < 20) return null;
        if (v[0] === 1) {
          if (v.length < 32) return null;
          timescale = v.readUInt32BE(20);
          dur = u64(v, 24);
          if (unknownDur(dur, 1)) dur = null;
        } else {
          timescale = v.readUInt32BE(12);
          dur = v.readUInt32BE(16);
          if (unknownDur(dur, 0)) dur = null;
        }
      } else if (b.type === 'mvex') {
        // A fragmented file (Safari's MediaRecorder, some editors) leaves mvhd at 0 and states
        // the whole length here, in mehd, in the same timescale.
        let p = b.body;
        while (p < b.end) {
          if (++count > MAX_BOXES) return null;
          const c = boxAt(fd, p, b.end);
          if (!c) return null;
          if (c.type === 'mehd') {
            const v = readAt(fd, c.body, Math.min(c.bodyLen, 12));
            if (v && v.length >= 8) {
              const wide = v[0] === 1 && v.length >= 12;
              const d = wide ? u64(v, 4) : v.readUInt32BE(4);
              if (!unknownDur(d, wide ? 1 : 0)) fragDur = d;
            }
          }
          p = c.end;
        }
      }
      pos = b.end;
    }
    if (!sawMvhd || !timescale) return null;
    const ticks = dur ?? fragDur;
    return { brand, durationSec: ticks == null ? null : Math.round((ticks / timescale) * 1000) / 1000 };
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------------- references */

/**
 * Every blob a state refers to: customEx[].media.hash and .poster.hash, and the same two of every
 * entry of workouts[].media (the photos and videos of a logged workout). Deliberately loose —
 * each field counts on its own as long as it is a well-formed hash, even when the rest of the ref
 * would not pass the client's normalizeMediaRef, and a workout's list counts past the client's
 * cap of six. This set decides what is KEPT, so erring towards more is the safe direction.
 * `active` is not walked: PUT /api/data drops it before the state is stored.
 * frontend/src/lib/media/media-refs.js has to agree with it; api/test/fixtures/media-refs.json pins
 * both to the same answers.
 */
export function referencedHashes(state) {
  const out = new Set();
  if (!state || typeof state !== 'object') return out;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const add = r => { if (r && typeof r === 'object' && typeof r.hash === 'string' && HASH_RE.test(r.hash)) out.add(r.hash); };
  const ref = m => { add(m); add(m.poster); };
  for (const c of Array.isArray(state.customEx) ? state.customEx : []) {
    if (isObj(c) && isObj(c.media)) ref(c.media);
  }
  for (const w of Array.isArray(state.workouts) ? state.workouts : []) {
    if (!isObj(w) || !Array.isArray(w.media)) continue;
    for (const m of w.media) if (isObj(m)) ref(m);
  }
  return out;
}

/* ---------------------------------------------------------------- the store */

const round1 = n => Math.round(n * 10) / 10;
