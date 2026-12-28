/* Admin -> promo codes: subscription codes and coupons, with their creation, status and deletion.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function adminPromoCodesRoutes({
  audit, crypto, db, json, readBody,
  requireAdmin, saveDb, text
}) {
  return {
    'GET /api/admin/subscription-codes': async (req, res) => {
      if (!requireAdmin(req, res, 'subscriptions', 'view')) return;
      json(res, 200, { codes: db.subscriptionCodes || [] });
    },

    'POST /api/admin/subscription-codes/new': async (req, res) => {
      const admin = requireAdmin(req, res, 'subscriptions', 'edit'); if (!admin) return;
      const body = await readBody(req);
      let codeStr = (body.code || '').trim().toUpperCase();
      if (!codeStr) {
        codeStr = `BIO-${(body.tier || 'PLUS').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      }
      db.subscriptionCodes = db.subscriptionCodes || [];
      if (db.subscriptionCodes.some(c => c.code === codeStr)) {
        return json(res, 400, { error: 'این کد اشتراک قبلاً تعریف شده است' });
      }
      const newCode = {
        id: 'sc_' + crypto.randomBytes(4).toString('hex'),
        code: codeStr,
        tier: body.tier || 'plus',
        cycle: body.cycle || (Number(body.durationDays) >= 180 ? 'halfYear' : 'monthly'),
        durationDays: Number(body.durationDays) || 30,
        maxUses: Number(body.maxUses) || 1,
        usedCount: 0,
        redeemedBy: [],
        active: true,
        note: text(body.note || '').slice(0, 100),
        expiresAt: body.expiresAt || null,
        createdAt: new Date().toISOString(),
        createdBy: admin.name || 'مدیر سیستم',
      };
      db.subscriptionCodes.unshift(newCode);
      saveDb();
      audit(req, 'admin.subscription_code.create', { user: admin, msg: `${newCode.code} (${newCode.tier}, ${newCode.durationDays}d)` });
      json(res, 200, { ok: true, code: newCode });
    },

    'POST /api/admin/subscription-codes/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'subscriptions', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const code = (db.subscriptionCodes || []).find(c => c.id === body.id || c.code === body.code);
      if (!code) return json(res, 404, { error: 'کد اشتراک یافت نشد' });
      db.subscriptionCodes = (db.subscriptionCodes || []).filter(c => c.id !== code.id);
      saveDb();
      audit(req, 'admin.subscription_code.delete', { user: admin, msg: code.code });
      json(res, 200, { ok: true });
    },

    'POST /api/admin/subscription-codes/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'subscriptions', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const code = (db.subscriptionCodes || []).find(c => c.id === body.id);
      if (!code) return json(res, 404, { error: 'کد اشتراک یافت نشد' });
      code.active = !!body.active;
      saveDb();
      audit(req, 'admin.subscription_code.status', { user: admin, msg: `${code.code} active=${code.active}` });
      json(res, 200, { ok: true, code });
    },

    'GET /api/admin/coupons': async (req, res) => {
      if (!requireAdmin(req, res, 'coupons', 'view')) return;
      db.coupons = db.coupons || [];
      json(res, 200, {
        coupons: db.coupons,
        totalCount: db.coupons.length,
      });
    },

    'POST /api/admin/coupons': async (req, res) => {
      const admin = requireAdmin(req, res, 'coupons', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const code = text(body.code || '').trim().toUpperCase();
      if (!code) return json(res, 400, { error: 'کد تخفیف الزامی است' });
  
      db.coupons = db.coupons || [];
      const now = new Date().toISOString();
      const id = body.id ? text(body.id).trim() : ('cp_' + crypto.randomBytes(4).toString('hex'));
  
      const couponData = {
        id,
        code,
        title: text(body.title || '').trim(),
        discountType: (body.discountType === 'fixed' || body.type === 'fixed') ? 'fixed' : 'percent',
        discountValue: Math.max(0, Number(body.discountValue ?? body.value) || 0),
        minOrderAmount: Math.max(0, Number(body.minOrderAmount ?? body.minAmount) || 0),
        maxUses: Math.max(0, Number(body.maxUses) || 0),
        durationDays: Math.max(0, Number(body.durationDays ?? body.bonusDays) || 0),
        usedCount: Math.max(0, Number(body.usedCount) || 0),
        expiresAt: body.expiresAt ? text(body.expiresAt).trim() : null,
        applicableTiers: Array.isArray(body.applicableTiers) ? body.applicableTiers.map(t => text(t).trim().toLowerCase()) : [],
        applicableCycles: Array.isArray(body.applicableCycles) ? body.applicableCycles.map(c => text(c).trim()) : [],
        active: body.active !== false,
        desc: text(body.desc || body.description || '').trim(),
        redeemedBy: Array.isArray(body.redeemedBy) ? body.redeemedBy : [],
        updatedAt: now,
      };
  
      const existingIdx = db.coupons.findIndex(c => c.id === id || (c.code && c.code.toUpperCase() === code));
      if (existingIdx >= 0) {
        couponData.createdAt = db.coupons[existingIdx].createdAt || now;
        couponData.usedCount = db.coupons[existingIdx].usedCount || couponData.usedCount;
        couponData.redeemedBy = db.coupons[existingIdx].redeemedBy || couponData.redeemedBy;
        db.coupons[existingIdx] = couponData;
      } else {
        couponData.createdAt = now;
        db.coupons.unshift(couponData);
      }
  
      saveDb();
      audit(req, 'admin.coupon.save', { user: admin, msg: `${couponData.code} (${couponData.discountValue}${couponData.discountType === 'percent' ? '%' : 'T'})` });
      json(res, 200, { ok: true, coupon: couponData });
    },

    'POST /api/admin/coupons/status': async (req, res) => {
      const admin = requireAdmin(req, res, 'coupons', 'edit'); if (!admin) return;
      const body = await readBody(req);
      const id = text(body.id).trim();
      const coupon = (db.coupons || []).find(c => c.id === id);
      if (!coupon) return json(res, 404, { error: 'کد تخفیف یافت نشد' });
      coupon.active = !!body.active;
      saveDb();
      audit(req, 'admin.coupon.status', { user: admin, msg: `${coupon.code} active=${coupon.active}` });
      json(res, 200, { ok: true, coupon });
    },

    'POST /api/admin/coupons/delete': async (req, res) => {
      const admin = requireAdmin(req, res, 'coupons', 'delete'); if (!admin) return;
      const body = await readBody(req);
      const id = text(body.id).trim();
      db.coupons = (db.coupons || []).filter(c => c.id !== id);
      saveDb();
      audit(req, 'admin.coupon.delete', { user: admin, msg: id });
      json(res, 200, { ok: true });
    },

  };
}
