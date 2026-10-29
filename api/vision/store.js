/* Persistent storage for vision telemetry, set logs, and motion tracking sessions. */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../durable.js';

const DATA = process.env.DATA_DIR || '/data';

function telemetryFileFor(uid) {
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `vision-telemetry-${safeUid}.json`);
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
