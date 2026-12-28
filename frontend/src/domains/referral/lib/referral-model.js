import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const REFERRAL_MILESTONES = [
  {
    tier: 1,
    minInvites: 1,
    titleFa: 'قدم اول: عضو فعال',
    titleEn: 'Step 1: Active Member',
    badgeFa: 'پایه',
    badgeEn: 'Basic',
    tokensReward: 1,
    perkFa: 'قفل آفر ۷ روزه پلاس + ۱ توکن',
    perkEn: '7-Day Plus Offer Unlocked + 1 Token',
    color: '#0ea5e9'
  },
  {
    tier: 2,
    minInvites: 3,
    titleFa: 'مرحله دوم: سفیر تندرستی',
    titleEn: 'Step 2: Fitness Ambassador',
    badgeFa: 'برنزی',
    badgeEn: 'Bronze',
    tokensReward: 3,
    perkFa: 'قفل آفر ۱ ماهه Pro + ۳ توکن',
    perkEn: '1-Month Pro Offer Unlocked + 3 Tokens',
    color: '#f59e0b'
  },
  {
    tier: 3,
    minInvites: 5,
    titleFa: 'مرحله سوم: حامی طلایی',
    titleEn: 'Step 3: Gold Supporter',
    badgeFa: 'طلایی',
    badgeEn: 'Gold',
    tokensReward: 5,
    perkFa: 'قفل آفر ۳ ماهه VIP + ۵ توکن',
    perkEn: '3-Month VIP Offer Unlocked + 5 Tokens',
    color: '#eab308'
  },
  {
    tier: 4,
    minInvites: 10,
    titleFa: 'مرحله نهایی: سفیر ویژه BioPod',
    titleEn: 'Step 4: BioPod Elite Ambassador',
    badgeFa: 'الماس',
    badgeEn: 'Diamond',
    tokensReward: 10,
    perkFa: 'دسترسی همیشگی به تمام آفرها و جوایز ویژه',
    perkEn: 'Lifetime access to elite rewards & perks',
    color: '#8b5cf6'
  }
]

/**
 * Calculates current milestone level and next goal progress percentage
 */
export function calcMilestoneProgress(totalInvites = 0) {
  const count = Math.max(0, Number(totalInvites) || 0)
  let currentMilestone = null
  let nextMilestone = REFERRAL_MILESTONES[0]

  for (let i = 0; i < REFERRAL_MILESTONES.length; i++) {
    if (count >= REFERRAL_MILESTONES[i].minInvites) {
      currentMilestone = REFERRAL_MILESTONES[i]
      nextMilestone = REFERRAL_MILESTONES[i + 1] || null
    } else {
      nextMilestone = REFERRAL_MILESTONES[i]
      break
    }
  }

  let percent = 0
  let needed = 0
  if (!nextMilestone) {
    // Max level reached
    percent = 100
    needed = 0
  } else {
    const prevMin = currentMilestone ? currentMilestone.minInvites : 0
    const target = nextMilestone.minInvites - prevMin
    const currentWithinTier = count - prevMin
    percent = Math.min(100, Math.max(0, Math.round((currentWithinTier / target) * 100)))
    needed = Math.max(0, nextMilestone.minInvites - count)
  }

  return {
    count,
    currentMilestone,
    nextMilestone,
    percent,
    needed
  }
}

import { MOBILE, SERVER_URL } from '@app/lib/mobile.js'

/**
 * Generates absolute referral URL (uses configured server origin on mobile instead of Capacitor localhost)
 */
export function buildReferralUrl(referralCode) {
  const code = encodeURIComponent(referralCode || '')
  if (typeof window === 'undefined' || MOBILE) {
    const base = (SERVER_URL || 'https://biopod.app').replace(/\/+$/, '')
    return `${base}/?ref=${code}`
  }
  const origin = window.location.origin
  return `${origin}/?ref=${code}`
}

/**
 * Generates pre-formatted Persian invite text for social sharing
 */
export function buildShareMessage(referralCode, isFa = true) {
  const url = buildReferralUrl(referralCode)
  if (isFa) {
    return `سلام! من در اپلیکیشن بیوپاد (BioPod) تمرین‌ها و رژیمم رو حرفه‌ای دنبال می‌کنم. با لینک یا کد معرف من ثبت‌نام کن تا ۲۰٪ تخفیف روی اولین خرید اشتراکت بگیری:\n\nکد معرف: ${referralCode}\nلینک عضویت:\n${url}`
  }
  return `Join me on BioPod for smart workout & health tracking! Use my referral code ${referralCode} or click the link to get 20% off your first subscription:\n${url}`
}

let memoryReferralCode = ''

// The code an invitation link carries, from `?ref=…` (how buildReferralUrl writes it) or from the
// same query inside the hash router's fragment (`#/welcome?ref=…`), which `location.search` cannot see.
function refFromLocation() {
  if (typeof window === 'undefined') return ''
  const hash = window.location?.hash || ''
  const parts = [window.location?.search || '', hash.includes('?') ? hash.slice(hash.indexOf('?')) : '']
  for (const part of parts) {
    if (!part) continue
    const params = new URLSearchParams(part)
    const ref = params.get('ref') || params.get('referral')
    if (ref && /^[a-zA-Z0-9_-]+$/.test(ref.trim())) return ref.trim().toUpperCase()
  }
  return ''
}

/**
 * Detects referral code from URL search params (?ref=... or ?referral=...) or returns cached code
 */
export function getSavedReferralCode() {
  try {
    const fromUrl = refFromLocation()
    if (fromUrl) {
      saveReferralCode(fromUrl)
      return fromUrl
    }
    if (typeof sessionStorage !== 'undefined') {
      const saved = sessionStorage.getItem('opengym_referral_code')
      if (saved) return saved
    }
    return memoryReferralCode
  } catch {
    return memoryReferralCode
  }
}

export function saveReferralCode(code) {
  const clean = code ? String(code).trim().toUpperCase() : ''
  memoryReferralCode = clean
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (clean) {
        sessionStorage.setItem('opengym_referral_code', clean)
      } else {
        sessionStorage.removeItem('opengym_referral_code')
      }
    }
  } catch {
    // Ignore storage errors
  }
}

