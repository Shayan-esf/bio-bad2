/* System General Diet Templates Store
 * Stores shared/public diet templates in DATA_DIR/diet-templates.json with durable atomic writes.
 * The list a fresh instance ships with is data and lives in store/diet-template-seeds.js; this
 * file is only the door to DATA_DIR/diet-templates.json.
 */

import fs from 'node:fs';
import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { DEFAULT_SYSTEM_DIET_TEMPLATES } from '../../store/diet-template-seeds.js';
import { log } from '../../kernel/log.js';

const DATA = dataDir();

/* One file for the whole instance — DATA/diet-templates.json, and the file *is* the list. A read of
   a missing, unparseable or empty list is the shipped default list; a write is the caller's list,
   even when deleting the last template emptied it (the old store had no default on the way out, and
   a saved empty array is what stays on disk). */
const templates = createDocumentStore({
  dataDir: DATA,
  prefix: 'diet-templates',
  singleton: true,
  tag: 'diet-templates',
  log: 'error',
  shape: (value, uid, updatedAt) =>
    Array.isArray(value) && (value.length > 0 || updatedAt !== null) ? value : DEFAULT_SYSTEM_DIET_TEMPLATES
});
const TEMPLATES_FILE = templates.fileFor(null);

export function loadDietTemplates() {
  if (!fs.existsSync(TEMPLATES_FILE)) {
    try {
      templates.save(null, DEFAULT_SYSTEM_DIET_TEMPLATES);
    } catch (e) {
      log.warn('[diet-templates] Could not seed default file:', e.message);
    }
    return DEFAULT_SYSTEM_DIET_TEMPLATES;
  }
  return templates.load(null);
}

export function saveDietTemplate(tmpl) {
  if (!tmpl || typeof tmpl !== 'object') {
    throw new Error('Valid diet template object required');
  }

  const list = loadDietTemplates();
  const cleanId = tmpl.id ? String(tmpl.id).trim() : `tmpl_${Date.now()}`;
  const now = new Date().toISOString();

  const record = {
    ...tmpl,
    id: cleanId,
    title: tmpl.title ? String(tmpl.title).trim() : 'رژیم عمومی جدید',
    published: tmpl.published !== false,
    updatedAt: now,
    createdAt: tmpl.createdAt || now,
    meals: Array.isArray(tmpl.meals) ? tmpl.meals : []
  };

  const idx = list.findIndex(t => t.id === cleanId);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }

  templates.save(null, list);
  return { ok: true, template: record, templates: list };
}

export function deleteDietTemplate(tmplId) {
  if (!tmplId) throw new Error('tmplId required');
  const list = loadDietTemplates();
  const filtered = list.filter(t => t.id !== String(tmplId).trim());
  templates.save(null, filtered);
  return { ok: true, templates: filtered };
}
