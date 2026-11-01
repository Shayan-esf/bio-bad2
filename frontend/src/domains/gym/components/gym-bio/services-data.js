export const DEFAULT_CONTRACT_SERVICES = ['smart_gate', 'ai_workouts', 'coach_portal', 'telemetry', 'retention_crm']

export const BIO_SERVICES = {
  members: [
    {
      id: 'smart_gate',
      icon: 'shieldCheck',
      title: 'ورود بدون توقف با گیت هوشمند',
      desc: 'تردد آنی با اسکن بارکد پویا یا NFC کارت دیجیتال بدون اتلاف وقت و صف پذیرش.',
      badge: 'سخت‌افزاری',
      badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
      glow: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    },
    {
      id: 'ai_workouts',
      icon: 'chartLine',
      title: 'ثبت خودکار ست‌ها و سوابق وزنه',
      desc: 'ثبت یکپارچه جلسات تمرینی و تحلیل فرم حرکات در پرونده سلامتی بیوپاد.',
      badge: 'هوش مصنوعی',
      badgeColor: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/25',
      glow: 'from-blue-500/20 via-indigo-500/10 to-transparent',
    },
    {
      id: 'digital_pass',
      icon: 'creditCard',
      title: 'کارت دیجیتال و عضویت یکپارچه',
      desc: 'نمایش مدت اعتبار، سانس‌های مجاز و کمد الکترونیکی در صفحه اول اپلیکیشن.',
      badge: 'دیجیتال',
      badgeColor: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/25',
      glow: 'from-purple-500/20 via-pink-500/10 to-transparent',
    },
    {
      id: 'telemetry',
      icon: 'heart',
      title: 'پایش خستگی و ریکاوری هوشمند',
      desc: 'توصیه حجم تمرین و زمان بهینه استراحت بر اساس سابقه تمرینات در سالن.',
      badge: 'فیزیولوژی',
      badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25',
      glow: 'from-rose-500/20 via-orange-500/10 to-transparent',
    },
  ],
  coaches: [
    {
      id: 'coach_portal',
      icon: 'users',
      title: 'رصد لحظه‌ای شاگردان در سالن',
      desc: 'اطلاع از ورود شاگرد، ست‌های در حال اجرا و ثبت فوری رکوردهای تمرین.',
      badge: 'پایش زنده',
      badgeColor: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/25',
      glow: 'from-blue-500/20 via-cyan-500/10 to-transparent',
    },
    {
      id: 'ai_workouts',
      icon: 'sparkles',
      title: 'طراحی برنامه با هوش مصنوعی',
      desc: 'دسترسی به آرشیو ۱,۳۰۰+ حرکت استاندارد همراه با ویدیوهای آموزشی سه‌بعدی.',
      badge: 'هوش مصنوعی',
      badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
      glow: 'from-amber-500/20 via-orange-500/10 to-transparent',
    },
    {
      id: 'vip_booking',
      icon: 'creditCard',
      title: 'مدیریت درآمد و پکیج‌های VIP',
      desc: 'امکان رزرو مستقیم جلسات خصوصی، بدون کارمزد با تسویه حساب آنلاین.',
      badge: 'مالی',
      badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
      glow: 'from-emerald-500/20 via-green-500/10 to-transparent',
    },
    {
      id: 'branding',
      icon: 'globe',
      title: 'پروفایل رسمی در شبکه بیوپاد',
      desc: 'معرفی در کاتالوگ مربیان برتر و جذب شاگردان جدید از بین ورزشکاران باشگاه.',
      badge: 'برندینگ',
      badgeColor: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25',
      glow: 'from-indigo-500/20 via-purple-500/10 to-transparent',
    },
  ],
  gym: [
    {
      id: 'smart_gate',
      icon: 'lock',
      title: 'گیت‌های هوشمند ضدجعل',
      desc: 'کنترل تردد دقیق، حذف کارت‌های کاغذی و جلوگیری از ورود بدون شهریه.',
      badge: 'امنیت سالن',
      badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25',
      glow: 'from-rose-500/20 via-red-500/10 to-transparent',
    },
    {
      id: 'telemetry',
      icon: 'chartLine',
      title: 'داشبورد مانیتورینگ تراکم و ظرفیت',
      desc: 'تحلیل دقیق ساعات پیک و خلوت برای توزیع بهتر سانس‌ها و افزایش درآمد.',
      badge: 'مدیریتی',
      badgeColor: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25',
      glow: 'from-sky-500/20 via-blue-500/10 to-transparent',
    },
    {
      id: 'retention_crm',
      icon: 'sparkles',
      title: 'سیستم وفاداری و یادآور خودکار تمدید',
      desc: 'ارسال پیامک هوشمند قبل از اتمام شهریه و پیشنهادات تمدید با تخفیف.',
      badge: 'بازاریابی',
      badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
      glow: 'from-amber-500/20 via-orange-500/10 to-transparent',
    },
  ],
}

export function withCoverage(coveredServices) {
  const mark = list => list.map(s => ({ ...s, isCovered: !s.id || coveredServices.includes(s.id) }))
  return { members: mark(BIO_SERVICES.members), coaches: mark(BIO_SERVICES.coaches), gym: mark(BIO_SERVICES.gym) }
}
