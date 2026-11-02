/* Weekly Diet & Nutrition Regimen Store
 * Manages per-user diet regimen plans stored in DATA_DIR/diet-<uid>.json.
 */

import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';

const DATA = dataDir();

const store = createDocumentStore({
  dataDir: DATA,
  prefix: 'diet',
  tag: 'diet-store',
  shape: (value, uid, updatedAt) => ({
    version: 1,
    uid: String(uid || ''),
    activePlanId: value?.activePlanId || null,
    plans: Array.isArray(value?.plans) ? value.plans : [],
    updatedAt: updatedAt || value?.updatedAt || null
  })
});

export const dietFileFor = store.fileFor;

/**
 * Loads user's diet plan document from disk.
 * A caller with no uid gets the empty document, as before — this store never answered `null`.
 */
export function loadDietStore(uid) {
  return store.load(uid) ?? store.empty(uid);
}

/**
 * Persists the entire diet document for a user.
 */
export function saveDietStore(uid, doc) {
  return store.save(uid, doc);
}

/**
 * Upserts a single diet plan into user's plans array.
 */
export function saveDietPlan(uid, plan) {
  if (!uid || !plan) throw new Error('uid and plan required');
  const doc = loadDietStore(uid);

  const cleanPlan = {
    ...plan,
    id: plan.id || `plan_${Date.now()}`,
    updatedAt: plan.updatedAt || new Date().toISOString().split('T')[0]
  };

  const existingIdx = doc.plans.findIndex(p => p.id === cleanPlan.id);
  if (existingIdx >= 0) {
    doc.plans[existingIdx] = cleanPlan;
  } else {
    doc.plans.push(cleanPlan);
  }

  if (!doc.activePlanId || doc.plans.length === 1) {
    doc.activePlanId = cleanPlan.id;
  }

  const saved = saveDietStore(uid, doc);
  return {
    ok: true,
    activePlanId: saved.activePlanId,
    plans: saved.plans,
    plan: cleanPlan
  };
}

/**
 * Deletes a plan by id.
 */
export function deleteDietPlan(uid, planId) {
  if (!uid) throw new Error('uid required');
  const doc = loadDietStore(uid);

  if (planId) {
    doc.plans = doc.plans.filter(p => p.id !== planId);
    if (doc.activePlanId === planId) {
      doc.activePlanId = doc.plans.length ? doc.plans[0].id : null;
    }
  } else {
    // If no planId specified, clear all
    doc.plans = [];
    doc.activePlanId = null;
  }

  const saved = saveDietStore(uid, doc);
  return {
    ok: true,
    activePlanId: saved.activePlanId,
    plans: saved.plans
  };
}
