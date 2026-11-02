/* Media: the per-profile upload store, the budgets in front of its routes, the sweep that
   drops files no state references any more, and the streaming answer for a stored file. Moved out
   of server.js unchanged. */
import { pipeline } from 'node:stream/promises';
import { MediaError, createMediaStore, mediaLimits } from '../../media.js';
import { createWindow } from '../../rate-limit.js';
import { runtimeEnv } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';

export function createMediaEngine({
  DATA, audit, db, fs, path,
  readState
}) {
  /* ---------- photos & videos of custom exercises (api/media.js) ---------- */
  // One photo, GIF or short video per custom exercise, stored per profile and named by its sha256.
  // The state only ever carries a small ref; the bytes arrive and leave through the routes below.
  // MEDIA_UPLOADS=0 takes the routes and the /api/config block away, but the store is created
  // either way: an admin deleting a profile must still remove files uploaded while it was on.
  const MEDIA_LIMITS = mediaLimits(runtimeEnv());
  const MEDIA_ON = MEDIA_LIMITS.enabled;
  const MEDIA = createMediaStore({ dir: path.join(DATA, 'uploads'), limits: MEDIA_LIMITS, readState });
  // Leftovers of uploads the previous process was receiving when it stopped.
  try { MEDIA.cleanTmp(); } catch (e) { log.error('media: boot cleanup failed', e.message); }
  // Per profile, not per address: every upload is signed in, and behind a proxy one address can be
  // a whole household. The hourly budget is generous (an import of a backup re-uploads everything
  // at once); the two-in-flight cap in media.js is what keeps one phone from holding many sockets.
  const MEDIA_BURST = createWindow({ max: MEDIA_LIMITS.uploadsPerHour, windowMs: 3600000 });
  // Deleting everything unreferenced is what "Reset everything" does; ten an hour is plenty.
  const MEDIA_SWEEPS = createWindow({ max: 10, windowMs: 3600000 });
  // Uid -> until when its throttle has already been recorded, so a client hammering a closed
  // window writes one audit line per window, not one per request.
  const mediaThrottleNoted = new Map();
  setInterval(() => {
    MEDIA_BURST.sweep(); MEDIA_SWEEPS.sweep();
    for (const [k, until] of mediaThrottleNoted) if (until < Date.now()) mediaThrottleNoted.delete(k);
  }, 600000).unref();
  function mediaThrottle(req, user, win) {
    const wait = win.take(user.id);
    if (!wait) return;
    if ((mediaThrottleNoted.get(user.id) || 0) < Date.now()) {
      mediaThrottleNoted.set(user.id, Date.now() + wait * 1000);
      audit(req, 'media.throttled', { ok: false, user, msg: win === MEDIA_SWEEPS ? 'sweep' : 'upload' });
    }
    throw new MediaError(429, 'locked', { retryAfter: wait }, { 'Retry-After': String(wait) });
  }
  // Removes files that no profile's readable state has referenced for MEDIA_GC_GRACE_DAYS. Only
  // profiles in db.json are swept, and only when their state parses (see media.js for why a
  // missing anything never means "delete"). First pass a few minutes after boot, so an instance
  // that is redeployed more often than hourly still gets one.
  function mediaSweepAll() {
    try {
      const r = MEDIA.sweepAll({ uids: db.users.map(u => u.id) });
      if (r.removed || r.tmp) log.log(`media: swept ${r.removed} unreferenced file(s), ${(r.freedBytes / 1048576).toFixed(1)} MB, ${r.tmp} stale upload(s)`);
    } catch (e) { log.error('media: sweep failed', e); }
  }
  if (MEDIA_ON) {
    setInterval(mediaSweepAll, 3600000).unref();
    setTimeout(mediaSweepAll, 5 * 60000).unref();
  }

  // A stored file, streamed. The headers are the point: the bytes were chosen by a user, so the
  // answer must never be something a browser would run. The Content-Type comes from the sniffed
  // extension (never text/* or SVG), nosniff stops a browser second-guessing it, the sandbox CSP
  // neuters it even if opened as a page, CORP keeps other sites from embedding it, and no-store
  // keeps a copy out of the HTTP cache — the app's own media store is the only client cache, and
  // an HTTP-cache copy would outlive the sign-out purge. No Range and no ETag: nothing asks.
  async function sendMediaFile(res, f, hash) {
    let fd;
    try { fd = fs.openSync(f.path, 'r'); }
    catch { throw new MediaError(404, 'media-missing'); }   // swept between the lookup and here
    const size = fs.fstatSync(fd).size;
    res.writeHead(200, {
      'Content-Type': f.mime,
      'Content-Length': String(size),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Disposition': `inline; filename="${hash}.${f.ext}"`,
      'X-Robots-Tag': 'noindex',
      // The paired phone reads the length before the body to refuse an oversized answer; it is
      // CORS-safelisted already, this only spells it out for older WebViews.
      'Access-Control-Expose-Headers': 'Content-Length'
    });
    try { await pipeline(fs.createReadStream(null, { fd }), res); }
    catch { res.destroy(); }   // the client went away mid-download; nothing left to answer
  }

  return {
    MEDIA, MEDIA_BURST, MEDIA_SWEEPS, MEDIA_LIMITS, MEDIA_ON,
    mediaSweepAll, mediaThrottle, sendMediaFile
  };
}
