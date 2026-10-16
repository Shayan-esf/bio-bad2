import { useMemo } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import AchievementBadgesCard from '../../../../components/badges/AchievementBadgesCard.jsx'
import { evaluateCalorieBadges } from '../../../../lib/badges/badges-model.js'

export default function CaloriesBadgesCard({
  dayTotals,
  goals,
  waterGlasses = 5,
  streakDays = 7,
  dateIso,
  S: propS,
  className = '',
}) {
  const storeS = useStore(s => s.S)
  const S = propS || storeS
  const effDate = dateIso || todayISO()

  const effectiveS = useMemo(() => {
    const base = S || {}
    const cal = base.calories || {}
    const effGoals = goals || cal.goals || {}
    const effWater = waterGlasses ?? cal.waterGlassesByDate?.[effDate] ?? 5
    return {
      ...base,
      calories: {
        ...cal,
        goals: effGoals,
        waterGlassesByDate: {
          ...(cal.waterGlassesByDate || {}),
          [effDate]: effWater,
        },
      },
    }
  }, [S, goals, waterGlasses, effDate])

  const scopes = useMemo(() => {
    return evaluateCalorieBadges(effectiveS, effDate)
  }, [effectiveS, effDate])

  return (
    <AchievementBadgesCard
      title="نشان‌های پیشرفت تغذیه"
      scopes={scopes}
      accent="#F59E0B"
      unitLabel="نشان"
      className={className}
    />
  )
}

