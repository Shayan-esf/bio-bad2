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

export function checkinRoutes({ json, readBody, readSession }) {
  return {
    // GET /api/checkins: Fetch checkins for user or specific trainee
    'GET /api/checkins': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const urlObj = new URL(req.url, 'http://localhost');
        const targetTraineeId = urlObj.searchParams.get('traineeId');
        const uid = targetTraineeId ? String(targetTraineeId) : user.id;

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
        return json(res, 500, { ok: false, error: err.message || 'Error fetching checkins' });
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
        const result = addCheckin(targetUid, {
          ...body,
          userId: targetUid,
          userName: body.userName || user.name || 'ورزشکار',
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving checkin' });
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

        const result = reviewCheckin(String(body.targetUserId), String(body.checkinId), {
          comment: body.comment,
          planAdjustment: body.planAdjustment,
          coachName: body.coachName || user.name || 'مربی رسمی',
          coachId: user.id
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST review error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error reviewing checkin' });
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

        const result = saveDirective(String(body.targetUserId), {
          message: body.message || '',
          requiredTasks: Array.isArray(body.requiredTasks) ? body.requiredTasks : [],
          coachName: body.coachName || user.name || 'استاد امینی',
          coachId: user.id
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST directive error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving directive' });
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

        const result = saveSolarProgram(String(body.targetUserId), {
          sessionsPerWeek: body.sessionsPerWeek,
          minutesPerSession: body.minutesPerSession,
          uvMax: body.uvMax,
          lotionSpf: body.lotionSpf,
          packageId: body.packageId,
          prices: body.prices,
          note: body.note || '',
          coachName: body.coachName || user.name || 'مربی',
          coachId: user.id
        });
        return json(res, 200, result);
      } catch (err) {
        log.error('[checkin-routes] POST solar-program error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving solar programme' });
      }
    }
  };
}
