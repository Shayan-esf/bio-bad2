/* Admin -> coaches: the coach roster, coach and profile requests, and trainee plan/extension/reassignment tools.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminCoachesDirectoryRoutes({ audit, crypto, db, json, normalizeCoachCertificates, normalizeCoachGallery, readBody, requireAdmin, saveDb, sessions, text }) {
  return {
    'GET /api/admin/coaches': async (req, res) => {
      if (!requireAdmin(req, res, 'coaches', 'view')) return;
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
            featured: Boolean(linkedCoach?.featured),
            specialty: linkedCoach?.specialty || 'مربی تخصصی بیوپاد',
            photoUrl: linkedCoach?.photoUrl || '',
          };
        });
      json(res, 200, { coaches, coachUsers });
    },

    'GET /api/admin/coach-subscriptions/requests': async (req, res) => {
      if (!requireAdmin(req, res, 'coaches', 'view')) return;
      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      json(res, 200, { ok: true, requests: db.coachSubscriptionRequests });
    },

    'POST /api/admin/coach-subscriptions/review': async (req, res) => {
      const admin = requireAdmin(req, res, 'coaches', 'edit');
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
      if (!requireAdmin(req, res, 'coaches', 'edit')) return;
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
      const admin = requireAdmin(req, res, 'coaches', 'edit'); if (!admin) return;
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
        featured: body.featured !== undefined ? Boolean(body.featured) : Boolean(existing.featured),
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
      if (coachRecord.featured) {
        for (const c of db.coaches) {
          if (c.id !== id && c.featured) c.featured = false;
        }
      }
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
      const admin = requireAdmin(req, res, 'coaches', 'edit'); if (!admin) return;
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
      const admin = requireAdmin(req, res, 'coaches', 'edit'); if (!admin) return;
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
      const admin = requireAdmin(req, res, 'coaches', 'edit'); if (!admin) return;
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
      const admin = requireAdmin(req, res, 'coaches', 'edit'); if (!admin) return;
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
      const admin = requireAdmin(req, res, 'coaches', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const coach = (db.coaches || []).find(c => c.id === body.id);
      if (!coach) return json(res, 404, { error: 'Coach not found' });
      db.coaches = (db.coaches || []).filter(c => c.id !== body.id);
      saveDb();
      audit(req, 'admin.coach.delete', { user: admin, msg: coach.name });
      json(res, 200, { ok: true });
    },

  };
}
