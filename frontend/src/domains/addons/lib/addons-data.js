/**
 * «افزودنی‌های ویژه‌ی بیوپاد» — The Catalogue behind the Market.
 *
 * Real, modular capabilities inside BioPad.
 * Every add-on corresponds to actual functional views, analytics,
 * interactive presenters, and bio-intelligence in the app.
 *
 * The entries themselves live in ./addons/, one file per market group, composed back into
 * BIOPOD_ADDONS below in the order the Market has always rendered them.
 */

import { FREE_SOFTWARE_ADDONS } from './addons/addons-free-software.js'
import { ANALYTICS_ADDONS } from './addons/addons-analytics.js'
import { SMART_COACH_ADDONS } from './addons/addons-smart-coach.js'
import { HARDWARE_ADDONS } from './addons/addons-hardware.js'
import { SOLAR_ADDONS } from './addons/addons-solar.js'
import { GLP1_ADDON } from './addons/addons-glp1.js'

export const ADDON_ACCESS = {
  free: {
    id: 'free',
    label: 'رایگان',
    labelEn: 'Free',
    action: 'فعال‌سازی',
    color: '#10B981', // green
    bg: 'rgba(16, 185, 129, 0.1)',
    border: 'rgba(16, 185, 129, 0.25)',
    icon: 'check',
    isPaid: false,
  },
  plus: {
    id: 'plus',
    label: 'پلاس',
    labelEn: 'Plus',
    action: 'فعال‌سازی با پلاس',
    color: '#0284C7', // blue
    bg: 'rgba(2, 132, 199, 0.1)',
    border: 'rgba(2, 132, 199, 0.25)',
    icon: 'crown',
    isPaid: true,
  },
  pro: {
    id: 'pro',
    label: 'پریمیوم',
    labelEn: 'Premium',
    action: 'فعال‌سازی با پریمیوم',
    color: '#8B5CF6', // purple
    bg: 'rgba(139, 92, 246, 0.1)',
    border: 'rgba(139, 92, 246, 0.25)',
    icon: 'sparkles',
    isPaid: true,
  },
}
ADDON_ACCESS.premium = ADDON_ACCESS.pro

export const ADDON_NEEDS = {
  phone: {
    id: 'phone',
    label: 'فقط گوشی',
    labelEn: 'Phone only',
    icon: 'phone',
  },
  band: {
    id: 'band',
    label: 'نیازمند پایشگر',
    labelEn: 'Requires Band',
    icon: 'sensors',
  },
  gadget: {
    id: 'gadget',
    label: 'ترازو یا ابزار هوشمند',
    labelEn: 'Smart Scale / Tool',
    icon: 'scale',
  },
}

export const ADDON_GROUPS = {
  health: {
    id: 'health',
    label: 'سلامت و پایش زیستی',
    labelEn: 'Health & Biometrics',
    blurb: 'ضربان قلب، اکسیژن، HRV، دمای پوست و علائم حیاتی تله‌متری.',
    icon: 'heart',
    badge: 'حیاتی',
    color: '#EF4444',
  },
  nutrition: {
    id: 'nutrition',
    label: 'تغذیه و متابولیسم',
    labelEn: 'Nutrition & Metabolism',
    blurb: 'کالری‌شمار، درشت‌مغذی‌ها، فستینگ، TDEE انطباقی و هیدراتاسیون.',
    icon: 'flame',
    badge: 'سوخت‌وساز',
    color: '#F97316',
  },
  sleep: {
    id: 'sleep',
    label: 'خواب و ریکاوری',
    labelEn: 'Sleep & Recovery',
    blurb: 'پایش چرخه‌ها، کسر خواب، استیج‌ها و شارژ ریکاوری.',
    icon: 'moon',
    badge: 'بازسازی',
    color: '#6366F1',
  },
  body: {
    id: 'body',
    label: 'آنتروپومتری و پیشرفت',
    labelEn: 'Body & Composition',
    blurb: 'روند وزن خالص، ابعاد عضلانی، تعادل ساختاری و آلبوم تغییرات.',
    icon: 'scale',
    badge: 'تغییرات',
    color: '#0284C7',
  },
  aiLifestyle: {
    id: 'aiLifestyle',
    label: 'هوش مصنوعی و سبک زندگی',
    labelEn: 'AI & Lifestyle',
    blurb: 'مربی هوش مصنوعی، چالش‌های پیوستگی، مدال‌ها و یادداشت‌های روزانه.',
    icon: 'sparkles',
    badge: 'هوشمند',
    color: '#8B5CF6',
  },
}

// Aliases for backwards compatibility
ADDON_GROUPS.freeSoftware = ADDON_GROUPS.nutrition
ADDON_GROUPS.analytics = ADDON_GROUPS.body
ADDON_GROUPS.smartCoach = ADDON_GROUPS.aiLifestyle
ADDON_GROUPS.freeHardware = ADDON_GROUPS.health

export const BIOPOD_ADDONS = [
  ...FREE_SOFTWARE_ADDONS,
  ...ANALYTICS_ADDONS,
  ...SMART_COACH_ADDONS,
  ...HARDWARE_ADDONS,
  ...SOLAR_ADDONS,
  GLP1_ADDON,
]

export function addonById(id) {
  return BIOPOD_ADDONS.find(a => a.id === id) || null
}

export function addonsInGroup(groupId) {
  const targetId = ADDON_GROUPS[groupId]?.id || groupId
  return BIOPOD_ADDONS.filter(a => a.group === targetId || a.group === groupId)
}

export function recommendedAddons() {
  return BIOPOD_ADDONS.filter(a => !!a.recommendedBecause)
}
