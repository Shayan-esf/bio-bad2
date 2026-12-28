/* Admin -> coach feature packs: a named set of coach-panel modules an admin can drop onto a
   group of coaches in one press. The library lives in the store-wide app-state blob
   (`db.coachFeaturePacks`) so every admin device sees the same packs.

   Applying a pack is deliberately not a route here: the panel sends the pack's `features` map
   straight to POST /api/admin/coaches/features, which already writes per-coach overrides. A pack
   is only the saved template. */

const NAME_MAX = 60;

// A pack's body is `{ [moduleId]: boolean }` over the coach-panel module ids. The store does not
// hold the module list, so the shape is checked, not the ids: booleans only, plain identifier keys.
function cleanFeatures(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value !== 'boolean') continue;
    if (!/^[a-z0-9_]{1,40}$/.test(key)) continue;
    out[key] = value;
  }
  return Object.keys(out).length ? out : null;
}

export function adminCoachFeaturePacksRoutes({ audit, crypto, db, json, readBody, requireAdmin, saveDb, text }) {
  return {
    'GET /api/admin/coaches/feature-packs': async (req, res) => {
      if (!requireAdmin(req, res, 'coaches', 'view')) return;
      json(res, 200, { packs: db.coachFeaturePacks || [] });
    },

    'POST /api/admin/coaches/feature-packs/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'coaches', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const name = text(body.name || '').trim();
      const features = cleanFeatures(body.features);
      if (!name) return json(res, 400, { error: 'pack name is required' });
      if (name.length > NAME_MAX) return json(res, 400, { error: 'pack name is too long' });
      if (!features) return json(res, 400, { error: 'pack features are required' });

      db.coachFeaturePacks = Array.isArray(db.coachFeaturePacks) ? db.coachFeaturePacks : [];
      const existing = body.id ? db.coachFeaturePacks.find(p => p.id === body.id) : null;
      const pack = {
        id: existing ? existing.id : 'fp_' + crypto.randomBytes(4).toString('hex'),
        name,
        description: text(body.description || (existing && existing.description) || ''),
        features,
        updatedAt: new Date().toISOString(),
      };
      if (existing) Object.assign(existing, pack);
      else db.coachFeaturePacks.push(pack);
      saveDb();
      audit(req, 'admin.coach.featurePack.save', { user: admin, msg: `${pack.name} (${Object.keys(features).length} modules)` });
      json(res, 200, { ok: true, pack });
    },

    'POST /api/admin/coaches/feature-packs/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'coaches', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const list = Array.isArray(db.coachFeaturePacks) ? db.coachFeaturePacks : [];
      if (!list.some(p => p.id === body.id)) return json(res, 404, { error: 'Pack not found' });
      db.coachFeaturePacks = list.filter(p => p.id !== body.id);
      saveDb();
      audit(req, 'admin.coach.featurePack.delete', { user: admin, msg: String(body.id) });
      json(res, 200, { ok: true });
    },
  };
}
