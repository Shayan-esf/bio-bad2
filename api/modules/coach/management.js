/* Coach dashboard: trainees and subscriptions, challenges a coach runs, and the coach's own profile requests.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function coachManagementRoutes({
  crypto, db, json, loadCheckinStore, normalizeCoachCertificates,
  normalizeCoachGallery, readBody, saveDb, text
}) {
  return {
    'GET /api/coach/my-trainees': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.trainees = db.trainees || [];
      const list = coachId ? db.trainees.filter(t => t.coachId === coachId) : db.trainees;
      const enrichedList = list.map(t => {
        try {
          const doc = loadCheckinStore(t.id);
          const pendingCheckins = (doc?.checkins || []).filter(c => c.status === 'pending_review');
          const latestCheckin = doc?.checkins?.[0] || null;
          return {
            ...t,
            hasPendingCheckin: pendingCheckins.length > 0,
            pendingCheckinCount: pendingCheckins.length,
            latestCheckin: latestCheckin ? {
              id: latestCheckin.id,
              weekNumber: latestCheckin.weekNumber,
              submittedAt: latestCheckin.submittedAt,
              status: latestCheckin.status,
              fastingWeightKg: latestCheckin.fastingWeightKg,
              jointPainCount: (latestCheckin.jointPain || []).length,
            } : null,
          };
        } catch {
          return t;
        }
      });
      json(res, 200, { trainees: enrichedList });
    },

    'GET /api/coach/requests': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.coachRequests = db.coachRequests || [];
      let list = db.coachRequests;
      if (coachId) {
        list = list.filter(r => r.coachId === coachId);
      }
      json(res, 200, { requests: list });
    },

    'POST /api/coach/requests/action': async (req, res) => {
      const body = await readBody(req);
      const { requestId, action, note } = body;
      db.coachRequests = db.coachRequests || [];
      const request = db.coachRequests.find(r => r.id === requestId);
      if (!request) return json(res, 404, { error: 'Request not found' });

      if (action === 'approve') {
        request.status = 'approved';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || 'درخواست شما توسط مربی تایید گردید و برنامه شما به زودی بارگذاری می‌شود.');

        // Assign coach to user
        const coach = (db.coaches || []).find(c => c.id === request.coachId);
        if (coach) coach.activeTrainees = (coach.activeTrainees || 0) + 1;
        if (db.users && request.userId) {
          const targetUser = db.users.find(u => u.id === request.userId);
          if (targetUser) {
            targetUser.dedicatedCoachId = request.coachId;
            targetUser.dedicatedCoachName = request.coachName;
            targetUser.dedicatedCoachStatus = 'active';
            targetUser.dedicatedCoachPackage = request.packageTitle || 'پکیج مربیگری اختصاصی';
            targetUser.dedicatedCoachApprovedAt = new Date().toISOString();
          }
        }

        // Add to trainees list for trainer dashboard
        db.trainees = db.trainees || [];
        const traineeRecord = {
          id: request.userId || 'tr_' + crypto.randomBytes(4).toString('hex'),
          coachId: request.coachId,
          coachName: request.coachName,
          name: request.userName || 'شاگرد جدید',
          initials: (request.userName || 'ش‌ج').slice(0, 2),
          phone: request.userPhone || '',
          goal: request.goal || 'تناسب اندام و هایپرتروفی',
          level: 'متوسط',
          membershipTier: request.packageId === 'vip_coaching' ? 'private' : 'semi_private',
          planStatus: 'active',
          planExpiryDays: 30,
          currentPlanName: `دوره اختصاصی ${coach?.name || 'مربی'}`,
          split: 'Push / Pull / Legs (PPL)',
          daysPerWeek: 4,
          biometrics: request.biometrics || { weightKg: 75, bodyFatPct: 15, bmi: 23 },
          joinedAt: new Date().toISOString(),
        };
        const existingTraineeIdx = db.trainees.findIndex(t => t.id === traineeRecord.id);
        if (existingTraineeIdx >= 0) {
          db.trainees[existingTraineeIdx] = { ...db.trainees[existingTraineeIdx], ...traineeRecord };
        } else {
          db.trainees.unshift(traineeRecord);
        }
      } else if (action === 'reject') {
        request.status = 'rejected';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || 'متاسفانه به علت تکمیل ظرفیت مربی یا عدم تطابق شرایط، امکان پذیرش در این دوره میسر نشد.');
      } else {
        return json(res, 400, { error: 'Invalid action. Must be approve or reject.' });
      }

      saveDb();
      json(res, 200, { ok: true, request });
    },

    'POST /api/coach/profile': async (req, res) => {
      const body = await readBody(req);
      const { coachId, photoUrl, bio, specialty, instagram, telegram, whatsapp, bale, sessionPrice, monthlyPackagePrice, vipPackagePrice, showInDedicatedSheet, packages, gallery, certificates } = body;
      db.coaches = db.coaches || [];
      const coach = db.coaches.find(c => c.id === coachId);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      if (photoUrl !== undefined) coach.photoUrl = text(photoUrl);
      if (bio !== undefined) coach.bio = text(bio);
      if (specialty !== undefined) coach.specialty = text(specialty);
      if (instagram !== undefined) coach.instagram = text(instagram).trim();
      if (telegram !== undefined) coach.telegram = text(telegram).trim();
      if (whatsapp !== undefined) coach.whatsapp = text(whatsapp).trim();
      if (bale !== undefined) coach.bale = text(bale).trim();
      if (sessionPrice !== undefined) coach.sessionPrice = Number(sessionPrice) || 0;
      if (monthlyPackagePrice !== undefined) coach.monthlyPackagePrice = Number(monthlyPackagePrice) || 0;
      if (vipPackagePrice !== undefined) coach.vipPackagePrice = Number(vipPackagePrice) || 0;
      if (showInDedicatedSheet !== undefined) coach.showInDedicatedSheet = Boolean(showInDedicatedSheet);
      if (gallery !== undefined) coach.gallery = normalizeCoachGallery(gallery);
      if (certificates !== undefined) coach.certificates = normalizeCoachCertificates(certificates);

      if (Array.isArray(packages)) {
        coach.packages = packages.map((p, idx) => ({
          id: p.id || `pkg_${idx + 1}_${crypto.randomBytes(3).toString('hex')}`,
          name: text(p.name || p.title || 'پکیج مربیگری'),
          title: text(p.name || p.title || 'پکیج مربیگری'),
          description: text(p.description || p.desc || ''),
          desc: text(p.description || p.desc || ''),
          category: p.category || 'workout',
          price: Number(p.price) || 0,
          discount: Number(p.discount) || 0,
          discountActive: Boolean(p.discountActive),
          active: p.active !== false,
          period: p.period || 'ماهانه',
          updatedAt: new Date().toISOString(),
        }));

        // Auto update legacy prices if found
        const sessionPkg = coach.packages.find(p => p.id === 'single_session' || p.category === 'private_session');
        if (sessionPkg && sessionPkg.price) coach.sessionPrice = sessionPkg.price;
        const monthlyPkg = coach.packages.find(p => p.id === 'monthly_plan' || p.category === 'combo');
        if (monthlyPkg && monthlyPkg.price) coach.monthlyPackagePrice = monthlyPkg.price;
        const vipPkg = coach.packages.find(p => p.id === 'vip_coaching' || p.category === 'vip');
        if (vipPkg && vipPkg.price) coach.vipPackagePrice = vipPkg.price;
      }

      coach.updatedAt = new Date().toISOString();
      saveDb();
      json(res, 200, { ok: true, coach });
    },

    'POST /api/coach/profile-request': async (req, res) => {
      const body = await readBody(req);
      const { coachId, changes } = body;
      db.coaches = db.coaches || [];
      let coach = db.coaches.find(c => c.id === coachId || (body.userId && c.userId === body.userId));
      if (!coach) {
        if (!body.userId && !coachId) return json(res, 400, { error: 'شناسه مربی یا کاربر الزامی است' });
        const id = coachId || 'c_' + (body.userId || crypto.randomBytes(4).toString('hex'));
        coach = {
          id,
          userId: body.userId,
          name: text(body.name || (changes && changes.name) || 'مربی جدید'),
          specialty: text((changes && changes.specialty) || 'بدنسازی و فیتنس'),
          status: 'pending',
          showInDedicatedSheet: false,
          hasPendingUpdate: true,
          photoUrl: text((changes && changes.photoUrl) || ''),
          bio: text((changes && changes.bio) || ''),
          phone: text((changes && changes.phone) || ''),
          email: text((changes && changes.email) || ''),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        db.coaches.push(coach);
        if (body.userId && db.users) {
          const u = db.users.find(x => x.id === body.userId);
          if (u) {
            u.coachId = id;
            u.isCoach = true;
            if (u.tier !== 'coach') u.tier = 'coach';
          }
        }
      }

      db.coachProfileRequests = db.coachProfileRequests || [];
      const requestId = 'cpr_' + crypto.randomBytes(4).toString('hex');
      const isApp = Boolean(body.isApplication || (changes && changes.isApplication));
      if (isApp) coach.isApplication = true;
      const requestRecord = {
        id: requestId,
        coachId: coach.id,
        userId: body.userId || coach.userId || undefined,
        isApplication: isApp,
        coachName: text((changes && changes.name) || coach.name),
        coachSpecialty: text((changes && changes.specialty) || coach.specialty),
        coachPhotoUrl: coach.photoUrl || coach.avatarUrl || '',
        submittedAt: new Date().toISOString(),
        status: 'pending',
        changes: {
          name: changes.name !== undefined ? text(changes.name) : coach.name,
          experienceYears: changes.experienceYears !== undefined ? Number(changes.experienceYears) || 0 : coach.experienceYears,
          photoUrl: changes.photoUrl !== undefined ? text(changes.photoUrl) : (coach.photoUrl || ''),
          bio: changes.bio !== undefined ? text(changes.bio) : (coach.bio || ''),
          specialty: changes.specialty !== undefined ? text(changes.specialty) : (coach.specialty || ''),
          phone: changes.phone !== undefined ? text(changes.phone) : (coach.phone || ''),
          email: changes.email !== undefined ? text(changes.email) : (coach.email || ''),
          instagram: changes.instagram !== undefined ? text(changes.instagram) : (coach.instagram || ''),
          telegram: changes.telegram !== undefined ? text(changes.telegram) : (coach.telegram || ''),
          whatsapp: changes.whatsapp !== undefined ? text(changes.whatsapp) : (coach.whatsapp || ''),
          bale: changes.bale !== undefined ? text(changes.bale) : (coach.bale || ''),
          sessionPrice: changes.sessionPrice !== undefined ? Number(changes.sessionPrice) || 0 : coach.sessionPrice,
          monthlyPackagePrice: changes.monthlyPackagePrice !== undefined ? Number(changes.monthlyPackagePrice) || 0 : coach.monthlyPackagePrice,
          vipPackagePrice: changes.vipPackagePrice !== undefined ? Number(changes.vipPackagePrice) || 0 : coach.vipPackagePrice,
          services: Array.isArray(changes.services) ? changes.services : (coach.services || []),
          packages: Array.isArray(changes.packages) ? changes.packages : (coach.packages || []),
          honors: Array.isArray(changes.honors) ? changes.honors : (coach.honors || []),
          caseStudies: Array.isArray(changes.caseStudies) ? changes.caseStudies : (coach.caseStudies || []),
          certificates: Array.isArray(changes.certificates) ? changes.certificates : (coach.certificates || []),
        },
      };

      db.coachProfileRequests.push(requestRecord);
      coach.hasPendingUpdate = true;
      saveDb();
      json(res, 200, { ok: true, request: requestRecord, coach });
    },

    'GET /api/coach/profile-request': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const userId = url.searchParams.get('userId') || '';
      db.coachProfileRequests = db.coachProfileRequests || [];
      const list = coachId || userId
        ? db.coachProfileRequests.filter(r => (coachId && r.coachId === coachId) || (userId && r.userId === userId))
        : db.coachProfileRequests;
      const latest = list.slice(-1)[0] || null;
      json(res, 200, { request: latest, requests: list });
    },

    'GET /api/coach/subscriptions': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      db.coachRequests = db.coachRequests || [];

      // Filter requests for this coach
      let list = coachId ? db.coachRequests.filter(r => r.coachId === coachId) : db.coachRequests;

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
      db.challenges = db.challenges || [];
      const list = coachId
        ? db.challenges.filter(c => c.coachId === coachId)
        : db.challenges.filter(c => c.creatorType === 'coach');
      json(res, 200, { challenges: list });
    },

    'POST /api/coach/challenges': async (req, res) => {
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
      const coach = (db.coaches || []).find(c => c.id === coachId);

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
      const body = await readBody(req);
      const { id } = body;
      db.challenges = db.challenges || [];
      const idx = db.challenges.findIndex(c => c.id === id);
      if (idx >= 0) {
        db.challenges.splice(idx, 1);
        saveDb();
      }
      json(res, 200, { ok: true });
    },

  };
}
