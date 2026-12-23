/* Admin -> subscriptions: plans, subscription history, per-user subscription grants, and sales analytics.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import crypto from 'node:crypto';
import { receiptPage } from './receipt-page.js';
import { buildSalesAnalyticsPayload } from './subscriptions-analytics.js';

export function adminSubscriptionsRoutes({
  atomicWrite, audit, billingService, db, ensureCoachAccountProfile = () => null, json, readBody,
  readState, requireAdmin, saveDb, stateFile, invalidateStateCache
}) {
  return {
    'GET /api/admin/subscriptions/history': async (req, res) => {
      if (!requireAdmin(req, res, 'subscriptions', 'view')) return;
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
      const admin = requireAdmin(req, res, 'subscriptions', 'edit'); if (!admin) return;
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
      if (!requireAdmin(req, res, 'subscriptions', 'view')) return;
      json(res, 200, { config: db.subscriptions || null });
    },

    'POST /api/admin/subscriptions/save': async (req, res) => {
      const admin = requireAdmin(req, res, 'subscriptions', 'edit'); if (!admin) return;
      const body = await readBody(req);
      if (body.config != null && (typeof body.config !== 'object' || Array.isArray(body.config))) {
        return json(res, 400, { error: 'invalid_config' });
      }
      db.subscriptions = body.config ? { ...body.config, version: crypto.randomUUID(), updatedAt: new Date().toISOString() } : null;
      saveDb();
      audit(req, 'admin.subscriptions.save', { user: admin, msg: 'updated subscription tiers and coupons' });
      json(res, 200, { ok: true, config: db.subscriptions });
    },

    'GET /api/admin/sales-analytics': async (req, res) => {
      if (!requireAdmin(req, res, 'analytics', 'view')) return;
      json(res, 200, buildSalesAnalyticsPayload(db));
    },

    'GET /api/admin/subscription-receipts': async (req, res) => {
      if (!requireAdmin(req, res, 'subscriptions', 'view')) return;
      const params = new URL(req.url, 'http://localhost').searchParams;
      const page = receiptPage(db.subscriptionReceipts || [], params);
      if (!page) return json(res, 400, { error: 'invalid_receipt_query' });
      json(res, 200, page);
    },

    'POST /api/admin/subscription-receipts/review': async (req, res) => {
      const admin = requireAdmin(req, res, 'subscriptions', 'edit');
      if (!admin) return;
      const body = await readBody(req);
      const { receiptId, action, rejectReason, rejectReasonCode, confirmAmountMismatch } = body || {};
      if (typeof receiptId !== 'string' || !receiptId || receiptId.length > 100 ||
          !['approve', 'reject'].includes(action) ||
          (rejectReason != null && (typeof rejectReason !== 'string' || rejectReason.length > 300)) ||
          (rejectReasonCode != null && (typeof rejectReasonCode !== 'string' || rejectReasonCode.length > 64)) ||
          (confirmAmountMismatch != null && typeof confirmAmountMismatch !== 'boolean')) {
        return json(res, 400, { error: 'invalid_receipt_decision' });
      }

      if (!billingService) {
        return json(res, 500, { ok: false, error: 'سرویس بررسی رسید در دسترس نیست' });
      }

      const result = billingService.reviewReceipt({
        receiptId,
        action,
        rejectReason,
        rejectReasonCode,
        confirmAmountMismatch: body.confirmAmountMismatch === true,
        admin,
      });

      if (!result.ok) {
        return json(res, result.status || 400, {
          ok: false,
          error: result.error,
          ...(result.currentStatus ? { currentStatus: result.currentStatus } : {}),
        });
      }

      if (!result.idempotent) {
        if (result.decisionStatus === 'approved') {
          audit(req, 'admin.subscription_receipt.approved', {
            user: admin,
            targetId: result.receipt.userId,
            msg: `receipt=${result.receipt.id}, tier=${result.tier}, days=${result.durationDays}, inv=${result.invoiceId}`,
          });
        } else {
          audit(req, 'admin.subscription_receipt.rejected', {
            user: admin,
            targetId: result.receipt.userId,
            msg: `receipt=${result.receipt.id}, reasonCode=${result.reasonCode}`,
          });
        }
      }

      return json(res, 200, {
        ok: true,
        status: result.decisionStatus,
        idempotent: Boolean(result.idempotent),
        receipt: result.receipt,
      });
    },

  };
}
