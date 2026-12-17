import { useMemo } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { AchievementBadgesCard, evaluateStepsBadges } from '@domains/badges/index.js'

/**
 * StepsBadgesCard
 * Inherits directly from the unified @domains/badges AchievementBadgesCard.
 * Reads and evaluates real telemetry (todaySteps, goalSteps, hoursData, cadenceData, records, streak)
 * so badges dynamically reflect user's actual activity.
 */
export default function StepsBadgesCard({
  scopes: propScopes,
  dailyBadges,
  monthlyBadges,
  todaySteps = 0,
  goalSteps = 10000,
  hoursData = [],
  cadenceData = [],
  records = [],
  streak = 0,
  onShare = null,
  className = '',
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const scopes = useMemo(() => {
    if (propScopes && propScopes.length) return propScopes
    if (dailyBadges && dailyBadges.length) {
      const normalize = list =>
        list.map(b => ({
          ...b,
          earned: b.earned ?? b.progress >= 1,
        }))
      return [
        { label: isFa ? 'امروز' : 'Today', badges: normalize(dailyBadges) },
        { label: isFa ? 'این ماه' : 'Month', badges: normalize(monthlyBadges || []) },
      ]
    }
    return evaluateStepsBadges({
      todaySteps,
      goalSteps,
      hoursData,
      cadenceData,
      records,
      streak,
    })
  }, [
    propScopes,
    dailyBadges,
    monthlyBadges,
    todaySteps,
    goalSteps,
    hoursData,
    cadenceData,
    records,
    streak,
    isFa,
  ])

  return (
    <AchievementBadgesCard
      title={isFa ? 'نشان‌های فعالیت' : 'Mobility Badges'}
      titleClassName="text-[18px]"
      scopes={scopes}
      accent="#10B981"
      unitLabel={isFa ? 'نشان' : 'Badge'}
      onShare={onShare}
      className={className}
    />
  )
}
