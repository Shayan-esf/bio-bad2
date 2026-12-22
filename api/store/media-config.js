/* Media types, instance limits, error codes, and MediaError class. */
import { runtimeEnv } from '../kernel/config.js';

export const HASH_RE = /^[0-9a-f]{64}$/;
export const MB = 1024 * 1024;          // every *_MB setting means MiB; the client uses the same unit
export const HOUR = 3600000;
export const DAY = 24 * HOUR;
export const HEAD_BYTES = 64;            // enough for every magic number below, the WebM DocType included
const MOOV_MAX = 8 * MB;          // a real moov for a 60 s clip is well under 1 MB
const MAX_BOXES = 10000;
export const MAX_INFLIGHT = 2;    // concurrent uploads per profile

/* The seven types that are ever stored. `category` is what the client may not lie about: a
   JPEG declared as a GIF is still a still image and is stored as the JPEG it is, but a video
   declared as an image would slip past the image cap, so that mismatch is refused. */
export const MEDIA_TYPES = {
  'image/jpeg': { kind: 'image', category: 'still', ext: 'jpg' },
  'image/png': { kind: 'image', category: 'still', ext: 'png' },
  'image/webp': { kind: 'image', category: 'still', ext: 'webp' },
  'image/gif': { kind: 'gif', category: 'still', ext: 'gif' },
  'video/mp4': { kind: 'video', category: 'video', ext: 'mp4' },
  'video/quicktime': { kind: 'video', category: 'video', ext: 'mov' },
  'video/webm': { kind: 'video', category: 'video', ext: 'webm' }
};
export const EXT_MIME = Object.fromEntries(Object.entries(MEDIA_TYPES).map(([mime, t]) => [t.ext, mime]));
export const FILE_RE = /^([0-9a-f]{64})\.(jpg|png|webp|gif|mp4|mov|webm)$/;

/* ---------------------------------------------------------------- limits */

const OFF = /^(0|false|no|off)$/i;
/** The instance's media settings, read from the environment (docs/SELF_HOSTING.md). Every MB
 *  value is MiB and may be fractional. A value that does not parse falls back to its default
 *  rather than to 0: a typo must not turn the quota off or refuse every upload. */
export function mediaLimits(env = runtimeEnv()) {
  const num = (key, def, min) => {
    const raw = env[key];
    if (raw == null || String(raw).trim() === '') return def;
    const n = Number(raw);
    return Number.isFinite(n) && n >= min ? n : def;
  };
  return {
    enabled: !OFF.test(String(env.MEDIA_UPLOADS || '').trim()),
    quotaMB: num('MEDIA_QUOTA_MB', 200, 0),              // 0 = no cap
    imageMB: num('MEDIA_IMAGE_MAX_MB', 2, 0.001),
    gifMB: num('MEDIA_GIF_MAX_MB', 8, 0.001),
    videoMB: num('MEDIA_VIDEO_MAX_MB', 40, 0.001),
    videoSec: num('MEDIA_VIDEO_MAX_SEC', 60, 1),
    gcGraceDays: num('MEDIA_GC_GRACE_DAYS', 14, 0),
    uploadsPerHour: Math.floor(num('MEDIA_UPLOADS_PER_HOUR', 600, 1)),
    minFreeMB: num('MEDIA_MIN_FREE_MB', 512, 0)          // 0 = no floor
  };
}
/** The block GET /api/config hands out. Public: the caps are not a secret, and the editor needs
 *  them before the first upload to refuse a file the server would refuse anyway. */
// `workouts: true`: this server keeps the files a logged workout's `media` names (its GC walks
// workouts[].media), so a signed-in client may offer attaching them. A server from before says
// nothing, and the client offers them on custom exercises only.
export const mediaConfig = l => ({ imageMB: l.imageMB, gifMB: l.gifMB, videoMB: l.videoMB, videoSec: l.videoSec, quotaMB: l.quotaMB, workouts: true });

/* ---------------------------------------------------------------- errors */

const MESSAGES = {
  'bad-request': 'bad request',
  'media-type': 'that file type is not accepted',
  'media-too-large': 'that file is too large',
  'media-quota': 'your space for photos and videos is full',
  'media-invalid': 'that video could not be read',
  'media-too-long': 'that video is too long',
  'media-missing': 'no such file',
  'hash-mismatch': 'the file does not match its name',
  'storage-full': 'the server is running out of disk space',
  busy: 'too many uploads at once, try again in a moment',
  locked: 'too many uploads, try again later',
  timeout: 'the upload stalled'
};
/** A refusal the client caused or can act on. The server's catch-all answers it as
 *  `{error, code, ...extra}` with its status and headers, and does not log it: a refused file
 *  is not a server error, and a stack trace per refusal would bury the real ones. */
export class MediaError extends Error {
  constructor(status, code, extra = {}, headers = undefined) {
    super(MESSAGES[code] || code);
    this.status = status;
    this.code = code;
    this.extra = extra;
    this.headers = headers;
  }
}
