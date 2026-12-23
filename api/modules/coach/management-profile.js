import { isAdminUser, isCoachOwner, ownedCoachIds, requireAuth, requireCoachAccess } from './management-auth.js';

export function coachProfileRoutes({
  atomicWrite, crypto, db, EXERCISE_MEDIA_DIR, json, normalizeCoachCertificates, normalizeCoachGallery, path, readBody, readSession, readState, saveDb, text, stateFile, invalidateStateCache,
}) {
  return {
    'GET /api/coach/requests': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const auth = requireCoachAccess(req, res, { db, json, readSession }, coachId);
      if (!auth) return;
      db.coachRequests = db.coachRequests || [];
      let list;
      if (coachId) {
        list = db.coachRequests.filter(r => r.coachId === coachId);
      } else if (auth.isAdmin) {
        list = db.coachRequests;
      } else {
        const owned = ownedCoachIds(db, auth.user);
        list = db.coachRequests.filter(r => owned.has(r.coachId));
      }
      json(res, 200, { requests: list });
    },

    'POST /api/coach/requests/action': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const body = await readBody(req);
      const { requestId, action, note } = body;
      db.coachRequests = db.coachRequests || [];
      const request = db.coachRequests.find(r => r.id === requestId);
      if (!request) return json(res, 404, { error: 'Request not found' });
      const reqCoach = (db.coaches || []).find(c => c.id === request.coachId);
      if (!isAdminUser(user) && !isCoachOwner(user, reqCoach)) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }

      if (action === 'approve') {
        const coach = (db.coaches || []).find(c => c.id === request.coachId);

        // Free coaches are capped on trainees; PRO is unlimited. Approving a request is the moment
        // a new athlete lands on the coach's roster, so that is where the cap is enforced. Re-approving
        // someone already on the roster never counts against the cap.
        const sub = coach?.subscription || {};
        const isPro = sub.tier === 'pro' && (!sub.expiresAt || new Date(sub.expiresAt).getTime() > Date.now());
        const cap = Number((db.coachPackageConfig || {}).freeQuota?.trainees ?? 10);
        db.trainees = db.trainees || [];
        const alreadyTrainee = Boolean(request.userId) && db.trainees.some(t => t.id === request.userId && t.coachId === request.coachId);
        const traineeCount = db.trainees.filter(t => t.coachId === request.coachId).length;
        if (!isPro && !alreadyTrainee && traineeCount >= cap) {
          return json(res, 403, {
            ok: false,
            code: 'trainee_cap_reached',
            error: `سقف ${cap} شاگرد رایگان پر شده است؛ برای افزودن شاگردان بیشتر اشتراک PRO را فعال کنید.`,
          });
        }

        const isSolar = request.serviceType === 'solar';
        request.status = 'approved';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || (isSolar
          ? 'درخواست پکیج سولار شما تایید شد؛ جلسات از صفحه سولار قابل پیگیری است.'
          : 'درخواست شما توسط مربی تایید گردید و برنامه شما به زودی بارگذاری می‌شود.'));

        // Assign coach to user
        if (coach) coach.activeTrainees = (coach.activeTrainees || 0) + 1;
        if (db.users && request.userId) {
          const targetUser = db.users.find(u => u.id === request.userId);
          if (targetUser) {
            if (isSolar) {
              // Solar is its own relationship; it must not take over the workout coach card.
              targetUser.solarCoachId = request.coachId;
              targetUser.solarCoachName = request.coachName;
              targetUser.solarPackageId = request.packageId;
              targetUser.solarPackageTitle = request.packageTitle || 'پکیج سولار';
              targetUser.solarCoachApprovedAt = new Date().toISOString();
            } else {
              targetUser.dedicatedCoachId = request.coachId;
              targetUser.dedicatedCoachName = request.coachName;
              targetUser.dedicatedCoachStatus = 'active';
              targetUser.dedicatedCoachPackage = request.packageTitle || 'پکیج مربیگری اختصاصی';
              targetUser.dedicatedCoachApprovedAt = new Date().toISOString();
            }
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
          level: request.fitnessLevel || 'متوسط',
          membershipTier: request.packageId === 'vip_coaching' ? 'private' : 'semi_private',
          planStatus: 'active',
          planExpiryDays: 30,
          currentPlanName: isSolar ? `پکیج سولار ${coach?.name || 'مربی'}` : `دوره اختصاصی ${coach?.name || 'مربی'}`,
          split: isSolar ? '—' : 'Push / Pull / Legs (PPL)',
          daysPerWeek: isSolar ? 0 : (Number(request.daysPerWeek) || 4),
          biometrics: request.biometrics || { weightKg: 75, bodyFatPct: 15, bmi: 23 },
          injuries: request.injuries || '',
          note: request.note || '',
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
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const body = await readBody(req);
      const {
        coachId, name, category, location, maxCapacity, experienceYears, classesCount, tiktok,
        photoUrl, cardPhotoUrl, bio, aboutStructured, specialty, instagram, telegram, whatsapp,
        bale, sessionPrice, monthlyPackagePrice, vipPackagePrice, showInDedicatedSheet,
        onlineTrainees, virtualUsersCount,
        packages, gallery, certificates, honors, caseStudies, careerTimeline, gymClasses
      } = body;
      db.coaches = db.coaches || [];
      const coach = db.coaches.find(c => c.id === coachId);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      if (!isAdminUser(user) && !isCoachOwner(user, coach)) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }
      if (name !== undefined) coach.name = text(name);
      if (category !== undefined) coach.category = text(category);
      if (location !== undefined) coach.location = text(location);
      if (maxCapacity !== undefined) coach.maxCapacity = Number(maxCapacity) || 20;
      if (experienceYears !== undefined) coach.experienceYears = Number(experienceYears) || 0;
      if (classesCount !== undefined) coach.classesCount = Number(classesCount) || 0;
      if (onlineTrainees !== undefined) coach.onlineTrainees = Number(onlineTrainees) || 0;
      if (virtualUsersCount !== undefined) coach.virtualUsersCount = Number(virtualUsersCount) || 0;
      if (tiktok !== undefined) coach.tiktok = text(tiktok).trim();
      if (photoUrl !== undefined) coach.photoUrl = text(photoUrl);
      if (cardPhotoUrl !== undefined) coach.cardPhotoUrl = text(cardPhotoUrl);
      if (bio !== undefined) coach.bio = text(bio);
      if (aboutStructured !== undefined) coach.aboutStructured = aboutStructured;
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
      if (Array.isArray(honors)) coach.honors = honors;
      if (Array.isArray(caseStudies)) coach.caseStudies = caseStudies;
      if (Array.isArray(careerTimeline)) coach.careerTimeline = careerTimeline;
      if (Array.isArray(gymClasses)) coach.gymClasses = gymClasses;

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
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const isAdmin = isAdminUser(user);
      const body = await readBody(req);
      const { coachId, changes } = body;
      const effectiveUserId = (isAdmin && body.userId) ? body.userId : user.id;
      db.coaches = db.coaches || [];
      let coach = coachId
        ? db.coaches.find(c => c.id === coachId)
        : db.coaches.find(c => c.userId === effectiveUserId);
      if (coach && !isAdmin && !isCoachOwner(user, coach)) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }
      if (!coach) {
        if (!effectiveUserId && !coachId) return json(res, 400, { error: 'شناسه مربی یا کاربر الزامی است' });
        const id = isAdmin && coachId ? coachId : 'c_' + (effectiveUserId || crypto.randomBytes(4).toString('hex'));
        coach = {
          id,
          userId: effectiveUserId,
          name: text(body.name || (changes && changes.name) || 'مربی جدید'),
          specialty: text((changes && changes.specialty) || 'بدنسازی و فیتنس'),
          status: 'pending',
          showInDedicatedSheet: false,
          hasPendingUpdate: true,
          photoUrl: text((changes && changes.photoUrl) || ''),
          cardPhotoUrl: text((changes && changes.cardPhotoUrl) || ''),
          experienceYears: Number(changes && changes.experienceYears) || 0,
          classesCount: Number(changes && changes.classesCount) || 0,
          onlineTrainees: Number(changes && changes.onlineTrainees) || 0,
          virtualUsersCount: Number(changes && changes.virtualUsersCount) || 0,
          bio: text((changes && changes.bio) || ''),
          phone: text((changes && changes.phone) || ''),
          email: text((changes && changes.email) || ''),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        db.coaches.push(coach);
        if (effectiveUserId && db.users) {
          const u = db.users.find(x => x.id === effectiveUserId);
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
        userId: effectiveUserId || coach.userId || undefined,
        isApplication: isApp,
        coachName: text((changes && changes.name) || coach.name),
        coachSpecialty: text((changes && changes.specialty) || coach.specialty),
        coachPhotoUrl: coach.photoUrl || coach.avatarUrl || '',
        submittedAt: new Date().toISOString(),
        status: 'pending',
        changes: {
          name: changes.name !== undefined ? text(changes.name) : coach.name,
          category: changes.category !== undefined ? text(changes.category) : (coach.category || 'crossfit'),
          location: changes.location !== undefined ? text(changes.location) : (coach.location || ''),
          maxCapacity: changes.maxCapacity !== undefined ? Number(changes.maxCapacity) || 20 : (coach.maxCapacity || 20),
          experienceYears: changes.experienceYears !== undefined ? Number(changes.experienceYears) || 0 : coach.experienceYears,
          classesCount: changes.classesCount !== undefined ? Number(changes.classesCount) || 0 : coach.classesCount,
          onlineTrainees: changes.onlineTrainees !== undefined ? Number(changes.onlineTrainees) || 0 : coach.onlineTrainees,
          virtualUsersCount: changes.virtualUsersCount !== undefined ? Number(changes.virtualUsersCount) || 0 : coach.virtualUsersCount,
          photoUrl: changes.photoUrl !== undefined ? text(changes.photoUrl) : (coach.photoUrl || ''),
          cardPhotoUrl: changes.cardPhotoUrl !== undefined ? text(changes.cardPhotoUrl) : (coach.cardPhotoUrl || ''),
          showInDedicatedSheet: changes.showInDedicatedSheet !== undefined ? Boolean(changes.showInDedicatedSheet) : (coach.showInDedicatedSheet !== false),
          bio: changes.bio !== undefined ? text(changes.bio) : (coach.bio || ''),
          aboutStructured: changes.aboutStructured && typeof changes.aboutStructured === 'object' ? changes.aboutStructured : coach.aboutStructured,
          specialty: changes.specialty !== undefined ? text(changes.specialty) : (coach.specialty || ''),
          phone: changes.phone !== undefined ? text(changes.phone) : (coach.phone || ''),
          email: changes.email !== undefined ? text(changes.email) : (coach.email || ''),
          instagram: changes.instagram !== undefined ? text(changes.instagram) : (coach.instagram || ''),
          telegram: changes.telegram !== undefined ? text(changes.telegram) : (coach.telegram || ''),
          whatsapp: changes.whatsapp !== undefined ? text(changes.whatsapp) : (coach.whatsapp || ''),
          bale: changes.bale !== undefined ? text(changes.bale) : (coach.bale || ''),
          tiktok: changes.tiktok !== undefined ? text(changes.tiktok) : (coach.tiktok || ''),
          sessionPrice: changes.sessionPrice !== undefined ? Number(changes.sessionPrice) || 0 : coach.sessionPrice,
          monthlyPackagePrice: changes.monthlyPackagePrice !== undefined ? Number(changes.monthlyPackagePrice) || 0 : coach.monthlyPackagePrice,
          vipPackagePrice: changes.vipPackagePrice !== undefined ? Number(changes.vipPackagePrice) || 0 : coach.vipPackagePrice,
          services: Array.isArray(changes.services) ? changes.services : (coach.services || []),
          packages: Array.isArray(changes.packages) ? changes.packages : (coach.packages || []),
          honors: Array.isArray(changes.honors) ? changes.honors : (coach.honors || []),
          caseStudies: Array.isArray(changes.caseStudies) ? changes.caseStudies : (coach.caseStudies || []),
          careerTimeline: Array.isArray(changes.careerTimeline) ? changes.careerTimeline : (coach.careerTimeline || []),
          gymClasses: Array.isArray(changes.gymClasses) ? changes.gymClasses : (coach.gymClasses || []),
          certificates: Array.isArray(changes.certificates) ? changes.certificates : (coach.certificates || []),
          gallery: Array.isArray(changes.gallery) ? normalizeCoachGallery(changes.gallery) : (coach.gallery || []),
        },
      };

      db.coachProfileRequests.push(requestRecord);
      coach.hasPendingUpdate = true;
      saveDb();
      json(res, 200, { ok: true, request: requestRecord, coach });
    },

    'POST /api/coach/media/upload': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const body = await readBody(req, 25 * 1024 * 1024);
      const dataUri = body.data || body.file;
      if (!dataUri || typeof dataUri !== 'string') {
        return json(res, 400, { error: 'محتوای فایل ارسالی معتبر نیست' });
      }
      const match = /^data:([a-zA-Z0-9/+-]+);base64,(.+)$/.exec(dataUri);
      if (!match) {
        return json(res, 400, { error: 'فرمت Base64 فایل نامعتبر است' });
      }
      const mime = match[1].toLowerCase();
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 20 * 1024 * 1024) {
        return json(res, 400, { error: 'حجم فایل نباید بیش از ۲۰ مگابایت باشد' });
      }
      const extMap = {
        'video/mp4': 'mp4',
        'video/webm': 'webm',
        'image/webp': 'webp',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'application/pdf': 'pdf',
      };
      const ext = extMap[mime];
      if (!ext) {
        return json(res, 400, { error: 'فرمت فایل پشتیبانی نمی‌شود (فقط عکس‌های JPG، PNG، WebP، GIF یا اسناد PDF)' });
      }
      const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16);
      const sanitizedName = text(body.name || 'coach_media').trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30);
      const filename = `${sanitizedName}_${hash}.${ext}`;
      const targetPath = path.join(EXERCISE_MEDIA_DIR, filename);
      atomicWrite(targetPath, buffer);
      json(res, 200, {
        ok: true,
        filename,
        url: `/api/exercise-media/${filename}`,
        size: buffer.length,
        mime,
      });
    },

    'GET /api/coach/profile-request': async (req, res) => {
      const user = requireAuth(req, res, readSession, json);
      if (!user) return;
      const isAdmin = isAdminUser(user);
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || '';
      const userId = url.searchParams.get('userId') || '';
      const owned = isAdmin ? null : ownedCoachIds(db, user);
      if (!isAdmin && coachId && !owned.has(coachId)) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }
      if (!isAdmin && userId && userId !== user.id) {
        return json(res, 403, { ok: false, error: 'not your coach panel' });
      }
      db.coachProfileRequests = db.coachProfileRequests || [];
      const list = db.coachProfileRequests.filter(r => {
        if (coachId && r.coachId !== coachId) return false;
        if (userId && r.userId !== userId) return false;
        if (!isAdmin && !owned.has(r.coachId) && r.userId !== user.id) return false;
        return true;
      });
      const latest = list.slice(-1)[0] || null;
      json(res, 200, { request: latest, requests: list });
    },
  };
}
