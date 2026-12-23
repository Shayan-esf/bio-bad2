/* Gym portal: the manager's own gym (classes, services, draft), and the public gym list, hero and sample.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import { ALLOWED_GYM_SERVICES, pickClassItem, pickSafeConfig } from './lib.js';

export function gymRoutes({
  audit, config, db, gymCoaches, gymNum,
  gymSessions, gymText, json, publicSampleGym, readBody,
  readSession, resolveGymForManager, saveDb, text, telegramSync
}) {
  return {
    'GET /api/gyms': async (req, res) => {
      // Seeded at boot (see GYM_SEED_VERSION): a store whose list is empty is one an admin emptied
      // on purpose, so it stays empty here rather than growing back on the next page load.
      const activeGyms = (db.gyms || []).filter(g => g.status === 'active');
      json(res, 200, { gyms: activeGyms });
    },

    // The gym a membership demo pass is built from. Public: it is copy, not account data.
    'GET /api/gyms/sample': async (req, res) => {
      const sample = (db.gyms || []).find(g => g.isSample && g.status === 'active');
      json(res, 200, { sample: publicSampleGym(sample) });
    },

    'GET /api/gyms/hero': async (req, res) => {
      db.gymsHero = db.gymsHero || null;
      json(res, 200, { hero: db.gymsHero });
    },

    'POST /api/gyms/connect': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const { gymId } = body;
      db.gyms = db.gyms || [];
      const gym = db.gyms.find(g => g.id === gymId);
      if (!gym) return json(res, 404, { error: 'Gym not found' });

      json(res, 200, {
        ok: true,
        gymId: gym.id,
        gymName: gym.name,
        message: `باشگاه «${gym.name}» با موفقیت متصل گردید.`
      });
    },

    'GET /api/gym/my-profile': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const requestedGymId = url.searchParams.get('gymId');
      const resolved = resolveGymForManager(req, res, requestedGymId);
      if (!resolved) return;
      const { gym, isAdminActing } = resolved;

      // Ensure default services and state
      gym.services = gym.services || {
        smartGate: { enabled: true, terminalId: 'GT_101', status: 'online', todayScans: 42 },
        smartLockers: { enabled: true, total: 48, occupied: 14, status: 'active' },
        digitalCard: { enabled: true, activeCards: 184 },
        healthyBuffet: { enabled: true, partner: 'بیوپاد پروتئین بار', monthlyRevenue: 14850000, commissionPct: 12 },
        hallTelemetry: { enabled: true, displayScreenOnline: true, heartRateConnected: 8 },
      };
      gym.approvalStatus = gym.approvalStatus || 'approved';

      json(res, 200, {
        ok: true,
        gym,
        isAdminActing,
        availableGyms: isAdminActing ? (db.gyms || []).map(g => ({ id: g.id, name: g.name })) : undefined
      });
    },

    'POST /api/gym/profile/draft': async (req, res) => {
      const body = await readBody(req);
      const resolved = resolveGymForManager(req, res, body?.gymId);
      if (!resolved) return;
      const { gym, user } = resolved;

      const draftChanges = {
        name: body.name ? text(body.name).trim() : undefined,
        managerName: body.managerName !== undefined ? text(body.managerName).trim() : undefined,
        phone: body.phone !== undefined ? text(body.phone).trim() : undefined,
        mobile: body.mobile !== undefined ? text(body.mobile).trim() : undefined,
        city: body.city !== undefined ? text(body.city).trim() : undefined,
        district: body.district !== undefined ? text(body.district).trim() : undefined,
        address: body.address !== undefined ? text(body.address).trim() : undefined,
        description: body.description !== undefined ? text(body.description).trim() : undefined,
        coverImage: body.coverImage !== undefined ? text(body.coverImage).trim() : undefined,
        logoUrl: body.logoUrl !== undefined ? text(body.logoUrl).trim() : undefined,
        instagram: body.instagram !== undefined ? text(body.instagram).trim() : undefined,
        website: body.website !== undefined ? text(body.website).trim() : undefined,
        mapUrl: body.mapUrl !== undefined ? text(body.mapUrl).trim() : undefined,
        gallery: Array.isArray(body.gallery)
          ? body.gallery.map(item => {
            const url = gymText(typeof item === 'string' ? item : item?.url, 500);
            if (!url) return null;
            const caption = typeof item === 'object' ? gymText(item.caption, 80) : '';
            return caption ? { url, caption } : url;
          }).filter(Boolean)
          : (body.gallery !== undefined ? [] : undefined),
        features: Array.isArray(body.features)
          ? body.features.map(f => gymText(f, 40)).filter(Boolean).slice(0, 20)
          : (body.features !== undefined ? [] : undefined),
        hallCapacity: body.hallCapacity !== undefined ? gymNum(body.hallCapacity, gym.hallCapacity, 60, { min: 1, max: 100000, int: true }) : undefined,
        currentAttendance: body.currentAttendance !== undefined ? gymNum(body.currentAttendance, gym.currentAttendance, 0, { min: 0, max: 100000, int: true }) : undefined,
        coachCount: body.coachCount !== undefined ? gymNum(body.coachCount, gym.coachCount, 1, { min: 0, max: 1000, int: true }) : undefined,
        activeClassesCount: body.activeClassesCount !== undefined ? gymNum(body.activeClassesCount, gym.activeClassesCount, 0, { min: 0, max: 1000, int: true }) : undefined,
        membershipFeeMonthly: body.membershipFeeMonthly !== undefined ? gymNum(body.membershipFeeMonthly, gym.membershipFeeMonthly, 1800000, { min: 0, max: 1e9 }) : undefined,
        vipPackagePrice: body.vipPackagePrice !== undefined ? gymNum(body.vipPackagePrice, gym.vipPackagePrice, 0, { min: 0, max: 1e9 }) : undefined,
        sessions: body.sessions !== undefined ? gymSessions(body.sessions, gym.sessions) : undefined,
        coaches: body.coaches !== undefined ? gymCoaches(body.coaches, gym.coaches) : undefined,
        closedOnWeekends: body.closedOnWeekends !== undefined ? Boolean(body.closedOnWeekends) : undefined,
        closedOnHolidays: body.closedOnHolidays !== undefined ? Boolean(body.closedOnHolidays) : undefined,
        hoursNote: body.hoursNote !== undefined ? gymText(body.hoursNote, 200) : undefined,
        privateBooking: body.privateBooking !== undefined ? Boolean(body.privateBooking) : undefined,
        licensed: body.licensed !== undefined ? Boolean(body.licensed) : undefined,
      };

      // Filter out undefined
      const cleanChanges = {};
      for (const [k, v] of Object.entries(draftChanges)) {
        if (v !== undefined) cleanChanges[k] = v;
      }

      gym.pendingDraft = {
        submittedAt: new Date().toISOString(),
        submittedBy: user?.name || user?.id || 'مدیر مجموعه',
        notes: text(body.notes || 'درخواست ویرایش اطلاعات باشگاه').trim(),
        changes: cleanChanges,
      };
      gym.approvalStatus = 'pending_review';
      gym.rejectionReason = null;
      saveDb();

      audit(req, 'gym.profile.draft_submitted', { user, gymId: gym.id, msg: `ویرایش اطلاعات باشگاه ${gym.name}` });
      json(res, 200, { ok: true, gym, message: 'تغییرات ثبت شد و پس از بازبینی و تایید ادمین بیوپاد منتشر خواهد شد.' });
    },

    'POST /api/gym/services/toggle': async (req, res) => {
      const body = await readBody(req);
      const resolved = resolveGymForManager(req, res, body?.gymId);
      if (!resolved) return;
      const { gym } = resolved;
      const { serviceKey, enabled, config } = body;
      if (!serviceKey || !ALLOWED_GYM_SERVICES.has(serviceKey)) {
        return json(res, 400, { error: 'Service key is invalid' });
      }

      gym.services = gym.services || {};
      gym.services[serviceKey] = {
        ...(gym.services[serviceKey] || {}),
        ...pickSafeConfig(config),
        enabled: Boolean(enabled),
        updatedAt: new Date().toISOString(),
      };
      saveDb();
      json(res, 200, { ok: true, services: gym.services });
    },

    'GET /api/gym/coaches-trainees': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const requestedGymId = url.searchParams.get('gymId');
      const resolved = resolveGymForManager(req, res, requestedGymId);
      if (!resolved) return;
      const { gym } = resolved;

      const allCoaches = db.coaches || [];
      const gymCoachNames = Array.isArray(gym.coaches) ? gym.coaches : [];
      const linkedCoaches = allCoaches.filter(c =>
        c.gymId === gym.id || gymCoachNames.some(name => typeof name === 'string' && name.includes(c.name))
      );
      // If no explicit match, provide top 3 coaches for demo
      const displayCoaches = linkedCoaches.length > 0 ? linkedCoaches : allCoaches.slice(0, 3);

      const allTrainees = db.trainees || [];
      const displayTrainees = allTrainees.slice(0, 10).map((t, idx) => ({
        id: t.id || `tr_${idx + 1}`,
        name: t.name || 'ورزشکار بیوپاد',
        coachName: t.coachName || displayCoaches[idx % displayCoaches.length]?.name || 'استاد علی امینی',
        currentPlanName: t.currentPlanName || 'برنامه هایپرتروفی هوشمند بیوپاد',
        split: t.split || 'PPL ۵ روزه',
        lastAttendance: 'امروز ۱۷:۴۵',
        attendanceCount: 14 + (idx * 3),
        status: 'active',
        usingSmartProgram: true,
      }));

      json(res, 200, {
        ok: true,
        gymId: gym.id,
        gymName: gym.name,
        totalBioPadAthletes: 184,
        todayAttendance: gym.currentAttendance || 38,
        hallCapacity: gym.hallCapacity || 80,
        coaches: displayCoaches.map(c => ({
          id: c.id,
          name: c.name,
          specialty: c.specialty || 'بدنسازی و فیتنس',
          photoUrl: c.photoUrl || c.avatarUrl || '',
          activeTrainees: c.activeTrainees || 15,
          maxCapacity: c.maxCapacity || 25,
          classesCount: c.classesCount || 2,
          rating: 4.9,
        })),
        trainees: displayTrainees,
      });
    },

    'GET /api/gym/supplement-sales': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const requestedGymId = url.searchParams.get('gymId');
      const resolved = resolveGymForManager(req, res, requestedGymId);
      if (!resolved) return;
      const { gym } = resolved;

      const salesData = {
        period: '۳۰ روز اخیر',
        totalSalesAmount: 34800000, // 34.8 million Tomans
        gymCommission: 4176000,    // 12% commission for gym
        ordersCount: 46,
        topProducts: [
          { id: 'whey', name: 'پروتئین وی ۱۰۰٪ ایزوله گلد', brand: 'BioPad Nutrition', unitsSold: 18, totalPrice: 21600000, commission: 2592000 },
          { id: 'creatine', name: 'کراتین میکرونایز خالص ۳۰۰ گرمی', brand: 'BioPad Pro', unitsSold: 14, totalPrice: 6720000, commission: 806400 },
          { id: 'bcaa', name: 'BCAA ریکاوری + الکترولیت', brand: 'BioPad Pro', unitsSold: 9, totalPrice: 4230000, commission: 507600 },
          { id: 'bar', name: 'پروتئین بار انرژی‌بخش خرما و بادام', brand: 'BioPad Snack', unitsSold: 65, totalPrice: 2250000, commission: 270000 },
        ],
        weeklyTrend: [
          { week: 'هفته ۱', sales: 7200000, commission: 864000, athletesCount: 22 },
          { week: 'هفته ۲', sales: 8900000, commission: 1068000, athletesCount: 28 },
          { week: 'هفته ۳', sales: 9100000, commission: 1092000, athletesCount: 31 },
          { week: 'هفته ۴ (جاری)', sales: 9600000, commission: 1152000, athletesCount: 35 },
        ],
        recentOrders: [
          { id: 'ord_1', athleteName: 'سهراب مرادی', item: 'پروتئین وی ایزوله ۲ پوند', amount: 1200000, commission: 144000, time: 'امروز ۱۸:۲۰' },
          { id: 'ord_2', athleteName: 'آرمان رستگار', item: 'کراتین مونوهیدرات + شیکر بیوپاد', amount: 580000, commission: 69600, time: 'امروز ۱۶:۴۵' },
          { id: 'ord_3', athleteName: 'پویا مرادی', item: '۲ عدد بار پروتئینی انرژی', amount: 90000, commission: 10800, time: 'دیروز ۲۰:۱۰' },
          { id: 'ord_4', athleteName: 'رضا کمالی', item: 'BCAA اینستنت لیمو', amount: 470000, commission: 56400, time: '۲ روز پیش' },
        ],
      };

      json(res, 200, { ok: true, gymId: gym.id, sales: salesData });
    },

    'GET /api/gym/classes': async (req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const requestedGymId = url.searchParams.get('gymId');
      const resolved = resolveGymForManager(req, res, requestedGymId);
      if (!resolved) return;
      const { gym } = resolved;

      gym.classes = gym.classes || [
        {
          id: 'cls_1',
          title: 'کراس‌فیت و توان هوازی (WOD)',
          coachName: 'استاد علی امینی',
          gender: 'men',
          level: 'پیشرفته / متوسط',
          days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
          daysIdx: [0, 2, 4],
          startTime: '۱۸:۳۰',
          endTime: '۱۹:۴۵',
          capacity: 18,
          enrolledCount: 15,
          feeMonthly: 1200000,
          room: 'سالن شماره ۱ (Functional)',
          status: 'active',
        },
        {
          id: 'cls_2',
          title: 'پیلاتس تخصصی و حرکات اصلاحی',
          coachName: 'سارا احمدی',
          gender: 'women',
          level: 'تمام سطوح',
          days: ['یکشنبه', 'سه‌شنبه', 'پنج‌شنبه'],
          daysIdx: [1, 3, 5],
          startTime: '۱۰:۰۰',
          endTime: '۱۱:۱۵',
          capacity: 16,
          enrolledCount: 14,
          feeMonthly: 1400000,
          room: 'استودیو پیلاتس و هوازی',
          status: 'active',
        },
        {
          id: 'cls_3',
          title: 'تی‌آر‌ایکس و تمرینات معلق (TRX)',
          coachName: 'سارا احمدی',
          gender: 'women',
          level: 'مقدماتی تا متوسط',
          days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
          daysIdx: [0, 2, 4],
          startTime: '۱۱:۳۰',
          endTime: '۱۲:۳۰',
          capacity: 12,
          enrolledCount: 11,
          feeMonthly: 1100000,
          room: 'استودیو پیلاتس و هوازی',
          status: 'active',
        },
        {
          id: 'cls_4',
          title: 'هایپرتروفی گروهی و تکنیک‌های پاور',
          coachName: 'رضا کمالی',
          gender: 'men',
          level: 'پیشرفته',
          days: ['یکشنبه', 'سه‌شنبه'],
          daysIdx: [1, 3],
          startTime: '۲۰:۰۰',
          endTime: '۲۱:۱۵',
          capacity: 14,
          enrolledCount: 10,
          feeMonthly: 1300000,
          room: 'سالن اصلی وزنه آزاد',
          status: 'active',
        },
      ];

      json(res, 200, { ok: true, gymId: gym.id, classes: gym.classes });
    },

    'POST /api/gym/classes/save': async (req, res) => {
      const body = await readBody(req);
      const resolved = resolveGymForManager(req, res, body?.gymId);
      if (!resolved) return;
      const { gym } = resolved;

      gym.classes = gym.classes || [];
      const item = body?.classItem || {};
      const safeItem = pickClassItem(item);
      if (!safeItem.title) return json(res, 400, { error: 'عنوان کلاس الزامی است' });

      if (item.id) {
        const idx = gym.classes.findIndex(c => c.id === item.id);
        if (idx !== -1) {
          gym.classes[idx] = {
            ...gym.classes[idx],
            ...safeItem,
            updatedAt: new Date().toISOString(),
          };
        } else {
          gym.classes.push({ ...safeItem, id: String(item.id).slice(0, 64), createdAt: new Date().toISOString() });
        }
      } else {
        const newId = `cls_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        gym.classes.push({
          ...safeItem,
          id: newId,
          enrolledCount: safeItem.enrolledCount || 0,
          status: safeItem.status || 'active',
          createdAt: new Date().toISOString(),
        });
      }

      saveDb();
      // The class schedule changed for everyone in this gym, so each of their snapshots is refreshed.
      try { telegramSync?.pushGym(gym.id); } catch { /* never fail a save over the mirror */ }
      json(res, 200, { ok: true, classes: gym.classes, message: 'کلاس با موفقیت ذخیره شد' });
    },

    'POST /api/gym/classes/delete': async (req, res) => {
      const body = await readBody(req);
      const resolved = resolveGymForManager(req, res, body?.gymId);
      if (!resolved) return;
      const { gym } = resolved;
      const { classId } = body;
      if (!classId) return json(res, 400, { error: 'شناسه کلاس الزامی است' });

      gym.classes = (gym.classes || []).filter(c => c.id !== classId);
      saveDb();
      // A deleted class must leave the athletes' mirrors too, or a reminder fires for a class that
      // no longer exists.
      try { telegramSync?.pushGym(gym.id); } catch { /* never fail a delete over the mirror */ }
      json(res, 200, { ok: true, classes: gym.classes, message: 'کلاس حذف شد' });
    },

  };
}
