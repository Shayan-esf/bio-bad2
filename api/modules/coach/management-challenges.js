import { normalizeChallengeProgram } from '../../challenge-program.js';
import { findUserCoaches, isAdminUser, isCoachOwner, ownedCoachIds, requireAuth, requireCoachAccess } from './management-auth.js';

export function coachChallengeRoutes({
  crypto, db, json, readBody, readSession, saveDb, text,
}) {
  return {
    'GET /api/coach/subscriptions': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const auth = requireCoachAccess(req, res, { db, json, readSession }, coachId);
      if (!auth) return;
      db.coachRequests = db.coachRequests || [];

      // Filter requests for this coach
      let list;
      if (coachId) {
        list = db.coachRequests.filter(r => r.coachId === coachId);
      } else if (auth.isAdmin) {
        list = db.coachRequests;
      } else {
        const owned = ownedCoachIds(db, auth.user);
        list = db.coachRequests.filter(r => owned.has(r.coachId));
      }

      // Convert requests to unified subscription history items
      let subscriptions = list.map(r => {
        const origPrice = Number(r.price) || 1200000;
        const disc = Number(r.discount) || 0;
        return {
          id: r.id,
          coachId: r.coachId,
          coachName: r.coachName,
          traineeId: r.userId,
          traineeName: r.userName || 'ورزشکار بیوپاد',
          traineePhone: r.userPhone || '—',
          packageId: r.packageId || 'monthly_plan',
          packageName: r.packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
          originalPrice: origPrice,
          discount: disc,
          finalPrice: Math.max(0, origPrice - disc),
          status: r.status || 'pending',
          startDate: r.createdAt ? r.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
          endDate: r.reviewedAt ? new Date(new Date(r.reviewedAt).getTime() + 30*86400000).toISOString().slice(0, 10) : '—',
          createdAt: r.createdAt || new Date().toISOString(),
          note: r.note || '',
        };
      });

      // If empty, provide seed subscriptions for display demonstration
      if (subscriptions.length === 0 && coachId) {
        const coach = (db.coaches || []).find(c => c.id === coachId);
        const coachName = coach?.name || 'مربی';
        subscriptions = [
          {
            id: 'sub_seed_1',
            coachId,
            coachName,
            traineeId: 'tr_101',
            traineeName: 'امیرحسین رضایی',
            traineePhone: '۰۹۱۲۴۴۵۵۶۶۷',
            packageId: 'monthly_plan',
            packageName: 'پکیج ماهانه برنامه تمرینی و تغذیه',
            originalPrice: 1400000,
            discount: 200000,
            finalPrice: 1200000,
            status: 'active',
            startDate: '۱۴۰۴/۱۱/۰۱',
            endDate: '۱۴۰۴/۱۲/۰۱',
            createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
            note: 'هدف: کات عضلانی و کاهش چربی',
          },
          {
            id: 'sub_seed_2',
            coachId,
            coachName,
            traineeId: 'tr_102',
            traineeName: 'مریم صادقی',
            traineePhone: '۰۹۳۵۲۲۳۳۴۴۵',
            packageId: 'vip_coaching',
            packageName: 'کوچینگ VIP تمام‌عیار بیوپاد',
            originalPrice: 2800000,
            discount: 0,
            finalPrice: 2800000,
            status: 'active',
            startDate: '۱۴۰۴/۱۰/۱۵',
            endDate: '۱۴۰۴/۱۱/۱۵',
            createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
            note: 'پایش بیومتریک روزانه و چت مستقیم',
          },
          {
            id: 'sub_seed_3',
            coachId,
            coachName,
            traineeId: 'tr_103',
            traineeName: 'پویا مرادی',
            traineePhone: '۰۹۱۸۱۱۱۲۲۳۳',
            packageId: 'single_session',
            packageName: 'جلسه تمرینی خصوصی (آنلاین/حضوری)',
            originalPrice: 400000,
            discount: 50000,
            finalPrice: 350000,
            status: 'expired',
            startDate: '۱۴۰۴/۰۹/۱۰',
            endDate: '۱۴۰۴/۰۹/۱۱',
            createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
            note: 'اصلاح فرم اسکوات و ددلیفت',
          },
        ];
      }

      json(res, 200, { subscriptions });
    },

    'GET /api/coach/challenges': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const auth = requireCoachAccess(req, res, { db, json, readSession }, coachId);
      if (!auth) return;
      db.challenges = db.challenges || [];
      let list;
      if (coachId) {
        list = db.challenges.filter(c => c.coachId === coachId);
      } else if (auth.isAdmin) {
        list = db.challenges.filter(c => c.creatorType === 'coach');
      } else {
        const owned = ownedCoachIds(db, auth.user);
        list = db.challenges.filter(c => c.creatorType === 'coach' && owned.has(c.coachId));
      }
      json(res, 200, { challenges: list });
    },

    'POST /api/coach/challenges': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const body = await readBody(req);
      const {
        coachId,
        coachName,
        title,
        description,
        category,
        targetValue,
        targetUnit,
        exerciseId,
        exerciseName,
        durationDays,
        traineeIds,
        badgeTitle,
        rewardPoints,
      } = body;

      if (!title) return json(res, 400, { error: 'Challenge title is required' });

      db.challenges = db.challenges || [];
      const id = 'ch_coach_' + crypto.randomBytes(4).toString('hex');
      const coach = coachId
        ? (db.coaches || []).find(c => c.id === coachId)
        : findUserCoaches(db, user)[0] || null;
      if (!isAdminUser(user) && (!coach || !isCoachOwner(user, coach))) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }

      const newChallenge = {
        id,
        title: text(title),
        description: text(description || ''),
        category: category || 'workout_count',
        creatorType: 'coach',
        coachId: coachId || coach?.id || 'c_1',
        coachName: coachName || coach?.name || 'مربی اختصاصی',
        coachPhoto: coach?.photoUrl || null,
        targetValue: Number(targetValue) || 10,
        targetUnit: text(targetUnit || 'جلسه'),
        exerciseId: exerciseId || null,
        exerciseName: exerciseName ? text(exerciseName) : null,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + (Number(durationDays) || 30) * 86400000).toISOString(),
        durationDays: Number(durationDays) || 30,
        rewardPoints: Number(rewardPoints) || 300,
        badgeTitle: text(badgeTitle || 'ستاره چالش مربی'),
        isPublic: false,
        traineeIds: Array.isArray(traineeIds) && traineeIds.length > 0 ? traineeIds : ['tr_1', 'u_1', 'guest'],
        participants: [],
        createdAt: new Date().toISOString(),
      };

      db.challenges.unshift(newChallenge);
      saveDb();
      json(res, 200, { ok: true, challenge: newChallenge });
    },

    'POST /api/coach/challenges/delete': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const body = await readBody(req);
      const { id } = body;
      db.challenges = db.challenges || [];
      const idx = db.challenges.findIndex(c => c.id === id);
      if (idx < 0) return json(res, 404, { error: 'Challenge not found' });
      const ch = db.challenges[idx];
      const coach = (db.coaches || []).find(c => c.id === ch.coachId);
      if (!isAdminUser(user) && !isCoachOwner(user, coach)) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }
      db.challenges.splice(idx, 1);
      saveDb();
      json(res, 200, { ok: true });
    },

    /* Coach-created 30-day challenge packages. A submission is not part of the public catalog
       until an admin approves it; on approval the admin module copies it into
       db.thirtyDayChallenges as a normal challenge card with a price and the coach attribution. */
    'GET /api/coach/thirty-day-challenges': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const auth = requireCoachAccess(req, res, { db, json, readSession }, coachId);
      if (!auth) return;
      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      let submissions;
      if (coachId) {
        submissions = db.thirtyDayChallengeSubmissions.filter(s => s.coachId === coachId);
      } else if (auth.isAdmin) {
        submissions = db.thirtyDayChallengeSubmissions;
      } else {
        const owned = ownedCoachIds(db, auth.user);
        submissions = db.thirtyDayChallengeSubmissions.filter(s => owned.has(s.coachId));
      }
      json(res, 200, { submissions });
    },

    'POST /api/coach/thirty-day-challenges/submit': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const isAdmin = isAdminUser(user);
      const body = await readBody(req);
      const coachId = text(body.coachId || '').trim();
      const userId = isAdmin ? text(body.userId || '').trim() : user.id;

      const coach = coachId
        ? (db.coaches || []).find(c => c.id === coachId)
        : (db.coaches || []).find(c => userId && c.userId === userId) || findUserCoaches(db, user)[0];
      if (!coach) return json(res, 404, { error: 'مربی یافت نشد' });
      if (!isAdmin && !isCoachOwner(user, coach)) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }

      const title = text(body.title || '').trim();
      if (!title) return json(res, 400, { error: 'عنوان چالش الزامی است' });

      const safeUrl = value => {
        const raw = text(value || '').trim();
        return /^(https?:\/\/|\/)/.test(raw) ? raw.slice(0, 500) : '';
      };
      const cleanList = (arr, max = 12) =>
        Array.isArray(arr) ? arr.map(x => text(x || '').trim()).filter(Boolean).slice(0, max) : [];
      const num = (value, fallback) => {
        const n = Number(value);
        return Number.isFinite(n) && n >= 0 ? n : fallback;
      };

      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      const now = new Date().toISOString();
      const existing = body.id
        ? (db.thirtyDayChallengeSubmissions.find(s => s.id === body.id) || null)
        : null;
      if (body.id && !existing) return json(res, 404, { error: 'درخواست یافت نشد' });
      if (existing && existing.coachId !== coach.id) {
        return json(res, 403, { error: 'این درخواست متعلق به مربی دیگری است' });
      }
      if (existing && existing.status === 'approved') {
        return json(res, 409, { error: 'چالش تایید‌شده قابل ویرایش نیست؛ برای تغییر با ادمین هماهنگ کنید' });
      }

      const fields = {
        coachId: coach.id,
        coachName: coach.name || text(body.coachName || 'مربی بیوپاد'),
        coachPhoto: coach.photoUrl || coach.avatarUrl || '',
        title: title.slice(0, 150),
        subtitle: text(body.subtitle || '').trim().slice(0, 300),
        badge: text(body.badge || '').trim().slice(0, 40),
        badgeTone: text(body.badgeTone || 'amber').slice(0, 20),
        category: text(body.category || 'general').slice(0, 30),
        categoryLabel: text(body.categoryLabel || '').trim().slice(0, 60),
        level: text(body.level || '').trim().slice(0, 60),
        durationDays: Math.min(120, Math.max(7, Math.round(num(body.durationDays, 30)))),
        daysPerWeek: Math.min(7, Math.max(1, num(body.daysPerWeek, 4))),
        sessionMinutes: Math.min(180, Math.max(5, num(body.sessionMinutes, 30))),
        participantsCount: Math.min(10000000, Math.max(0, Math.round(num(body.participantsCount, 0)))),
        equipment: text(body.equipment || '').trim().slice(0, 120),
        price: Math.round(num(body.price, 0)),
        image: safeUrl(body.image),
        gif: safeUrl(body.gif),
        videoUrl: safeUrl(body.videoUrl),
        accentColor: /^#[0-9a-fA-F]{6}$/.test(String(body.accentColor || '')) ? body.accentColor : '#f59e0b',
        gradient: text(body.gradient || '').slice(0, 120),
        tags: cleanList(body.tags),
        highlights: cleanList(body.highlights),
        targetAudience: cleanList(body.targetAudience, 8),
        expectedOutcome: text(body.expectedOutcome || '').trim().slice(0, 300),
        coachNote: text(body.coachNote || '').trim().slice(0, 600),
        nutritionNote: text(body.nutritionNote || '').trim().slice(0, 500),
        faqs: Array.isArray(body.faqs)
          ? body.faqs.slice(0, 8).map(f => ({
              q: text(f?.q || '').trim().slice(0, 180),
              a: text(f?.a || '').trim().slice(0, 500),
            })).filter(f => f.q && f.a)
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

      let submission;
      if (existing) {
        Object.assign(existing, fields, {
          status: 'pending',
          adminNote: '',
          submittedAt: now,
          updatedAt: now,
        });
        submission = existing;
      } else {
        submission = {
          id: 'chsub_' + crypto.randomBytes(4).toString('hex'),
          ...fields,
          status: 'pending',
          adminNote: '',
          submittedAt: now,
          updatedAt: now,
        };
        db.thirtyDayChallengeSubmissions.unshift(submission);
      }

      saveDb();
      json(res, 200, { ok: true, submission });
    },

    'POST /api/coach/thirty-day-challenges/withdraw': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const body = await readBody(req);
      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions || [];
      const submission = db.thirtyDayChallengeSubmissions.find(s => s.id === body.id);
      if (!submission) return json(res, 404, { error: 'درخواست یافت نشد' });
      const coach = (db.coaches || []).find(c => c.id === submission.coachId);
      if (!isAdminUser(user) && !isCoachOwner(user, coach)) {
        return json(res, 403, { error: 'دسترسی غیرمجاز' });
      }
      if (submission.status === 'approved') {
        return json(res, 409, { error: 'چالش تایید‌شده را نمی‌توان حذف کرد' });
      }
      db.thirtyDayChallengeSubmissions = db.thirtyDayChallengeSubmissions.filter(s => s.id !== submission.id);
      saveDb();
      json(res, 200, { ok: true });
    },
  };
}
