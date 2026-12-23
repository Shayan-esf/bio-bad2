/* One per-user document file, written the same way by nine different stores.
 *
 * Every file here is `DATA_DIR/<prefix>-<uid>.json` (or one shared `<prefix>.json`) holding a small
 * JSON document that a route reads, patches and writes back. Membership, check-ins, diet, health,
 * vision telemetry and the Coach's own per-profile record all did that with their own four copies of
 * the same six lines — sanitize the uid, join the path, `existsSync`, `JSON.parse`, fall back to a
 * default, `atomicWrite` — and each copy drifted a little: one kept its own `renameSync`, one
 * stamped `updatedAt` in milliseconds and another in ISO text, one logged a broken file at `warn`
 * and one said nothing at all.
 *
 * What stays with the caller is the part that is actually the feature's: `shape` is that drift,
 * written down instead of smoothed over. It receives the parsed file (or `null` when there is none
 * or it will not parse), the uid, and the timestamp a save wants — and returns the document exactly
 * as this store has always kept it. Nothing here rewrites a stored shape, renames a field, or
 * changes the bytes on disk: a store that keeps an array, a millisecond `updatedAt`, or no timestamp
 * at all says so in its own `shape`, `indent` and `mode`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../durable.js';
import { log as sink } from '../kernel/log.js';

// The uid lands in a filename, so anything that is not a plain id character is dropped — the rule
// every one of these stores already used, kept in one place.
const UNSAFE_UID = /[^a-zA-Z0-9_-]/g;

export function createDocumentStore({
  dataDir,
  prefix,
  shape,
  dir = null,             // a subdirectory of dataDir, created on write (the Coach keeps DATA/coach/)
  singleton = false,      // one file for every profile: <prefix>.json, no uid in the name
  mode = undefined,       // 0o600 where the document holds a credential
  indent = 2,             // null writes compact, as the older stores did
  log = 'error',          // 'warn' or null: a corrupt file was never equally loud across the nine
  tag = prefix,           // the bracketed name in that line, which each store had its own of
  filename = null,        // optional custom basename(uid) for hashed filenames (e.g. Strava)
}) {
  if (!dataDir) throw new Error('createDocumentStore: dataDir required');
  // A store without a prefix names its file after the bare uid; only a directory of its own
  // keeps that from colliding with everything else in DATA (the Coach lives in DATA/coach/).
  if (prefix == null && !dir) throw new Error('createDocumentStore: a store with no prefix needs its own dir');
  if (typeof shape !== 'function') throw new Error('createDocumentStore: shape(value, uid, updatedAt) required');

  const folder = dir ? path.join(dataDir, dir) : dataDir;

  /** Where this document lives; null when a per-profile store is asked for no profile. */
  function fileFor(uid) {
    if (singleton) return path.join(folder, `${prefix}.json`);
    if (!uid) return null;
    if (typeof filename === 'function') return path.join(folder, filename(uid));
    const safe = String(uid).replace(UNSAFE_UID, '');
    return path.join(folder, prefix ? `${prefix}-${safe}.json` : `${safe}.json`);
  }

  /** The document as this store keeps it — the default when there is no readable file. */
  function load(uid = null) {
    const file = fileFor(uid);
    if (!file) return null;
    try {
      if (fs.existsSync(file)) return shape(JSON.parse(fs.readFileSync(file, 'utf8')), uid, null);
    } catch (err) {
      if (log) sink[log](`[${tag}] Error reading ${prefix} file for ${uid}:`, err.message);
    }
    return shape(null, uid, null);
  }

  /** `shape(value, uid, now)` of the caller's document, written durably; returns what was written. */
  function save(uid, value) {
    const file = fileFor(uid);
    if (!file) throw new Error(uid ? 'invalid storage path' : 'uid required');
    const doc = shape(value, uid, new Date().toISOString());
    if (dir) fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
    atomicWrite(file, JSON.stringify(doc, null, indent), mode);
    return doc;
  }

  /** Gone, if it was there. A missing file is success, and returns false. */
  function modifiedAt(uid) {
    const file = fileFor(uid);
    if (!file) return null;
    try { return fs.statSync(file).mtimeMs; } catch { return null; }
  }

  function remove(uid, { strict = false } = {}) {
    const file = fileFor(uid);
    if (!file) return false;
    try { fs.unlinkSync(file); return true; }
    catch (err) {
      if (strict && err.code !== 'ENOENT') throw err;
      if (err.code !== 'ENOENT' && log) sink[log](`[${tag}] Error removing ${prefix} file for ${uid}:`, err.message);
      return false;
    }
  }

  /** What this store's document looks like when there is nothing on disk. Several of the nine
   *  had a named `DEFAULT_…_DOC` for exactly this, and a couple hand out it to a caller with no
   *  uid instead of the `null` `load` returns — so the shape stays reachable from outside. */
  function empty(uid = null) {
    return shape(null, uid, null);
  }

  /** Whether a readable or existing file is already on disk for this document. */
  function exists(uid = null) {
    const file = fileFor(uid);
    return !!file && fs.existsSync(file);
  }

  /** IDs of all matching documents on disk (prefix-less directory stores or prefixed stores). */
  function listIds() {
    try {
      const files = fs.readdirSync(folder);
      if (!prefix) {
        return files.filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
      }
      const head = `${prefix}-`;
      return files.filter(f => f.startsWith(head) && f.endsWith('.json')).map(f => f.slice(head.length, -5));
    } catch {
      return [];
    }
  }

  return { fileFor, modifiedAt, exists, listIds, load, save, remove, empty, folder };
}
