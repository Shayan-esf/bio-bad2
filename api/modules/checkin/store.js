/* Weekly Check-in Store
 * Manages per-user weekly check-ins stored in DATA_DIR/checkins-<uid>.json.
 */

import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';

const DATA = dataDir();

/* The caller reads the document, edits it in place and hands the whole thing back, so `shape`
   is the same on both sides; `updatedAt` comes from the save and, on a load, from the file. */
const store = createDocumentStore({
  dataDir: DATA,
  prefix: 'checkins',
  tag: 'checkin-store',
  shape: (value, uid, updatedAt) => ({
    version: 1,
    uid: String(uid || ''),
    checkins: Array.isArray(value?.checkins) ? value.checkins : [],
    directive: value?.directive || null,
    solarProgram: value?.solarProgram || null,
    updatedAt: updatedAt || value?.updatedAt || null
  })
});

export const checkinFileFor = store.fileFor;

export function loadCheckinStore(uid) {
  return store.load(uid);
}

export function saveCheckinStore(uid, doc) {
  return store.save(uid, doc);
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

const SOLAR_PACKAGE_IDS = ['starter', 'steady', 'pro'];

/* Prices are the coach's own numbers for the trainee's page, so only the three known package
   keys survive; an empty field means "keep the built-in price", never a zero. */
function solarPrices(raw) {
  const prices = {};
  for (const id of SOLAR_PACKAGE_IDS) {
    const value = Math.round(Number(raw?.[id]));
    if (Number.isFinite(value) && value > 0) prices[id] = value;
  }
  return prices;
}

export function saveSolarProgram(uid, programData) {
  const doc = loadCheckinStore(uid);
  const previous = doc.solarProgram || {};
  const pricesProvided = programData.prices && typeof programData.prices === 'object';
  doc.solarProgram = {
    sessionsPerWeek: Math.max(0, Number(programData.sessionsPerWeek) || 0),
    minutesPerSession: Math.max(0, Number(programData.minutesPerSession) || 0),
    uvMax: Math.max(0, Number(programData.uvMax) || 0),
    lotionSpf: Math.max(0, Number(programData.lotionSpf) || 0),
    packageId: SOLAR_PACKAGE_IDS.includes(programData.packageId)
      ? programData.packageId
      : previous.packageId || '',
    prices: pricesProvided ? solarPrices(programData.prices) : previous.prices || {},
    note: programData.note || '',
    coachName: programData.coachName || '',
    coachId: programData.coachId || '',
    updatedAt: new Date().toISOString()
  };
  saveCheckinStore(uid, doc);
  return { ok: true, solarProgram: doc.solarProgram };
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
