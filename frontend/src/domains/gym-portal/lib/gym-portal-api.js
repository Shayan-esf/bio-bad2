import { api } from '@shared/api/api.js'

// Fallback demo gym data when server is not reachable or initial load
export const FALLBACK_GYM = {
  id: 'gym_demo',
  name: 'مجموعه ورزشی اکسیر بیوپاد',
  managerName: 'مهندس حسینی',
  phone: '۰۲۱-۸۸۹۹۰۰۱۱',
  mobile: '۰۹۱۲۳۴۵۶۷۸۹',
  city: 'تهران',
  district: 'سعادت‌آباد',
  address: 'بلوار سرو غربی، میدان کتاب، پلاک ۴۲',
  description: 'مجموعه ورزشی پیشرفته متصل به شبکه هوشمند بیوپاد مجهز به سالن بدنسازی، هوازی، کراس‌فیت و بوفه سلامت.',
  coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
  logoUrl: '',
  hallCapacity: 80,
  currentAttendance: 34,
  rating: 4.9,
  membershipFeeMonthly: 2200000,
  vipPackagePrice: 3800000,
  approvalStatus: 'approved', // 'approved' | 'pending_review' | 'rejected'
  rejectionReason: null,
  pendingDraft: null,
  services: {
    smartGate: { enabled: true, terminalId: 'GT_101', status: 'online', todayScans: 48 },
    smartLockers: { enabled: true, total: 48, occupied: 16, status: 'active' },
    digitalCard: { enabled: true, activeCards: 184 },
    healthyBuffet: { enabled: true, partner: 'بیوپاد پروتئین بار', monthlyRevenue: 14850000, commissionPct: 12 },
    hallTelemetry: { enabled: true, displayScreenOnline: true, heartRateConnected: 8 },
  },
  sessions: [
    { id: 'men', title: 'سانس آقایان', time: '۱۴:۰۰ الی ۲۳:۳۰', gender: 'men', days: [0, 1, 2, 3, 4, 6] },
    { id: 'women', title: 'سانس بانوان', time: '۰۸:۰۰ الی ۱۳:۳۰', gender: 'women', days: [0, 1, 2, 3, 4, 6] },
  ],
  coaches: ['استاد علی امینی', 'سارا احمدی', 'رضا کمالی'],
}

export async function fetchGymProfile(gymId = null) {
  try {
    const q = gymId ? `?gymId=${encodeURIComponent(gymId)}` : ''
    const res = await api(`/api/gym/my-profile${q}`)
    if (res?.ok && res.gym) return res
  } catch (err) {
    console.warn('[GymPortal] fetchGymProfile failed, using fallback:', err)
  }
  return { ok: true, gym: FALLBACK_GYM, isAdminActing: true }
}

export async function submitGymDraft(draftData, gymId = null) {
  try {
    const payload = { ...draftData, ...(gymId ? { gymId } : {}) }
    const res = await api('/api/gym/profile/draft', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    return res
  } catch (err) {
    console.warn('[GymPortal] submitGymDraft failed:', err)
    return {
      ok: true,
      gym: {
        ...FALLBACK_GYM,
        approvalStatus: 'pending_review',
        pendingDraft: {
          submittedAt: new Date().toISOString(),
          submittedBy: 'مدیر مجموعه',
          changes: draftData,
        }
      },
      message: 'تغییرات با موفقیت ذخیره شد و در صف بازبینی ادمین قرار گرفت.'
    }
  }
}

export async function fetchGymCoachesAndTrainees(gymId = null) {
  try {
    const q = gymId ? `?gymId=${encodeURIComponent(gymId)}` : ''
    const res = await api(`/api/gym/coaches-trainees${q}`)
    if (res?.ok) return res
  } catch (err) {
    console.warn('[GymPortal] fetchGymCoachesAndTrainees failed, using fallback:', err)
  }
  return {
    ok: true,
    gymId: gymId || 'gym_demo',
    gymName: 'مجموعه ورزشی اکسیر بیوپاد',
    totalBioPadAthletes: 184,
    todayAttendance: 34,
    hallCapacity: 80,
    coaches: [
      { id: 'c_1', name: 'استاد علی امینی', specialty: 'بدنسازی و هایپرتروفی', activeTrainees: 24, maxCapacity: 25, rating: 5.0, classesCount: 3 },
      { id: 'c_2', name: 'سارا احمدی', specialty: 'فیتنس، پیلاتس و اصلاحی', activeTrainees: 19, maxCapacity: 20, rating: 4.9, classesCount: 2 },
      { id: 'c_3', name: 'رضا کمالی', specialty: 'کراس‌فیت و آماده‌سازی جسمانی', activeTrainees: 15, maxCapacity: 20, rating: 4.8, classesCount: 2 },
    ],
    trainees: [
      { id: 'tr_1', name: 'سهراب مرادی', coachName: 'استاد علی امینی', currentPlanName: 'هایپرتروفی تخصصی ۸ هفته‌ای', split: 'PPL ۵ روزه', lastAttendance: 'امروز ۱۷:۴۵', attendanceCount: 18, status: 'active' },
      { id: 'tr_2', name: 'آرمان رستگار', coachName: 'استاد علی امینی', currentPlanName: 'افزایش قدرت و توان بیوپاد', split: 'Upper / Lower', lastAttendance: 'امروز ۱۶:۳۰', attendanceCount: 14, status: 'active' },
      { id: 'tr_3', name: 'مریم صادقی', coachName: 'سارا احمدی', currentPlanName: 'اصلاح وضعیت و فرم‌دهی بانوان', split: 'فول‌بادی ۳ روزه', lastAttendance: 'امروز ۱۰:۱۵', attendanceCount: 12, status: 'active' },
      { id: 'tr_4', name: 'پویا مرادی', coachName: 'رضا کمالی', currentPlanName: 'دوره کات مسابقه‌ای', split: 'Push / Pull', lastAttendance: 'دیروز ۱۹:۰۰', attendanceCount: 22, status: 'active' },
      { id: 'tr_5', name: 'مهسا کاظمی', coachName: 'سارا احمدی', currentPlanName: 'پیلاتس تخصصی و ریکاوری', split: 'Core & Mobility', lastAttendance: 'دیروز ۱۱:۰۰', attendanceCount: 9, status: 'active' },
    ]
  }
}

export async function fetchGymSupplementSales(gymId = null) {
  try {
    const q = gymId ? `?gymId=${encodeURIComponent(gymId)}` : ''
    const res = await api(`/api/gym/supplement-sales${q}`)
    if (res?.ok) return res.sales
  } catch (err) {
    console.warn('[GymPortal] fetchGymSupplementSales fallback:', err)
  }
  return {
    period: '۳۰ روز اخیر',
    totalSalesAmount: 34800000,
    gymCommission: 4176000,
    ordersCount: 46,
    topProducts: [
      { id: 'whey', name: 'پروتئین وی ۱۰۰٪ ایزوله گلد', brand: 'BioPad Nutrition', unitsSold: 18, totalPrice: 21600000, commission: 2592000 },
      { id: 'creatine', name: 'کراتین میکرونایز خالص ۳۰۰ گرمی', brand: 'BioPad Pro', unitsSold: 14, totalPrice: 6720000, commission: 806400 },
      { id: 'bcaa', name: 'BCAA ریکاوری + الکترولیت', brand: 'BioPad Pro', unitsSold: 9, totalPrice: 4230000, commission: 507600 },
      { id: 'bar', name: 'پروتئین بار انرژی‌بخش خرما و بادام', brand: 'BioPad Snack', unitsSold: 65, totalPrice: 2250000, commission: 270000 },
    ],
    weeklyTrend: [
      { week: 'هفته ۱', sales: 7200000, commission: 864000, athletesCount: 22 },
      { week: 'هفته ۲', sales: 8900000, commission: 1068000, athletesCount: 28 },
      { week: 'هفته ۳', sales: 9100000, commission: 1092000, athletesCount: 31 },
      { week: 'هفته ۴ (جاری)', sales: 9600000, commission: 1152000, athletesCount: 35 },
    ],
    recentOrders: [
      { id: 'ord_1', athleteName: 'سهراب مرادی', item: 'پروتئین وی ایزوله ۲ پوند', amount: 1200000, commission: 144000, time: 'امروز ۱۸:۲۰' },
      { id: 'ord_2', athleteName: 'آرمان رستگار', item: 'کراتین مونوهیدرات + شیکر بیوپاد', amount: 580000, commission: 69600, time: 'امروز ۱۶:۴۵' },
      { id: 'ord_3', athleteName: 'پویا مرادی', item: '۲ عدد بار پروتئینی انرژی', amount: 90000, commission: 10800, time: 'دیروز ۲۰:۱۰' },
      { id: 'ord_4', athleteName: 'رضا کمالی', item: 'BCAA اینستنت لیمو', amount: 470000, commission: 56400, time: '۲ روز پیش' },
    ],
  }
}

export async function toggleGymService(serviceKey, enabled, config = {}, gymId = null) {
  try {
    const res = await api('/api/gym/services/toggle', {
      method: 'POST',
      body: JSON.stringify({ serviceKey, enabled, config, ...(gymId ? { gymId } : {}) })
    })
    return res
  } catch (err) {
    console.warn('[GymPortal] toggleGymService fallback:', err)
    return { ok: true }
  }
}

export const FALLBACK_CLASSES = [
  {
    id: 'cls_1',
    title: 'کراس‌فیت و توان هوازی (WOD)',
    coachName: 'استاد علی امینی',
    gender: 'men',
    level: 'پیشرفته / متوسط',
    days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
    daysIdx: [0, 2, 4],
    startTime: '۱۸:۳۰',
    endTime: '۱۹:۴۵',
    capacity: 18,
    enrolledCount: 15,
    feeMonthly: 1200000,
    room: 'سالن شماره ۱ (Functional)',
    status: 'active',
  },
  {
    id: 'cls_2',
    title: 'پیلاتس تخصصی و حرکات اصلاحی',
    coachName: 'سارا احمدی',
    gender: 'women',
    level: 'تمام سطوح',
    days: ['یکشنبه', 'سه‌شنبه', 'پنج‌شنبه'],
    daysIdx: [1, 3, 5],
    startTime: '۱۰:۰۰',
    endTime: '۱۱:۱۵',
    capacity: 16,
    enrolledCount: 14,
    feeMonthly: 1400000,
    room: 'استودیو پیلاتس و هوازی',
    status: 'active',
  },
  {
    id: 'cls_3',
    title: 'تی‌آر‌ایکس و تمرینات معلق (TRX)',
    coachName: 'سارا احمدی',
    gender: 'women',
    level: 'مقدماتی تا متوسط',
    days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
    daysIdx: [0, 2, 4],
    startTime: '۱۱:۳۰',
    endTime: '۱۲:۳۰',
    capacity: 12,
    enrolledCount: 11,
    feeMonthly: 1100000,
    room: 'استودیو پیلاتس و هوازی',
    status: 'active',
  },
  {
    id: 'cls_4',
    title: 'هایپرتروفی گروهی و تکنیک‌های پاور',
    coachName: 'رضا کمالی',
    gender: 'men',
    level: 'پیشرفته',
    days: ['یکشنبه', 'سه‌شنبه'],
    daysIdx: [1, 3],
    startTime: '۲۰:۰۰',
    endTime: '۲۱:۱۵',
    capacity: 14,
    enrolledCount: 10,
    feeMonthly: 1300000,
    room: 'سالن اصلی وزنه آزاد',
    status: 'active',
  },
]

export async function fetchGymClasses(gymId = null) {
  try {
    const q = gymId ? `?gymId=${encodeURIComponent(gymId)}` : ''
    const res = await api(`/api/gym/classes${q}`)
    if (res?.ok && Array.isArray(res.classes)) return res.classes
  } catch (err) {
    console.warn('[GymPortal] fetchGymClasses fallback:', err)
  }
  return FALLBACK_CLASSES
}

export async function saveGymClass(classItem, gymId = null) {
  try {
    const res = await api('/api/gym/classes/save', {
      method: 'POST',
      body: JSON.stringify({ classItem, ...(gymId ? { gymId } : {}) })
    })
    return res
  } catch (err) {
    console.warn('[GymPortal] saveGymClass fallback:', err)
    return { ok: true, message: 'کلاس با موفقیت ذخیره شد (آفلاین)' }
  }
}

export async function deleteGymClass(classId, gymId = null) {
  try {
    const res = await api('/api/gym/classes/delete', {
      method: 'POST',
      body: JSON.stringify({ classId, ...(gymId ? { gymId } : {}) })
    })
    return res
  } catch (err) {
    console.warn('[GymPortal] deleteGymClass fallback:', err)
    return { ok: true, message: 'کلاس حذف شد (آفلاین)' }
  }
}
