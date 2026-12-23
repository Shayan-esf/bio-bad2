export { BADGE_CATEGORIES, BADGE_EFFECTS, BADGE_PRESETS, BADGE_STYLES, getBadgeStyle } from './lib/exclusiveBadges.js'
export { evaluateCaffeineBadges, evaluateCalorieBadges, evaluateHydrationBadges, evaluateNutritionBadges, evaluateReadinessBadges, evaluateSleepBadges, evaluateStepsBadges, evaluateWeightBadges, evaluateWorkoutPrBadges } from './lib/badges-model.js'
export { fetchServerBadges, resetServerBadgesCache, useServerBadges } from './lib/badges-api.js'

// cross-domain surface
export { default as AchievementBadgesCard } from './components/AchievementBadgesCard.jsx'
