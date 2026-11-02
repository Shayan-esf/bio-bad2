/* Sync: what the document-merging routes share -- how many write ids a document keeps, when a
   profile last pulled, and the safe reading of a stored list. Moved out of server.js unchanged. */

import { log } from '../../kernel/log.js';

export function createSyncHelpers({
  saveDb
}) {
  // How many earlier write ids a document keeps (`_wids`, see PUT /api/data): a device that last
  // synced more writes ago than this merges on its next pull instead of taking the server's copy.
  const WID_KEEP = 50;

  // When a profile last fetched its document (GET /api/data). The document's own `_ts` moves only
  // on a push, so a device that only ever read — a second phone, a profile that trains elsewhere
  // and just looks — showed "last sync never" in the admin dashboard (QA 1.3.9). Kept on the user
  // record and written at most every ten minutes per profile, since every foreground return pulls.
  const PULL_NOTE_MS = 10 * 60 * 1000;
  function notePull(user, now = Date.now()) {
    if (user.lastPull && now - user.lastPull < PULL_NOTE_MS) return;
    user.lastPull = now;
    try { saveDb(); } catch (e) { log.error('db save failed', e.message); }
  }
  // The later of the last push and the last pull.
  const lastSyncOf = (u, S) => Math.max(S?._ts || 0, u?.lastPull || 0) || null;
  // An entry is an object a reader can dereference, and `records` is every entry of a stored
  // list. PUT /api/data drops the rest on the way in — a null workout, a routine that is a
  // number — and refuses a list that is not an array at all, but a file written before it did
  // answers to nobody, and the readers below walk those lists (`r.id`, `w.d`, `.slice()`). One
  // throw inside an admin route is a 500 for that whole profile: the drill-down never leaves
  // "Loading…", the Disable button lives inside it, and the account an operator opened the
  // dashboard to stop is exactly the one they then cannot. Answering with the entries that are
  // there is the honest reading of such a file — what was dropped carried nothing to show.
  const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const records = v => (Array.isArray(v) ? v.filter(record) : []);

  return {
    WID_KEEP, notePull, lastSyncOf, record, records
  };
}
