/* Gym Membership & Club Pass Routes
 * Standard factory pattern accepting { json, readBody, readSession } from server.js.
 */

import {
  loadMembershipStore,
  saveMembershipStore,
  deleteMembershipStore
} from './store.js';
import { log } from '../../kernel/log.js';

const toFa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

export function membershipRoutes({ json, readBody, readSession, sendPush, telegramSync }) {
  return {
    // GET /api/membership: Get current active gym membership pass (or null)
    'GET /api/membership': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const doc = loadMembershipStore(user.id);
        return json(res, 200, {
          ok: true,
          membership: doc.membership,
          updatedAt: doc.updatedAt
        });
      } catch (err) {
        log.error('[membership-routes] GET error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching membership' });
      }
    },

    // POST /api/membership: Save or update gym membership pass (self-declared or coach-issued)
    'POST /api/membership': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'body required' });
        }

        const membershipData = body.membership || body;
        if (!membershipData || typeof membershipData !== 'object') {
          return json(res, 400, { ok: false, error: 'valid membership object required' });
        }

        // Tag issuer if not specified
        const payload = {
          ...membershipData,
          issuedBy: membershipData.issuedBy || (user.admin ? 'coach' : 'self'),
          updatedAt: new Date().toISOString()
        };

        const result = saveMembershipStore(user.id, payload);
        // A membership change is rare and the bot's card is all about it, so this one is sent
        // immediately rather than through the debounce the workout path uses.
        try { telegramSync?.push(user.id, { immediate: true }); } catch (e) { log.error('telegram sync', e); }
        return json(res, 200, {
          ok: true,
          membership: result.membership,
          updatedAt: result.updatedAt
        });
      } catch (err) {
        log.error('[membership-routes] POST error:', err);
        return json(res, 500, { ok: false, error: 'Error saving membership' });
      }
    },

    // DELETE /api/membership: Deactivate or clear membership pass
    'DELETE /api/membership': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const result = deleteMembershipStore(user.id);
        try { telegramSync?.push(user.id, { immediate: true }); } catch (e) { log.error('telegram sync', e); }
        return json(res, 200, {
          ok: true,
          membership: null
        });
      } catch (err) {
        log.error('[membership-routes] DELETE error:', err);
        return json(res, 500, { ok: false, error: 'Error deleting membership' });
      }
    },

    // POST /api/membership/notify-expiry: Send push notification alert for membership expiration
    'POST /api/membership/notify-expiry': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = (await readBody(req)) || {};
        const daysRemaining = Number(body.daysRemaining ?? 3);
        const remainingSessions = body.remainingSessions;
        const gymName = body.gymName || 'باشگاه';

        const sessionText = (remainingSessions !== null && remainingSessions !== undefined)
          ? ` (${toFa(remainingSessions)} جلسه باقی‌مانده)`
          : '';

        const title = `هشدار انقضای اشتراک ${gymName}`;
        const msg = daysRemaining <= 0
          ? `اشتراک شما در ${gymName} منقضی شده است. جهت ادامه تمرینات اشتراک خود را تمدید فرمایید.`
          : `تنها ${toFa(daysRemaining)} روز از اعتبار اشتراک شما در ${gymName} باقی مانده است${sessionText}.`;

        if (typeof sendPush === 'function') {
          await sendPush(user.id, {
            title,
            body: msg,
            tag: 'membership-expiry',
            url: '#/membership'
          });
        }

        return json(res, 200, {
          ok: true,
          sent: true,
          message: msg
        });
      } catch (err) {
        log.error('[membership-routes] notify-expiry error:', err);
        return json(res, 500, { ok: false, error: 'Error sending expiry notification' });
      }
    }
  };
}
