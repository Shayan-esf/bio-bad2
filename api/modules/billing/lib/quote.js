/* Pure server-authoritative subscription pricing & coupon quote engine (B03).
   Zero req/res/fs dependencies — directly unit-testable with fixed clock. */

export const DEFAULT_PLAN_TIERS = Object.freeze({
  basic: Object.freeze({ id: 'basic', monthlyPrice: 0, halfYearPrice: 0 }),
  plus: Object.freeze({ id: 'plus', monthlyPrice: 99000, halfYearPrice: 475200 }),
  premium: Object.freeze({ id: 'premium', monthlyPrice: 189000, halfYearPrice: 907200 }),
});

export const CYCLE_SPECS = Object.freeze({
  monthly: Object.freeze({ id: 'monthly', months: 1, durationDays: 30 }),
  halfYear: Object.freeze({ id: 'halfYear', months: 6, durationDays: 180 }),
});

export function normalizeTierId(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'pro' || s === 'premium') return 'premium';
  if (s === 'free' || s === 'basic') return 'basic';
  if (s === 'plus') return 'plus';
  return s || 'plus';
}

export function normalizeCycleId(raw) {
  const s = String(raw || '').trim();
  if (s === 'halfYear' || s === 'half_year' || s === '6m') return 'halfYear';
  return 'monthly';
}

export function resolveTariffVersion(subscriptionsConfig) {
  if (!subscriptionsConfig || typeof subscriptionsConfig !== 'object') return 'default-v1';
  if (typeof subscriptionsConfig.version === 'string' && subscriptionsConfig.version.trim()) {
    return subscriptionsConfig.version.trim();
  }
  if (typeof subscriptionsConfig.updatedAt === 'string' && subscriptionsConfig.updatedAt.trim()) {
    return `cfg-${subscriptionsConfig.updatedAt.trim()}`;
  }
  return 'cfg-custom';
}

export function resolveTierPricing(subscriptionsConfig, tierId) {
  const id = normalizeTierId(tierId);
  const custom = subscriptionsConfig?.tiers?.[id];
  const fallback = DEFAULT_PLAN_TIERS[id];
  if (!custom && !fallback) return null;
  const monthlyPrice = Number.isFinite(Number(custom?.monthlyPrice))
    ? Math.max(0, Math.round(Number(custom.monthlyPrice)))
    : (fallback?.monthlyPrice ?? 0);
  const halfYearPrice = Number.isFinite(Number(custom?.halfYearPrice))
    ? Math.max(0, Math.round(Number(custom.halfYearPrice)))
    : (fallback?.halfYearPrice ?? Math.round(monthlyPrice * 6 * 0.8));
  return { id, monthlyPrice, halfYearPrice };
}

export function computeBaseAmount(tierPricing, cycleId) {
  if (!tierPricing || tierPricing.id === 'basic' || tierPricing.monthlyPrice === 0) return 0;
  const cycle = CYCLE_SPECS[cycleId] || CYCLE_SPECS.monthly;
  if (cycle.id === 'halfYear') {
    return tierPricing.halfYearPrice > 0
      ? tierPricing.halfYearPrice
      : Math.round(tierPricing.monthlyPrice * cycle.months * 0.8);
  }
  return tierPricing.monthlyPrice * cycle.months;
}

export function evaluateCoupon({ coupon, tierId, cycleId, baseAmount, nowMs = Date.now(), userId = null }) {
  if (!coupon) {
    return { ok: false, status: 404, code: 'COUPON_NOT_FOUND', error: 'کد تخفیف واردشده معتبر نیست' };
  }
  if (!coupon.active) {
    return { ok: false, status: 400, code: 'COUPON_INACTIVE', error: 'این کد تخفیف در حال حاضر غیرفعال است' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < nowMs) {
    return { ok: false, status: 400, code: 'COUPON_EXPIRED', error: 'مهلت استفاده از این کد تخفیف به پایان رسیده است' };
  }
  if (coupon.maxUses > 0 && (coupon.usedCount || 0) >= coupon.maxUses) {
    return { ok: false, status: 400, code: 'COUPON_EXHAUSTED', error: 'ظرفیت استفاده از این کد تخفیف تکمیل شده است' };
  }
  if (userId && Array.isArray(coupon.redeemedBy) && coupon.redeemedBy.some(r => r.userId === userId)) {
    return { ok: false, status: 400, code: 'COUPON_ALREADY_USED', error: 'شما قبلاً از این کد تخفیف استفاده کرده‌اید' };
  }
  if (Array.isArray(coupon.applicableTiers) && coupon.applicableTiers.length > 0 && !coupon.applicableTiers.includes('all')) {
    if (tierId && !coupon.applicableTiers.includes(tierId)) {
      return { ok: false, status: 400, code: 'COUPON_TIER_MISMATCH', error: 'این کد تخفیف برای پلن انتخابی شما معتبر نیست' };
    }
  }
  if (Array.isArray(coupon.applicableCycles) && coupon.applicableCycles.length > 0 && !coupon.applicableCycles.includes('all')) {
    if (cycleId && !coupon.applicableCycles.includes(cycleId)) {
      return { ok: false, status: 400, code: 'COUPON_CYCLE_MISMATCH', error: 'این کد تخفیف برای دوره انتخابی (ماهانه/شش‌ماهه) معتبر نیست' };
    }
  }
  const safeBase = Math.max(0, Math.round(Number(baseAmount) || 0));
  if (coupon.minOrderAmount > 0 && safeBase < coupon.minOrderAmount) {
    return {
      ok: false,
      status: 400,
      code: 'COUPON_MIN_ORDER',
      error: `حداقل مبلغ سفارش برای استفاده از این کد ${coupon.minOrderAmount.toLocaleString('fa-IR')} تومان است`,
    };
  }

  const discountType = coupon.discountType === 'fixed' ? 'fixed' : 'percent';
  const rawVal = Math.max(0, Number(coupon.discountValue) || 0);
  const discountAmount = discountType === 'percent'
    ? Math.min(safeBase, Math.round((safeBase * Math.min(100, rawVal)) / 100))
    : Math.min(safeBase, Math.round(rawVal));
  const finalAmount = Math.max(0, safeBase - discountAmount);
  const bonusDays = Math.max(0, Math.round(Number(coupon.durationDays ?? coupon.bonusDays) || 0));

  return {
    ok: true,
    code: coupon.code,
    title: coupon.title || '',
    discountType,
    discountValue: rawVal,
    discountAmount,
    finalAmount,
    bonusDays,
    applicableTiers: coupon.applicableTiers || [],
    applicableCycles: coupon.applicableCycles || [],
  };
}

export function calculateSubscriptionQuote({
  subscriptionsConfig,
  coupons = [],
  tier,
  cycle = 'monthly',
  couponCode = '',
  nowMs = Date.now(),
  userId = null,
}) {
  const tierId = normalizeTierId(tier);
  const cycleId = normalizeCycleId(cycle);
  const tierPricing = resolveTierPricing(subscriptionsConfig, tierId);
  if (!tierPricing) {
    return { ok: false, status: 400, code: 'UNKNOWN_TIER', error: 'پلن انتخابی نامعتبر است' };
  }
  const cycleSpec = CYCLE_SPECS[cycleId];
  const baseAmount = computeBaseAmount(tierPricing, cycleId);
  const tariffVersion = resolveTariffVersion(subscriptionsConfig);

  let discountAmount = 0;
  let expectedAmount = baseAmount;
  let bonusDays = 0;
  let appliedCoupon = null;

  const trimmedCode = String(couponCode || '').trim().toUpperCase();
  if (trimmedCode) {
    const coupon = (Array.isArray(coupons) ? coupons : []).find(c => c.code === trimmedCode);
    const evalRes = evaluateCoupon({ coupon, tierId, cycleId, baseAmount, nowMs, userId });
    if (!evalRes.ok) return evalRes;
    discountAmount = evalRes.discountAmount;
    expectedAmount = evalRes.finalAmount;
    bonusDays = evalRes.bonusDays;
    appliedCoupon = {
      code: evalRes.code,
      title: evalRes.title,
      discountType: evalRes.discountType,
      discountValue: evalRes.discountValue,
      discountAmount: evalRes.discountAmount,
      bonusDays: evalRes.bonusDays,
    };
  }

  return {
    ok: true,
    tier: tierId,
    cycle: cycleId,
    durationDays: cycleSpec.durationDays,
    bonusDays,
    baseAmount,
    discountAmount,
    expectedAmount,
    tariffVersion,
    currency: 'IRR_TOMAN',
    coupon: appliedCoupon,
  };
}
