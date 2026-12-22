export function coachBillingRoutes({
  crypto, db, json, readBody, readSession, saveDb, text,
}) {
  return {
    'GET /api/coach/package-config': async (req, res) => {
      json(res, 200, { ok: true, config: db.coachPackageConfig || null });
    },

    'GET /api/coach/my-subscription': async (req, res) => {
      const user = readSession(req);
      const url = new URL(req.url, 'http://localhost');
      const coachId = url.searchParams.get('coachId') || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      const config = db.coachPackageConfig || {};
      const proQuotaCfg = config.proQuota || { workoutPlans: 6, dietPlans: 2, supplementPlans: 2, questionnaires: 10, discountPct: 50 };

      if (!coach.subscription) {
        coach.subscription = {
          tier: 'pay_per_send',
          cycle: 'none',
          status: 'free',
          startDate: coach.joinDate || new Date().toISOString(),
          expiresAt: null,
          quota: {
            workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
            dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
            supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
            questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
            resetAt: null,
          },
          invoices: [],
          sendsHistory: [],
        };
      } else {
        coach.subscription.quota = coach.subscription.quota || {
          workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
          dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
          supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
          questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
        };
      }

      if (coach.subscription.tier === 'pro' && coach.subscription.expiresAt) {
        if (new Date(coach.subscription.expiresAt).getTime() <= Date.now()) {
          const expiredAt = coach.subscription.expiresAt;
          coach.subscription.tier = 'pay_per_send';
          coach.subscription.status = 'expired';
          coach.subscription.events = [
            {
              id: 'sev_' + crypto.randomBytes(3).toString('hex'),
              type: 'expire',
              at: new Date().toISOString(),
              tier: 'pay_per_send',
              cycle: 'none',
              days: 0,
              amount: 0,
              by: '',
              source: 'system',
              expiresAt: expiredAt,
            },
            ...(coach.subscription.events || []),
          ].slice(0, 60);
          saveDb();
        }
      }

      const traineeCount = (db.trainees || []).filter(t => t.coachId === coach.id).length;
      const freeCap = Number(config?.freeQuota?.trainees ?? 10);
      const isPro = coach.subscription.tier === 'pro';

      json(res, 200, {
        ok: true,
        coachId: coach.id,
        coachName: coach.name,
        subscription: coach.subscription,
        traineeCount,
        traineeLimit: isPro ? null : freeCap,
        config: db.coachPackageConfig || null,
      });
    },

    'POST /api/coach/subscription/upgrade': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      const targetTier = (body.tier || 'pro').toLowerCase();
      const cycle = body.cycle || 'monthly';
      const config = db.coachPackageConfig || {};
      const proQuotaCfg = config.proQuota || { workoutPlans: 6, dietPlans: 2, supplementPlans: 2, questionnaires: 10, discountPct: 50 };
      const pricing = config.pricing || {};

      coach.subscription = coach.subscription || {};
      const now = Date.now();

      if (targetTier === 'pro') {
        const days = cycle === 'halfYear' ? 180 : 30;
        const baseExpiry = (coach.subscription.expiresAt && new Date(coach.subscription.expiresAt).getTime() > now)
          ? new Date(coach.subscription.expiresAt).getTime()
          : now;
        const newExpiry = new Date(baseExpiry + days * 86400000).toISOString();

        const amount = cycle === 'halfYear'
          ? (pricing.proHalfYear?.totalFestival || 799200)
          : (pricing.proMonthly?.festival || 159200);

        // Renewing a live plan stacks the new days on top of the current expiry.
        const hadActivePro = coach.subscription.tier === 'pro' && Boolean(coach.subscription.expiresAt && new Date(coach.subscription.expiresAt).getTime() > now);
        coach.subscription.tier = 'pro';
        coach.subscription.cycle = cycle;
        coach.subscription.periodStartedAt = new Date(baseExpiry).toISOString();
        coach.subscription.status = 'active';
        coach.subscription.expiresAt = newExpiry;
        coach.subscription.updatedAt = new Date().toISOString();

        coach.subscription.quota = {
          workoutPlans: { used: 0, max: proQuotaCfg.workoutPlans || 6 },
          dietPlans: { used: 0, max: proQuotaCfg.dietPlans || 2 },
          supplementPlans: { used: 0, max: proQuotaCfg.supplementPlans || 2 },
          questionnaires: { used: 0, max: proQuotaCfg.questionnaires || 10 },
          resetAt: newExpiry,
        };

        const invoiceId = 'inv_c_' + crypto.randomBytes(3).toString('hex');
        const invoice = {
          id: invoiceId,
          title: `اشتراک PRO مربیان (${cycle === 'halfYear' ? '۶ ماهه یکجا' : '۱ ماهه'} - تخفیف جشنواره ۲۰٪)`,
          amount,
          date: new Date().toISOString().slice(0, 10),
          status: 'paid',
          refId: 'PAY-' + Math.floor(100000 + Math.random() * 900000),
          tier: 'pro',
          cycle,
        };
        coach.subscription.invoices = [invoice, ...(coach.subscription.invoices || [])];
        coach.subscription.events = [
          {
            id: 'sev_' + crypto.randomBytes(3).toString('hex'),
            type: hadActivePro ? 'renew' : 'purchase',
            at: new Date().toISOString(),
            tier: 'pro',
            cycle,
            days,
            amount,
            by: coach.name,
            source: 'coach',
            expiresAt: newExpiry,
            invoiceId,
          },
          ...(coach.subscription.events || []),
        ].slice(0, 60);

        saveDb();
        return json(res, 200, {
          ok: true,
          message: 'اشتراک PRO مربی با موفقیت فعال شد!',
          subscription: coach.subscription,
          invoice,
        });
      } else {
        const previousExpiresAt = coach.subscription.expiresAt || null;
        coach.subscription.tier = 'pay_per_send';
        coach.subscription.cycle = 'none';
        coach.subscription.status = 'free';
        coach.subscription.expiresAt = null;
        coach.subscription.updatedAt = new Date().toISOString();
        coach.subscription.events = [
          {
            id: 'sev_' + crypto.randomBytes(3).toString('hex'),
            type: 'revoke',
            at: new Date().toISOString(),
            tier: 'pay_per_send',
            cycle: 'none',
            days: 0,
            amount: 0,
            by: coach.name,
            source: 'coach',
            expiresAt: null,
            previousExpiresAt,
          },
          ...(coach.subscription.events || []),
        ].slice(0, 60);
        saveDb();
        return json(res, 200, {
          ok: true,
          message: 'پلن مربی به پرداخت به ازای ارسال تغییر یافت.',
          subscription: coach.subscription,
        });
      }
    },

    'POST /api/coach/subscription/request-pro': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const pending = db.coachSubscriptionRequests.find(r => r.coachId === coach.id && r.status === 'pending');
      if (pending) {
        return json(res, 409, { ok: false, error: 'در حال حاضر یک درخواست در انتظار بررسی برای شما ثبت شده است', request: pending });
      }

      const cycle = body.cycle || 'monthly';
      const config = db.coachPackageConfig || {};
      const pricing = config.pricing || {};
      const festivalActive = Boolean(config.festival?.active);
      const defaultAmount = cycle === 'halfYear'
        ? (festivalActive ? (pricing.proHalfYear?.totalFestival || 1200000) : (pricing.proHalfYear?.totalBase || 1450000))
        : (festivalActive ? (pricing.proMonthly?.festival || 232000) : (pricing.proMonthly?.base || 290000));
      const amount = Number(body.amount) || defaultAmount;

      const newReq = {
        id: 'csr_' + crypto.randomBytes(4).toString('hex'),
        coachId: coach.id,
        coachName: coach.name || 'بدون نام',
        coachPhone: coach.phone || '',
        cycle,
        amount,
        receiptImage: body.receiptImage || body.image || '',
        refNumber: String(body.refNumber || '').trim(),
        note: String(body.note || '').trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      db.coachSubscriptionRequests.unshift(newReq);
      saveDb();
      return json(res, 200, { ok: true, message: 'درخواست با موفقیت ثبت شد و در صف بررسی ادمین قرار گرفت', request: newReq });
    },

    'GET /api/coach/subscription/my-request': async (req, res) => {
      const user = readSession(req);
      const coachId = user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const myRequests = db.coachSubscriptionRequests.filter(r => r.coachId === coach.id);
      const pending = myRequests.find(r => r.status === 'pending');
      const latest = pending || myRequests[0] || null;

      return json(res, 200, { ok: true, request: latest, hasPending: Boolean(pending) });
    },

    'POST /api/coach/subscription/cancel-request': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      db.coachSubscriptionRequests = db.coachSubscriptionRequests || [];
      const reqItem = db.coachSubscriptionRequests.find(r =>
        (r.id === body.requestId || (!body.requestId && r.status === 'pending')) && r.coachId === coach.id
      );
      if (!reqItem) return json(res, 404, { ok: false, error: 'درخواست یافت نشد' });
      if (reqItem.status !== 'pending') return json(res, 400, { ok: false, error: 'تنها درخواست‌های در انتظار بررسی قابل لغو هستند' });

      reqItem.status = 'cancelled';
      reqItem.cancelledAt = new Date().toISOString();
      saveDb();
      return json(res, 200, { ok: true, message: 'درخواست لغو شد', request: reqItem });
    },

    'POST /api/coach/send-plan/charge': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const coachId = body.coachId || user?.coachId || '';
      const coach = (db.coaches || []).find(c =>
        c.id === coachId ||
        (user?.id && c.userId === user.id) ||
        (user?.phone && c.phone === user.phone)
      );
      if (!coach) return json(res, 404, { ok: false, error: 'مربی یافت نشد' });

      const traineeId = body.traineeId;
      const sendType = body.sendType || 'workout';
      const planTitle = body.title || 'برنامه ورزشی اختصاصی';
      const isFreeTemplate = Boolean(body.isFreeItem);

      const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
      const config = db.coachPackageConfig || {};
      const isWorkoutOrDiet = sendType === 'workout' || sendType === 'diet';
      const pricingRule = isWorkoutOrDiet
        ? (config.pricing?.sendWorkoutDiet || { base: 99000, festival: 79200 })
        : (config.pricing?.sendSupplementQuiz || { base: 49000, festival: 39200 });

      const trainee = (db.trainees || []).find(t => t.id === traineeId);
      const lastSentRecord = trainee?.lastSends?.[sendType];
      const isWithinEditGrace = Boolean(
        lastSentRecord?.sentAt && (Date.now() - new Date(lastSentRecord.sentAt).getTime() <= THIRTY_DAYS_MS)
      );

      coach.subscription = coach.subscription || { tier: 'pay_per_send', quota: {}, invoices: [], sendsHistory: [] };
      const isPro = coach.subscription.tier === 'pro' && (!coach.subscription.expiresAt || new Date(coach.subscription.expiresAt).getTime() > Date.now());

      let chargedPrice = 0;
      let usedQuota = false;
      let chargeReason = 'standard_festival';

      if (isFreeTemplate) {
        chargedPrice = 0;
        chargeReason = 'free_general_item';
      } else if (isWithinEditGrace) {
        chargedPrice = 0;
        chargeReason = 'within_30_days_edit';
      } else {
        let quotaKey = 'workoutPlans';
        if (sendType === 'diet') quotaKey = 'dietPlans';
        else if (sendType === 'supplement') quotaKey = 'supplementPlans';
        else if (sendType === 'questionnaire') quotaKey = 'questionnaires';

        const quotaObj = coach.subscription.quota?.[quotaKey] || { used: 0, max: 0 };
        if (isPro && quotaObj.used < quotaObj.max) {
          quotaObj.used += 1;
          coach.subscription.quota[quotaKey] = quotaObj;
          usedQuota = true;
          const discountPct = config.proQuota?.discountPct || 50;
          chargedPrice = Math.round(pricingRule.festival * (1 - discountPct / 100));
          chargeReason = 'pro_discount_quota';
        } else {
          chargedPrice = pricingRule.festival;
          chargeReason = isPro ? 'pro_quota_exceeded' : 'pay_per_send';
        }
      }

      const sendRecord = {
        id: 'snd_' + crypto.randomBytes(3).toString('hex'),
        traineeId: traineeId || 'unknown',
        traineeName: trainee?.name || body.traineeName || 'شاگرد',
        sendType,
        planTitle,
        chargedPrice,
        chargeReason,
        usedQuota,
        sentAt: new Date().toISOString(),
      };
      coach.subscription.sendsHistory = [sendRecord, ...(coach.subscription.sendsHistory || [])].slice(0, 100);

      if (trainee) {
        trainee.lastSends = trainee.lastSends || {};
        trainee.lastSends[sendType] = {
          sentAt: sendRecord.sentAt,
          planTitle,
          sendRecordId: sendRecord.id,
        };
        trainee.lastPlanSentAt = sendRecord.sentAt;
      }

      saveDb();
      json(res, 200, {
        ok: true,
        chargedPrice,
        chargeReason,
        usedQuota,
        sendRecord,
        quota: coach.subscription.quota,
      });
    },
  };
}
