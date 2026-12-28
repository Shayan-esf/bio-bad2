export function referralAdminRoutes({ crypto, db, json, readBody, requireAdmin, saveDb, getOffers }) {
  return {
    'GET /api/admin/referrals/stats': async (req, res) => {
      const admin = requireAdmin(req, res, 'remarketing', 'view');
      if (!admin) return;

      db.referrals = db.referrals || [];
      const totalReferrals = db.referrals.length;

      // Calculate total tokens
      let totalTokensBalance = 0;
      for (const u of db.users) {
        totalTokensBalance += (u.referralTokens || 0);
      }

      // Referrer map
      const referrersCountMap = {};
      for (const ref of db.referrals) {
        referrersCountMap[ref.referrerId] = (referrersCountMap[ref.referrerId] || 0) + 1;
      }

      const topReferrers = Object.entries(referrersCountMap)
        .map(([userId, count]) => {
          const u = db.users.find(x => x.id === userId);
          return {
            userId,
            id: userId,
            name: u?.name || 'کاربر حذف شده',
            phone: u?.phone || '',
            invitedCount: count,
            totalReferredCount: count,
            tokensBalance: u?.referralTokens || 0,
            referralTokens: u?.referralTokens || 0,
            referralCode: u?.referralCode || '---',
            created: u?.created
          };
        })
        .sort((a, b) => b.invitedCount - a.invitedCount)
        .slice(0, 20);

      const recentReferrals = db.referrals.slice(-30).reverse().map(r => {
        const referrer = db.users.find(u => u.id === r.referrerId);
        const referred = db.users.find(u => u.id === r.referredUserId);
        return {
          id: r.id,
          referrerName: referrer?.name || 'نامشخص',
          referrerPhone: referrer?.phone || '',
          referredName: referred?.name || 'نامشخص',
          referredPhone: referred?.phone || '',
          referralCode: r.referralCode,
          createdAt: r.createdAt,
          status: r.status
        };
      });

      const offers = getOffers();

      json(res, 200, {
        ok: true,
        totalReferrals,
        totalTokensBalance,
        topReferrers,
        recentReferrals,
        offers
      });
    },

    'GET /api/admin/referrals/offers': async (req, res) => {
      const admin = requireAdmin(req, res, 'remarketing', 'view');
      if (!admin) return;
      json(res, 200, { ok: true, offers: getOffers() });
    },

    'POST /api/admin/referrals/offers': async (req, res) => {
      const admin = requireAdmin(req, res, 'remarketing', 'edit');
      if (!admin) return;

      const body = await readBody(req);
      db.referralOffers = db.referralOffers || [...DEFAULT_REFERRAL_OFFERS];

      const toggleTargetId = body.toggleId || body.toggleOfferId;
      if (toggleTargetId) {
        const target = db.referralOffers.find(o => o.id === toggleTargetId);
        if (target) {
          target.active = !target.active;
          saveDb();
          return json(res, 200, { ok: true, offers: db.referralOffers });
        }
      }

      if (body.newOffer) {
        const no = body.newOffer;
        const newOfferObj = {
          id: 'offer_' + crypto.randomBytes(4).toString('hex'),
          titleFa: String(no.titleFa || '').trim(),
          titleEn: String(no.titleEn || '').trim(),
          descriptionFa: String(no.descriptionFa || '').trim(),
          tokensCost: Number(no.tokensCost) || 1,
          rewardType: no.rewardType || 'subscription_days',
          tier: no.tier || 'plus',
          days: Number(no.days) || 7,
          active: true
        };
        db.referralOffers.push(newOfferObj);
        saveDb();
        return json(res, 201, { ok: true, offers: db.referralOffers });
      }

      json(res, 400, { error: 'Invalid operation' });
    },

    'POST /api/admin/referrals/adjust-tokens': async (req, res) => {
      const admin = requireAdmin(req, res, 'remarketing', 'edit');
      if (!admin) return;

      const body = await readBody(req);
      const targetUser = db.users.find(u => u.id === body.userId);
      if (!targetUser) return json(res, 404, { error: 'کاربر مورد نظر یافت نشد' });

      const delta = Number(body.deltaTokens) || 0;
      targetUser.referralTokens = Math.max(0, (targetUser.referralTokens || 0) + delta);
      saveDb();
      audit(req, 'admin.referrals.adjust_tokens', { adminId: admin.id, targetUserId: targetUser.id, delta, reason: body.reason || '' });

      json(res, 200, {
        ok: true,
        newBalance: targetUser.referralTokens,
        message: 'موجودی توکن کاربر با موفقیت تغییر کرد'
      });
    }
  };
}
