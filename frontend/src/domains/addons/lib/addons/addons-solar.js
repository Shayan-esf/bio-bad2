// The solarium module: session packages, UV/lotion logging and the attendance stats a coach
// programme feeds. Lives in the health group because it rides on the same skin/biometrics shelf.

export const SOLAR_PACKAGES = [
  {
    id: 'starter',
    label: 'پکیج ۴ جلسه',
    priceToman: 390000,
    period: 'ماهانه',
    sessions: 4,
    perWeek: 1,
    note: '۱ جلسه در هفته + راهنمای لوسیون',
  },
  {
    id: 'steady',
    label: 'پکیج ۸ جلسه',
    priceToman: 690000,
    period: 'ماهانه',
    sessions: 8,
    perWeek: 2,
    savingPercent: 12,
    note: '۲ جلسه در هفته + لوسیون SPF ۳۰',
  },
  {
    id: 'pro',
    label: 'پکیج ۱۲ جلسه',
    priceToman: 940000,
    period: 'ماهانه',
    sessions: 12,
    perWeek: 3,
    savingPercent: 20,
    note: '۳ جلسه در هفته + لوسیون اختصاصی پوست',
  },
]

export const SOLAR_PLANS = SOLAR_PACKAGES.map(({ label, priceToman, period, savingPercent, note }) => ({
  label,
  priceToman,
  period,
  ...(savingPercent ? { savingPercent } : {}),
  ...(note ? { note } : {}),
}))

export const SOLAR_ADDONS = [
  {
    id: 'solar_lotion',
    name: 'سولار و لوسیون بدن',
    englishName: 'Solarium & Lotion Care',
    tagline: 'پکیج جلسات سولار، ثبت زمان و UV، لوسیون محافظ و آمار رفت‌وآمد هفتگی',
    group: 'health',
    access: 'plus',
    needs: 'phone',
    icon: 'sun',
    colors: ['#F59E0B', '#FBBF24'],
    enabled: false,
    badge: 'پکیجی',
    surface: 'صفحه سولار و لوسیون',
    route: '/solar',
    plans: SOLAR_PLANS,
    recommendedBecause:
      'برای اجرای برنامه سولار مربی با زمان و UV کنترل‌شده و انتخاب لوسیون متناسب با نوع پوست',
    jobs: [
      {
        when: 'قبل از ورود به سولاریوم یا آفتاب مستقیم',
        want: 'می‌خواهم بدانم امروز چند دقیقه و با چه SPF مجازم و کدام نواحی بدن باید پوشیده بماند.',
      },
      {
        when: 'پایان هفته و بررسی رفت‌وآمد',
        want: 'می‌خواهم جلسات گذرانده و باقی‌مانده پکیجم را ببینم تا از سقف UV عبور نکنم.',
      },
    ],
    features: [
      {
        icon: 'sun',
        title: 'راهنمای جلسه بر اساس شاخص UV',
        detail: 'زمان مجاز هر جلسه با توجه به UV و حساسیت پوست',
      },
      {
        icon: 'drop',
        title: 'ثبت لوسیون و SPF',
        detail: 'پایش لوسیون برنزه‌کننده یا ضدآفتاب و نواحی پوشش‌داده‌شده',
      },
      {
        icon: 'chart',
        title: 'آمار رفت‌وآمد و باقی‌مانده پکیج',
        detail: 'جلسات هفته، روند حضور ماهانه و سهم مصرف پکیج',
      },
      {
        icon: 'bell',
        title: 'پیوند با برنامه مربی',
        detail: 'اعلان برنامه سولار صادرشده در پنل مربی و ثبت یک‌لمسی جلسه',
      },
    ],
    installs: 6400,
    rating: 4.91,
    retention: 93,
  },
]
