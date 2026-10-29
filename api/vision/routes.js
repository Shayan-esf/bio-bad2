/* HTTP endpoints for Vision pose tracking, rules, telemetry logs, and analytics. */

import { loadVisionRules, saveVisionRules, findRuleForExercise } from './rules.js';
import { saveVisionSessionLog, loadUserVisionHistory, getVisionLogsForWorkout } from './store.js';
import { computeSetAnalytics, aggregateWorkoutVisionSummary, generatePersianCoachingFeedback } from './analytics.js';

export function visionRoutes({ json, readBody, readSession, requireAdmin }) {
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
        json(res, 400, { ok: false, error: err.message });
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
      const uid = user ? user.id : 'guest';
      const body = await readBody(req);

      if (!body.exerciseId) {
        return json(res, 400, { ok: false, error: 'شناسه تمرین (exerciseId) الزامی است' });
      }

      // If client sent raw reps without pre-computed stats, compute here
      let analyzedData = { ...body };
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
      const uid = user ? user.id : 'guest';
      const url = new URL(req.url, 'http://x');
      const workoutId = url.searchParams.get('workoutId');
      const queryUserId = url.searchParams.get('userId');

      let targetUid = uid;
      if (queryUserId && (user?.admin || user?.role === 'coach' || user?.role === 'admin' || uid === queryUserId || uid === 'guest')) {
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
  };
}
