/* Gym Membership & Club Pass Store
 * Manages per-user gym membership pass stored in DATA_DIR/membership-<uid>.json.
 */

import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';

const DATA = dataDir();

/* The file holds the envelope; the caller hands over the pass inside it. So `shape` reads
   `value.membership`, which is the parsed document on a load and a bare `{ membership }` on a
   save — and takes the timestamp from the save, from the file on a load. */
const store = createDocumentStore({
  dataDir: DATA,
  prefix: 'membership',
  tag: 'membership-store',
  shape: (value, uid, updatedAt) => ({
    version: 1,
    uid: String(uid || ''),
    membership: value?.membership || null,
    updatedAt: updatedAt || value?.updatedAt || null
  })
});

export const membershipFileFor = store.fileFor;

/**
 * Loads user's gym membership document from disk.
 */
export function loadMembershipStore(uid) {
  return store.load(uid);
}

/**
 * Persists the membership document for a user.
 */
export function saveMembershipStore(uid, membership) {
  return store.save(uid, { membership: membership || null });
}

/**
 * Deletes / clears user's gym membership pass.
 */
export function deleteMembershipStore(uid) {
  return saveMembershipStore(uid, null);
}
