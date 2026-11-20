/* Money: coupons a member redeems or checks, and the active subscription with its redemption.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

import { log } from '../../kernel/log.js';

export function billingRoutes({
  UNREADABLE, atomicWrite, audit, crypto, db,
  json, readBody, readSession, readStateStrict, saveDb,
  stateFile, text
}) {
  return {
    'GET /api/subscriptions/active': async (req, res) => {
      json(res, 200, { config: db.subscriptions || null });
    },

    'POST /api/subscription/redeem': async (req, res) => {
      const user = readSession(req);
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

      codeRecord.usedCount = (codeRecord.usedCount || 0) + 1;
      codeRecord.redeemedBy = codeRecord.redeemedBy || [];
      codeRecord.redeemedBy.push({
        userId: user?.id || 'guest',
        userName: user?.name || 'مهمان',
        redeemedAt: new Date().toISOString(),
      });

      // If user is signed in, update user state file on server directly
      if (user) {
        try {
          const uState = readStateStrict(user.id);
          if (uState && uState !== UNREADABLE) {
            uState.subscription = uState.subscription || {};
            uState.subscription.tier = codeRecord.tier;
            uState.subscription.cycle = codeRecord.cycle || (codeRecord.durationDays >= 180 ? 'halfYear' : 'monthly');
            uState.subscription.daysLeft = Math.max(0, uState.subscription.daysLeft || 0) + codeRecord.durationDays;
            uState.subscription.periodDays = Math.max(uState.subscription.periodDays || 0, codeRecord.durationDays);
            uState.subscription.isTrial = false;
            uState.subscription.autoRenew = true;
            const invoice = {
              id: 'inv_' + crypto.randomBytes(3).toString('hex'),
              title: `فعال‌سازی کد اشتراک ${codeRecord.code} (${codeRecord.durationDays} روزه)`,
              date: new Date().toISOString().slice(0, 10),
              amount: 0,
              status: 'paid',
              refId: 'CODE-' + codeRecord.code,
            };
            uState.subscription.invoices = [invoice, ...(uState.subscription.invoices || [])];
            uState._rev = (uState._rev || 0) + 1;
            atomicWrite(stateFile(user.id), JSON.stringify(uState));
          }
        } catch (err) {
          log.error('Failed to update state file for subscription redeem:', err.message);
        }
      }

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
      const coupon = db.coupons.find(c => c.code === codeStr);
      if (!coupon) {
        return json(res, 404, { error: 'کد تخفیف واردشده معتبر نیست' });
      }
      if (!coupon.active) {
        return json(res, 400, { error: 'این کد تخفیف در حال حاضر غیرفعال است' });
      }
      if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
        return json(res, 400, { error: 'مهلت استفاده از این کد تخفیف به پایان رسیده است' });
      }
      if (coupon.maxUses > 0 && (coupon.usedCount || 0) >= coupon.maxUses) {
        return json(res, 400, { error: 'ظرفیت استفاده از این کد تخفیف تکمیل شده است' });
      }

      const tier = text(body.tier || '').trim().toLowerCase();
      if (coupon.applicableTiers && coupon.applicableTiers.length > 0 && !coupon.applicableTiers.includes('all')) {
        if (tier && !coupon.applicableTiers.includes(tier)) {
          return json(res, 400, { error: 'این کد تخفیف برای پلن انتخابی شما معتبر نیست' });
        }
      }

      const cycle = text(body.cycle || '').trim();
      if (coupon.applicableCycles && coupon.applicableCycles.length > 0 && !coupon.applicableCycles.includes('all')) {
        if (cycle && !coupon.applicableCycles.includes(cycle)) {
          return json(res, 400, { error: 'این کد تخفیف برای دوره انتخابی (ماهانه/شش‌ماهه) معتبر نیست' });
        }
      }

      const originalAmount = Number(body.originalAmount ?? body.amount) || 0;
      if (coupon.minOrderAmount > 0 && originalAmount < coupon.minOrderAmount) {
        return json(res, 400, { error: `حداقل مبلغ سفارش برای استفاده از این کد ${coupon.minOrderAmount.toLocaleString('fa-IR')} تومان است` });
      }

      let discountAmount = 0;
      if (coupon.discountType === 'percent') {
        discountAmount = Math.round((originalAmount * coupon.discountValue) / 100);
      } else {
        discountAmount = Math.min(originalAmount, coupon.discountValue);
      }
      const finalAmount = Math.max(0, originalAmount - discountAmount);
      const bonusDays = Math.max(0, Number(coupon.durationDays ?? coupon.bonusDays) || 0);

      json(res, 200, {
        ok: true,
        valid: true,
        code: coupon.code,
        title: coupon.title,
        discountType: coupon.discountType || 'percent',
        discountValue: coupon.discountValue || 0,
        discountAmount,
        finalAmount,
        durationDays: bonusDays,
        bonusDays,
        applicableTiers: coupon.applicableTiers || [],
        applicableCycles: coupon.applicableCycles || [],
        coupon: {
          code: coupon.code,
          title: coupon.title,
          durationDays: bonusDays,
          discountType: coupon.discountType || 'percent',
          discountValue: coupon.discountValue || 0,
        },
      });
    },

    'POST /api/coupons/redeem': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const codeStr = (body.code || '').trim().toUpperCase();
      if (!codeStr) return json(res, 400, { error: 'کد تخفیف را وارد کنید' });

      db.coupons = db.coupons || [];
      const coupon = db.coupons.find(c => c.code === codeStr);
      if (!coupon || !coupon.active) return json(res, 400, { error: 'کد نامعتبر است' });

      coupon.usedCount = (coupon.usedCount || 0) + 1;
      coupon.redeemedBy = coupon.redeemedBy || [];
      coupon.redeemedBy.push({
        userId: user?.id || 'guest',
        userName: user?.name || 'مهمان',
        tier: body.tier || 'unknown',
        cycle: body.cycle || 'unknown',
        orderAmount: Number(body.orderAmount) || 0,
        discountAmount: Number(body.discountAmount) || 0,
        durationDays: Math.max(0, Number(coupon.durationDays ?? coupon.bonusDays) || 0),
        date: new Date().toISOString(),
      });
      saveDb();
      audit(req, 'coupon.redeem', { user, msg: `${coupon.code} by ${user?.name || 'guest'}` });
      json(res, 200, { ok: true, code: coupon.code, usedCount: coupon.usedCount });
    },

    'POST /api/subscription/receipt-request': async (req, res) => {
      const user = readSession(req);
      const body = await readBody(req);
      const refNumber = String(body.refNumber || '').trim();
      if (!refNumber) return json(res, 400, { error: 'شماره پیگیری واریز الزامی است' });

      db.subscriptionReceipts = db.subscriptionReceipts || [];
      const newReq = {
        id: 'srec_' + crypto.randomBytes(4).toString('hex'),
        userId: user?.id || body.userId || 'guest_user',
        userName: user?.name || body.userName || 'کاربر بیوپاد',
        userPhone: user?.phone || body.userPhone || '—',
        tier: String(body.tier || 'plus').toLowerCase(),
        cycle: body.cycle || 'monthly',
        amount: Number(body.amount) || 0,
        refNumber,
        senderCardLast4: String(body.senderCardLast4 || '').trim(),
        note: String(body.note || '').trim(),
        receiptImage: body.receiptImage || '',
        couponCode: String(body.couponCode || '').trim().toUpperCase(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      db.subscriptionReceipts.unshift(newReq);
      saveDb();
      audit(req, 'subscription.receipt_submitted', { user, msg: `${newReq.tier} (${newReq.cycle}) - ${newReq.amount}T` });

      json(res, 200, { ok: true, request: newReq, message: 'رسید با موفقیت ثبت شد' });
    },

    'GET /api/subscription/receipt-request/my': async (req, res) => {
      const user = readSession(req);
      db.subscriptionReceipts = db.subscriptionReceipts || [];
      const requests = user?.id
        ? db.subscriptionReceipts.filter(r => r.userId === user.id)
        : db.subscriptionReceipts.slice(0, 5);
      json(res, 200, { ok: true, requests });
    },

  };
}
