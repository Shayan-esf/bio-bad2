/* Weekly Diet & Nutrition Regimen Store
 * Manages per-user diet regimen plans stored in DATA_DIR/diet-<uid>.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';

export function dietFileFor(uid) {
  if (!uid) return null;
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `diet-${safeUid}.json`);
}

const DEFAULT_DIET_DOC = uid => ({
  version: 1,
  uid: String(uid || ''),
  activePlanId: null,
  plans: [],
  updatedAt: null
});

/**
 * Loads user's diet plan document from disk.
 */
export function loadDietStore(uid) {
  if (!uid) return null;
  const filePath = dietFileFor(uid);
  if (!filePath || !fs.existsSync(filePath)) {
    return DEFAULT_DIET_DOC(uid);
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      uid: String(uid),
      activePlanId: parsed.activePlanId || null,
      plans: Array.isArray(parsed.plans) ? parsed.plans : [],
      updatedAt: parsed.updatedAt || null
    };
  } catch (err) {
    console.error(`[diet-store] Error reading diet file for ${uid}:`, err.message);
    return DEFAULT_DIET_DOC(uid);
  }
}

/**
 * Persists the entire diet document for a user.
 */
export function saveDietStore(uid, doc) {
  if (!uid) throw new Error('uid required');
  const filePath = dietFileFor(uid);
  if (!filePath) throw new Error('invalid storage path');

  const payload = {
    version: 1,
    uid: String(uid),
    activePlanId: doc.activePlanId || null,
    plans: Array.isArray(doc.plans) ? doc.plans : [],
    updatedAt: new Date().toISOString()
  };

  atomicWrite(filePath, JSON.stringify(payload, null, 2));
  return payload;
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
