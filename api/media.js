/* Photos, GIFs and videos of a person's own exercises: the server half.
 *
 * A custom exercise in the state carries a MediaRef (sha256, kind, mime, size, dimensions, a
 * poster ref) and never the bytes. The bytes live here, per profile and named by their hash:
 *
 *   DATA_DIR/uploads/<uid>/<sha256>.<ext>     0700 directories, 0600 files
 *   DATA_DIR/uploads/<uid>/.gc.json           { hash: unreferencedSinceMs }
 *   DATA_DIR/uploads/<uid>/.tmp/<random>      uploads in flight; never outlive their request
 *
 * What this module promises, and why each promise is shaped the way it is:
 *
 * - It never decodes media. The only bytes it interprets are the first 64 (magic numbers) and,
 *   for MP4/MOV, the box headers down to mvhd. No image library means no decompression bomb,
 *   no codec parser and no dependency; the metadata scrub and re-encode happen on the device
 *   that picked the file.
 * - It never buffers an upload. The production API runs with a 128 MB memory limit and a video
 *   may be 40 MB, so bytes go from the socket through a hash to a temp file and nowhere else.
 * - It never deletes because something is missing. A state file that cannot be read, a user
 *   that is not in db.json (a db.json that failed to parse boots with no users at all) and an
 *   unreadable .gc.json all mean "keep everything". Blobs only go when the profile's own
 *   readable state has not referenced them for the whole grace period, or when the profile
 *   itself is deleted. Devices that still hold a blob the server dropped upload it again.
 * - The directory is the access check. Nothing here takes a uid from a request; every lookup
 *   is in the caller's own folder, so there is no way to learn whether someone else has a file.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { syncDir, syncFile } from './durable.js';
import { runtimeEnv } from './kernel/config.js';

import { HASH_RE, MAX_INFLIGHT, MEDIA_TYPES, EXT_MIME, FILE_RE, MB, HOUR, DAY, HEAD_BYTES, mediaLimits, mediaConfig, MediaError } from './store/media-config.js';
import { sniffMedia, mp4Info, referencedHashes } from './store/media-sniff.js';
import { contentLength, drain, streamToFile } from './store/media-stream.js';
import { round1, contentType, safeProfileId as safe, ensurePrivateDir as ensureDir, validateSniffedMedia } from './store/media-validate.js';

export { HASH_RE, MAX_INFLIGHT, MEDIA_TYPES, mediaLimits, mediaConfig, MediaError, sniffMedia, mp4Info, referencedHashes };

/**
 * The per-instance media store. `dir` is DATA_DIR/uploads. `readState(uid)` returns the
 * profile's stored state, or null when there is none or it does not parse — the store sweeps
 * nobody it gets null for. `now` is injectable so the tests can walk the clock.
 */
export function createMediaStore({ dir, limits, now = Date.now, readState = () => null, idleMs = 60000, log = console } = {}) {
  const L = { ...mediaLimits({}), ...(limits || {}) };
  const quotaBytes = L.quotaMB > 0 ? Math.round(L.quotaMB * MB) : 0;
  const capMB = kind => (kind === 'video' ? L.videoMB : kind === 'gif' ? L.gifMB : L.imageMB);
  const capOf = kind => Math.round(capMB(kind) * MB);
  const maxCap = Math.max(capOf('image'), capOf('gif'), capOf('video'));
  const users = new Map();          // safe uid -> { dir, bytes, count, reserved, inflight, hashes }
  const orphansLogged = new Set();

  // Built once per profile from one readdir, then kept current by every write and delete, so
  // a state push never lists a directory.
  function entry(uid) {
    const id = safe(uid);
    let e = users.get(id);
    if (e) return e;
    e = { id, dir: path.join(dir, id), bytes: 0, count: 0, reserved: 0, inflight: 0, hashes: new Map() };
    let names = [];
    try { names = fs.readdirSync(e.dir, { withFileTypes: true }); } catch { /* nothing uploaded yet */ }
    for (const d of names) {
      const m = FILE_RE.exec(d.name);
      if (!m || !d.isFile() || e.hashes.has(m[1])) continue;
      try {
        const size = fs.statSync(path.join(e.dir, d.name)).size;
        // An empty file is what a reset right after an upload can leave behind: not a file this
        // profile has. Left out, it is reported missing and the next upload replaces it.
        if (!size) continue;
        e.hashes.set(m[1], { ext: m[2], size });
        e.bytes += size;
        e.count++;
      } catch { /* went away between readdir and stat */ }
    }
    users.set(id, e);
    return e;
  }
  // The cache entry of `hash` when its file is whole: on disk, not empty, the size the cache
  // knows and, given one, the size an upload of the same bytes has. null otherwise.
  function intact(e, hash, size) {
    const f = e.hashes.get(hash);
    if (!f) return null;
    let st;
    try { st = fs.statSync(path.join(e.dir, `${hash}.${f.ext}`)); } catch { return null; }
    if (!st.size || st.size !== f.size || (size != null && size !== f.size)) return null;
    return f;
  }
  function forget(e, hash) {
    const f = e.hashes.get(hash);
    if (!f) return;
    e.hashes.delete(hash);
    e.bytes -= f.size;
    e.count--;
  }
  const usageOf = e => ({ bytes: e.bytes, count: e.count, quotaBytes });

  /* .gc.json: when each stored hash was last seen leaving the state. Read fresh every time (it
     is a few hundred bytes), so what is on disk is the only truth. Unreadable = no marks: the
     grace starts over, which can only ever keep a file longer. */
  const gcFile = e => path.join(e.dir, '.gc.json');
  function readMarks(e) {
    try {
      const raw = JSON.parse(fs.readFileSync(gcFile(e), 'utf8'));
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      const out = {};
      for (const [h, t] of Object.entries(raw)) if (HASH_RE.test(h) && Number.isFinite(t)) out[h] = t;
      return out;
    } catch { return {}; }
  }
  function writeMarks(e, marks) {
    const f = gcFile(e), tmp = f + '.tmp';
    try {
      const fd = fs.openSync(tmp, 'w', 0o600);
      try { fs.writeFileSync(fd, JSON.stringify(marks)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      fs.renameSync(tmp, f);
      syncDir(path.dirname(f));
    } catch (err) {
      try { fs.unlinkSync(tmp); } catch { /* never written */ }
      throw err;
    }
  }
  // Brings the marks in line with `refs`: a referenced hash loses its mark, an unreferenced one
  // without a mark gets `t`, marks for files that are gone are dropped. Returns whether anything
  // changed.
  function reconcile(e, refs, marks, t) {
    let changed = false;
    for (const h of e.hashes.keys()) {
      if (refs.has(h)) { if (h in marks) { delete marks[h]; changed = true; } }
      else if (!(h in marks)) { marks[h] = t; changed = true; }
    }
    for (const h of Object.keys(marks)) if (!e.hashes.has(h)) { delete marks[h]; changed = true; }
    return changed;
  }
  function stateOf(uid) {
    let S = null;
    try { S = readState(uid); } catch { S = null; }
    return S && typeof S === 'object' && !Array.isArray(S) ? S : null;
  }

  function noteState(uid, state) {
    const id = safe(uid);
    // Nothing to do for a profile that never uploaded — and that is the common case, so it
    // costs one stat per profile per process, not a readdir per push.
    if (!users.has(id) && !fs.existsSync(path.join(dir, id))) return false;
    const e = entry(uid);
    if (!e.hashes.size) return false;
    const marks = readMarks(e);
    const changed = reconcile(e, referencedHashes(state), marks, now());
    if (changed) writeMarks(e, marks);
    return changed;
  }

  function sweep(uid, { graceMs = L.gcGraceDays * DAY } = {}) {
    const e = entry(uid);
    const res = { removed: 0, freedBytes: 0, skipped: false };
    if (!e.hashes.size) return res;
    const S = stateOf(uid);
    if (!S) { res.skipped = true; return res; }   // never infer anything from a missing state
    const refs = referencedHashes(S);
    const marks = readMarks(e);
    const t = now();
    let changed = reconcile(e, refs, marks, t);
    for (const [h, f] of [...e.hashes]) {
      if (refs.has(h)) continue;
      if (graceMs > 0 && !(t - marks[h] >= graceMs)) continue;
      try { fs.unlinkSync(path.join(e.dir, `${h}.${f.ext}`)); }
      catch (err) { if (err.code !== 'ENOENT') { log.error('media: could not delete', e.id, h, err.message); continue; } }
      forget(e, h);
      delete marks[h];
      changed = true;
      res.removed++;
      res.freedBytes += f.size;
    }
    if (changed) {
      try { writeMarks(e, marks); } catch (err) { log.error('media: could not write .gc.json for', e.id, err.message); }
    }
    return res;
  }

  // Temp files of uploads that died with the process, or that a crash between write and rename
  // left behind. `olderThan` 0 = all of them (boot, when nothing can be in flight).
  function cleanTmpOf(userDir, olderThan) {
    const t = now();
    const tmpDir = path.join(userDir, '.tmp');
    let names = [];
    try { names = fs.readdirSync(tmpDir); } catch { /* none */ }
    let n = 0;
    for (const name of names) {
      const p = path.join(tmpDir, name);
      try {
        if (olderThan > 0 && t - fs.statSync(p).mtimeMs < olderThan) continue;
        fs.rmSync(p, { recursive: true, force: true });
        n++;
      } catch { /* gone already */ }
    }
    try {
      const g = path.join(userDir, '.gc.json.tmp');
      if (olderThan === 0 || t - fs.statSync(g).mtimeMs >= olderThan) fs.unlinkSync(g);
    } catch { /* none */ }
    return n;
  }
  const userDirs = () => {
    try { return fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.')).map(d => d.name); }
    catch { return []; }
  };

  function markIfUnreferenced(uid, e, hash) {
    const S = stateOf(uid);
    if (S && referencedHashes(S).has(hash)) return;
    const marks = readMarks(e);
    marks[hash] = now();
    writeMarks(e, marks);
  }
  // A device just vouched for a file the server already has. If it was on its way out, the
  // grace starts over: the state push that references it is usually a second behind.
  function touch(e, hash) {
    try {
      const marks = readMarks(e);
      if (!(hash in marks)) return;
      marks[hash] = now();
      writeMarks(e, marks);
    } catch (err) { log.error('media: could not write .gc.json for', e.id, err.message); }
  }
  function freeBytes(p) {
    try { const s = fs.statfsSync(p); return Number(s.bavail) * Number(s.bsize); }
    catch { return null; }    // a filesystem that cannot say: no floor rather than no uploads
  }
  const existed = (hash, f) => ({ status: 200, body: { ok: true, hash, mime: EXT_MIME[f.ext], size: f.size, existed: true } });

  async function receive(uid, hash, req) {
    if (!HASH_RE.test(String(hash))) { drain(req, maxCap); throw new MediaError(400, 'bad-request'); }
    const e = entry(uid);
    if (e.inflight >= MAX_INFLIGHT) {
      drain(req, 2 * maxCap);
      throw new MediaError(429, 'busy', { retryAfter: 5 }, { 'Retry-After': '5' });
    }
    e.inflight++;
    let reserved = 0, tmp = null, cap = maxCap;
    try {
      const declared = MEDIA_TYPES[contentType(req)];
      if (!declared) throw new MediaError(415, 'media-type');
      cap = capOf(declared.kind);
      const len = contentLength(req);
      if (len != null && len > cap) {
        // Drained like a refusal before receive() (discard): up to twice the LARGEST cap. Twice
        // this kind's cap would cut a photo of 5 MB off at 4 MB with a reset, and a client that
        // hits the reset before the answer reads a network error and tries again forever.
        cap = maxCap;
        throw new MediaError(413, 'media-too-large', { maxMB: capMB(declared.kind) });
      }
      // A file this profile already has is taken as it is, unless it is not whole: its size on
      // disk differs from what the cache knows or from what this upload declares (a reset right
      // after an upload, a damaged restore). Then these bytes, checked against the hash below,
      // replace it, instead of the damaged file being vouched for forever.
      const have = intact(e, hash, len);
      if (have) { drain(req, 2 * cap); touch(e, hash); return existed(hash, have); }

      // Reserved before a byte is read, so two uploads at once cannot both fit into the space
      // that is only left for one.
      const need = len ?? cap;
      if (quotaBytes && e.bytes + e.reserved + need > quotaBytes) {
        // Space the person already let go of may still be sitting out its grace period; under
        // pressure it gets an hour instead of two weeks.
        try { sweep(uid, { graceMs: HOUR }); } catch (err) { log.error('media: quota sweep failed for', e.id, err.message); }
        if (e.bytes + e.reserved + need > quotaBytes) {
          throw new MediaError(413, 'media-quota', { usedMB: round1(e.bytes / MB), quotaMB: L.quotaMB });
        }
      }
      e.reserved += need;
      reserved = need;

      ensureDir(dir);
      ensureDir(e.dir);
      ensureDir(path.join(e.dir, '.tmp'));
      if (L.minFreeMB > 0) {
        const free = freeBytes(e.dir);
        if (free != null && free - need < L.minFreeMB * MB) throw new MediaError(507, 'storage-full');
      }

      tmp = path.join(e.dir, '.tmp', crypto.randomBytes(12).toString('hex'));
      const got = await streamToFile(req, tmp, { max: cap, maxMB: capMB(declared.kind), idleMs });

      if (got.sha !== hash) throw new MediaError(400, 'hash-mismatch');
      const sn = validateSniffedMedia({ tmp, got, declared, capOf, capMB, maxVideoSec: L.videoSec });

      // The same bytes from another device may have landed while these were streaming. The
      // rename and the cache update below are synchronous, so this check cannot be overtaken.
      const now2 = intact(e, hash, got.size);
      if (now2) { touch(e, hash); return existed(hash, now2); }
      // The bytes are on disk before the name is, and the name before the answer (durable.js).
      syncFile(tmp);
      const damaged = e.hashes.get(hash);
      if (damaged) {
        if (damaged.ext !== sn.ext) { try { fs.unlinkSync(path.join(e.dir, `${hash}.${damaged.ext}`)); } catch { /* gone */ } }
        forget(e, hash);
      }
      fs.renameSync(tmp, path.join(e.dir, `${hash}.${sn.ext}`));
      tmp = null;
      syncDir(e.dir);
      e.hashes.set(hash, { ext: sn.ext, size: got.size });
      e.bytes += got.size;
      e.count++;
      // Unreferenced until the state push that names it arrives; the mark is what lets the
      // grace protect it until then, and what lets it go if that push never comes.
      try { markIfUnreferenced(uid, e, hash); } catch (err) { log.error('media: could not mark', e.id, hash, err.message); }
      return { status: 201, body: { ok: true, hash, mime: sn.mime, size: got.size, existed: false } };
    } catch (err) {
      // Whatever went wrong on this side — a refusal, or the disk — the rest of the body is
      // still on its way, and a request left paused would hold the connection until the
      // request timeout. A client that hung up has nothing left to drain.
      if (!err?.clientGone) drain(req, 2 * cap);
      throw err;
    } finally {
      if (tmp) { try { fs.unlinkSync(tmp); } catch { /* never created, or already gone */ } }
      e.reserved -= reserved;
      e.inflight--;
    }
  }

  return {
    limits: L,
    /** For a refusal decided before receive() (no session, the hourly budget): takes at most
     *  twice the largest cap off the wire so the answer arrives, then closes the socket, instead
     *  of leaving node to read an unbounded body to its end. */
    discard: req => drain(req, 2 * maxCap),
    usage: uid => usageOf(entry(uid)),
    has: (uid, hash) => entry(uid).hashes.has(hash),
    /** { path, ext, mime, size } of a stored file, or null. Checks the disk, so a file that
     *  vanished from under the cache is forgotten rather than answered with a 500. */
    file(uid, hash) {
      const e = entry(uid);
      const f = e.hashes.get(hash);
      if (!f) return null;
      const p = path.join(e.dir, `${hash}.${f.ext}`);
      let st;
      try { st = fs.statSync(p); } catch { forget(e, hash); return null; }
      if (!st.isFile()) return null;
      if (!st.size) { forget(e, hash); return null; }   // not whole: missing, for a device to send again
      if (st.size !== f.size) { e.bytes += st.size - f.size; f.size = st.size; }
      return { path: p, ext: f.ext, mime: EXT_MIME[f.ext], size: st.size };
    },
    receive,
    missing(uid, hashes) {
      const e = entry(uid);
      // A file that is not whole (intact) counts as missing: the device that has it sends it again.
      return { missing: [...new Set(hashes)].filter(h => !intact(e, h)), usage: usageOf(e) };
    },
    noteState,
    sweep,
    /** The hourly pass. Only profiles in `uids` are swept, and only when their state reads;
     *  a folder that belongs to nobody in db.json is left alone and said so, once per process —
     *  only an admin deleting the profile removes a folder. */
    sweepAll({ uids = [], graceMs } = {}) {
      const known = new Map();
      for (const u of uids) { try { known.set(safe(u), u); } catch { /* unusable id */ } }
      const out = { swept: 0, removed: 0, freedBytes: 0, skipped: 0, orphans: 0, tmp: 0 };
      for (const name of userDirs()) {
        out.tmp += cleanTmpOf(path.join(dir, name), HOUR);
        const uid = known.get(name);
        if (uid === undefined) {
          out.orphans++;
          if (!orphansLogged.has(name)) {
            orphansLogged.add(name);
            log.warn(`media: uploads/${name} belongs to no profile in db.json — left alone`);
          }
          continue;
        }
        try {
          const r = sweep(uid, graceMs === undefined ? {} : { graceMs });
          if (r.skipped) out.skipped++; else out.swept++;
          out.removed += r.removed;
          out.freedBytes += r.freedBytes;
        } catch (err) { log.error('media: sweep failed for', name, err.message); }
      }
      return out;
    },
    /** Admin delete: the profile's whole folder. */
    removeUser(uid) {
      const id = safe(uid);
      users.delete(id);
      fs.rmSync(path.join(dir, id), { recursive: true, force: true });
    },
    /** Boot: nothing is in flight yet, so every temp file is a leftover. */
    cleanTmp() {
      let n = 0;
      for (const name of userDirs()) n += cleanTmpOf(path.join(dir, name), 0);
      return n;
    }
  };
}

