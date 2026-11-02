/* Weekly Diet & Nutrition Regimen Routes
 * Standard factory pattern accepting { json, readBody, readSession } from server.js.
 */

import {
  loadDietStore,
  saveDietStore,
  saveDietPlan,
  deleteDietPlan
} from './store.js';
import { log } from '../../kernel/log.js';

import { DEFAULT_COACH_DIET_TEMPLATE } from './template.js';
import {
  loadDietTemplates,
  saveDietTemplate,
  deleteDietTemplate
} from './templates-store.js';

export function dietRoutes({ json, readBody, readSession }) {
  return {
    // GET /api/diet/plan: Fetch current active diet plan or empty state
    'GET /api/diet/plan': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const doc = loadDietStore(user.id);
        const activePlan = doc.plans.find(p => p.id === doc.activePlanId) || (doc.plans.length > 0 ? doc.plans[0] : null);
        return json(res, 200, {
          ok: true,
          activePlanId: doc.activePlanId,
          plans: doc.plans,
          plan: activePlan
        });
      } catch (err) {
        log.error('[diet-routes] GET error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching diet plan' });
      }
    },

    // POST /api/diet/plan: Save/upsert a diet plan or full set
    'POST /api/diet/plan': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'body required' });
        }

        const targetUid = body.targetUserId ? String(body.targetUserId) : user.id;

        // If body has full document structure (plans array)
        if (Array.isArray(body.plans)) {
          const doc = {
            activePlanId: body.activePlanId || (body.plans[0] ? body.plans[0].id : null),
            plans: body.plans
          };
          const saved = saveDietStore(targetUid, doc);
          const activePlan = saved.plans.find(p => p.id === saved.activePlanId) || saved.plans[0] || null;
          return json(res, 200, {
            ok: true,
            activePlanId: saved.activePlanId,
            plans: saved.plans,
            plan: activePlan
          });
        }

        // Otherwise upsert single plan: body.plan or body itself as plan
        const planToSave = body.plan || body;
        if (!planToSave || typeof planToSave !== 'object') {
          return json(res, 400, { ok: false, error: 'valid plan object required' });
        }

        const result = saveDietPlan(targetUid, planToSave);
        return json(res, 200, result);
      } catch (err) {
        log.error('[diet-routes] POST error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving diet plan' });
      }
    },

    // DELETE /api/diet/plan: Delete plan by id query param or clear all
    'DELETE /api/diet/plan': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const params = new URL(req.url, 'http://x').searchParams;
        const planId = params.get('id') || null;

        const result = deleteDietPlan(user.id, planId);
        return json(res, 200, result);
      } catch (err) {
        log.error('[diet-routes] DELETE error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error deleting diet plan' });
      }
    },

    // GET /api/diet/template: Get default coach template
    'GET /api/diet/template': async (req, res) => {
      return json(res, 200, {
        ok: true,
        template: DEFAULT_COACH_DIET_TEMPLATE
      });
    },

    // GET /api/diet/templates: Get all public/general system diet templates
    'GET /api/diet/templates': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });

      try {
        const templates = loadDietTemplates();
        return json(res, 200, {
          ok: true,
          templates,
          totalCount: templates.length
        });
      } catch (err) {
        log.error('[diet-routes] GET templates error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching diet templates' });
      }
    },

    // GET /api/admin/diet-templates: Admin list of general diet templates
    'GET /api/admin/diet-templates': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      if (!user.admin) return json(res, 403, { ok: false, error: 'admin access required' });

      try {
        const templates = loadDietTemplates();
        return json(res, 200, {
          ok: true,
          templates,
          totalCount: templates.length
        });
      } catch (err) {
        log.error('[diet-routes] GET admin templates error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error fetching admin templates' });
      }
    },

    // POST /api/admin/diet-templates: Admin create or update general diet template
    'POST /api/admin/diet-templates': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      if (!user.admin) return json(res, 403, { ok: false, error: 'admin access required' });

      try {
        const body = await readBody(req);
        if (!body || typeof body !== 'object') {
          return json(res, 400, { ok: false, error: 'body required' });
        }

        const template = body.template || body;
        const result = saveDietTemplate(template);
        return json(res, 200, result);
      } catch (err) {
        log.error('[diet-routes] POST admin template error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error saving diet template' });
      }
    },

    // POST /api/admin/diet-templates/delete: Admin delete general diet template
    'POST /api/admin/diet-templates/delete': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      if (!user.admin) return json(res, 403, { ok: false, error: 'admin access required' });

      try {
        const body = await readBody(req);
        const id = body?.id;
        if (!id) return json(res, 400, { ok: false, error: 'id required' });

        const result = deleteDietTemplate(id);
        return json(res, 200, result);
      } catch (err) {
        log.error('[diet-routes] DELETE admin template error:', err);
        return json(res, 500, { ok: false, error: err.message || 'Error deleting diet template' });
      }
    }
  };
}
