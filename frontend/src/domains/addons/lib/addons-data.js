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
  freeSoftware: {
    id: 'freeSoftware',
    label: 'ماژول‌های پایه و سبک زندگی',
    blurb: 'با همین گوشی به سادگی و بدون نیاز به ابزار جانبی کار می‌کنند.',
    icon: 'phone',
  },
  analytics: {
    id: 'analytics',
    label: 'آنالیز پیشرفته، تقارن و ابعاد',
    blurb: 'روند تغییرات خالص، ابعاد عضلانی، تعادل ساختاری و متابولیسم.',
    icon: 'chart',
  },
  smartCoach: {
    id: 'smartCoach',
    label: 'هوش مصنوعی و انگیزشی',
    blurb: 'دستیار فیزیولوژی ورزشی و سیستم‌های چالش و دستاورد.',
    icon: 'sparkles',
  },
  freeHardware: {
    id: 'freeHardware',
    label: 'پایشگرها و سنسورهای سلامت',
    blurb: 'متصل به ساعت هوشمند و حسگرهای تله‌متری سلامت.',
    icon: 'sensors',
  },
}

export const BIOPOD_ADDONS = [
  ...FREE_SOFTWARE_ADDONS,
  ...ANALYTICS_ADDONS,
  ...SMART_COACH_ADDONS,
  ...HARDWARE_ADDONS,
]

export function addonById(id) {
  return BIOPOD_ADDONS.find(a => a.id === id) || null
}

export function addonsInGroup(groupId) {
  return BIOPOD_ADDONS.filter(a => a.group === groupId)
}

export function recommendedAddons() {
  return BIOPOD_ADDONS.filter(a => !!a.recommendedBecause)
}
