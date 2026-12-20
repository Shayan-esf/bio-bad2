import { t } from '@shared/lib/i18n/i18n.js'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { HydrationWeeklyChartCard } from './HydrationWeeklyChartCard.jsx'
import { HydrationTimePatternCard } from './HydrationTimePatternCard.jsx'
import { HydrationCalendarCard } from './HydrationCalendarCard.jsx'

export function HydrationTrendsTab({
  weeklyTrend,
  timeOfDay,
  streak,
  calendarData,
  currentYm,
  onChangeYm,
  today,
  selectedIso,
  onSelectIso,
  hydrationBadgeScopes,
  isFa,
}) {
  return (
    <div>
      <HydrationWeeklyChartCard
        weeklyTrend={weeklyTrend}
        streak={streak}
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        isFa={isFa}
      />

      <HydrationTimePatternCard timeOfDay={timeOfDay} isFa={isFa} />

      <HydrationCalendarCard
        calendarData={calendarData}
        today={today}
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        currentYm={currentYm}
        onChangeYm={onChangeYm}
        isFa={isFa}
      />

      {hydrationBadgeScopes.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={t("Hydration Badges")}
            scopes={hydrationBadgeScopes}
            accent="#0284C7"
            unitLabel={t("Badge")}
            className="blue"
          />
        </div>
      )}
    </div>
  )
}
