/* Gym Membership & Club Pass Store
 * Manages per-user gym membership pass stored in DATA_DIR/membership-<uid>.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';

export function membershipFileFor(uid) {
  if (!uid) return null;
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `membership-${safeUid}.json`);
}

/**
 * Loads user's gym membership document from disk.
 */
export function loadMembershipStore(uid) {
  if (!uid) return null;
  const filePath = membershipFileFor(uid);
  if (!filePath || !fs.existsSync(filePath)) {
    return {
      version: 1,
      uid: String(uid),
      membership: null,
      updatedAt: null
    };
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      uid: String(uid),
      membership: parsed.membership || null,
      updatedAt: parsed.updatedAt || null
    };
  } catch (err) {
    console.error(`[membership-store] Error reading membership file for ${uid}:`, err.message);
    return {
      version: 1,
      uid: String(uid),
      membership: null,
      updatedAt: null
    };
  }
}

/**
 * Persists the membership document for a user.
 */
export function saveMembershipStore(uid, membership) {
  if (!uid) throw new Error('uid required');
  const filePath = membershipFileFor(uid);
  if (!filePath) throw new Error('invalid storage path');

  const payload = {
    version: 1,
    uid: String(uid),
    membership: membership || null,
    updatedAt: new Date().toISOString()
  };

  atomicWrite(filePath, JSON.stringify(payload, null, 2));
  return payload;
}

/**
 * Deletes / clears user's gym membership pass.
 */
export function deleteMembershipStore(uid) {
  if (!uid) throw new Error('uid required');
  return saveMembershipStore(uid, null);
}
