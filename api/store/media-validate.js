import fs from 'node:fs';
import { MediaError } from './media-config.js';
import { sniffMedia, mp4Info } from './media-sniff.js';

export const round1 = n => Math.round(n * 10) / 10;
export const contentType = req => String(req.headers?.['content-type'] || '').split(';')[0].trim().toLowerCase();

// The same sanitising as server.js stateFile(). An id that sanitises to nothing would name
// uploads/ itself, and removeUser() would then delete everybody's files.
export function safeProfileId(uid) {
  const s = String(uid ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!s) throw new Error('media: a profile id is required');
  return s;
}

export function ensurePrivateDir(p) {
  fs.mkdirSync(p, { recursive: true, mode: 0o700 });
  // mkdir's mode is filtered by the umask and does nothing for a directory that already
  // existed; the Coach runtime's uid must not be able to list anyone's files.
  try { fs.chmodSync(p, 0o700); } catch { /* a host filesystem that refuses chmod */ }
}

export function validateSniffedMedia({ tmp, got, declared, capOf, capMB, maxVideoSec }) {
  const sn = sniffMedia(got.head);
  if (!sn || sn.category !== declared.category) throw new MediaError(415, 'media-type');
  if (got.size > capOf(sn.kind)) throw new MediaError(413, 'media-too-large', { maxMB: capMB(sn.kind) });
  if (sn.ext === 'mp4' || sn.ext === 'mov') {
    const fd = fs.openSync(tmp, 'r');
    let info;
    try { info = mp4Info(fd, got.size); } finally { fs.closeSync(fd); }
    if (!info) throw new MediaError(415, 'media-invalid');
    // One second of slack: the client measures with the platform's player, which rounds.
    if (info.durationSec != null && info.durationSec > maxVideoSec + 1) {
      throw new MediaError(413, 'media-too-long', { maxSec: maxVideoSec });
    }
  }
  return sn;
}
