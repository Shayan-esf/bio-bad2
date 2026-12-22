/* Default package mapper for CoachProfileSettingsModal. */
export function buildInitialCoachPackages(coach) {
  if (Array.isArray(coach.packages) && coach.packages.length > 0) {
    return coach.packages.map((p, idx) => ({
      id: p.id || `pkg_${idx + 1}`,
      name: p.name || p.title || 'پکیج تمرینی',
      description: p.description || p.desc || '',
      category: p.category || (idx === 0 ? 'private_session' : idx === 1 ? 'combo' : 'vip'),
      price: Number(p.price) || 0,
      discount: Number(p.discount) || 0,
      discountActive: p.discountActive !== undefined ? Boolean(p.discountActive) : (Number(p.discount) > 0),
      active: p.active !== false,
      period: p.period || 'ماهانه',
    }))
  }
  return [
    {
      id: 'single_session',
      name: 'جلسه تمرینی خصوصی (آنلاین/حضوری)',
      description: 'آنالیز بیومکانیک و اجرای اصلاحی حرکات زیر نظر مربی',
      category: 'private_session',
      price: Number(coach.sessionPrice) || 400000,
      discount: 0,
      discountActive: false,
      active: true,
      period: 'هر جلسه',
    },
    {
      id: 'monthly_plan',
      name: 'پکیج ماهانه برنامه تمرینی و تغذیه',
      description: 'برنامه اختصاصی هایپرتروفی بر مبنای تیپ بدنی + رژیم ماکروشمار',
      category: 'combo',
      price: Number(coach.monthlyPackagePrice) || 1400000,
      discount: 0,
      discountActive: false,
      active: true,
      period: 'ماهانه',
    },
    {
      id: 'vip_coaching',
      name: 'کوچینگ VIP تمام‌عیار بیوپاد',
      description: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم با استاد',
      category: 'vip',
      price: Number(coach.vipPackagePrice) || 2800000,
      discount: 0,
      discountActive: false,
      active: true,
      period: 'ماهانه',
    },
  ]
}
