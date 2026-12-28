/* Admin -> gyms: gym profiles, their hero section, status/delete/sample, and the draft approval queue.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminGymsRoutes({
  audit, crypto, db, gymCoaches, gymNum,
  gymPromos, gymSessions, gymText, json, publicSampleGym,
  readBody, requireAdmin, saveDb, text
}) {
  return {
    'POST /api/admin/gyms/hero/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const existing = db.gymsHero && typeof db.gymsHero === 'object' ? db.gymsHero : {};
  
      const METRIC_KEYS = ['gyms', 'cities', 'coverage', 'attendance', 'coaches', 'classes'];
      const rawMetrics = Array.isArray(body.metrics) ? body.metrics : [];
      const metrics = Array.isArray(body.metrics) ? rawMetrics.slice(0, 4).map(m => ({
        key: METRIC_KEYS.includes(m.key) ? m.key : 'gyms',
        label: text(m.label || '').trim() || 'آمار',
        icon: text(m.icon || '').trim() || 'chart',
        tone: ['blue', 'teal', 'indigo', 'emerald', 'sky', 'amber'].includes(m.tone) ? m.tone : 'blue',
      })) : (existing.metrics || []);
  
      db.gymsHero = {
        enabled: body.enabled !== undefined ? Boolean(body.enabled) : true,
        title: text(body.title || '').trim() || 'باشگاه‌های تحت پوشش بیوپاد',
        badge: text(body.badge || '').trim() || 'ویژگی‌های شبکه',
        subtitle: text(body.subtitle || '').trim() || 'مجموعه‌هایی که از برنامه هوشمند، گیت تردد، کارت دیجیتال و پرداخت آنلاین پشتیبانی می‌کنند.',
        footerNote: text(body.footerNote || '').trim(),
        metrics,
        promos: gymPromos(body.promos, existing.promos),
        updatedAt: new Date().toISOString(),
      };
      saveDb();
      audit(req, 'admin.gyms_hero.save', { user: admin, msg: db.gymsHero.title });
      json(res, 200, { ok: true, hero: db.gymsHero });
    },

    'GET /api/admin/gyms': async (req, res) => {
      if (!requireAdmin(req, res, 'gyms', 'view')) return;
      db.gyms = db.gyms || [];
      json(res, 200, { gyms: db.gyms || [] });
    },

    'POST /api/admin/gyms/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (!body.name) return json(res, 400, { error: 'نام مجموعه ورزشی الزامی است' });
  
      db.gyms = db.gyms || [];
      const id = body.id || ('gym_' + crypto.randomBytes(4).toString('hex'));
      const existingIdx = db.gyms.findIndex(g => g.id === id);
      const existing = existingIdx >= 0 ? db.gyms[existingIdx] : {};
  
      const gymRecord = {
        ...existing,
        id,
        name: text(body.name).trim(),
        managerName: text(body.managerName || existing.managerName || '').trim(),
        city: text(body.city || existing.city || 'تهران').trim(),
        district: text(body.district || existing.district || '').trim(),
        address: text(body.address || existing.address || '').trim(),
        phone: text(body.phone || existing.phone || '').trim(),
        mobile: text(body.mobile || existing.mobile || '').trim(),
        hallCapacity: gymNum(body.hallCapacity, existing.hallCapacity, 60, { min: 1, max: 100000, int: true }),
        currentAttendance: gymNum(body.currentAttendance, existing.currentAttendance, 0, { min: 0, max: 100000, int: true }),
        coachCount: gymNum(body.coachCount, existing.coachCount, 1, { min: 0, max: 1000, int: true }),
        activeClassesCount: gymNum(body.activeClassesCount, existing.activeClassesCount, 0, { min: 0, max: 1000, int: true }),
        rating: gymNum(body.rating, existing.rating, 5, { min: 0, max: 5, round: 1 }),
        contractUntil: text(body.contractUntil || existing.contractUntil || '۱۴۰۵/۱۲/۲۹').trim(),
        status: body.status || existing.status || 'active',
        licensed: body.licensed !== undefined ? Boolean(body.licensed) : (existing.licensed !== undefined ? existing.licensed : true),
        coverImage: text(body.coverImage || existing.coverImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80').trim(),
        logoUrl: text(body.logoUrl || existing.logoUrl || '').trim(),
        gallery: Array.isArray(body.gallery)
          ? body.gallery.map(item => {
            const url = gymText(typeof item === 'string' ? item : item?.url, 500);
            if (!url) return null;
            const caption = typeof item === 'object' ? gymText(item.caption, 80) : '';
            return caption ? { url, caption } : url;
          }).filter(Boolean)
          : (existing.gallery || []),
        instagram: text(body.instagram || existing.instagram || '').trim(),
        website: text(body.website || existing.website || '').trim(),
        mapUrl: text(body.mapUrl || existing.mapUrl || '').trim(),
        description: text(body.description || existing.description || 'مجموعه ورزشی متصل به شبکه بیوپاد.').trim(),
        features: Array.isArray(body.features)
          ? body.features.map(f => gymText(f, 40)).filter(Boolean).slice(0, 20)
          : (existing.features || ['گیت هوشمند بیوپاد', 'کمد هوشمند', 'بوفه سلامت']),
        sessions: gymSessions(body.sessions, existing.sessions || [
          { id: 'men', title: 'سانس آقایان', time: '۱۴:۰۰ الی ۲۳:۰۰' },
          { id: 'women', title: 'سانس بانوان', time: '۰۸:۰۰ الی ۱۳:۳۰' }
        ]),
        coaches: gymCoaches(body.coaches, existing.coaches || []),
        closedOnWeekends: body.closedOnWeekends !== undefined ? Boolean(body.closedOnWeekends) : Boolean(existing.closedOnWeekends),
        closedOnHolidays: body.closedOnHolidays !== undefined ? Boolean(body.closedOnHolidays) : Boolean(existing.closedOnHolidays),
        hoursNote: gymText(body.hoursNote ?? existing.hoursNote ?? '', 200),
        privateBooking: body.privateBooking !== undefined ? Boolean(body.privateBooking) : Boolean(existing.privateBooking),
        membershipFeeMonthly: gymNum(body.membershipFeeMonthly, existing.membershipFeeMonthly, 1800000, { min: 0, max: 1e9 }),
        vipPackagePrice: gymNum(body.vipPackagePrice, existing.vipPackagePrice, 0, { min: 0, max: 1e9 }),
        updatedAt: new Date().toISOString(),
      };
  
      if (existingIdx >= 0) {
        db.gyms[existingIdx] = gymRecord;
      } else {
        db.gyms.unshift(gymRecord);
      }
  
      saveDb();
      audit(req, 'admin.gym.save', { user: admin, msg: `${gymRecord.name} (${gymRecord.id})` });
      json(res, 200, { ok: true, gym: gymRecord });
    },

    'POST /api/admin/gyms/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'edit'); if (!admin) return;
      const body = await readBody(req);
      db.gyms = db.gyms || [];
      const gym = db.gyms.find(g => g.id === body.id);
      if (!gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
      gym.status = body.status || (gym.status === 'active' ? 'suspended' : 'active');
      if (gym.status !== 'active') gym.isSample = false;
      gym.updatedAt = new Date().toISOString();
      saveDb();
      audit(req, 'admin.gym.status', { user: admin, msg: `${gym.name} -> ${gym.status}` });
      json(res, 200, { ok: true, gym });
    },

    'POST /api/admin/gyms/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'delete'); if (!admin) return;
      const body = await readBody(req);
      db.gyms = db.gyms || [];
      const gym = db.gyms.find(g => g.id === body.id);
      if (!gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
      db.gyms = db.gyms.filter(g => g.id !== body.id);
      saveDb();
      audit(req, 'admin.gym.delete', { user: admin, msg: `${gym.name} (${gym.id})` });
      json(res, 200, { ok: true });
    },

    'POST /api/admin/gyms/sample': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'edit'); if (!admin) return;
      const body = await readBody(req);
      db.gyms = db.gyms || [];
      const id = body?.id || null;
      const gym = id ? db.gyms.find(g => g.id === id) : null;
      if (id && !gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
      if (gym && gym.status !== 'active') return json(res, 409, { error: 'فقط باشگاه فعال می‌تواند نمونه باشد' });
  
      db.gyms.forEach(g => { g.isSample = Boolean(gym && g.id === gym.id); });
      saveDb();
      audit(req, 'admin.gym.sample', { user: admin, msg: gym ? `${gym.name} (${gym.id})` : 'clear' });
      json(res, 200, { ok: true, sample: publicSampleGym(gym) });
    },

    'GET /api/admin/gyms/pending-edits': async (req, res) => {
      if (!requireAdmin(req, res, 'gyms', 'view')) return;
      db.gyms = db.gyms || [];
      const pendingGyms = db.gyms
        .filter(g => g.approvalStatus === 'pending_review' && g.pendingDraft)
        .map(g => ({
          id: g.id,
          name: g.name,
          managerName: g.managerName,
          phone: g.phone,
          approvalStatus: g.approvalStatus,
          pendingDraft: g.pendingDraft,
          currentRecord: {
            name: g.name,
            managerName: g.managerName,
            phone: g.phone,
            mobile: g.mobile,
            city: g.city,
            district: g.district,
            address: g.address,
            description: g.description,
            coverImage: g.coverImage,
            hallCapacity: g.hallCapacity,
            membershipFeeMonthly: g.membershipFeeMonthly,
            vipPackagePrice: g.vipPackagePrice,
            sessions: g.sessions,
            coaches: g.coaches,
          }
        }));
      json(res, 200, { ok: true, pendingCount: pendingGyms.length, gyms: pendingGyms });
    },

    'POST /api/admin/gyms/approve-draft': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const { id } = body;
      db.gyms = db.gyms || [];
      const gym = db.gyms.find(g => g.id === id);
      if (!gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
      if (!gym.pendingDraft || !gym.pendingDraft.changes) {
        return json(res, 400, { error: 'هیچ پیش‌نویسی برای تایید وجود ندارد' });
      }
  
      // Merge only allowlisted profile fields into live gym record
      const ALLOWED_GYM_DRAFT_FIELDS = [
        'name', 'city', 'district', 'address', 'phone', 'instagram', 'website',
        'description', 'gender', 'coverPhoto', 'logoUrl', 'gallery', 'features',
        'hallCapacity', 'currentAttendance', 'coachCount', 'activeClassesCount',
        'membershipFeeMonthly', 'vipPackagePrice', 'sessions', 'coaches',
        'closedOnWeekends', 'closedOnHolidays', 'hoursNote', 'privateBooking', 'licensed',
      ];
      for (const key of ALLOWED_GYM_DRAFT_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(gym.pendingDraft.changes, key)) {
          gym[key] = gym.pendingDraft.changes[key];
        }
      }
      gym.approvalStatus = 'approved';
      gym.pendingDraft = null;
      gym.rejectionReason = null;
      gym.updatedAt = new Date().toISOString();
      saveDb();
  
      audit(req, 'admin.gym.approve_draft', { user: admin, msg: `تایید تغییرات مجموعه ${gym.name} (${gym.id})` });
      json(res, 200, { ok: true, gym, message: `تغییرات باشگاه «${gym.name}» تایید و به صورت زنده منتشر گردید.` });
    },

    'POST /api/admin/gyms/reject-draft': async (req, res) => {
      const admin = requireAdmin(req, res, 'gyms', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const { id, reason } = body;
      db.gyms = db.gyms || [];
      const gym = db.gyms.find(g => g.id === id);
      if (!gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
  
      gym.approvalStatus = 'rejected';
      gym.rejectionReason = text(reason || 'اطلاعات ارسالی مطابق با استانداردهای بیوپاد نیست و نیاز به بازنگری دارد.').trim();
      saveDb();
  
      audit(req, 'admin.gym.reject_draft', { user: admin, msg: `رد تغییرات مجموعه ${gym.name} (${gym.id}): ${gym.rejectionReason}` });
      json(res, 200, { ok: true, gym, message: `تغییرات باشگاه رد شد.` });
    },

  };
}
