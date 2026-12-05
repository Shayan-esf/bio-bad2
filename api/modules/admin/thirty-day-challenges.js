/* Admin -> thirty-day challenges: the ready-made 30-day transformation catalog shown on the
   Today screen. One collection in db.thirtyDayChallenges, edited here and read by
   GET /api/thirty-day-challenges. */

import { normalizeChallengeProgram } from '../../challenge-program.js';

export function adminThirtyDayChallengesRoutes({
  audit, crypto, db, json, readBody, requireAdmin,
  saveDb, seedDefaultThirtyDayChallenges, text
}) {
  const cleanList = (arr, max = 12) =>
    Array.isArray(arr) ? arr.map(x => text(x || '')).filter(Boolean).slice(0, max) : [];

  const safeUrl = value => {
    const raw = text(value || '').trim();
    return /^(https?:\/\/|\/)/.test(raw) ? raw.slice(0, 500) : '';
  };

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
      const existing = body.id ? db.thirtyDayChallenges.find(c => c.id === body.id) : null;
      if (body.id && !existing) return json(res, 404, { error: 'چالش یافت نشد' });

      const fields = {
        title: title.slice(0, 150),
        subtitle: text(body.subtitle || '').trim().slice(0, 300),
        badge: text(body.badge || '').trim().slice(0, 40),
        badgeTone: text(body.badgeTone || 'amber').slice(0, 20),
        category: text(body.category || 'general').slice(0, 30),
        categoryLabel: text(body.categoryLabel || '').trim().slice(0, 60),
        level: text(body.level || '').trim().slice(0, 60),
        durationDays: Math.min(120, Math.max(7, Math.round(num(body.durationDays, existing?.durationDays || 30)))),
        daysPerWeek: num(body.daysPerWeek, 4),
        sessionMinutes: num(body.sessionMinutes, 30),
        participantsCount: body.participantsCount !== undefined || !existing
          ? Math.min(10000000, Math.max(0, Math.round(Number(body.participantsCount) || 0)))
          : (Number(existing.participantsCount) || 0),
        equipment: text(body.equipment || '').trim().slice(0, 120),
        image: safeUrl(body.image),
        gif: body.gif !== undefined ? safeUrl(body.gif) : (existing?.gif || ''),
        videoUrl: body.videoUrl !== undefined ? safeUrl(body.videoUrl) : (existing?.videoUrl || ''),
        price: body.price !== undefined ? Math.max(0, Math.round(Number(body.price) || 0)) : (Number(existing?.price) || 0),
        coachId: body.coachId !== undefined ? text(body.coachId || '').trim().slice(0, 40) : (existing?.coachId || ''),
        coachName: body.coachName !== undefined ? text(body.coachName || '').trim().slice(0, 80) : (existing?.coachName || ''),
        coachPhoto: body.coachPhoto !== undefined ? safeUrl(body.coachPhoto) : (existing?.coachPhoto || ''),
        accentColor: text(body.accentColor || '#f59e0b').slice(0, 20),
        gradient: text(body.gradient || '').slice(0, 120),
        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
        targetAudience: body.targetAudience !== undefined
          ? cleanList(body.targetAudience, 8)
          : (Array.isArray(existing?.targetAudience) ? existing.targetAudience : []),
        expectedOutcome: body.expectedOutcome !== undefined
          ? text(body.expectedOutcome || '').trim().slice(0, 300)
          : (existing?.expectedOutcome || ''),
        coachNote: body.coachNote !== undefined
          ? text(body.coachNote || '').trim().slice(0, 600)
          : (existing?.coachNote || ''),
        nutritionNote: body.nutritionNote !== undefined
          ? text(body.nutritionNote || '').trim().slice(0, 500)
          : (existing?.nutritionNote || ''),
        faqs: body.faqs !== undefined
          ? (Array.isArray(body.faqs) ? body.faqs.slice(0, 8).map(f => ({
              q: text(f?.q || '').trim().slice(0, 180),
              a: text(f?.a || '').trim().slice(0, 500),
            })).filter(f => f.q && f.a) : [])
          : (Array.isArray(existing?.faqs) ? existing.faqs : []),
        program: body.program !== undefined
          ? normalizeChallengeProgram(body.program)
          : normalizeChallengeProgram(existing?.program),
        attachments: body.attachments !== undefined
          ? (Array.isArray(body.attachments) ? body.attachments.slice(0, 20).map(a => ({
              id: text(a?.id || '').slice(0, 40) || 'att_' + crypto.randomBytes(4).toString('hex'),
              title: text(a?.title || '').trim().slice(0, 160) || 'فایل ضمیمه',
              url: safeUrl(a?.url),
              description: text(a?.description || '').trim().slice(0, 500),
              type: text(a?.type || 'pdf').slice(0, 30),
              isPreview: !!a?.isPreview,
            })).filter(a => a.url) : [])
          : (Array.isArray(existing?.attachments) ? existing.attachments : []),
      };

      const now = new Date().toISOString();
      let challenge;
      if (body.id) {
        challenge = existing;
        Object.assign(challenge, fields, { updatedAt: now });
        if (typeof body.active === 'boolean') challenge.active = body.active;
      } else {
        challenge = {
          id: 'ch30_' + crypto.randomBytes(4).toString('hex'),
          ...fields,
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

    /* Coach submissions waiting for a decision. Approval is the publish step: it copies the
       submission into the catalog above, priced, with the coach attribution on the card. */
    'GET /api/admin/thirty-day-challenges/submissions': async (req, res) => {
      if (!requireAdmin(req, res, 'thirty_day_challenges', 'view')) return;
      const url = new URL(req.url, 'http://localhost');
      const status = url.searchParams.get('status') || 'pending';
      const all = db.thirtyDayChallengeSubmissions || [];
      const submissions = status === 'all' ? all : all.filter(s => s.status === status);
      json(res, 200, { ok: true, submissions });
    },

    'POST /api/admin/thirty-day-challenges/submissions/review': async (req, res) => {
      const admin = requireAdmin(req, res, 'thirty_day_challenges', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const action = body.action === 'approve' ? 'approve' : body.action === 'reject' ? 'reject' : '';
      if (!action) return json(res, 400, { error: 'عملیات بررسی نامعتبر است' });

      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      const submission = db.thirtyDayChallengeSubmissions.find(s => s.id === body.id);
      if (!submission) return json(res, 404, { error: 'درخواست یافت نشد' });
      if (submission.status !== 'pending') {
        return json(res, 409, { error: 'این درخواست قبلاً بررسی شده است' });
      }

      const now = new Date().toISOString();
      const note = text(body.note || '').trim().slice(0, 300);
      const reviewer = admin.name || admin.phone || admin.id || 'admin';

      if (action === 'reject') {
        submission.status = 'rejected';
        submission.adminNote = note;
        submission.reviewedAt = now;
        submission.reviewedBy = reviewer;
        saveDb();
        audit(req, 'admin.thirtyDayChallenge.reject', { user: admin, msg: `${submission.title} (${submission.id})` });
        return json(res, 200, { ok: true, submission });
      }

      db.thirtyDayChallenges = db.thirtyDayChallenges || [];
      const challenge = {
        id: 'ch30_' + crypto.randomBytes(4).toString('hex'),
        title: submission.title,
        subtitle: submission.subtitle,
        badge: submission.badge || 'پیشنهاد مربی',
        badgeTone: submission.badgeTone || 'cyan',
        category: submission.category || 'general',
        categoryLabel: submission.categoryLabel || 'چالش ۳۰ روزه مربی',
        level: submission.level || '',
        durationDays: Math.min(120, Math.max(7, Math.round(Number(submission.durationDays) || 30))),
        daysPerWeek: Number(submission.daysPerWeek) || 4,
        sessionMinutes: Number(submission.sessionMinutes) || 30,
        equipment: submission.equipment || '',
        image: submission.image || submission.gif || '',
        gif: submission.gif || '',
        videoUrl: submission.videoUrl || '',
        price: Number(submission.price) || 0,
        coachId: submission.coachId || '',
        coachName: submission.coachName || '',
        coachPhoto: submission.coachPhoto || '',
        accentColor: submission.accentColor || '#f59e0b',
        gradient: submission.gradient || '',
        tags: cleanList(submission.tags),
        highlights: cleanList(submission.highlights),
        targetAudience: cleanList(submission.targetAudience, 8),
        expectedOutcome: text(submission.expectedOutcome || '').trim().slice(0, 300),
        coachNote: text(submission.coachNote || '').trim().slice(0, 600),
        nutritionNote: text(submission.nutritionNote || '').trim().slice(0, 500),
        faqs: Array.isArray(submission.faqs) ? submission.faqs : [],
        participantsCount: Math.max(0, Math.round(Number(submission.participantsCount) || 0)),
        program: normalizeChallengeProgram(submission.program),
        attachments: Array.isArray(submission.attachments) ? submission.attachments : [],
        active: true,
        sourceSubmissionId: submission.id,
        createdAt: now,
        updatedAt: now,
      };
      db.thirtyDayChallenges.unshift(challenge);

      submission.status = 'approved';
      submission.challengeId = challenge.id;
      submission.adminNote = note;
      submission.reviewedAt = now;
      submission.reviewedBy = reviewer;

      saveDb();
      audit(req, 'admin.thirtyDayChallenge.approve', { user: admin, msg: `${submission.title} (${challenge.id})` });
      json(res, 200, { ok: true, submission, challenge });
    },
  };
}
