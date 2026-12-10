import { effectiveSubscription } from './subscription.js'

export const HOME_SECTION_AUDIENCE_OPTIONS = [
  { value: 'all', labelFa: 'همهٔ کاربران', labelEn: 'All users' },
  { value: 'plus_up', labelFa: 'مشتریان پلاس و پریمیوم', labelEn: 'Plus & Premium' },
  { value: 'premium', labelFa: 'فقط مشتریان پریمیوم', labelEn: 'Premium only' },
  { value: 'coached', labelFa: 'شاگردان دارای مربی', labelEn: 'Coached clients' },
  { value: 'hidden', labelFa: 'عدم نمایش (مخفی)', labelEn: 'Hidden' },
]

export function getHomeSectionAudience(S, sectionKey) {
  const val = S?.homeSections?.[sectionKey]
  return HOME_SECTION_AUDIENCE_OPTIONS.some(opt => opt.value === val) ? val : 'all'
}

export function isHomeSectionVisible(S, sectionKey, user = null) {
  const audience = getHomeSectionAudience(S, sectionKey)
  if (audience === 'hidden') return false
  if (audience === 'all') return true

  const sub = effectiveSubscription(S?.subscription)
  const tier = String(sub?.tier || 'basic').toLowerCase()
  const isPremium = tier === 'premium' || tier === 'pro'
  const isPlusOrHigher = tier === 'plus' || isPremium

  if (audience === 'plus_up') return isPlusOrHigher
  if (audience === 'premium') return isPremium
  if (audience === 'coached') {
    return Boolean(
      S?.dedicatedCoachId ||
      S?.coachId ||
      S?.coach?.id ||
      S?.queue?.rotationId ||
      user?.coachId
    )
  }

  return true
}
