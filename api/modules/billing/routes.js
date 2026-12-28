/* Money: coupons a member redeems or checks, and the active subscription with its redemption.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import { log } from '../../kernel/log.js';
import {
  calculateSubscriptionQuote,
  evaluateCoupon,
  normalizeCycleId,
  normalizeTierId,
  resolveTariffVersion,
} from './lib/quote.js';

export function billingRoutes({
  UNREADABLE, atomicWrite, audit, crypto, db, invalidateStateCache,
  json, readBody, readSession, readStateStrict, saveDb,
  stateFile, text
}) {
  return {
    'GET /api/subscriptions/active': async (req, res) => {
      json(res, 200, { config: db.subscriptions || null });
    },

    'POST /api/subscription/redeem': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'برای فعال‌سازی کد اشتراک ابتدا وارد حساب شوید' });
      const body = await readBody(req);
      const codeStr = (body.code || '').trim().toUpperCase();
      if (!codeStr) return json(res, 400, { error: 'کد اشتراک را وارد کنید' });

      db.subscriptionCodes = db.subscriptionCodes || [];
      const codeRecord = db.subscriptionCodes.find(c => c.code === codeStr);
      if (!codeRecord) {
        return json(res, 404, { error: 'کد اشتراک واردشده نامعتبر است' });
      }
      if (!codeRecord.active) {
        return json(res, 400, { error: 'این کد اشتراک غیرفعال شده است' });
      }
      if (codeRecord.expiresAt && new Date(codeRecord.expiresAt).getTime() < Date.now()) {
        return json(res, 400, { error: 'مهلت استفاده از این کد اشتراک منقضی شده است' });
      }
      if (codeRecord.maxUses > 0 && codeRecord.usedCount >= codeRecord.maxUses) {
        return json(res, 400, { error: 'ظرفیت استفاده از این کد اشتراک تکمیل شده است' });
      }
      if (user && Array.isArray(codeRecord.redeemedBy) && codeRecord.redeemedBy.some(r => r.userId === user.id)) {
        return json(res, 400, { error: 'شما قبلاً از این کد اشتراک استفاده کرده‌اید' });
      }

      // Update user state file on server before recording redemption in db (B01 consistency).
      try {
        const uState = readStateStrict(user.id);
        if (uState === UNREADABLE) {
          return json(res, 500, { error: 'فایل وضعیت کاربر قابل خواندن نیست؛ کد فعال نشد' });
        }
        const nextState = uState ? { ...uState } : { unit: 'kg' };
        nextState.subscription = { ...(nextState.subscription || {}) };
        nextState.subscription.tier = codeRecord.tier;
        nextState.subscription.cycle = codeRecord.cycle || (codeRecord.durationDays >= 180 ? 'halfYear' : 'monthly');
        nextState.subscription.daysLeft = Math.max(0, nextState.subscription.daysLeft || 0) + codeRecord.durationDays;
        nextState.subscription.periodDays = Math.max(nextState.subscription.periodDays || 0, codeRecord.durationDays);
        nextState.subscription.isTrial = false;
        nextState.subscription.autoRenew = true;
        const invoice = {
          id: 'inv_code_' + crypto.randomBytes(4).toString('hex'),
          title: `فعال‌سازی کد اشتراک ${codeRecord.code} (${codeRecord.durationDays} روزه)`,
          date: new Date().toISOString().slice(0, 10),
          amount: 0,
          status: 'paid',
          refId: 'CODE-' + codeRecord.code,
        };
        nextState.subscription.invoices = [invoice, ...(nextState.subscription.invoices || [])];
        nextState._rev = (nextState._rev || 0) + 1;
        atomicWrite(stateFile(user.id), JSON.stringify(nextState));
        invalidateStateCache?.(user.id);
      } catch (err) {
        log.error('Failed to update state file for subscription redeem:', err.message);
        return json(res, 500, { error: 'خطا در فعال‌سازی اشتراک؛ لطفاً دوباره تلاش کنید' });
      }

      codeRecord.usedCount = (codeRecord.usedCount || 0) + 1;
      codeRecord.redeemedBy = codeRecord.redeemedBy || [];
      codeRecord.redeemedBy.push({
        userId: user.id,
        userName: user.name || 'مهمان',
        redeemedAt: new Date().toISOString(),
      });

      saveDb();
      audit(req, 'subscription.redeem', { user, msg: `${codeRecord.code} -> ${codeRecord.tier} (${codeRecord.durationDays}d)` });

      json(res, 200, {
        ok: true,
        tier: codeRecord.tier,
        cycle: codeRecord.cycle,
        durationDays: codeRecord.durationDays,
        code: codeRecord.code,
        message: `کد اشتراک ${codeRecord.code} با موفقیت فعال شد!`
      });
    },

    'POST /api/coupons/validate': async (req, res) => {
      const body = await readBody(req);
      const codeStr = (body.code || '').trim().toUpperCase();
      if (!codeStr) return json(res, 400, { error: 'کد تخفیف را وارد کنید' });

      db.coupons = db.coupons || [];
      const rawTier = text(body.tier || '').trim().toLowerCase();
      const rawCycle = text(body.cycle || '').trim();

      // When tier is supplied, compute baseAmount exclusively from server tariff (B03).
      let evalRes;
      let baseAmount;
      let serverPriced = false;
      const tariffVersion = resolveTariffVersion(db.subscriptions);

      if (rawTier) {
        const quote = calculateSubscriptionQuote({
          subscriptionsConfig: db.subscriptions || null,
          coupons: db.coupons,
          tier: rawTier,
          cycle: rawCycle || 'monthly',
          couponCode: codeStr,
        });
        if (!quote.ok) return json(res, quote.status || 400, { error: quote.error, code: quote.code });
        baseAmount = quote.baseAmount;
        serverPriced = true;
        evalRes = {
          code: quote.coupon.code,
          title: quote.coupon.title,
          discountType: quote.coupon.discountType,
          discountValue: quote.coupon.discountValue,
          discountAmount: quote.discountAmount,
          finalAmount: quote.expectedAmount,
          bonusDays: quote.bonusDays,
          applicableTiers: db.coupons.find(c => c.code === codeStr)?.applicableTiers || [],
          applicableCycles: db.coupons.find(c => c.code === codeStr)?.applicableCycles || [],
        };
      } else {
        const coupon = db.coupons.find(c => c.code === codeStr);
        baseAmount = Math.max(0, Math.round(Number(body.originalAmount ?? body.amount) || 0));
        const resEval = evaluateCoupon({ coupon, tierId: '', cycleId: rawCycle, baseAmount });
        if (!resEval.ok) return json(res, resEval.status || 400, { error: resEval.error, code: resEval.code });
        evalRes = resEval;
      }

      json(res, 200, {
        ok: true,
        valid: true,
        code: evalRes.code,
        title: evalRes.title,
        discountType: evalRes.discountType,
        discountValue: evalRes.discountValue,
        discountAmount: evalRes.discountAmount,
        baseAmount,
        finalAmount: evalRes.finalAmount,
        expectedAmount: evalRes.finalAmount,
        serverPriced,
        tariffVersion,
        durationDays: evalRes.bonusDays,
        bonusDays: evalRes.bonusDays,
        applicableTiers: evalRes.applicableTiers,
        applicableCycles: evalRes.applicableCycles,
        coupon: {
          code: evalRes.code,
          title: evalRes.title,
          durationDays: evalRes.bonusDays,
          discountType: evalRes.discountType,
          discountValue: evalRes.discountValue,
        },
      });
    },

    'POST /api/coupons/redeem': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'برای ثبت کد تخفیف ابتدا وارد حساب شوید' });
      const body = await readBody(req);
      const codeStr = (body.code || '').trim().toUpperCase();
      if (!codeStr) return json(res, 400, { error: 'کد تخفیف را وارد کنید' });

      db.coupons = db.coupons || [];
      const coupon = db.coupons.find(c => c.code === codeStr);
      if (!coupon || !coupon.active) return json(res, 400, { error: 'کد نامعتبر است' });
      if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
        return json(res, 400, { error: 'مهلت استفاده از این کد تخفیف به پایان رسیده است' });
      }
      if (coupon.maxUses > 0 && (coupon.usedCount || 0) >= coupon.maxUses) {
        return json(res, 400, { error: 'ظرفیت استفاده از این کد تخفیف تکمیل شده است' });
      }
      if (Array.isArray(coupon.redeemedBy) && coupon.redeemedBy.some(r => r.userId === user.id)) {
        return json(res, 400, { error: 'شما قبلاً از این کد تخفیف استفاده کرده‌اید' });
      }

      const orderAmount = Math.max(0, Number(body.orderAmount) || 0);
      const computedDiscount = coupon.discountType === 'percent'
        ? Math.round((orderAmount * (Number(coupon.discountValue) || 0)) / 100)
        : Math.min(orderAmount, Math.max(0, Number(coupon.discountValue) || 0));

      coupon.usedCount = (coupon.usedCount || 0) + 1;
      coupon.redeemedBy = coupon.redeemedBy || [];
      coupon.redeemedBy.push({
        userId: user.id,
        userName: user.name || 'کاربر',
        tier: text(body.tier || 'unknown').slice(0, 40),
        cycle: text(body.cycle || 'unknown').slice(0, 40),
        orderAmount,
        discountAmount: computedDiscount,
        durationDays: Math.max(0, Number(coupon.durationDays ?? coupon.bonusDays) || 0),
        date: new Date().toISOString(),
      });
      saveDb();
      audit(req, 'coupon.redeem', { user, msg: `${coupon.code} by ${user.name || user.id}` });
      json(res, 200, { ok: true, code: coupon.code, usedCount: coupon.usedCount, discountAmount: computedDiscount });
    },

    'POST /api/subscription/receipt-request': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'برای ثبت رسید پرداخت ابتدا وارد حساب شوید' });
      const body = await readBody(req);
      const refNumber = text(body.refNumber || '').trim();
      if (!refNumber) return json(res, 400, { error: 'شماره پیگیری واریز الزامی است' });

      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount < 0) {
        return json(res, 400, { error: 'مبلغ نامعتبر است' });
      }

      const declaredAmount = Math.round(amount);
      const tier = normalizeTierId(text(body.tier || 'plus').slice(0, 32));
      const cycle = normalizeCycleId(text(body.cycle || 'monthly').slice(0, 32));
      const couponCode = text(body.couponCode || '').trim().toUpperCase().slice(0, 64);

      const quote = calculateSubscriptionQuote({
        subscriptionsConfig: db.subscriptions || null,
        coupons: db.coupons || [],
        tier,
        cycle,
        couponCode,
        userId: user.id,
      });
      if (!quote.ok) {
        return json(res, quote.status || 400, { error: quote.error, code: quote.code });
      }

      const receiptImage = typeof body.receiptImage === 'string' ? body.receiptImage : '';
      if (receiptImage.length > 512 * 1024) {
        return json(res, 413, { error: 'حجم تصویر رسید بیش از حد مجاز است (حداکثر ۵۱۲ کیلوبایت)', code: 'receipt_image_too_large' });
      }
      db.subscriptionReceipts = db.subscriptionReceipts || [];
      const pendingCount = db.subscriptionReceipts.filter(r => r.userId === user.id && r.status === 'pending').length;
      if (pendingCount >= 3) {
        return json(res, 429, { error: 'شما در حال حاضر ۳ رسید در انتظار بررسی دارید', code: 'too_many_pending_receipts' });
      }
      const newReq = {
        id: 'srec_' + crypto.randomBytes(4).toString('hex'),
        userId: user.id,
        userName: user.name || 'کاربر بیوپاد',
        userPhone: user.phone || '—',
        tier: quote.tier,
        cycle: quote.cycle,
        durationDays: quote.durationDays,
        bonusDays: quote.bonusDays,
        amount: declaredAmount,
        declaredAmount,
        expectedAmount: quote.expectedAmount,
        baseAmount: quote.baseAmount,
        discountAmount: quote.discountAmount,
        amountMismatch: declaredAmount !== quote.expectedAmount,
        tariffVersion: quote.tariffVersion,
        refNumber: refNumber.slice(0, 100),
        senderCardLast4: text(body.senderCardLast4 || '').trim().slice(0, 4),
        note: text(body.note || '').trim().slice(0, 500),
        receiptImage,
        couponCode,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      db.subscriptionReceipts.unshift(newReq);
      saveDb();
      audit(req, 'subscription.receipt_submitted', {
        user,
        msg: `receipt=${newReq.id}, tier=${newReq.tier}, cycle=${newReq.cycle}, expected=${newReq.expectedAmount}, declared=${newReq.declaredAmount}`,
      });

      json(res, 200, { ok: true, request: newReq, message: 'رسید با موفقیت ثبت شد' });
    },

    'GET /api/subscription/receipt-request/my': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { ok: false, error: 'not signed in' });
      db.subscriptionReceipts = db.subscriptionReceipts || [];
      const requests = db.subscriptionReceipts.filter(r => r.userId === user.id);
      json(res, 200, { ok: true, requests });
    },

  };
}
