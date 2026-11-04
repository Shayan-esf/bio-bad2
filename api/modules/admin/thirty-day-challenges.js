/* Admin -> thirty-day challenges: the ready-made 30-day transformation catalog shown on the
   Today screen. One collection in db.thirtyDayChallenges, edited here and read by
   GET /api/thirty-day-challenges. */

export function adminThirtyDayChallengesRoutes({
  audit, crypto, db, json, readBody, requireAdmin,
  saveDb, seedDefaultThirtyDayChallenges, text
}) {
  const cleanList = (arr, max = 12) =>
    Array.isArray(arr) ? arr.map(x => text(x || '')).filter(Boolean).slice(0, max) : [];

  return {
    'GET /api/admin/thirty-day-challenges': async (req, res) => {
      if (!requireAdmin(req, res, 'thirty_day_challenges', 'view')) return;
      json(res, 200, { ok: true, challenges: db.thirtyDayChallenges || [] });
    },

    'POST /api/admin/thirty-day-challenges/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'thirty_day_challenges', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const title = text(body.title || '').trim();
      if (!title) return json(res, 400, { error: 'عنوان چالش الزامی است' });

      db.thirtyDayChallenges = db.thirtyDayChallenges || [];
      const num = (v, fallback) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : fallback; };

      const fields = {
        title: title.slice(0, 150),
        subtitle: text(body.subtitle || '').trim().slice(0, 300),
        badge: text(body.badge || '').trim().slice(0, 40),
        badgeTone: text(body.badgeTone || 'amber').slice(0, 20),
        category: text(body.category || 'general').slice(0, 30),
        categoryLabel: text(body.categoryLabel || '').trim().slice(0, 60),
        level: text(body.level || '').trim().slice(0, 60),
        durationDays: num(body.durationDays, 30),
        daysPerWeek: num(body.daysPerWeek, 4),
        sessionMinutes: num(body.sessionMinutes, 30),
        equipment: text(body.equipment || '').trim().slice(0, 120),
        image: text(body.image || '').trim().slice(0, 500),
        accentColor: text(body.accentColor || '#f59e0b').slice(0, 20),
        gradient: text(body.gradient || '').slice(0, 120),
        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
      };

      const now = new Date().toISOString();
      let challenge;
      if (body.id) {
        challenge = db.thirtyDayChallenges.find(c => c.id === body.id);
        if (!challenge) return json(res, 404, { error: 'چالش یافت نشد' });
        Object.assign(challenge, fields, { updatedAt: now });
        if (typeof body.active === 'boolean') challenge.active = body.active;
      } else {
        challenge = {
          id: 'ch30_' + crypto.randomBytes(4).toString('hex'),
          ...fields,
          participantsCount: num(body.participantsCount, 0),
          active: body.active !== false,
          createdAt: now,
        };
        db.thirtyDayChallenges.unshift(challenge);
      }

      saveDb();
      audit(req, 'admin.thirtyDayChallenge.save', { user: admin, msg: `${challenge.title} (${challenge.id})` });
      json(res, 200, { ok: true, challenge });
    },

    'POST /api/admin/thirty-day-challenges/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'thirty_day_challenges', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const challenge = (db.thirtyDayChallenges || []).find(c => c.id === body.id);
      if (!challenge) return json(res, 404, { error: 'چالش یافت نشد' });
      challenge.active = !!body.active;
      challenge.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.thirtyDayChallenge.status', { user: admin, msg: `${challenge.id}: active=${challenge.active}` });
      json(res, 200, { ok: true, challenge });
    },

    'POST /api/admin/thirty-day-challenges/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'thirty_day_challenges', 'delete'); if (!admin) return;
      const body = await readBody(req);
      db.thirtyDayChallenges = (db.thirtyDayChallenges || []).filter(c => c.id !== body.id);
      saveDb();
      audit(req, 'admin.thirtyDayChallenge.delete', { user: admin, msg: body.id });
      json(res, 200, { ok: true });
    },

    'POST /api/admin/thirty-day-challenges/seed-defaults': async (req, res) => {
      const admin = requireAdmin(req, res, 'thirty_day_challenges', 'edit'); if (!admin) return;
      const count = seedDefaultThirtyDayChallenges(true);
      audit(req, 'admin.thirtyDayChallenge.seed', { user: admin, count });
      json(res, 200, { ok: true, reseeded: count, challenges: db.thirtyDayChallenges || [] });
    },
  };
}
