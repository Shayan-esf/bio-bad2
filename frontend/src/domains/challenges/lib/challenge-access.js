import { effectiveSubscription } from '@domains/subscription/lib/subscription.js'

export const SUBSCRIPTION_CHALLENGE_IDS = new Set([
  'home_fatburn_intermediate_30',
  'home_fullbody_intermediate_30',
  'gym_strength_foundations_30',
  'gym_vtaper_shoulders_back_30',
])

export const requiresChallengeSubscription = challenge => SUBSCRIPTION_CHALLENGE_IDS.has(challenge?.id)
export function canAccessChallenge(challenge, subscription) {
  if (!requiresChallengeSubscription(challenge)) return true
  const current = effectiveSubscription(subscription)
  if (!['plus', 'premium', 'pro'].includes(current.tier)) return false
  if (current.daysLeft != null && Number(current.daysLeft) <= 0) return false
  const expiry = current.renewalDateISO || current.renewalDate
  const expiresAt = expiry ? Date.parse(expiry) : NaN
  return !Number.isFinite(expiresAt) || expiresAt > Date.now()
}

