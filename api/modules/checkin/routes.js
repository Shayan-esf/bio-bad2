/* Weekly Check-in Routes
 * Endpoints for submitting and reviewing athlete weekly check-ins.
 */

import {
  loadCheckinStore,
  addCheckin,
  reviewCheckin,
  saveDirective,
  saveSolarProgram
} from './store.js';
import { log } from '../../kernel/log.js';
import { canAccessAthlete, canCoachManageAthlete } from '../../kernel/access.js';

function pickCheckinFields(body, targetUid, user) {
  return {
    userId: targetUid,
    userName: user.name || 'ورزشکار',
    coachId: typeof body.coachId === 'string' ? body.coachId : '',
    coachName: typeof body.coachName === 'string' ? body.coachName : '',
    weekNumber: body.weekNumber,
    fastingWeightKg: body.fastingWeightKg,
    waistCircumferenceCm: body.waistCircumferenceCm,
    avgSleepHours: body.avgSleepHours,
    sleepQuality: body.sleepQuality,
    energyLevel: body.energyLevel,
    stressLevel: body.stressLevel,
    waterLiters: body.waterLiters,
    dietAdherencePct: body.dietAdherencePct,
    workoutAdherencePct: body.workoutAdherencePct,
    supplementAdherencePct: body.supplementAdherencePct,
    jointPain: Array.isArray(body.jointPain) ? body.jointPain : [],
    photos: body.photos && typeof body.photos === 'object' ? body.photos : undefined,
    traineeNotes: typeof body.traineeNotes === 'string' ? body.traineeNotes : '',
    tasksCompleted: Array.isArray(body.tasksCompleted) ? body.tasksCompleted : [],
  };
}

export function checkinRoutes({ db, json, readBody, readSession }) {
  return {
    // GET /api/checkins: Fetch checkins for user or specific trainee
    'GET /api/checkins': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const urlObj = new URL(req.url, 'http://localhost');
        const targetTraineeId = urlObj.searchParams.get('traineeId');
        const uid = targetTraineeId ? String(targetTraineeId) : user.id;

        if (!canAccessAthlete(db, user, uid)) {
          return json(res, 403, { ok: false, error: 'forbidden' });
        }

        const doc = loadCheckinStore(uid);
        return json(res, 200, {
          ok: true,
          checkins: doc.checkins || [],
          directive: doc.directive || null,
          solarProgram: doc.solarProgram || null,
          updatedAt: doc.updatedAt
        });
      } catch (err) {
        log.error('[checkin-routes] GET error:', err);
        return json(res, 500, { ok: false, error: 'Error fetching checkins' });
      }
    },

    // POST /api/checkins: Submit a weekly check-in by athlete
    'POST /api/checkins': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'body required' });
        }

        const targetUid = body.targetUserId ? String(body.targetUserId) : user.id;
        if (!canAccessAthlete(db, user, targetUid)) {
          return json(res, 403, { ok: false, error: 'forbidden' });
        }

        const result = addCheckin(targetUid, pickCheckinFields(body, targetUid, user));
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST error:', err);
        return json(res, 500, { ok: false, error: 'Error saving checkin' });
      }
    },

    // POST /api/checkins/review: Coach reviews and leaves feedback
    'POST /api/checkins/review': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || !body.checkinId || !body.targetUserId) {
          return json(res, 400, { ok: false, error: 'checkinId and targetUserId required' });
        }
        const targetUid = String(body.targetUserId);
        if (!canCoachManageAthlete(db, user, targetUid)) {
          return json(res, 403, { ok: false, error: 'forbidden' });
        }

        const result = reviewCheckin(targetUid, String(body.checkinId), {
          comment: body.comment,
          planAdjustment: body.planAdjustment,
          coachName: user.name || 'مربی رسمی',
          coachId: user.id
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST review error:', err);
        return json(res, 500, { ok: false, error: 'Error reviewing checkin' });
      }
    },

    // POST /api/checkins/directive: Coach sets directive & task requirements for trainee
    'POST /api/checkins/directive': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || !body.targetUserId) {
          return json(res, 400, { ok: false, error: 'targetUserId required' });
        }
        const targetUid = String(body.targetUserId);
        if (!canCoachManageAthlete(db, user, targetUid)) {
          return json(res, 403, { ok: false, error: 'forbidden' });
        }

        const result = saveDirective(targetUid, {
          message: body.message || '',
          requiredTasks: Array.isArray(body.requiredTasks) ? body.requiredTasks : [],
          coachName: user.name || 'مربی رسمی',
          coachId: user.id
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST directive error:', err);
        return json(res, 500, { ok: false, error: 'Error saving directive' });
      }
    },

    // POST /api/checkins/solar-program: Coach assigns a solarium & lotion programme to a trainee
    'POST /api/checkins/solar-program': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || !body.targetUserId) {
          return json(res, 400, { ok: false, error: 'targetUserId required' });
        }
        const targetUid = String(body.targetUserId);
        if (!canCoachManageAthlete(db, user, targetUid)) {
          return json(res, 403, { ok: false, error: 'forbidden' });
        }

        const result = saveSolarProgram(targetUid, {
          sessionsPerWeek: body.sessionsPerWeek,
          minutesPerSession: body.minutesPerSession,
          uvMax: body.uvMax,
          lotionSpf: body.lotionSpf,
          packageId: body.packageId,
          prices: body.prices,
          note: body.note || '',
          coachName: user.name || 'مربی',
          coachId: user.id
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST solar-program error:', err);
        return json(res, 500, { ok: false, error: 'Error saving solar programme' });
      }
    }
  };
}
