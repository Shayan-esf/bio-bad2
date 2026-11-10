/* Admin -> 360° bundles. A bundle is a snapshot of one workout pack, one diet template and one
   supplement stack, so a coach can put all three on a trainee's dossier at once. Published
   bundles are read by every signed-in coach; drafts stay on the admin desk. */

export function adminProgramBundlesRoutes({
  audit, crypto, db, json, localAdmin, readBody, readSession, requireAdmin, saveDb, text
}) {
  const num = (value, fallback = 0) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };

  const cleanString = (value, max = 200) =>
    text(value || '').trim().slice(0, max);

  const cleanDays = days => (Array.isArray(days) ? days : []).map((day, index) => ({
    dayId: text(day?.dayId || `d_${index}`).trim(),
    title: cleanString(day?.title, 120) || `جلسه ${index + 1}`,
    targetMuscles: cleanString(day?.targetMuscles, 120),
    exercises: (Array.isArray(day?.exercises) ? day.exercises : []).map(ex => ({
      id: text(ex?.id || '').trim(),
      name: cleanString(ex?.name, 120),
      sets: Math.max(1, Number(ex?.sets) || 3),
      reps: text(ex?.reps || '10').trim().slice(0, 20),
      load: cleanString(ex?.load, 40),
      rpe: cleanString(ex?.rpe, 10),
    })).filter(ex => ex.id || ex.name),
  }));

  const cleanItems = items => (Array.isArray(items) ? items : []).map(item => ({
    name: cleanString(item?.name, 120),
    dosage: cleanString(item?.dosage, 60),
    timing: cleanString(item?.timing, 60),
    method: cleanString(item?.method, 80),
  })).filter(item => item.name);

  const bundleFromBody = (body, admin, existing) => {
    const now = new Date().toISOString();
    const workout = body.workout || {};
    const nutrition = body.nutrition || {};
    const supplements = body.supplements || {};
    const days = cleanDays(workout.data);
    return {
      id: body.id ? text(body.id).trim() : ('bundle_' + crypto.randomBytes(4).toString('hex')),
      title: cleanString(body.title, 150),
      subtitle: cleanString(body.subtitle, 300),
      badge: cleanString(body.badge, 50) || 'پکیج جامع ادمین',
      category: cleanString(body.category, 30) || 'hypertrophy',
      level: cleanString(body.level, 60) || 'متوسط',
      duration: cleanString(body.duration, 40) || '۸ هفته',
      icon: cleanString(body.icon, 30) || 'rocket',
      color: cleanString(body.color, 80) || 'from-blue-600 to-indigo-600',
      workout: {
        splitTitle: cleanString(workout.splitTitle, 150),
        daysCount: num(workout.daysCount, days.length),
        desc: cleanString(workout.desc, 300),
        data: days,
      },
      nutrition: {
        title: cleanString(nutrition.title, 150),
        targetKcal: num(nutrition.targetKcal),
        proteinG: num(nutrition.proteinG),
        carbsG: num(nutrition.carbsG),
        fatG: num(nutrition.fatG),
        desc: cleanString(nutrition.desc, 300),
      },
      supplements: {
        title: cleanString(supplements.title, 150),
        items: cleanItems(supplements.items),
      },
      sourceRoutineId: cleanString(body.sourceRoutineId, 80),
      sourceDietId: cleanString(body.sourceDietId, 80),
      sourceStackId: cleanString(body.sourceStackId, 80),
      published: typeof body.published === 'boolean' ? body.published : (existing ? existing.published !== false : true),
      createdBy: existing?.createdBy || admin.name || 'مدیر سیستم',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
  };

  return {
    // GET /api/program-bundles: published bundles for every signed-in coach
    'GET /api/program-bundles': async (req, res) => {
      const user = (readSession ? readSession(req) : null) || (localAdmin ? localAdmin(req) : null);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      const bundles = (db.programBundles || []).filter(b => b.published !== false);
      json(res, 200, { ok: true, bundles, totalCount: bundles.length });
    },

    'GET /api/admin/program-bundles': async (req, res) => {
      if (!requireAdmin(req, res, 'bundles', 'view')) return;
      json(res, 200, { ok: true, bundles: db.programBundles || [] });
    },

    'POST /api/admin/program-bundles': async (req, res) => {
      const admin = requireAdmin(req, res, 'bundles', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (!body || typeof body !== 'object') return json(res, 400, { ok: false, error: 'body required' });

      db.programBundles = db.programBundles || [];
      const existing = body.id ? db.programBundles.find(b => b.id === body.id) : null;
      if (body.id && !existing) return json(res, 404, { ok: false, error: 'پکیج یافت نشد' });

      const bundle = bundleFromBody(body, admin, existing);
      if (!bundle.title) return json(res, 400, { ok: false, error: 'عنوان پکیج الزامی است' });
      if (!bundle.workout.data.length) return json(res, 400, { ok: false, error: 'انتخاب پک تمرینی الزامی است' });
      if (!bundle.nutrition.targetKcal) return json(res, 400, { ok: false, error: 'انتخاب رژیم الزامی است' });
      if (!bundle.supplements.items.length) return json(res, 400, { ok: false, error: 'انتخاب استک مکمل الزامی است' });

      if (existing) {
        const index = db.programBundles.indexOf(existing);
        db.programBundles[index] = bundle;
      } else {
        db.programBundles.unshift(bundle);
      }

      saveDb();
      audit(req, 'admin.program_bundle.save', { user: admin, msg: `${bundle.title} (${bundle.id})` });
      json(res, 200, { ok: true, bundle });
    },

    'POST /api/admin/program-bundles/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'bundles', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const bundle = (db.programBundles || []).find(b => b.id === body.id);
      if (!bundle) return json(res, 404, { ok: false, error: 'پکیج یافت نشد' });
      bundle.published = body.published !== false;
      bundle.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.program_bundle.status', { user: admin, msg: `${bundle.id}: published=${bundle.published}` });
      json(res, 200, { ok: true, bundle });
    },

    'POST /api/admin/program-bundles/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'bundles', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const id = text(body.id || '').trim();
      if (!id) return json(res, 400, { ok: false, error: 'شناسه پکیج الزامی است' });
      db.programBundles = (db.programBundles || []).filter(b => b.id !== id);
      saveDb();
      audit(req, 'admin.program_bundle.delete', { user: admin, msg: id });
      json(res, 200, { ok: true });
    },
  };
}
