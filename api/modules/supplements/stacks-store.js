/* Public Supplement Stacks Store
 * Stores shared/public supplement stacks in DATA_DIR/supplement-stacks.json with durable atomic
 * writes, the same door as diet-templates. The list a fresh instance ships with is data and lives
 * in store/supplement-stack-seeds.js; this file is only the door to the JSON file.
 */

import fs from 'node:fs';
import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { DEFAULT_PUBLIC_SUPPLEMENT_STACKS } from '../../store/supplement-stack-seeds.js';
import { log } from '../../kernel/log.js';

const DATA = dataDir();

/* One file for the whole instance — DATA/supplement-stacks.json, and the file *is* the list. A read
   of a missing, unparseable or empty list is the shipped default list; a write is the caller's list,
   even when deleting the last stack emptied it. */
const stacks = createDocumentStore({
  dataDir: DATA,
  prefix: 'supplement-stacks',
  singleton: true,
  tag: 'supplement-stacks',
  log: 'error',
  shape: (value, uid, updatedAt) =>
    Array.isArray(value) && (value.length > 0 || updatedAt !== null) ? value : DEFAULT_PUBLIC_SUPPLEMENT_STACKS
});
const STACKS_FILE = stacks.fileFor(null);

export function loadSupplementStacks() {
  if (!fs.existsSync(STACKS_FILE)) {
    try {
      stacks.save(null, DEFAULT_PUBLIC_SUPPLEMENT_STACKS);
    } catch (e) {
      log.warn('[supplement-stacks] Could not seed default file:', e.message);
    }
    return DEFAULT_PUBLIC_SUPPLEMENT_STACKS;
  }
  return stacks.load(null);
}

export function saveSupplementStack(stack) {
  if (!stack || typeof stack !== 'object') {
    throw new Error('Valid supplement stack object required');
  }

  const list = loadSupplementStacks();
  const cleanId = stack.id ? String(stack.id).trim() : `stack_${Date.now()}`;
  const now = new Date().toISOString();

  const record = {
    ...stack,
    id: cleanId,
    name: stack.name ? String(stack.name).trim() : 'استک مکمل عمومی جدید',
    desc: stack.desc ? String(stack.desc).trim() : '',
    target: stack.target ? String(stack.target).trim() : '',
    published: stack.published !== false,
    updatedAt: now,
    createdAt: stack.createdAt || now,
    supplements: Array.isArray(stack.supplements)
      ? stack.supplements.map(s => ({
          name: String(s?.name || '').trim(),
          dosage: String(s?.dosage || '').trim(),
          timing: String(s?.timing || '').trim(),
          method: String(s?.method || '').trim(),
        })).filter(s => s.name)
      : []
  };

  const idx = list.findIndex(s => s.id === cleanId);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }

  stacks.save(null, list);
  return { ok: true, stack: record, stacks: list };
}

export function deleteSupplementStack(stackId) {
  if (!stackId) throw new Error('stackId required');
  const list = loadSupplementStacks();
  const filtered = list.filter(s => s.id !== String(stackId).trim());
  stacks.save(null, filtered);
  return { ok: true, stacks: filtered };
}