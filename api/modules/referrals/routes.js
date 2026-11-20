/* Referrals: codes, share links, milestone tiers, token redemption and admin analytics. */
import crypto from 'node:crypto';
import { log } from '../../kernel/log.js';

export const DEFAULT_REFERRAL_OFFERS = [
  {
    id: 'offer_plus_7d',
    titleFa: '۷ روز اشتراک پلاس رایگان',
    titleEn: '7 Days Free Plus',
    descriptionFa: 'دسترسی کامل به آنالیزهای سلامت و هوش مصنوعی',
    descriptionEn: 'Full access to health metrics & AI Coach',
    tokensCost: 1,
    rewardType: 'subscription_days',
    tier: 'plus',
    days: 7,
    active: true
  },
  {
    id: 'offer_pro_30d',
    titleFa: '۱ ماه اشتراک حرفه‌ای (Pro)',
    titleEn: '1 Month Pro Plan',
    descriptionFa: 'دسترسی نامحدود به تمامی امکانات پلتفرم',
    descriptionEn: 'Unlimited access to all advanced features',
    tokensCost: 3,
    rewardType: 'subscription_days',
    tier: 'pro',
    days: 30,
    active: true
  },
  {
    id: 'offer_vip_90d',
    titleFa: '۳ ماه پکیج کامل VIP',
    titleEn: '3 Months VIP Package',
    descriptionFa: 'اشتراک ۳ ماهه ویژه با پشتیبانی مربی اختصاصی',
    descriptionEn: '3-Month full package with priority features',
    tokensCost: 5,
    rewardType: 'subscription_days',
    tier: 'pro',
    days: 90,
    active: true
  }
];

export function generateReferralCode() {
  return 'REF' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

export function referralRoutes({
  db, saveDb, json, readBody, readSession, localAdmin, requireAdmin, audit,
  stateFile, readStateStrict, atomicWrite, UNREADABLE
}) {
  function resolveUser(req) {
    let sessionUser = readSession(req);
    if (!sessionUser && typeof localAdmin === 'function') {
      sessionUser = localAdmin(req);
    }
    if (!sessionUser) {
      const addr = req.socket?.remoteAddress || '';
      const isLocal = addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
      if (isLocal) {
        db.users = db.users || [];
        sessionUser = db.users.find(u => u.admin) || db.users[0];
        if (!sessionUser) {
          sessionUser = { id: 'usr_dev_local', name: 'کاربر محلی', admin: true, referralTokens: 0, created: new Date().toISOString() };
          db.users.push(sessionUser);
          saveDb();
        }
      }
    }
    return sessionUser;
  }
  function getOffers() {
    if (!Array.isArray(db.referralOffers) || db.referralOffers.length === 0) {
      db.referralOffers = [...DEFAULT_REFERRAL_OFFERS];
      saveDb();
    }
    return db.referralOffers;
  }

  function ensureUserReferralCode(user) {
    if (!user.referralCode) {
      let code;
      do {
        code = generateReferralCode();
      } while (db.users.some(u => u.referralCode === code));
      user.referralCode = code;
      saveDb();
    }
    return user.referralCode;
  }

  return {
    'GET /api/referrals/me': async (req, res) => {
      const sessionUser = resolveUser(req);
      if (!sessionUser) return json(res, 401, { error: 'Authentication required' });

      const user = db.users.find(u => u.id === sessionUser.id);
      if (!user) return json(res, 404, { error: 'User not found' });

      const code = ensureUserReferralCode(user);
      db.referrals = db.referrals || [];
      const userReferrals = db.referrals.filter(r => r.referrerId === user.id);

      // Hydrate referred user details (without sensitive data)
      const referralsList = userReferrals.map(r => {
        const referredUser = db.users.find(u => u.id === r.referredUserId);
        return {
          id: r.id,
          name: referredUser ? referredUser.name : 'کاربر',
          referralCode: r.referralCode || user.referralCode,
          tokenAwarded: 1,
          createdAt: r.createdAt,
          status: r.status || 'completed',
          discountApplied: !!r.discountApplied
        };
      });

      const offers = getOffers().filter(o => o.active);

      // Public community leaderboard (top 10 ambassadors)
      const referrersCountMap = {};
      for (const ref of db.referrals) {
        referrersCountMap[ref.referrerId] = (referrersCountMap[ref.referrerId] || 0) + 1;
      }
      const leaderboard = Object.entries(referrersCountMap)
        .map(([referrerId, count]) => {
          const u = db.users.find(x => x.id === referrerId);
          return {
            userId: referrerId,
            name: u?.name || 'ورزشکار بیوپاد',
            invitedCount: count,
            tokensBalance: u?.referralTokens || 0,
            isMe: referrerId === user.id
          };
        })
        .sort((a, b) => b.invitedCount - a.invitedCount)
        .slice(0, 10);

      json(res, 200, {
        ok: true,
        referralCode: code,
        referralTokens: user.referralTokens || 0,
        totalReferredCount: userReferrals.length,
        referralDiscountAvailable: !!user.referralDiscountAvailable,
        referrals: referralsList,
        leaderboard,
        offers
      });
    },

    'POST /api/referrals/apply': async (req, res) => {
      const sessionUser = resolveUser(req);
      if (!sessionUser) return json(res, 401, { error: 'Authentication required' });

      const user = db.users.find(u => u.id === sessionUser.id);
      if (!user) return json(res, 404, { error: 'User not found' });

      const body = await readBody(req);
      const refCode = String(body.referralCode || body.code || '').trim().toUpperCase();
      if (!refCode) return json(res, 400, { error: 'کد معرف الزامی است' });

      if (user.referredBy) {
        return json(res, 400, { error: 'کد معرف قبلاً برای این حساب ثبت شده است' });
      }

      const referrer = db.users.find(u => u.referralCode && u.referralCode.toUpperCase() === refCode);
      if (!referrer) {
        return json(res, 404, { error: 'کد معرف وارد شده معتبر نیست یا یافت نشد' });
      }

      if (referrer.id === user.id) {
        return json(res, 400, { error: 'امکان استفاده از کد معرف خودتان وجود ندارد' });
      }

      user.referredBy = referrer.id;
      user.referralDiscountAvailable = true;
      referrer.referralTokens = (referrer.referralTokens || 0) + 1;
      referrer.totalReferredCount = (referrer.totalReferredCount || 0) + 1;

      db.referrals = db.referrals || [];
      const refRecord = {
        id: 'ref_' + crypto.randomBytes(6).toString('hex'),
        referrerId: referrer.id,
        referredUserId: user.id,
        referralCode: refCode,
        createdAt: new Date().toISOString(),
        status: 'completed',
        discountApplied: false
      };
      db.referrals.push(refRecord);
      saveDb();
      audit(req, 'referrals.apply_code', { userId: user.id, referrerId: referrer.id, referralCode: refCode });

      json(res, 200, {
        ok: true,
        message: 'کد معرف با موفقیت ثبت و تخفیف برای شما فعال شد',
        referralDiscountAvailable: true
      });
    },

    'POST /api/referrals/customize-code': async (req, res) => {
      const sessionUser = resolveUser(req);
      if (!sessionUser) return json(res, 401, { error: 'Authentication required' });

      const user = db.users.find(u => u.id === sessionUser.id);
      if (!user) return json(res, 404, { error: 'User not found' });

      const body = await readBody(req);
      const raw = String(body.customCode || '').trim().toUpperCase();
      if (!/^[A-Z0-9_-]{3,16}$/.test(raw)) {
        return json(res, 400, { error: 'کد باید بین ۳ تا ۱۶ کاراکتر و شامل حروف لاتین و اعداد باشد' });
      }

      const conflict = db.users.some(u => u.id !== user.id && u.referralCode && u.referralCode.toUpperCase() === raw);
      if (conflict) {
        return json(res, 409, { error: 'این کد معرف قبلاً توسط کاربر دیگری ثبت شده است' });
      }

      const oldCode = user.referralCode;
      user.referralCode = raw;
      saveDb();
      audit(req, 'referrals.customize_code', { userId: user.id, oldCode, newCode: raw });

      json(res, 200, {
        ok: true,
        referralCode: raw,
        message: 'کد معرف اختصاصی شما با موفقیت شخصی‌سازی شد!'
      });
    },

    'POST /api/referrals/redeem-offer': async (req, res) => {
      const sessionUser = resolveUser(req);
      if (!sessionUser) return json(res, 401, { error: 'Authentication required' });

      const user = db.users.find(u => u.id === sessionUser.id);
      if (!user) return json(res, 404, { error: 'User not found' });

      const body = await readBody(req);
      const offerId = (body.offerId || '').trim();
      if (!offerId) return json(res, 400, { error: 'شناسه آفر مشخص نشده است' });

      const offers = getOffers();
      const offer = offers.find(o => o.id === offerId && o.active);
      if (!offer) return json(res, 404, { error: 'آفر انتخاب‌شده معتبر یا فعال نیست' });

      const tokensCost = Number(offer.tokensCost) || 1;
      const currentTokens = Number(user.referralTokens) || 0;
      if (currentTokens < tokensCost) {
        return json(res, 400, {
          error: `توکن کافی ندارید. نیاز به ${tokensCost} توکن است اما موجودی شما ${currentTokens} است.`
        });
      }

      // Deduct tokens
      user.referralTokens = currentTokens - tokensCost;

      // Apply reward in user state
      let addedDays = 0;
      let targetTier = offer.tier || 'plus';
      if (offer.rewardType === 'subscription_days') {
        addedDays = Number(offer.days) || 7;
        try {
          const uState = readStateStrict(user.id);
          if (uState && uState !== UNREADABLE) {
            uState.subscription = uState.subscription || {};
            uState.subscription.tier = targetTier;
            uState.subscription.daysLeft = Math.max(0, uState.subscription.daysLeft || 0) + addedDays;
            uState.subscription.periodDays = Math.max(uState.subscription.periodDays || 0, addedDays);
            uState.subscription.isTrial = false;

            const invoice = {
              id: 'inv_ref_' + crypto.randomBytes(3).toString('hex'),
              title: `پاداش ریفرال: ${offer.titleFa}`,
              date: new Date().toISOString().slice(0, 10),
              amount: 0,
              status: 'paid',
              refId: `TOKEN-${offer.id}`
            };
            uState.subscription.invoices = [invoice, ...(uState.subscription.invoices || [])];
            uState._rev = (uState._rev || 0) + 1;
            atomicWrite(stateFile(user.id), JSON.stringify(uState));
          }
        } catch (err) {
          log.error('Failed to update state on referral reward redeem:', err.message);
        }
      }

      saveDb();
      audit(req, 'referrals.redeem', { user, offerId: offer.id, tokensCost, addedDays });

      json(res, 200, {
        ok: true,
        message: `پاداش "${offer.titleFa}" با موفقیت فعال شد!`,
        remainingTokens: user.referralTokens,
        addedDays,
        tier: targetTier
      });
    },

    'GET /api/admin/referrals/stats': async (req, res) => {
      const admin = requireAdmin(req, res);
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
      const admin = requireAdmin(req, res);
      if (!admin) return;
      json(res, 200, { ok: true, offers: getOffers() });
    },

    'POST /api/admin/referrals/offers': async (req, res) => {
      const admin = requireAdmin(req, res);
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
      const admin = requireAdmin(req, res);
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
