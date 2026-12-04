/* Admin -> coaches: the coach roster, coach and profile requests, and trainee plan/extension/reassignment tools.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminCoachesRoutes({
  audit, crypto, db, json, normalizeCoachCertificates,
  normalizeCoachGallery, readBody, requireAdmin, saveDb, sessions,
  text
}) {
  return {
    'GET /api/admin/coaches': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const coaches = db.coaches || [];
      const coachUsers = (db.users || [])
        .filter(u => u.tier === 'coach' || u.role === 'coach' || u.role === 'trainer' || u.isCoach || u.subscription?.tier === 'coach')
        .map(u => {
          const linkedCoach = coaches.find(c => c.userId === u.id || c.id === u.coachId || (u.phone && c.phone === u.phone));
          return {
            id: u.id,
            name: u.name,
            phone: u.phone || '',
            email: u.email || '',
            tier: u.tier || 'coach',
            role: u.role || 'coach',
            coachId: linkedCoach?.id || u.coachId || null,
            hasCoachProfile: Boolean(linkedCoach),
            status: linkedCoach ? linkedCoach.status : 'unregistered',
            showInDedicatedSheet: linkedCoach ? linkedCoach.showInDedicatedSheet !== false : false,
            specialty: linkedCoach?.specialty || 'مربی تخصصی بیوپاد',
            photoUrl: linkedCoach?.photoUrl || '',
          };
        });
      json(res, 200, { coaches, coachUsers });
    },

    'GET /api/admin/coach-subscriptions/requests': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      json(res, 200, { ok: true, requests: db.coachSubscriptionRequests });
    },

    'POST /api/admin/coach-subscriptions/review': async (req, res) => {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const body = await readBody(req);
      const { requestId, action, rejectReason } = body;
      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const request = db.coachSubscriptionRequests.find(r => r.id === requestId);
      if (!request) return json(res, 404, { ok: false, error: 'درخواست یافت نشد' });

      if (action === 'approve') {
        const coach = (db.coaches || []).find(c => c.id === request.coachId);
        if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

        const cycle = request.cycle || 'monthly';
        const days = cycle === 'halfYear' ? 180 : 30;
        const now = Date.now();
        coach.subscription = coach.subscription || {};
        const baseExpiry = (coach.subscription.expiresAt && new Date(coach.subscription.expiresAt).getTime() > now)
          ? new Date(coach.subscription.expiresAt).getTime()
          : now;
        const newExpiry = new Date(baseExpiry + days * 86400000).toISOString();

        const config = db.coachPackageConfig || {};
        const proQuotaCfg = config.proQuota || { workoutPlans: 6, dietPlans: 2, supplementPlans: 2, questionnaires: 10, discountPct: 50 };
        const hadActivePro = coach.subscription.tier === 'pro' && coach.subscription.expiresAt && new Date(coach.subscription.expiresAt).getTime() > now;

        coach.subscription.tier = 'pro';
        coach.subscription.cycle = cycle;
        coach.subscription.status = 'active';
        coach.subscription.expiresAt = newExpiry;
        coach.subscription.updatedAt = new Date().toISOString();
        coach.subscription.quota = {
          workoutPlans: Number(proQuotaCfg.workoutPlans ?? 6),
          dietPlans: Number(proQuotaCfg.dietPlans ?? 2),
          supplementPlans: Number(proQuotaCfg.supplementPlans ?? 2),
          questionnaires: Number(proQuotaCfg.questionnaires ?? 10),
          discountPct: Number(proQuotaCfg.discountPct ?? 50),
          freeTraineesUnlimited: true,
        };

        const invoiceId = 'inv_' + crypto.randomBytes(4).toString('hex');
        coach.subscription.events = [
          {
            id: 'sev_' + crypto.randomBytes(3).toString('hex'),
            type: hadActivePro ? 'renew' : 'purchase',
            at: new Date().toISOString(),
            tier: 'pro',
            cycle,
            days,
            amount: request.amount || 0,
            by: admin.name || 'مدیر کل',
            source: 'card_to_card',
            expiresAt: newExpiry,
            invoiceId,
            requestId: request.id,
            refNumber: request.refNumber || '',
          },
          ...(coach.subscription.events || []),
        ].slice(0, 60);

        request.status = 'approved';
        request.reviewedAt = new Date().toISOString();
        request.reviewedBy = admin.name || 'admin';
        saveDb();

        return json(res, 200, { ok: true, message: 'درخواست تایید و اشتراک PRO فعال شد', request, coach });
      } else if (action === 'reject') {
        request.status = 'rejected';
        request.rejectReason = rejectReason || 'عدم تایید رسید واریزی';
        request.reviewedAt = new Date().toISOString();
        request.reviewedBy = admin.name || 'admin';
        saveDb();

        return json(res, 200, { ok: true, message: 'درخواست رد شد', request });
      } else {
        return json(res, 400, { ok: false, error: 'عملیات نامعتبر است' });
      }
    },

    'POST /api/admin/coach-packages/bank-info': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const body = await readBody(req);
      db.coachPackageConfig = db.coachPackageConfig || {};
      db.coachPackageConfig.bankInfo = {
        bankName: String(body.bankName || '').trim(),
        cardNumber: String(body.cardNumber || '').trim(),
        cardHolder: String(body.cardHolder || '').trim(),
        shabaNumber: String(body.shabaNumber || '').trim(),
        updatedAt: new Date().toISOString(),
      };
      saveDb();
      return json(res, 200, { ok: true, bankInfo: db.coachPackageConfig.bankInfo });
    },

    'POST /api/admin/coaches/save': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      if (!body.name) return json(res, 400, { error: 'Coach name is required' });
      const id = body.id || 'c_' + crypto.randomBytes(4).toString('hex');
      const existingIdx = (db.coaches || []).findIndex(c => c.id === id);
      const existing = existingIdx >= 0 ? db.coaches[existingIdx] : {};
      // The admin form edits the three headline prices; keep the matching package tiers in step
      // with them instead of letting the profile page keep showing a stale price.
      const pricedPackages = {
        single_session: Number(body.sessionPrice) || existing.sessionPrice || 350000,
        monthly_plan: Number(body.monthlyPackagePrice) || existing.monthlyPackagePrice || 1200000,
        vip_coaching: Number(body.vipPackagePrice) || existing.vipPackagePrice || 2400000,
      };
      const nextSolarEnabled = body.solarEnabled !== undefined ? Boolean(body.solarEnabled) : (existing.solarEnabled || false);
      const nextSolarPublic = body.solarPublic !== undefined ? Boolean(body.solarPublic) : Boolean(existing.solarPublic);
      const coachRecord = {
        ...existing,
        id,
        userId: body.userId || existing.userId || undefined,
        name: text(body.name),
        specialty: text(body.specialty || 'بدنسازی و تناسب اندام'),
        phone: text(body.phone || ''),
        email: text(body.email || ''),
        photoUrl: text(body.photoUrl || body.avatarUrl || existing.photoUrl || ''),
        cardPhotoUrl: body.cardPhotoUrl !== undefined ? text(body.cardPhotoUrl) : (existing.cardPhotoUrl || ''),
        avatarUrl: text(body.photoUrl || body.avatarUrl || existing.photoUrl || ''),
        bio: text(body.bio || existing.bio || 'مربی رسمی و تخصصی بیوپاد'),
        category: body.category || existing.category || 'crossfit',
        status: body.status || existing.status || 'verified',
        instagram: body.instagram !== undefined ? text(body.instagram) : (existing.instagram || ''),
        telegram: body.telegram !== undefined ? text(body.telegram) : (existing.telegram || ''),
        whatsapp: body.whatsapp !== undefined ? text(body.whatsapp) : (existing.whatsapp || ''),
        bale: body.bale !== undefined ? text(body.bale) : (existing.bale || ''),
        showInDedicatedSheet: body.showInDedicatedSheet !== undefined ? Boolean(body.showInDedicatedSheet) : (existing.showInDedicatedSheet !== undefined ? existing.showInDedicatedSheet : true),
        solarEnabled: nextSolarEnabled,
        solarPublic: nextSolarEnabled && nextSolarPublic,
        sessionPrice: Number(body.sessionPrice) || existing.sessionPrice || 350000,
        monthlyPackagePrice: Number(body.monthlyPackagePrice) || existing.monthlyPackagePrice || 1200000,
        vipPackagePrice: Number(body.vipPackagePrice) || existing.vipPackagePrice || 2400000,
        activeTrainees: Number(body.activeTrainees) || existing.activeTrainees || 0,
        maxCapacity: Number(body.maxCapacity) || existing.maxCapacity || 20,
        commissionPct: Number(body.commissionPct) || existing.commissionPct || 15,
        classesCount: Number(body.classesCount) || existing.classesCount || 1,
        ...(body.gallery !== undefined
          ? { gallery: normalizeCoachGallery(body.gallery) }
          : (Array.isArray(existing.gallery) ? { gallery: existing.gallery } : {})),
        ...(body.certificates !== undefined
          ? { certificates: normalizeCoachCertificates(body.certificates) }
          : (Array.isArray(existing.certificates) ? { certificates: existing.certificates } : {})),
        experienceYears: Number(body.experienceYears) || existing.experienceYears || 5,
        joinDate: body.joinDate || existing.joinDate || new Date().toISOString().slice(0, 10),
        services: Array.isArray(body.services) && body.services.length ? body.services : (existing.services || ['طراحی برنامه تمرینی اختصاصی', 'رژیم غذایی هدفمند', 'آنالیز فرم حرکات', 'پشتیبانی مستقیم']),
        location: body.location !== undefined ? text(body.location) : (existing.location || ''),
        tiktok: body.tiktok !== undefined ? text(body.tiktok) : (existing.tiktok || ''),
        onlineTrainees: body.onlineTrainees !== undefined ? Number(body.onlineTrainees) || 0 : (existing.onlineTrainees || 0),
        virtualUsersCount: body.virtualUsersCount !== undefined ? Number(body.virtualUsersCount) || 0 : (existing.virtualUsersCount || 0),
        ...(body.aboutStructured !== undefined
          ? { aboutStructured: body.aboutStructured && typeof body.aboutStructured === 'object' ? body.aboutStructured : null }
          : {}),
        ...(Array.isArray(body.caseStudies) ? { caseStudies: body.caseStudies.slice(0, 24) } : {}),
        ...(Array.isArray(body.careerTimeline) ? { careerTimeline: body.careerTimeline.slice(0, 24) } : {}),
        ...(Array.isArray(body.gymClasses) ? { gymClasses: body.gymClasses.slice(0, 24) } : {}),
        honors: Array.isArray(body.honors) ? body.honors : (Array.isArray(existing.honors) ? existing.honors : []),
        packages: Array.isArray(body.packages) && body.packages.length ? body.packages.map((p, idx) => {
          // The public tuition matrix reads title/desc while the editor writes name/description.
          // Store both spellings, as /api/coach/profile does, or a saved package renders blank.
          const title = text(p.title || p.name || 'پکیج مربیگری');
          const desc = text(p.desc || p.description || '');
          return {
            ...p,
            id: p.id || `pkg_${idx + 1}_${crypto.randomBytes(3).toString('hex')}`,
            name: title,
            title,
            description: desc,
            desc,
            category: p.category || 'workout',
            price: Number(p.price) || 0,
            discount: Number(p.discount) || 0,
            discountActive: Boolean(p.discountActive),
            active: p.active !== false,
            period: p.period || 'ماهانه',
          };
        }) : (
          Array.isArray(existing.packages) && existing.packages.length
            ? existing.packages.map(p => (pricedPackages[p.id] ? { ...p, price: pricedPackages[p.id] } : p))
            : [
              { id: 'single_session', title: 'جلسه تمرینی خصوصی (حضوری/آنلاین)', price: pricedPackages.single_session, period: 'هر جلسه', desc: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی' },
              { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: pricedPackages.monthly_plan, period: 'ماهانه', desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم' },
              { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: pricedPackages.vip_coaching, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم' },
            ]
        ),
        updatedAt: new Date().toISOString(),
      };
      delete coachRecord.rating;
      db.coaches = db.coaches || [];
      if (existingIdx >= 0) {
        db.coaches[existingIdx] = coachRecord;
      } else {
        db.coaches.push(coachRecord);
      }
      if (coachRecord.userId && db.users) {
        const targetUser = db.users.find(u => u.id === coachRecord.userId);
        if (targetUser) {
          targetUser.coachId = id;
          targetUser.isCoach = true;
          if (targetUser.tier !== 'coach') targetUser.tier = 'coach';
        }
      }
      saveDb();
      audit(req, 'admin.coach.save', { user: admin, msg: coachRecord.name });
      json(res, 200, { ok: true, coach: coachRecord });
    },

    'POST /api/admin/coaches/toggle-sheet': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const coach = (db.coaches || []).find(c => c.id === body.id);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      coach.showInDedicatedSheet = body.showInDedicatedSheet !== undefined ? Boolean(body.showInDedicatedSheet) : !coach.showInDedicatedSheet;
      coach.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.coach.toggleSheet', { user: admin, msg: `${coach.name} -> ${coach.showInDedicatedSheet}` });
      json(res, 200, { ok: true, coach });
    },

    'POST /api/admin/coaches/toggle-solar': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const coach = (db.coaches || []).find(c => c.id === body.id);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      if (body.solarEnabled !== undefined) {
        coach.solarEnabled = Boolean(body.solarEnabled);
      } else if (body.solarPublic === undefined) {
        coach.solarEnabled = !coach.solarEnabled;
      }
      if (body.solarPublic !== undefined) {
        coach.solarPublic = Boolean(body.solarPublic);
      }
      // A service that is not enabled cannot stay published on the solar shelf.
      if (!coach.solarEnabled) coach.solarPublic = false;
      coach.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.coach.toggleSolar', { user: admin, msg: `${coach.name} -> ${coach.solarEnabled}` });
      json(res, 200, { ok: true, coach });
    },

    // Feature access (personal or group): one endpoint covers both. Pass a single id for a
    // personal change or a group of ids for a bulk apply. `solar` stays synced with the
    // historical `solarEnabled` flag so the panel, backend guard and public profile agree.
    'POST /api/admin/coaches/features': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const ids = Array.isArray(body.ids) ? body.ids : (body.id ? [body.id] : []);
      const feats = body.features && typeof body.features === 'object' ? body.features : null;
      if (!ids.length || !feats || !Object.keys(feats).length) {
        return json(res, 400, { error: 'ids and features are required' });
      }
      const updated = [];
      for (const id of ids) {
        const coach = (db.coaches || []).find(c => c.id === id);
        if (!coach) continue;
        coach.features = { ...(coach.features && typeof coach.features === 'object' ? coach.features : {}) };
        for (const [key, value] of Object.entries(feats)) {
          if (typeof value !== 'boolean') continue;
          coach.features[key] = value;
          if (key === 'solar') coach.solarEnabled = value;
        }
        coach.updatedAt = new Date().toISOString();
        updated.push(coach);
      }
      saveDb();
      audit(req, 'admin.coach.features', { user: admin, msg: `${updated.length} coach(es) -> ${JSON.stringify(feats)}` });
      json(res, 200, { ok: true, coaches: updated });
    },

    'POST /api/admin/coaches/status': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const coach = (db.coaches || []).find(c => c.id === body.id);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      coach.status = body.status;
      coach.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.coach.status', { user: admin, msg: `${coach.name} -> ${body.status}` });
      json(res, 200, { ok: true, coach });
    },

    'POST /api/admin/coaches/delete': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const coach = (db.coaches || []).find(c => c.id === body.id);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      db.coaches = (db.coaches || []).filter(c => c.id !== body.id);
      saveDb();
      audit(req, 'admin.coach.delete', { user: admin, msg: coach.name });
      json(res, 200, { ok: true });
    },

    'GET /api/admin/coach-requests': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const requests = (db.coachRequests || []).slice().reverse();
      json(res, 200, { requests });
    },

    'POST /api/admin/coach-requests/action': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const { requestId, action, note } = body;
      db.coachRequests = db.coachRequests || [];
      const request = db.coachRequests.find(r => r.id === requestId);
      if (!request) return json(res, 404, { error: 'Request not found' });
  
      if (action === 'approve') {
        const isSolar = request.serviceType === 'solar';
        request.status = 'approved';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || (isSolar
          ? 'درخواست پکیج سولار شما تایید شد؛ جلسات از صفحه سولار قابل پیگیری است.'
          : 'درخواست شما توسط مربی تایید گردید و برنامه شما به زودی بارگذاری می‌شود.'));
  
        // Assign coach to the user
        const coach = (db.coaches || []).find(c => c.id === request.coachId);
        if (coach) {
          coach.activeTrainees = (coach.activeTrainees || 0) + 1;
        }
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
          level: 'متوسط',
          membershipTier: request.packageId === 'vip_coaching' ? 'private' : 'semi_private',
          planStatus: 'active',
          planExpiryDays: 30,
          currentPlanName: isSolar ? `پکیج سولار ${coach?.name || 'مربی'}` : `دوره اختصاصی ${coach?.name || 'مربی'}`,
          split: isSolar ? '—' : 'Push / Pull / Legs (PPL)',
          daysPerWeek: isSolar ? 0 : 4,
          biometrics: request.biometrics || { weightKg: 75, bodyFatPct: 15, bmi: 23 },
          joinedAt: new Date().toISOString(),
        };
        const existingTraineeIdx = db.trainees.findIndex(t => t.id === traineeRecord.id);
        if (existingTraineeIdx >= 0) {
          db.trainees[existingTraineeIdx] = { ...db.trainees[existingTraineeIdx], ...traineeRecord };
        } else {
          db.trainees.unshift(traineeRecord);
        }
  
        audit(req, 'admin.coachRequest.approve', { user: admin, msg: `${request.userName} -> ${request.coachName}` });
      } else if (action === 'reject') {
        request.status = 'rejected';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || 'متاسفانه به علت تکمیل ظرفیت مربی یا عدم تطابق شرایط، امکان پذیرش در این دوره میسر نشد.');
        audit(req, 'admin.coachRequest.reject', { user: admin, msg: `${request.userName} -> ${request.coachName}` });
      } else {
        return json(res, 400, { error: 'Invalid action. Must be approve or reject.' });
      }
  
      saveDb();
      json(res, 200, { ok: true, request });
    },

    'GET /api/admin/trainees': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const trainees = db.trainees || [];
      json(res, 200, { trainees });
    },

    'POST /api/admin/trainees/update-plan': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const { traineeId, planName, split, daysPerWeek, workoutDays, nutrition, periodizationPhase, changeNotes } = body;
      if (!traineeId) return json(res, 400, { error: 'Trainee ID is required' });
  
      db.trainees = db.trainees || [];
      let idx = db.trainees.findIndex(t => t.id === traineeId);
      let trainee = idx >= 0 ? db.trainees[idx] : null;
  
      if (!trainee) {
        trainee = {
          id: traineeId,
          name: body.name || 'شاگرد',
          planStatus: 'active',
          planExpiryDays: 30,
          planHistory: [],
        };
        db.trainees.push(trainee);
        idx = db.trainees.length - 1;
      }
  
      trainee.planHistory = Array.isArray(trainee.planHistory) ? trainee.planHistory : [];
      const prevSnapshot = {
        version: trainee.planHistory.length + 1,
        savedAt: new Date().toISOString(),
        savedBy: admin.name || 'مدیر سیستم',
        planName: trainee.currentPlanName || 'نسخه پیشین',
        split: trainee.split || 'عمومی',
        workoutDays: JSON.parse(JSON.stringify(trainee.workoutDays || [])),
        nutrition: trainee.nutrition ? JSON.parse(JSON.stringify(trainee.nutrition)) : null,
        changeNotes: changeNotes || 'به‌روزرسانی و بازنگری برنامه توسط مدیریت سیستم',
      };
      trainee.planHistory.unshift(prevSnapshot);
  
      if (planName) trainee.currentPlanName = text(planName);
      if (split) trainee.split = text(split);
      if (daysPerWeek) trainee.daysPerWeek = Number(daysPerWeek);
      if (Array.isArray(workoutDays)) trainee.workoutDays = workoutDays;
      if (nutrition) trainee.nutrition = nutrition;
      if (periodizationPhase) trainee.periodizationPhase = periodizationPhase;
      trainee.planStatus = 'active';
      trainee.planExpiryDays = Number(body.planExpiryDays) || 30;
      trainee.lastUpdated = new Date().toISOString();
      trainee.lastUpdatedBy = admin.name || 'مدیر سیستم';
  
      saveDb();
      audit(req, 'admin.trainee.updatePlan', { user: admin, msg: `${trainee.name}: ${trainee.currentPlanName}` });
      json(res, 200, { ok: true, trainee });
    },

    'POST /api/admin/trainees/extend': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const { traineeId, days = 28, sessions = 12 } = body;
      db.trainees = db.trainees || [];
      const trainee = db.trainees.find(t => t.id === traineeId);
      if (!trainee) return json(res, 404, { error: 'Trainee not found' });
  
      trainee.planExpiryDays = (Number(trainee.planExpiryDays) || 0) + Number(days);
      trainee.planStatus = 'active';
      trainee.churnRiskLevel = 'low';
      if (!trainee.sessionQuota) {
        trainee.sessionQuota = { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 };
      }
      trainee.sessionQuota.totalPackageSessions = (trainee.sessionQuota.totalPackageSessions || 0) + Number(sessions);
      trainee.sessionQuota.remainingSessions = (trainee.sessionQuota.remainingSessions || 0) + Number(sessions);
  
      saveDb();
      audit(req, 'admin.trainee.extend', { user: admin, msg: `${trainee.name}: +${days} days, +${sessions} sessions` });
      json(res, 200, { ok: true, trainee });
    },

    'POST /api/admin/trainees/reassign-coach': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const { traineeId, coachId, coachName } = body;
      db.trainees = db.trainees || [];
      const trainee = db.trainees.find(t => t.id === traineeId);
      if (!trainee) return json(res, 404, { error: 'Trainee not found' });
  
      trainee.coachId = coachId;
      trainee.coachName = coachName;
      saveDb();
      audit(req, 'admin.trainee.reassignCoach', { user: admin, msg: `${trainee.name} -> ${coachName}` });
      json(res, 200, { ok: true, trainee });
    },

    'POST /api/admin/trainees/remind': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const { traineeId, phone, traineeName } = body;
      audit(req, 'admin.trainee.renewal_reminder', { user: admin, msg: `${traineeName || traineeId} (${phone || ''})` });
      json(res, 200, { ok: true, sentAt: new Date().toISOString() });
    },

    'GET /api/admin/coach-profile-requests': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      db.coachProfileRequests = db.coachProfileRequests || [];
      const requests = db.coachProfileRequests.slice().reverse();
      json(res, 200, { requests });
    },

    'POST /api/admin/coach-profile-requests/action': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const { requestId, action, note } = body;
      db.coachProfileRequests = db.coachProfileRequests || [];
      const request = db.coachProfileRequests.find(r => r.id === requestId);
      if (!request) return json(res, 404, { error: 'Request not found' });
  
      db.coaches = db.coaches || [];
      const coach = db.coaches.find(c => c.id === request.coachId);
  
      if (action === 'approve') {
        request.status = 'approved';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || 'تغییرات با موفقیت تایید و در پروفایل عمومی اعمال گردید.');
  
        if (coach && request.changes) {
          const ch = request.changes;
          if (ch.name !== undefined) coach.name = ch.name;
          if (ch.category !== undefined) coach.category = ch.category;
          if (ch.location !== undefined) coach.location = ch.location;
          if (ch.maxCapacity !== undefined) coach.maxCapacity = ch.maxCapacity;
          if (ch.experienceYears !== undefined) coach.experienceYears = ch.experienceYears;
          if (ch.classesCount !== undefined) coach.classesCount = ch.classesCount;
          if (ch.onlineTrainees !== undefined) coach.onlineTrainees = ch.onlineTrainees;
          if (ch.virtualUsersCount !== undefined) coach.virtualUsersCount = ch.virtualUsersCount;
          if (ch.photoUrl !== undefined) coach.photoUrl = ch.photoUrl;
          if (ch.cardPhotoUrl !== undefined) coach.cardPhotoUrl = ch.cardPhotoUrl;
          if (ch.bio !== undefined) coach.bio = ch.bio;
          if (ch.specialty !== undefined) coach.specialty = ch.specialty;
          if (ch.phone !== undefined) coach.phone = ch.phone;
          if (ch.email !== undefined) coach.email = ch.email;
          if (ch.instagram !== undefined) coach.instagram = ch.instagram;
          if (ch.telegram !== undefined) coach.telegram = ch.telegram;
          if (ch.whatsapp !== undefined) coach.whatsapp = ch.whatsapp;
          if (ch.bale !== undefined) coach.bale = ch.bale;
          if (ch.tiktok !== undefined) coach.tiktok = ch.tiktok;
          if (ch.sessionPrice !== undefined) coach.sessionPrice = ch.sessionPrice;
          if (ch.monthlyPackagePrice !== undefined) coach.monthlyPackagePrice = ch.monthlyPackagePrice;
          if (ch.vipPackagePrice !== undefined) coach.vipPackagePrice = ch.vipPackagePrice;
          if (Array.isArray(ch.services)) coach.services = ch.services;
          if (Array.isArray(ch.packages)) coach.packages = ch.packages;
          if (Array.isArray(ch.honors)) coach.honors = ch.honors;
          if (Array.isArray(ch.caseStudies)) coach.caseStudies = ch.caseStudies;
          if (Array.isArray(ch.careerTimeline)) coach.careerTimeline = ch.careerTimeline;
          if (Array.isArray(ch.gymClasses)) coach.gymClasses = ch.gymClasses;
          if (Array.isArray(ch.certificates)) coach.certificates = ch.certificates;
          if (Array.isArray(ch.gallery)) coach.gallery = ch.gallery;
          if (ch.aboutStructured && typeof ch.aboutStructured === 'object') coach.aboutStructured = ch.aboutStructured;
          const wasPending = coach.status === 'pending';
          if (wasPending) coach.status = 'verified';
          if (ch.showInDedicatedSheet !== undefined) {
            coach.showInDedicatedSheet = Boolean(ch.showInDedicatedSheet);
          } else if (wasPending) {
            coach.showInDedicatedSheet = true;
          }
          coach.hasPendingUpdate = false;
          coach.updatedAt = new Date().toISOString();
          if (coach.userId && db.users) { const tu = db.users.find(u => u.id === coach.userId); if (tu) { tu.coachId = coach.id; tu.isCoach = true; if (tu.tier !== 'coach') tu.tier = 'coach'; if (ch.name) tu.name = coach.name; } }
        }
        audit(req, 'admin.coachProfile.approve', { user: admin, msg: `Approved profile updates for ${request.coachName}` });
      } else if (action === 'reject') {
        request.status = 'rejected';
        request.reviewedAt = new Date().toISOString();
        request.reviewNote = text(note || 'درخواست ویرایش به علت نیاز به تصحیح اطلاعات تایید نشد.');
        if (coach) coach.hasPendingUpdate = false;
        audit(req, 'admin.coachProfile.reject', { user: admin, msg: `Rejected profile updates for ${request.coachName}` });
      } else {
        return json(res, 400, { error: 'Invalid action. Must be approve or reject.' });
      }
  
      saveDb();
      json(res, 200, { ok: true, request, coach });
    },

    'GET /api/admin/coach-packages': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      json(res, 200, { ok: true, config: db.coachPackageConfig || null });
    },

    'POST /api/admin/coach-packages/save': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      if (!body.config || typeof body.config !== 'object') {
        return json(res, 400, { error: 'config object is required' });
      }
      db.coachPackageConfig = body.config;
      saveDb();
      audit(req, 'admin.coachPackages.save', { user: admin, msg: 'updated coach package tiers, pricing, and feature gating' });
      json(res, 200, { ok: true, config: db.coachPackageConfig });
    },

    'POST /api/admin/coach/subscription': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const coach = (db.coaches || []).find(c => c.id === body.coachId);
      if (!coach) return json(res, 404, { error: 'Coach not found' });

      const rawTier = (body.tier || 'pay_per_send').toLowerCase();
      const tier = rawTier === 'pro' ? 'pro' : 'pay_per_send';
      const days = Number(body.durationDays) || (tier === 'pro' ? 30 : 0);
      const isPro = tier === 'pro';

      const config = db.coachPackageConfig || {};
      const proQuotaCfg = config.proQuota || { workoutPlans: 6, dietPlans: 2, supplementPlans: 2, questionnaires: 10, discountPct: 50 };

      const existingSub = coach.subscription || {};
      const previousEvents = Array.isArray(existingSub.events) ? existingSub.events : [];
      const previousExpiresAt = existingSub.expiresAt || null;
      const now = Date.now();
      // A renewal stacked on a still-running plan starts where that plan ends; a fresh grant starts now.
      const hadActivePro = existingSub.tier === 'pro' && Boolean(previousExpiresAt && new Date(previousExpiresAt).getTime() > now);
      const baseExpiry = hadActivePro ? new Date(previousExpiresAt).getTime() : now;
      const expiresAt = isPro ? new Date(baseExpiry + days * 86400000).toISOString() : null;
      const cycle = body.cycle || (days >= 180 ? 'halfYear' : 'monthly');

      coach.subscription = {
        tier,
        cycle: isPro ? cycle : 'none',
        status: isPro ? 'active' : 'free',
        startDate: existingSub.startDate || new Date().toISOString(),
        periodStartedAt: isPro ? new Date(baseExpiry).toISOString() : (existingSub.periodStartedAt || null),
        expiresAt,
        updatedAt: new Date().toISOString(),
        updatedByAdmin: admin.name,
        quota: {
          workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
          dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
          supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
          questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
          resetAt: expiresAt || new Date(now + 30 * 86400000).toISOString(),
        },
        invoices: existingSub.invoices || [],
        sendsHistory: existingSub.sendsHistory || [],
        events: [],
      };

      let invoiceId = null;
      if (body.addInvoice) {
        invoiceId = 'inv_adm_' + crypto.randomBytes(3).toString('hex');
        coach.subscription.invoices.unshift({
          id: invoiceId,
          title: `تخصیص پلن ${isPro ? 'اشتراک PRO' : 'پرداخت به ازای ارسال'} توسط مدیریت`,
          amount: 0,
          date: new Date().toISOString().slice(0, 10),
          status: 'paid',
          refId: 'ADMIN-' + admin.name,
        });
      }

      // The subscription's own history: grants, stacked renewals and the revoke that ends one.
      coach.subscription.events = [
        {
          id: 'sev_' + crypto.randomBytes(3).toString('hex'),
          type: isPro ? (hadActivePro ? 'renew' : 'grant') : 'revoke',
          at: new Date().toISOString(),
          tier,
          cycle: coach.subscription.cycle,
          days: isPro ? days : 0,
          amount: 0,
          by: admin.name,
          source: 'admin',
          expiresAt,
          previousExpiresAt: isPro ? null : previousExpiresAt,
          invoiceId,
        },
        ...previousEvents,
      ].slice(0, 60);

      saveDb();
      audit(req, 'admin.coach.subscription', { user: admin, target: coach, msg: `tier=${tier}, days=${days}` });
      json(res, 200, { ok: true, coachId: coach.id, subscription: coach.subscription });
    },

  };
}
