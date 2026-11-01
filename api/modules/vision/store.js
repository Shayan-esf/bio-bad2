/* Persistent storage for vision telemetry, set logs, and motion tracking sessions. */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';

// Active in-memory tracking sessions keyed by sessionToken
const activeVisionSessions = new Map();

// Clean up stale sessions older than 2 hours
function cleanupStaleSessions() {
  const now = Date.now();
  for (const [token, session] of activeVisionSessions.entries()) {
    if (now - (session.startedAt || 0) > 2 * 60 * 60 * 1000) {
      activeVisionSessions.delete(token);
    }
  }
}

function telemetryFileFor(uid) {
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `vision-telemetry-${safeUid}.json`);
}

/**
 * Start a real-time vision set session and return sessionToken
 */
export function startVisionSession(uid, data = {}) {
  cleanupStaleSessions();
  const sessionToken = 'vses_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  const session = {
    sessionToken,
    userId: uid || 'guest',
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

  if (session) {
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
  try {
    const file = telemetryFileFor(uid);
    if (fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      return Array.isArray(data) ? data : [];
    }
  } catch (err) {
    console.warn(`[vision/store] Failed to read vision history for ${uid}:`, err.message);
  }
  return [];
}

/**
 * Save or append vision session/set log
 */
export function saveVisionSessionLog(uid, sessionEntry) {
  if (!uid || !sessionEntry) return null;
  const history = loadUserVisionHistory(uid);

  const entry = {
    id: sessionEntry.id || ('vlog_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)),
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
    const file = telemetryFileFor(uid);
    atomicWrite(file, JSON.stringify(boundedHistory, null, 2));
    return entry;
  } catch (err) {
    console.error(`[vision/store] Failed to save vision log for ${uid}:`, err.message);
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
