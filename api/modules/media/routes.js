/* Media: reading a stored file by hash, writing one, the missing list and the sweep, plus exercise media files.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function mediaApiRoutes({
  EXERCISE_MEDIA_DIR, HASH_RE, MEDIA, MEDIA_BURST, MEDIA_SWEEPS,
  MediaError, antiCrawl, audit, fs, json, mediaThrottle,
  path, readBody, readSession, sendMediaFile
}) {
  return {
    // The raw bytes of one file, named by the sha256 the client computed. media.js checks the
    // hash, the magic bytes, the caps, the quota and the free disk; this route only adds the
    // session and the hourly budget.
    'PUT /api/media/{hash}': async (req, res) => {
      const user = readSession(req);
      if (!user) { MEDIA.discard(req); return json(res, 401, { error: 'not signed in' }); }
      try { mediaThrottle(req, user, MEDIA_BURST); } catch (e) { MEDIA.discard(req); throw e; }
      req.allowSlowBody?.();   // a signed-in upload within its budget may take the half hour
      const r = await MEDIA.receive(user.id, req.mediaHash, req);
      json(res, r.status, r.body);
    },
    'GET /api/media/{hash}': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      // Only ever the caller's own folder: another profile's file is exactly as missing as one
      // that was never uploaded.
      const f = MEDIA.file(user.id, req.mediaHash);
      if (!f) throw new MediaError(404, 'media-missing');
      await sendMediaFile(res, f, req.mediaHash);
    },
    // Which of these the server does not have, so a device uploads only those. Answered from the
    // in-memory list of the caller's own folder.
    'POST /api/media/missing': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      const hashes = body.hashes;
      if (!Array.isArray(hashes) || hashes.length > 1000 || !hashes.every(h => typeof h === 'string' && HASH_RE.test(h))) {
        throw new MediaError(400, 'bad-request', { error: 'hashes must be a list of at most 1000 lowercase sha256 hex strings' });
      }
      json(res, 200, MEDIA.missing(user.id, hashes));
    },
    // "Reset everything": every file the caller's current state does not reference goes now,
    // without the grace. A state that cannot be read removes nothing.
    'POST /api/media/sweep': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      await readBody(req);
      mediaThrottle(req, user, MEDIA_SWEEPS);
      const r = MEDIA.sweep(user.id, { graceMs: 0 });
      audit(req, 'media.sweep', { user, msg: `${r.removed} file(s), ${(r.freedBytes / 1048576).toFixed(1)} MB${r.skipped ? ', state unreadable' : ''}` });
      json(res, 200, { removed: r.removed, freedBytes: r.freedBytes, usage: MEDIA.usage(user.id) });
    },

    'GET /api/exercise-media/{file}': async (req, res) => {
      const filename = path.basename(req.mediaFile || '');
      if (!filename || filename === '.' || filename === '..') {
        return json(res, 400, { error: 'نام فایل نامعتبر است' });
      }
      if (antiCrawl?.checkMediaAccess && !antiCrawl.checkMediaAccess(filename, req, res)) return;
      const filePath = path.join(EXERCISE_MEDIA_DIR, filename);
      if (!fs.existsSync(filePath)) {
        return json(res, 404, { error: 'فایل یافت نشد' });
      }
      const stat = fs.statSync(filePath);
      const totalSize = stat.size;
      const ext = path.extname(filename).toLowerCase();
      const mimeMap = {
        '.mp4': 'video/mp4',
        '.webm': 'video/webm',
        '.webp': 'image/webp',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.pdf': 'application/pdf',
      };
      const mime = mimeMap[ext] || 'application/octet-stream';
      const allowOrigin = antiCrawl?.mediaOrigin ? antiCrawl.mediaOrigin(req) : '';
      const baseHeaders = {
        'Content-Type': mime,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
        'Vary': 'Origin',
        ...(allowOrigin ? { 'Access-Control-Allow-Origin': allowOrigin } : {}),
      };
      const range = req.headers.range;
      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
        if (isNaN(start) || start >= totalSize || (parts[1] && isNaN(end)) || start > end) {
          res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
          return res.end();
        }
        const chunkSize = (end - start) + 1;
        res.writeHead(206, {
          ...baseHeaders,
          'Content-Range': `bytes ${start}-${end}/${totalSize}`,
          'Content-Length': chunkSize,
        });
        const stream = fs.createReadStream(filePath, { start, end });
        stream.pipe(res);
      } else {
        res.writeHead(200, {
          ...baseHeaders,
          'Content-Length': totalSize,
        });
        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
      }
    },
  };
}
