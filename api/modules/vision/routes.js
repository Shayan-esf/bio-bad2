/* HTTP endpoints for Vision pose tracking, rules, telemetry logs, and analytics. */

import { loadVisionRules, saveVisionRules, findRuleForExercise } from './rules.js';
import {
  saveVisionSessionLog,
  loadUserVisionHistory,
  getVisionLogsForWorkout,
  startVisionSession,
  getVisionSession,
  recordVisionRep,
  endVisionSession,
  getVisionLogById,
} from './store.js';
import { computeSetAnalytics, aggregateWorkoutVisionSummary, generatePersianCoachingFeedback } from './analytics.js';
import { canAccessAthlete } from '../../kernel/access.js';

function pickVisionLogFields(body) {
  const allowed = [
    'workoutId', 'workoutSessionId', 'exerciseId', 'exerciseName', 'rulesId',
    'setIndex', 'targetReps', 'completedReps', 'validReps', 'partialReps',
    'reps', 'formScore', 'averageRomPct', 'faultsDetected', 'faultCount',
    'fatigueDetected', 'weight', 'unit', 'durationSec', 'plannedExercise',
    'sessionToken', 'notes', 'timestamp', 'startedAt', 'endedAt',
  ];
  const out = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, key)) out[key] = body[key];
  }
  return out;
}

export function visionRoutes({ db, json, readBody, readSession, requireAdmin }) {
  return {
    // 1. Get all biomechanical rules (cached client-side)
    'GET /api/vision/rules': async (req, res) => {
      const rules = loadVisionRules();
      res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutes cache
      json(res, 200, { ok: true, rules });
    },

    // 2. Get biomechanical rule for a specific exercise ID or name
    'GET /api/vision/rules/query': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://x');
        const id = url.searchParams.get('id') || '';
        const name = url.searchParams.get('name') || '';
        const rule = findRuleForExercise(id, name);
        if (!rule) {
          return json(res, 404, { ok: false, error: 'قانونی برای این حرکت یافت نشد' });
        }
        json(res, 200, { ok: true, rule });
      } catch (err) {
        json(res, 400, { ok: false, error: 'شناسه قانون نامعتبر است' });
      }
    },

    // 3. Update or add biomechanical rules (Admin/Coach only)
    'POST /api/vision/rules': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      const isAdmin = Boolean(user.admin || user.role === 'admin' || user.role === 'coach');
      if (!isAdmin) {
        return json(res, 403, { ok: false, error: 'دسترسی فقط برای مربی یا ادمین مجاز است' });
      }

      const body = await readBody(req);
      if (!body.rules || typeof body.rules !== 'object') {
        return json(res, 400, { ok: false, error: 'فرمت داده قوانین نامعتبر است' });
      }

      const ok = saveVisionRules(body.rules);
      if (!ok) return json(res, 500, { ok: false, error: 'خطا در ذخیره‌سازی قوانین' });
      json(res, 200, { ok: true, rules: loadVisionRules() });
    },

    // 4. Save vision set/session telemetry log
    'POST /api/vision/session-log': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      const uid = user.id;
      const body = await readBody(req);

      if (!body.exerciseId) {
        return json(res, 400, { ok: false, error: 'شناسه تمرین (exerciseId) الزامی است' });
      }

      // If client sent raw reps without pre-computed stats, compute here
      let analyzedData = pickVisionLogFields(body);
      if (Array.isArray(body.reps) && body.reps.length > 0 && body.formScore == null) {
        const stats = computeSetAnalytics(body.reps);
        analyzedData = { ...analyzedData, ...stats };
      }

      const saved = saveVisionSessionLog(uid, analyzedData);
      if (!saved) {
        return json(res, 500, { ok: false, error: 'خطا در ذخیره تله‌متری حرکت' });
      }

      json(res, 201, { ok: true, entry: saved });
    },

    // 5. Get vision telemetry analytics for the signed-in user or coach-viewed trainee
    'GET /api/vision/analytics': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) {
        return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      }
      const uid = user.id;
      const url = new URL(req.url, 'http://x');
      const workoutId = url.searchParams.get('workoutId');
      const queryUserId = url.searchParams.get('userId');

      let targetUid = uid;
      if (queryUserId && queryUserId !== uid) {
        if (!canAccessAthlete(db, user, queryUserId)) {
          return json(res, 403, { ok: false, error: 'دسترسی به آمار سایر کاربران مجاز نیست' });
        }
        targetUid = queryUserId;
      }

      let logs = [];
      if (workoutId) {
        logs = getVisionLogsForWorkout(targetUid, workoutId);
      } else {
        logs = loadUserVisionHistory(targetUid);
      }

      const summary = aggregateWorkoutVisionSummary(logs);
      const coachingFeedback = generatePersianCoachingFeedback(summary);

      json(res, 200, {
        ok: true,
        workoutId: workoutId || null,
        totalEntries: logs.length,
        summary,
        coachingFeedback,
        logs: logs.slice(0, 30), // return last 30 logs
      });
    },

    // 6. Generate AI feedback from vision analytics
    'POST /api/vision/ai-feedback': async (req, res) => {
      const body = await readBody(req);
      const logs = Array.isArray(body.logs) ? body.logs : [];
      const summary = aggregateWorkoutVisionSummary(logs);
      const feedbackText = generatePersianCoachingFeedback(summary);

      json(res, 200, {
        ok: true,
        summary,
        feedback: feedbackText,
      });
    },

    // 7. Start real-time program-constrained vision set session
    'POST /api/vision/session/start-set': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      const uid = user.id;
      const body = await readBody(req);

      if (!body.plannedExercise && !body.exerciseId) {
        return json(res, 400, { ok: false, error: 'اطلاعات حرکت برنامه‌ریزی‌شده (plannedExercise یا exerciseId) الزامی است' });
      }

      const session = startVisionSession(uid, body);
      json(res, 201, {
        ok: true,
        sessionToken: session.sessionToken,
        plannedExercise: session.plannedExercise,
        startedAt: session.startedAt,
      });
    },

    // 8. Stream single rep telemetry result into active session
    'POST /api/vision/session/rep-result': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      const body = await readBody(req);
      const token = body.sessionToken;
      if (!token) {
        return json(res, 400, { ok: false, error: 'شناسه توکن نشست (sessionToken) الزامی است' });
      }
      const active = getVisionSession(token);
      if (!active) {
        return json(res, 404, { ok: false, error: 'نشست فعال یافت نشد' });
      }
      if (String(active.userId) !== String(user.id)) {
        return json(res, 403, { ok: false, error: 'دسترسی به این نشست مجاز نیست' });
      }

      const rep = recordVisionRep(token, body);
      json(res, 200, {
        ok: true,
        repIndex: rep.repIndex,
        status: rep.status,
        formScore: rep.formScore,
        recorded: true,
      });
    },

    // 9. End active vision set session and finalize quality scoring
    'POST /api/vision/session/end-set': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      const uid = user.id;
      const body = await readBody(req);
      const token = body.sessionToken;
      if (token) {
        const active = getVisionSession(token);
        if (active && String(active.userId) !== String(user.id)) {
          return json(res, 403, { ok: false, error: 'دسترسی به این نشست مجاز نیست' });
        }
      }

      let analyzedData = pickVisionLogFields(body);
      if (Array.isArray(body.reps) && body.reps.length > 0 && body.formScore == null) {
        const stats = computeSetAnalytics(body.reps);
        analyzedData = { ...analyzedData, ...stats };
      }

      const saved = endVisionSession(token, analyzedData, uid);
      if (!saved) {
        return json(res, 500, { ok: false, error: 'خطا در ثبت و پایان ست Vision' });
      }

      json(res, 200, {
        ok: true,
        entry: saved,
        qualityScore: saved.formScore,
        validReps: saved.validReps,
        partialReps: saved.partialReps,
      });
    },

    // 10. Get biomechanical rule by rule identifier
    'GET /api/vision/rules/{rulesId}': async (req, res) => {
      try {
        const url = new URL(req.url, 'http://x');
        const pathSegments = url.pathname.split('/').filter(Boolean);
        const rulesId = req.rulesId || pathSegments[3] || pathSegments[pathSegments.length - 1];
        const rule = findRuleForExercise(rulesId, rulesId);
        if (!rule) {
          return json(res, 404, { ok: false, error: `قانون بیومکانیک برای «${rulesId}» یافت نشد` });
        }
        res.setHeader('Cache-Control', 'public, max-age=300');
        json(res, 200, { ok: true, rule });
      } catch (err) {
        json(res, 400, { ok: false, error: 'شناسه قانون نامعتبر است' });
      }
    },

    // 11. Get detailed set analytics by session/log ID
    'GET /api/vision/analytics/set/{sessionId}': async (req, res) => {
      const user = readSession ? readSession(req) : null;
      if (!user) return json(res, 401, { ok: false, error: 'ابتدا وارد حساب خود شوید' });
      const uid = user.id;
      const url = new URL(req.url, 'http://x');
      const pathSegments = url.pathname.split('/').filter(Boolean);
      const sessionId = req.visionSessionId || pathSegments[4] || pathSegments[pathSegments.length - 1];
      const log = getVisionLogById(uid, sessionId);
      if (!log) {
        return json(res, 404, { ok: false, error: 'داده تحلیلی این ست یافت نشد' });
      }
      json(res, 200, { ok: true, setLog: log });
    },
  };
}
