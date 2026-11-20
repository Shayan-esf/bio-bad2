// Coach panel feature access: which coach-panel capabilities a coach may use.
// A coach document carries an optional `features` map ({ [featureId]: boolean }).
// If an explicit flag exists, it takes precedence; otherwise the coach's package tier
// (freemium pay-per-send vs PRO) determines feature access.
// Solar keeps its historical `solarEnabled` flag.

import { isPackageFeatureAllowed } from './coach-packages.js'

export const COACH_FEATURES = [
  { id: 'shop', label: 'فروشگاه و سفارش‌ها', icon: 'shoppingBag', desc: 'ثبت کالا و مدیریت سفارش‌های خریداران در پنل مربی' },
  { id: 'workout_bank', label: 'بانک برنامه تمرینی', icon: 'barbell', desc: 'کتابخانه روتین‌ها و برنامه‌های تمرینی اختصاصی' },
  { id: 'diet_bank', label: 'بانک رژیم', icon: 'apple', desc: 'قالب‌های برنامه غذایی و رژیم‌های آماده' },
  { id: 'supplement_bank', label: 'بانک مکمل', icon: 'pill', desc: 'استک‌ها و برنامه‌های مکمل‌درمانی' },
  { id: 'bundles_compare', label: 'پکیج ۳۶۰ و مقایسه', icon: 'layers', desc: 'باندل تمرین/رژیم/مکمل و مقایسه با رقبا' },
  { id: 'challenge_studio', label: 'پکیج و چالش ۳۰ روزه', icon: 'trophy', desc: 'طراحی و عرضه پکیج‌های چالشی ۳۰ روزه' },
  { id: 'video_studio', label: 'استودیو دوره ویدیویی', icon: 'video', desc: 'تولید و انتشار دوره‌های ویدیویی' },
  { id: 'solar', label: 'سولار و لوسیون', icon: 'sun', desc: 'فروش محصولات سولار و پیگیری سفارش‌ها' },
  { id: 'gym', label: 'مدیریت باشگاه', icon: 'building', desc: 'ورود به پورتال مدیریت مجموعه و کلاس‌های باشگاه' }
]

export const COACH_FEATURE_IDS = COACH_FEATURES.map(f => f.id)

// Pages the coach panel never gates: the management core, the trainee dossier,
// and the packages & subscriptions page.
export const ALWAYS_ALLOWED_PAGES = ['overview', 'students', 'classes', 'requests', 'dossier', 'packages']

export function coachIsApproved(coach) {
  return coach?.status === 'verified'
}

export function coachHasFeature(coach, featureId, config) {
  if (coach?.features && typeof coach.features[featureId] === 'boolean') {
    return coach.features[featureId]
  }
  if (featureId === 'solar') return coach?.solarEnabled === true
  if (featureId === 'gym') return coach?.features?.gym === true
  // An approved marketplace coach can always run a shop: the admin vouched for them, so the
  // storefront belongs to their panel rather than to the PRO add-on tier. An explicit
  // `features.shop` override (handled first) still lets the admin revoke it for one coach.
  if (featureId === 'shop' && coachIsApproved(coach)) return true
  return isPackageFeatureAllowed(coach, featureId, config)
}

export function isCoachPageAllowed(coach, page, config) {
  if (ALWAYS_ALLOWED_PAGES.includes(page)) return true
  return coachHasFeature(coach, page, config)
}

// The nav item id used for the gym portal entry (not a coach-panel page).
export const GYM_PAGE_ID = 'gym'

export function filterNavGroupsForCoach(groups, coach, config) {
  return groups.map(group => ({
    ...group,
    items: group.items.filter(item => isCoachPageAllowed(coach, item.page, config))
  })).filter(group => group.items.length > 0)
}
