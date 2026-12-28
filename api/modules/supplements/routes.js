/* Public Supplement Stacks Routes
 * The public bank of supplement stacks: every signed-in coach reads the published list; admins
 * create, edit, publish/unpublish and delete through the guarded family. Mirrors the diet
 * templates contract so the coach bank treats both kinds the same way.
 */

import { log } from '../../kernel/log.js';
import {
  loadSupplementStacks,
  saveSupplementStack,
  deleteSupplementStack
} from './stacks-store.js';

export function supplementRoutes({ json, readBody, readSession, localAdmin, requireAdmin, audit }) {
  return {
    // GET /api/supplement/stacks: published stacks for every signed-in user (loopback dev admin
    // falls back like the assistant routes, so a local instance works before anyone signs in).
    'GET /api/supplement/stacks': async (req, res) => {
      const user = (readSession ? readSession(req) : null) || (localAdmin ? localAdmin(req) : null);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const stacks = loadSupplementStacks().filter(s => s.published !== false);
        return json(res, 200, { ok: true, stacks, totalCount: stacks.length });
      } catch (err) {
        log.error('[supplement-routes] GET stacks error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching supplement stacks' });
      }
    },

    // GET /api/admin/supplement-stacks: Admin list including unpublished drafts
    'GET /api/admin/supplement-stacks': async (req, res) => {
      if (!requireAdmin(req, res, 'program_bank', 'view')) return;

      try {
        const stacks = loadSupplementStacks();
        return json(res, 200, { ok: true, stacks, totalCount: stacks.length });
      } catch (err) {
        log.error('[supplement-routes] GET admin stacks error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching admin stacks' });
      }
    },

    // POST /api/admin/supplement-stacks: Admin create or update a public stack
    'POST /api/admin/supplement-stacks': async (req, res) => {
      const admin = requireAdmin(req, res, 'program_bank', 'edit'); if (!admin) return;

      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'body required' });
        }

        const stack = body.stack || body;
        const result = saveSupplementStack({
          ...stack,
          author: stack.author || admin.name || 'مدیر سیستم',
          authorRole: 'admin',
        });
        audit(req, 'admin.supplement_stack.save', { user: admin, msg: `${result.stack.name} (${result.stack.id})` });
        return json(res, 200, result);
      } catch (err) {
        log.error('[supplement-routes] POST admin stack error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving supplement stack' });
      }
    },

    // POST /api/admin/supplement-stacks/delete: Admin delete a public stack
    'POST /api/admin/supplement-stacks/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'program_bank', 'delete'); if (!admin) return;

      try {
        const body = await readBody(req);
        const id = body?.id;
        if (!id) return json(res, 400, { ok: false, error: 'id required' });

        const result = deleteSupplementStack(id);
        audit(req, 'admin.supplement_stack.delete', { user: admin, msg: String(id) });
        return json(res, 200, result);
      } catch (err) {
        log.error('[supplement-routes] DELETE admin stack error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error deleting supplement stack' });
      }
    }
  };
}