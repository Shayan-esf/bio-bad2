/* Admin -> subscriptions: plans, subscription history, per-user subscription grants, and sales analytics.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import { ensureCoachAccountProfile } from '../coach/account-profile.js';

export function adminSubscriptionsRoutes({
  atomicWrite, audit, db, json, readBody,
  readState, requireAdmin, saveDb, stateFile, invalidateStateCache
}) {
  return {
    'GET /api/admin/subscriptions/history': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      db.coachRequests = db.coachRequests || [];
  
      const history = db.coachRequests.map(r => {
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
          startDate: r.createdAt ? r.createdAt.slice(0, 10) : '—',
          endDate: r.reviewedAt ? new Date(new Date(r.reviewedAt).getTime() + 30*86400000).toISOString().slice(0, 10) : '—',
          createdAt: r.createdAt || new Date().toISOString(),
          note: r.note || '',
        };
      });
  
      json(res, 200, { history });
    },

    'POST /api/admin/user/subscription': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      const u = db.users.find(x => x.id === body.id);
      if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
      const rawTier = (body.tier || 'basic').toLowerCase();
      const normalizedTier = (rawTier === 'pro' || rawTier === 'premium')
        ? 'premium'
        : (rawTier === 'free' || rawTier === 'basic')
          ? 'basic'
          : rawTier;
      const isFree = normalizedTier === 'basic';
      const days = Number(body.durationDays) || 30;

      try {
        const uState = readState(u.id) || { unit: 'kg' };
        uState.subscription = {
          ...(uState.subscription || {}),
          tier: normalizedTier,
          daysLeft: isFree ? 0 : days,
          periodDays: isFree ? 0 : days,
          status: isFree ? 'free' : 'active',
          cycle: body.cycle || (days >= 180 ? 'halfYear' : 'monthly'),
          updatedByAdmin: admin.name,
          updatedAt: new Date().toISOString(),
        };
        uState._rev = (uState._rev || 0) + 1;
        atomicWrite(stateFile(u.id), JSON.stringify(uState));
        invalidateStateCache?.(u.id);
      } catch (err) {
        return json(res, 500, { error: 'خطا در بروزرسانی فایل کاربر' });
      }

      if (body.role !== undefined) {
        u.role = String(body.role).trim();
        u.isCoach = u.role === 'coach' || u.role === 'trainer';
        if (u.isCoach) ensureCoachAccountProfile(db, u);
        saveDb();
      }

      audit(req, 'admin.user.subscription', { user: admin, target: u, msg: `tier=${normalizedTier}, days=${days}, role=${u.role || 'athlete'}` });
      json(res, 200, { ok: true, id: u.id, tier: normalizedTier, role: u.role || 'athlete', daysLeft: isFree ? 0 : days });
    },

    'GET /api/admin/subscriptions': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      json(res, 200, { config: db.subscriptions || null });
    },

    'POST /api/admin/subscriptions/save': async (req, res) => {
      const admin = requireAdmin(req, res); if (!admin) return;
      const body = await readBody(req);
      db.subscriptions = body.config || null;
      saveDb();
      audit(req, 'admin.subscriptions.save', { user: admin, msg: 'updated subscription tiers and coupons' });
      json(res, 200, { ok: true, config: db.subscriptions });
    },

    'GET /api/admin/sales-analytics': async (req, res) => {
      if (!requireAdmin(req, res)) return;
  
      db.coachRequests = db.coachRequests || [];
      db.feedbacks = db.feedbacks || [
        {
          id: 'fb_1',
          traineeName: 'امیرحسین رضایی',
          coachName: 'استاد علی امینی',
          rating: 5,
          date: '۱۴۰۴/۱۱/۰۲',
          packageTitle: 'پکیج ماهانه برنامه تمرینی و تغذیه',
          comment: 'برنامه تمرینی و ماکروشماری فوق‌العاده دقیق بود. توی یک ماه ۴ کیلوگرم کاهش چربی داشتم بدون افت عضلانی.',
        },
        {
          id: 'fb_2',
          traineeName: 'مریم صادقی',
          coachName: 'سارا احمدی',
          rating: 5,
          date: '۱۴۰۴/۱۰/۲۸',
          packageTitle: 'کوچینگ VIP تمام‌عیار',
          comment: 'خانم احمدی هر روز فرم حرکات من رو بررسی می‌کردن و درد گودی کمرم کاملاً برطرف شد. بهترین تجربه مربیگری من بود.',
        },
        {
          id: 'fb_3',
          traineeName: 'پویا مرادی',
          coachName: 'رضا کمالی',
          rating: 4,
          date: '۱۴۰۴/۱۰/۱۸',
          packageTitle: 'دوره کات مسابقه‌ای',
          comment: 'برنامه اسپلیت پرفشار و حرفه‌ای بود. سیستم تغذیه مسابقه‌ای دقیق چیده شده بود و از نتایج کاملاً راضیم.',
        },
        {
          id: 'fb_4',
          traineeName: 'مهرداد کاظمی',
          coachName: 'استاد علی امینی',
          rating: 5,
          date: '۱۴۰۴/۱۰/۰۵',
          packageTitle: 'هایپرتروفی پیشرفته',
          comment: 'افزایش چشمگیر رکوردهای حرکات چندمفصلی. اصلاح هفتگی برنامه باعث شد از استپ عضلانی به سرعت خارج بشم.',
        },
        {
          id: 'fb_5',
          traineeName: 'فرزاد کریمی',
          coachName: 'رضا کمالی',
          rating: 4,
          date: '۱۴۰۴/۰۹/۲۴',
          packageTitle: 'دوره حجم و کات',
          comment: 'جدول زمان‌بندی مکمل‌های مجاز علمی بود و سطح توان من در جلسات تمرینی به شکل محسوسی بالا رفت.',
        },
      ];
  
      // Top Renewed Trainees
      const topRenewedTrainees = [
        {
          id: 'tr_renew_1',
          name: 'امیرحسین رضایی',
          phone: '۰۹۱۲۴۴۵۵۶۶۷',
          coachName: 'استاد علی امینی',
          renewalsCount: 5,
          totalSpent: 6800000,
          lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه',
          loyaltyTier: 'gold',
          lastRenewalDate: '۱۴۰۴/۱۱/۰۱',
        },
        {
          id: 'tr_renew_2',
          name: 'مریم صادقی',
          phone: '۰۹۳۵۲۲۳۳۴۴۵',
          coachName: 'سارا احمدی',
          renewalsCount: 4,
          totalSpent: 9600000,
          lastPackage: 'کوچینگ VIP تمام‌عیار بیوپاد',
          loyaltyTier: 'gold',
          lastRenewalDate: '۱۴۰۴/۱۰/۲۰',
        },
        {
          id: 'tr_renew_3',
          name: 'پویا مرادی',
          phone: '۰۹۱۸۱۱۱۲۲۳۳',
          coachName: 'رضا کمالی',
          renewalsCount: 3,
          totalSpent: 4250000,
          lastPackage: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای',
          loyaltyTier: 'silver',
          lastRenewalDate: '۱۴۰۴/۱۰/۱۵',
        },
        {
          id: 'tr_renew_4',
          name: 'مهرداد کاظمی',
          phone: '۰۹۱۹۳۳۳۴۴۵۵',
          coachName: 'استاد علی امینی',
          renewalsCount: 3,
          totalSpent: 3900000,
          lastPackage: 'پکیج ماهانه هایپرتروفی پیشرفته',
          loyaltyTier: 'silver',
          lastRenewalDate: '۱۴۰۴/۰۹/۲۸',
        },
        {
          id: 'tr_renew_5',
          name: 'ندا قاسمی',
          phone: '۰۹۳۰۵۵۵۶۶۷۷',
          coachName: 'سارا احمدی',
          renewalsCount: 2,
          totalSpent: 2400000,
          lastPackage: 'پکیج ماهانه فانکشنال و تناسب اندام بانوان',
          loyaltyTier: 'bronze',
          lastRenewalDate: '۱۴۰۴/۰۹/۱۰',
        },
      ];
  
      // Non-Renewed Trainees (Churned or Expired without renewal)
      const nonRenewedTrainees = [
        {
          id: 'tr_churn_1',
          name: 'کاوه راد',
          phone: '۰۹۱۲۱۱۱۳۳۵۵',
          coachName: 'استاد علی امینی',
          lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه',
          expiryDate: '۱۴۰۴/۱۰/۱۵',
          expiredDaysAgo: 16,
          lastReminderSentAt: null,
        },
        {
          id: 'tr_churn_2',
          name: 'زهرا تهرانی',
          phone: '۰۹۳۵۸۸۸۹۹۲۲',
          coachName: 'سارا احمدی',
          lastPackage: 'پکیج ماهانه فانکشنال بانوان',
          expiryDate: '۱۴۰۴/۱۰/۰۸',
          expiredDaysAgo: 23,
          lastReminderSentAt: '۱۴۰۴/۱۰/۲۵',
        },
        {
          id: 'tr_churn_3',
          name: 'فرزاد کریمی',
          phone: '۰۹۱۹۷۷۷۴۴۱۱',
          coachName: 'رضا کمالی',
          lastPackage: 'دوره ماهانه کات و فیگورینگ',
          expiryDate: '۱۴۰۴/۱۰/۲۴',
          expiredDaysAgo: 7,
          lastReminderSentAt: null,
        },
        {
          id: 'tr_churn_4',
          name: 'المیرا رستمی',
          phone: '۰۹۱۲۳۳۳۲۲۱۱',
          coachName: 'سارا احمدی',
          lastPackage: 'جلسه اختصاصی حرکات اصلاحی و پیلاتس',
          expiryDate: '۱۴۰۴/۰۹/۲۸',
          expiredDaysAgo: 33,
          lastReminderSentAt: null,
        },
        {
          id: 'tr_churn_5',
          name: 'علیرضا شایسته',
          phone: '۰۹۱۷۶۶۶۵۵۴۴',
          coachName: 'استاد علی امینی',
          lastPackage: 'پکیج ماهانه هایپرتروفی پیشرفته',
          expiryDate: '۱۴۰۴/۱۰/۲۶',
          expiredDaysAgo: 5,
          lastReminderSentAt: null,
        },
      ];
  
      // Aggregate Sales Summary
      const salesSummary = {
        totalRevenue: 28450000,
        totalOrders: 24,
        averageOrderValue: 1185000,
        monthlyGrowthRate: '+18.5%',
        packageBreakdown: [
          { title: 'پکیج ماهانه برنامه تمرینی و تغذیه', count: 14, revenue: 16800000, pct: 59 },
          { title: 'کوچینگ VIP تمام‌عیار بیوپاد', count: 5, revenue: 12000000, pct: 42 },
          { title: 'جلسات تمرینی خصوصی (آنلاین/حضوری)', count: 5, revenue: 1750000, pct: 6 },
        ],
        topCoaches: [
          { name: 'استاد علی امینی', salesCount: 11, revenue: 14200000, activeTrainees: 18 },
          { name: 'سارا احمدی', salesCount: 8, revenue: 9800000, activeTrainees: 14 },
          { name: 'رضا کمالی', salesCount: 5, revenue: 4450000, activeTrainees: 12 },
        ],
      };
  
      json(res, 200, {
        salesSummary,
        topRenewedTrainees,
        nonRenewedTrainees,
        feedbacks: db.feedbacks,
      });
    },

    'GET /api/admin/subscription-receipts': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      db.subscriptionReceipts = db.subscriptionReceipts || [];
      json(res, 200, { ok: true, receipts: db.subscriptionReceipts });
    },

    'POST /api/admin/subscription-receipts/review': async (req, res) => {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const body = await readBody(req);
      const { receiptId, action, rejectReason } = body;
      db.subscriptionReceipts = db.subscriptionReceipts || [];
      const receipt = db.subscriptionReceipts.find(r => r.id === receiptId);
      if (!receipt) return json(res, 404, { ok: false, error: 'رسید یافت نشد' });

      if (action === 'approve') {
        const cycle = receipt.cycle || 'monthly';
        const days = cycle === 'halfYear' ? 180 : 30;
        const normalizedTier = receipt.tier || 'plus';

        try {
          const uState = readState(receipt.userId) || { unit: 'kg' };
          uState.subscription = {
            ...(uState.subscription || {}),
            tier: normalizedTier,
            cycle,
            daysLeft: (uState.subscription?.daysLeft || 0) + days,
            periodDays: days,
            status: 'active',
            autoRenew: false,
            updatedByAdmin: admin.name,
            updatedAt: new Date().toISOString(),
          };

          const invoice = {
            id: 'inv_' + Date.now().toString().slice(-4),
            title: `اشتراک ${normalizedTier === 'premium' ? 'پریمیوم' : 'پلاس'} (${cycle === 'halfYear' ? '۶ ماهه' : 'ماهانه'}) - تایید فیش`,
            date: new Date().toISOString().slice(0, 10),
            amount: receipt.amount,
            status: 'paid',
            refId: receipt.refNumber,
          };
          uState.subscription.invoices = [
            invoice,
            ...(uState.subscription.invoices || []).filter(i => i.id !== receipt.id && i.refId !== receipt.refNumber)
          ];
          delete uState.subscription.pendingReceipt;

          uState._rev = (uState._rev || 0) + 1;
          atomicWrite(stateFile(receipt.userId), JSON.stringify(uState));
        } catch (err) {
          // If user state file not found or mock, continue
        }

        receipt.status = 'approved';
        receipt.reviewedAt = new Date().toISOString();
        receipt.reviewedBy = admin.name;
        saveDb();

        audit(req, 'admin.subscription_receipt.approved', {
          user: admin,
          targetId: receipt.userId,
          msg: `receipt=${receipt.id}, tier=${normalizedTier}, days=${days}`
        });

        return json(res, 200, { ok: true, status: 'approved', receipt });
      }

      if (action === 'reject') {
        receipt.status = 'rejected';
        receipt.rejectReason = String(rejectReason || 'عدم تطابق فیش با مبلغ یا عدم احراز واریز').trim();
        receipt.reviewedAt = new Date().toISOString();
        receipt.reviewedBy = admin.name;
        saveDb();

        try {
          const uState = readState(receipt.userId);
          if (uState?.subscription) {
            if (uState.subscription.invoices) {
              const inv = uState.subscription.invoices.find(i => i.id === receipt.id || i.refId === receipt.refNumber);
              if (inv) inv.status = 'rejected';
            }
            if (uState.subscription.pendingReceipt?.id === receipt.id) {
              uState.subscription.pendingReceipt.status = 'rejected';
            }
            uState._rev = (uState._rev || 0) + 1;
            atomicWrite(stateFile(receipt.userId), JSON.stringify(uState));
          }
        } catch {}

        audit(req, 'admin.subscription_receipt.rejected', {
          user: admin,
          targetId: receipt.userId,
          msg: `receipt=${receipt.id}, reason=${receipt.rejectReason}`
        });

        return json(res, 200, { ok: true, status: 'rejected', receipt });
      }

      return json(res, 400, { ok: false, error: 'عملیات نامعتبر است' });
    },

  };
}
