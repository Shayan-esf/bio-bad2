export const WEEK = [
  { id: 6, short: 'ش', name: 'شنبه' },
  { id: 0, short: 'ی', name: 'یکشنبه' },
  { id: 1, short: 'د', name: 'دوشنبه' },
  { id: 2, short: 'س', name: 'سه‌شنبه' },
  { id: 3, short: 'چ', name: 'چهارشنبه' },
  { id: 4, short: 'پ', name: 'پنجشنبه' },
  { id: 5, short: 'ج', name: 'جمعه' },
]

export const GENDER_OPTIONS = [
  { key: 'women', label: 'بانوان', icon: 'flower', active: 'bg-fuchsia-500 text-white border-fuchsia-500' },
  { key: 'men', label: 'آقایان', icon: 'person', active: 'bg-blue-500 text-white border-blue-500' },
  { key: 'general', label: 'عمومی', icon: 'users', active: 'bg-emerald-500 text-white border-emerald-500' },
]

export const NUMERIC_FIELDS = [
  { key: 'membershipFeeMonthly', label: 'شهریه ماهانه (تومان)', placeholder: '۰ = توافقی', min: 0, step: 1000, icon: 'creditCard', tone: 'blue' },
  { key: 'vipPackagePrice', label: 'پکیج VIP / اختصاصی (تومان)', placeholder: 'اختیاری', min: 0, step: 1000, icon: 'award', tone: 'amber' },
  { key: 'currentAttendance', label: 'حاضر در سالن (نفر)', placeholder: 'مثال: ۱۲', min: 0, step: 1, icon: 'users', tone: 'emerald' },
  { key: 'coachCount', label: 'تعداد مربیان مستقر', placeholder: 'مثال: ۳', min: 0, step: 1, icon: 'personCircle', tone: 'sky' },
  { key: 'activeClassesCount', label: 'کلاس‌های فعال', placeholder: 'مثال: ۵', min: 0, step: 1, icon: 'calendar', tone: 'fuchsia' },
  { key: 'rating', label: 'امتیاز در کاتالوگ (۰ تا ۵)', placeholder: 'مثال: ۴.۵', min: 0, max: 5, step: 0.1, icon: 'trophy', tone: 'amber' },
]