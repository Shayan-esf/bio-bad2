import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { AchievementBadgesCard } from '@domains/badges/index.js'
import SleepDebtChart from '@domains/today/features/sleep/SleepDebtChart.jsx'
import SleepRangesTab from '@domains/today/features/sleep/SleepRangesTab.jsx'
import SleepStatsInsights from './SleepStatsInsights.jsx'
import SleepWeeklyStagesChart from './SleepWeeklyStagesChart.jsx'

export default function SleepTrendsTab({
  S,
  currentIso,
  setCurrentIso,
  effectiveMode,
  recordsData,
  sleepBadges = [],
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Smart 7-Day Sleep Stats & Insights Card */}
      <SleepStatsInsights S={S} currentIso={currentIso} />

      {/* 2. 7-Day Sleep Debt & Balance Chart */}
      <SleepDebtChart S={S} targetIso={currentIso} />

      {/* 3. 7-Day / Monthly / 6-Month Sleep Stages Stacked Trends */}
      <SleepWeeklyStagesChart
        S={S}
        currentIso={currentIso}
        onSelectDay={setCurrentIso}
        history={effectiveMode === 'sample' ? null : recordsData?.history ?? {}}
        hasData={effectiveMode === 'sample' || Object.keys(recordsData?.history ?? {}).length > 0}
      />

      {/* 4. Circadian Bedtime & Wake Time Regularity */}
      <SleepRangesTab S={S} targetIso={currentIso} />

      {/* 5. Sleep & Recovery Achievement Badges */}
      {sleepBadges.length > 0 && (
        <AchievementBadgesCard
          title={isFa ? 'نشان‌های خواب و ریکاوری' : 'Sleep & Recovery Badges'}
          titleClassName="text-[18px]"
          scopes={sleepBadges}
          accent="#9333EA"
          unitLabel={isFa ? 'نشان' : 'Badge'}
        />
      )}
    </div>
  )
}
