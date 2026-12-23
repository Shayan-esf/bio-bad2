/* Persistent storage for vision telemetry, set logs, and motion tracking sessions. */

import crypto from 'node:crypto';
import fs from 'node:fs';
import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';

const DATA = dataDir();
const MAX_ACTIVE_SESSIONS = 500;
const MAX_REPS_PER_SESSION = 200;

// Bounded in-memory tracking sessions keyed by cryptographic sessionToken
const activeVisionSessions = new Map();

export function getVisionSession(sessionToken) {
  if (!sessionToken || typeof sessionToken !== 'string') return null;
  return activeVisionSessions.get(sessionToken) || null;
}

// Clean up stale sessions older than 2 hours
function cleanupStaleSessions() {
  const now = Date.now();
  for (const [token, session] of activeVisionSessions.entries()) {
    if (now - (session.startedAt || 0) > 2 * 60 * 60 * 1000) {
      activeVisionSessions.delete(token);
    }
  }
}

/* The history file *is* an array — the one store of the nine that keeps no envelope, so its shape
   normalises the list itself and the caller keeps its own 150-entry cap. */
const telemetry = createDocumentStore({
  dataDir: DATA,
  prefix: 'vision-telemetry',
  tag: 'vision/store',
  log: 'warn',
  shape: value => Array.isArray(value) ? value : []
});

const telemetryFileFor = telemetry.fileFor;

/**
 * Start a real-time vision set session and return sessionToken
 */
export function startVisionSession(uid, data = {}) {
  cleanupStaleSessions();
  while (activeVisionSessions.size >= MAX_ACTIVE_SESSIONS) {
    const oldest = activeVisionSessions.keys().next().value;
    if (!oldest) break;
    activeVisionSessions.delete(oldest);
  }
  const sessionToken = 'vses_' + crypto.randomBytes(16).toString('hex');
  const session = {
    sessionToken,
    userId: String(uid || ''),
    workoutSessionId: data.workoutSessionId || data.workoutId || null,
    setIndex: Number.isInteger(data.setIndex) ? data.setIndex : 0,
    plannedExercise: data.plannedExercise || null,
    targetReps: Number(data.targetReps) || 10,
    weight: Number(data.weight) || 0,
    unit: data.unit || 'kg',
    startedAt: Date.now(),
    reps: [],
  };
  activeVisionSessions.set(sessionToken, session);
  return session;
}

/**
 * Record a single rep result into the active session
 */
export function recordVisionRep(sessionToken, repData = {}) {
  const session = activeVisionSessions.get(sessionToken);
  const repEntry = {
    repIndex: Number.isInteger(repData.repIndex) ? repData.repIndex : (session?.reps.length || 0) + 1,
    status: repData.status || (repData.isPartial ? 'PARTIAL' : 'VALID'),
    formScore: Number(repData.formScore) || 100,
    romPct: Number(repData.romPct) || 100,
    errors: Array.isArray(repData.errors) ? repData.errors : (repData.faults || []),
    phaseDurations: repData.phaseDurations || {
      eccentricMs: Math.round((Number(repData.eccentricSec) || 0) * 1000),
      concentricMs: Math.round((Number(repData.concentricSec) || 0) * 1000),
    },
    patternMatchScore: Number(repData.patternMatchScore ?? 1.0),
    timestamp: repData.timestamp || new Date().toISOString(),
  };

  if (session && session.reps.length < MAX_REPS_PER_SESSION) {
    session.reps.push(repEntry);
  }
  return repEntry;
}

/**
 * End an active vision set session and save log to durable history
 */
export function endVisionSession(sessionToken, summaryData = {}, uidFallback = 'guest') {
  const session = activeVisionSessions.get(sessionToken);
  const uid = session?.userId || uidFallback || 'guest';
  const allReps = Array.isArray(summaryData.reps) && summaryData.reps.length > 0
    ? summaryData.reps
    : (session?.reps || []);

  const validReps = summaryData.validReps ?? allReps.filter(r => r.status === 'VALID' || r.isFullRom).length;
  const partialReps = summaryData.partialReps ?? allReps.filter(r => r.status === 'PARTIAL' || (!r.isFullRom && r.romPct < 85)).length;

  const entryData = {
    ...summaryData,
    workoutId: summaryData.workoutId || session?.workoutSessionId || null,
    exerciseId: summaryData.exerciseId || session?.plannedExercise?.exerciseId || 'exercise',
    exerciseName: summaryData.exerciseName || session?.plannedExercise?.nameFa || session?.plannedExercise?.name || '',
    setIndex: Number.isInteger(summaryData.setIndex) ? summaryData.setIndex : (session?.setIndex || 0),
    targetReps: summaryData.targetReps || session?.targetReps || 10,
    completedReps: summaryData.completedReps ?? allReps.length,
    validReps,
    partialReps,
    plannedExercise: summaryData.plannedExercise || session?.plannedExercise || null,
    reps: allReps,
  };

  const saved = saveVisionSessionLog(uid, entryData);
  if (sessionToken) {
    activeVisionSessions.delete(sessionToken);
  }
  return saved;
}

/**
 * Get specific vision log by ID
 */
export function getVisionLogById(uid, logId) {
  if (!uid || !logId) return null;
  const history = loadUserVisionHistory(uid);
  return history.find(item => item.id === logId || item.workoutId === logId) || null;
}

/**
 * Load user's vision telemetry entries
 */
export function loadUserVisionHistory(uid) {
  if (!uid) return [];
  return telemetry.load(uid);
}

/**
 * Save or append vision session/set log
 */
export function saveVisionSessionLog(uid, sessionEntry) {
  if (!uid || !sessionEntry) return null;
  const history = loadUserVisionHistory(uid);

  const entry = {
    id: sessionEntry.id || ('vlog_' + crypto.randomBytes(8).toString('hex')),
    timestamp: sessionEntry.timestamp || new Date().toISOString(),
    workoutId: sessionEntry.workoutId || null,
    exerciseId: sessionEntry.exerciseId,
    exerciseName: sessionEntry.exerciseName || '',
    setIndex: Number.isInteger(sessionEntry.setIndex) ? sessionEntry.setIndex : 0,
    targetReps: sessionEntry.targetReps || 0,
    completedReps: sessionEntry.completedReps || 0,
    validReps: sessionEntry.validReps ?? sessionEntry.completedReps ?? 0,
    partialReps: sessionEntry.partialReps ?? 0,
    plannedExercise: sessionEntry.plannedExercise || null,
    // Detailed rep analytics (tempo, min/max angles, rom %, faults)
    reps: Array.isArray(sessionEntry.reps) ? sessionEntry.reps : [],
    // High-level aggregates
    averageRomPct: Number(sessionEntry.averageRomPct) || 0,
    formScore: Number(sessionEntry.formScore) || 0, // 0 - 100
    faultCount: Number(sessionEntry.faultCount) || 0,
    faultsDetected: Array.isArray(sessionEntry.faultsDetected) ? sessionEntry.faultsDetected : [],
    tempo: sessionEntry.tempo || null, // e.g. { avgEccentricSec: 2.1, avgConcentricSec: 1.2 }
    durationSec: Number(sessionEntry.durationSec) || 0,
  };

  history.unshift(entry);

  // Keep last 150 vision session logs to avoid unbounded file growth
  const boundedHistory = history.slice(0, 150);

  try {
    telemetry.save(uid, boundedHistory);
    return entry;
  } catch (err) {
    log.error(`[vision/store] Failed to save vision log for ${uid}:`, err.message);
    return null;
  }
}

/**
 * Get vision logs for a specific workout
 */
export function getVisionLogsForWorkout(uid, workoutId) {
  if (!uid || !workoutId) return [];
  const history = loadUserVisionHistory(uid);
  return history.filter(item => String(item.workoutId) === String(workoutId));
}

/**
 * Clear user's vision history (useful for GDPR / reset)
 */
export function clearUserVisionHistory(uid) {
  if (!uid) return false;
  try {
    const file = telemetryFileFor(uid);
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
    return true;
  } catch {
    return false;
  }
}
