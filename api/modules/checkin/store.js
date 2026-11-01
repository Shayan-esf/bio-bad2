/* Weekly Check-in Store
 * Manages per-user weekly check-ins stored in DATA_DIR/checkins-<uid>.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';

export function checkinFileFor(uid) {
  if (!uid) return null;
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `checkins-${safeUid}.json`);
}

const DEFAULT_CHECKIN_DOC = uid => ({
  version: 1,
  uid: String(uid || ''),
  checkins: [],
  directive: null,
  updatedAt: null
});

export function loadCheckinStore(uid) {
  if (!uid) return null;
  const filePath = checkinFileFor(uid);
  if (!filePath || !fs.existsSync(filePath)) {
    return DEFAULT_CHECKIN_DOC(uid);
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      uid: String(uid),
      checkins: Array.isArray(parsed.checkins) ? parsed.checkins : [],
      directive: parsed.directive || null,
      updatedAt: parsed.updatedAt || null
    };
  } catch (err) {
    console.error(`[checkin-store] Error reading checkin file for ${uid}:`, err.message);
    return DEFAULT_CHECKIN_DOC(uid);
  }
}

export function saveCheckinStore(uid, doc) {
  if (!uid) throw new Error('uid required');
  const filePath = checkinFileFor(uid);
  if (!filePath) throw new Error('invalid storage path');

  const payload = {
    version: 1,
    uid: String(uid),
    checkins: Array.isArray(doc.checkins) ? doc.checkins : [],
    directive: doc.directive || null,
    updatedAt: new Date().toISOString()
  };

  atomicWrite(filePath, JSON.stringify(payload, null, 2));
  return payload;
}

export function saveDirective(uid, directiveData) {
  const doc = loadCheckinStore(uid);
  doc.directive = {
    message: directiveData.message || '',
    requiredTasks: Array.isArray(directiveData.requiredTasks) ? directiveData.requiredTasks : [],
    coachName: directiveData.coachName || '',
    coachId: directiveData.coachId || '',
    updatedAt: new Date().toISOString()
  };
  saveCheckinStore(uid, doc);
  return { ok: true, directive: doc.directive };
}

export function addCheckin(uid, checkinData) {
  const doc = loadCheckinStore(uid);
  const newCheckin = {
    id: checkinData.id || `chk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    userId: String(uid),
    userName: checkinData.userName || '',
    coachId: checkinData.coachId || '',
    coachName: checkinData.coachName || '',
    weekNumber: Number(checkinData.weekNumber) || (doc.checkins.length + 1),
    submittedAt: checkinData.submittedAt || new Date().toISOString(),
    fastingWeightKg: Number(checkinData.fastingWeightKg) || 0,
    waistCircumferenceCm: Number(checkinData.waistCircumferenceCm) || null,
    avgSleepHours: Number(checkinData.avgSleepHours) || 7,
    sleepQuality: checkinData.sleepQuality || 'good',
    energyLevel: Number(checkinData.energyLevel) || 4,
    stressLevel: Number(checkinData.stressLevel) || 2,
    waterLiters: Number(checkinData.waterLiters) || 3,
    dietAdherencePct: Number(checkinData.dietAdherencePct) || 90,
    workoutAdherencePct: Number(checkinData.workoutAdherencePct) || 95,
    supplementAdherencePct: Number(checkinData.supplementAdherencePct) || 90,
    jointPain: Array.isArray(checkinData.jointPain) ? checkinData.jointPain : [],
    photos: checkinData.photos || { front: null, back: null, left: null, right: null },
    traineeNotes: checkinData.traineeNotes || '',
    tasksCompleted: Array.isArray(checkinData.tasksCompleted) ? checkinData.tasksCompleted : [],
    status: 'pending_review',
    coachFeedback: null,
    reviewedAt: null,
  };

  doc.checkins.unshift(newCheckin);
  saveCheckinStore(uid, doc);
  return { ok: true, checkin: newCheckin };
}

export function reviewCheckin(targetUid, checkinId, feedbackData) {
  const doc = loadCheckinStore(targetUid);
  const item = doc.checkins.find(c => c.id === checkinId);
  if (!item) {
    return { ok: false, error: 'checkin not found' };
  }

  item.status = 'reviewed';
  item.reviewedAt = new Date().toISOString();
  item.coachFeedback = {
    comment: feedbackData.comment || '',
    planAdjustment: feedbackData.planAdjustment || 'continue_current', // 'continue_current' | 'adjust_diet' | 'adjust_workout' | 'adjust_both'
    approvedAt: new Date().toISOString(),
    coachName: feedbackData.coachName || '',
    coachId: feedbackData.coachId || '',
  };

  saveCheckinStore(targetUid, doc);
  return { ok: true, checkin: item };
}
