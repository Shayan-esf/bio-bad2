import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function buildTuitionPlans(gym = {}) {
  const isPrivateGym = Boolean(gym.isPrivate || gym.privateOnly || gym.privateBooking)
  const baseMonthly = gym.membershipFeeMonthly > 0 ? gym.membershipFeeMonthly : 2200000
  const vipPrice = gym.vipPackagePrice > 0 ? gym.vipPackagePrice : Math.round(baseMonthly * 1.6)

  const customPlans = Array.isArray(gym.plans) && gym.plans.length > 0
    ? gym.plans.map((p, idx) => ({
        id: p.id || `custom_${idx}`,
        name: p.title || p.name || 'طرح ورزشی',
        duration: p.duration || (p.durationDays ? `${toPersianDigits(p.durationDays)} روزه` : '۳۰ روز تقویمی'),
        sessions: p.sessions || (p.sessionsCount ? `${toPersianDigits(p.sessionsCount)} جلسه` : 'تردد آزاد'),
        price: Number(p.price) || baseMonthly,
        discount: p.discount || (p.discountPct ? `${toPersianDigits(p.discountPct)}٪ تخفیف` : ''),
        badge: p.badge || (p.isVip ? 'VIP طلایی' : 'طرح باشگاه'),
        badgeTone: p.isVip
          ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/40'
          : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
        borderClass: p.isVip
          ? 'border-amber-500/50 bg-gradient-to-br from-amber-500/[0.09] via-[var(--surface-2)] to-amber-900/[0.06]'
          : 'border-blue-500/40',
        features: Array.isArray(p.features)
          ? p.features
          : (typeof p.features === 'string'
              ? p.features.split(/[،,\n]/).map(s => s.trim()).filter(Boolean)
              : ['ورود با گیت هوشمند بیوپاد', 'کمد الکترونیکی هوشمند']),
        isVip: Boolean(p.isVip),
        isPunch: Boolean(p.isPunch || (p.sessionsCount && Number(p.sessionsCount) <= 20)),
      }))
    : null

  const plans = customPlans || [
    {
      id: 'monthly',
      name: 'شهریه ماهانه آزاد',
      duration: '۳۰ روز تقویمی',
      sessions: 'تا ۲۴ جلسه در ماه',
      price: baseMonthly,
      badge: 'پرمخاطب',
      badgeTone: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
      borderClass: 'border-blue-500/40',
      features: ['ورود با گیت هوشمند بیوپاد', 'کمد الکترونیکی در سانس', 'ثبت سوابق تمرینی با هوش مصنوعی'],
    },
    {
      id: 'quarterly',
      name: 'اشتراک ۳ ماهه فصلی',
      duration: '۹۰ روز تقویمی',
      sessions: 'تا ۷۲ جلسه',
      price: Math.round(baseMonthly * 3 * 0.85),
      monthlyEquivalent: Math.round(baseMonthly * 0.85),
      discount: '۱۵٪ تخفیف',
      badge: 'اقتصادی',
      badgeTone: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      borderClass: 'border-emerald-500/40',
      features: ['۱ جلسه آنالیز پاسچر و ترکیب بدنی', 'امکان فریز ۷ روزه عضویت', 'اولویت رزرو کمد و دوش'],
    },
    {
      id: 'annual',
      name: 'عضویت طلایی سالانه VIP',
      duration: '۳۶۵ روز کامل',
      sessions: 'تردد نامحدود در تمام سانس‌ها',
      price: Math.round(baseMonthly * 12 * 0.70),
      monthlyEquivalent: Math.round(baseMonthly * 0.70),
      discount: '۳۰٪ تخفیف',
      badge: 'VIP طلایی',
      isVip: true,
      badgeTone: 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/40',
      borderClass: 'border-amber-500/50 bg-gradient-to-br from-amber-500/[0.09] via-[var(--surface-2)] to-amber-900/[0.06]',
      features: ['کمد دائم سالانه اختصاصی', 'دسترسی رایگان به استخر و سونا', 'پکیج حوله و رختکن اختصاصی'],
    },
    {
      id: 'punch12',
      name: 'کارت ۱۲ جلسه‌ای آزاد',
      duration: 'بدون تاریخ انقضا',
      sessions: '۱۲ بار ورود به سالن',
      price: Math.round(baseMonthly * 0.65),
      badge: 'منعطف',
      isPunch: true,
      badgeTone: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
      borderClass: 'border-sky-500/40',
      features: ['بدون سوخت شدن جلسات', 'کسر ورود با عبور از گیت', 'مناسب افراد با برنامه نامنظم'],
    },
    {
      id: 'vipCoach',
      name: isPrivateGym ? 'عضویت باشگاه اختصاصی' : 'پکیج VIP و رزرو اختصاصی',
      duration: '۳۰ روزه',
      sessions: '۱۲ جلسه تمرین دونفره',
      price: vipPrice,
      badge: 'مربی VIP',
      isVip: true,
      badgeTone: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
      borderClass: 'border-purple-500/40 bg-gradient-to-br from-purple-500/[0.09] via-[var(--surface-2)] to-indigo-900/[0.06]',
      features: ['مربی رسمی مستقر همراه در سالن', 'برنامه غذایی و مکمل اختصاصی', 'پایش هفتگی درصد چربی و عضله'],
    },
  ]

  return plans
}

export const MEMBERSHIP_STATUS_CONFIGS = {
  active: {
    label: 'عضویت فعال در این مجموعه',
    pill: 'bg-emerald-500 text-white shadow-emerald-500/30',
    cardGradient: 'from-emerald-500/[0.14] via-[var(--surface-2)] to-teal-500/[0.08] border-emerald-500/40 shadow-emerald-500/10',
    icon: 'checkCircle',
    iconTone: 'bg-emerald-500 text-white shadow-emerald-500/30',
    daysLeft: '۱۸ روز باقیمانده',
    desc: 'کارت تردد هوشمند شما فعال است؛ با اسکن گیت یا NFC مستقیماً وارد سالن شوید.',
    locker: 'کمد شماره ۴۲',
    gateStatus: 'مجاز برای ورود',
  },
  pending: {
    label: 'در انتظار تأیید شهریه و فعال‌سازی',
    pill: 'bg-amber-500 text-stone-950 shadow-amber-500/30',
    cardGradient: 'from-amber-500/[0.14] via-[var(--surface-2)] to-orange-500/[0.08] border-amber-500/40 shadow-amber-500/10',
    icon: 'hourglass',
    iconTone: 'bg-amber-500 text-stone-950 shadow-amber-500/30',
    daysLeft: 'در حال بررسی توسط مدیریت',
    desc: 'شهریه شما در سیستم مالی باشگاه در حال تطبیق است؛ پس از تایید گیت بازگشایی می‌شود.',
    locker: 'تخصیص پس از تایید',
    gateStatus: 'در انتظار تایید',
  },
  expired: {
    label: 'عضویت شما به پایان رسیده است',
    pill: 'bg-rose-500 text-white shadow-rose-500/30',
    cardGradient: 'from-rose-500/[0.14] via-[var(--surface-2)] to-red-500/[0.08] border-rose-500/40 shadow-rose-500/10',
    icon: 'info',
    iconTone: 'bg-rose-500 text-white shadow-rose-500/30',
    daysLeft: 'منقضی شده (گیت قفل)',
    desc: 'دوره قبلی به اتمام رسیده است؛ برای عبور بدون توقف از گیت، یکی از طرح‌ها را تمدید کنید.',
    locker: 'تحویل داده شده',
    gateStatus: 'غیرمجاز',
  },
  none: {
    label: 'هنوز عضویتی در این باشگاه ثبت نشده',
    pill: 'bg-[var(--surface-3)] text-[var(--label-2)]',
    cardGradient: 'from-[var(--surface-2)] via-[var(--surface-2)] to-[var(--surface)] border-[var(--sep)]',
    icon: 'tag',
    iconTone: 'bg-blue-600 text-white shadow-blue-500/25',
    daysLeft: 'آماده شروع تمرین',
    desc: 'پلن دلخواه خود را از میان طرح‌های متنوع زیر انتخاب و به عنوان باشگاه خود ثبت کنید.',
    locker: 'تعیین هنگام ثبت‌نام',
    gateStatus: 'نیاز به ثبت‌نام',
  },
}

export function statusConfigFor(state) {
  return MEMBERSHIP_STATUS_CONFIGS[state] || MEMBERSHIP_STATUS_CONFIGS.none
}
