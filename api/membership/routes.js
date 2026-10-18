/* Gym Membership & Club Pass Routes
 * Standard factory pattern accepting { json, readBody, readSession } from server.js.
 */

import {
  loadMembershipStore,
  saveMembershipStore,
  deleteMembershipStore
} from './store.js';

export function membershipRoutes({ json, readBody, readSession }) {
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
        console.error('[membership-routes] GET error:', err);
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
        return json(res, 200, {
          ok: true,
          membership: result.membership,
          updatedAt: result.updatedAt
        });
      } catch (err) {
        console.error('[membership-routes] POST error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving membership' });
      }
    },

    // DELETE /api/membership: Deactivate or clear membership pass
    'DELETE /api/membership': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const result = deleteMembershipStore(user.id);
        return json(res, 200, {
          ok: true,
          membership: null
        });
      } catch (err) {
        console.error('[membership-routes] DELETE error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error deleting membership' });
      }
    }
  };
}
