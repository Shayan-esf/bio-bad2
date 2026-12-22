import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { AchievementBadgesCard } from '@domains/badges/index.js'
import { SleepDebtChart } from '@domains/today/index.js'
import { SleepRangesTab } from '@domains/today/index.js'
import SleepStatsInsights from './SleepStatsInsights.jsx'
import SleepWeeklyStagesChart from './SleepWeeklyStagesChart.jsx'
import RecoveryPeerNormsCard from './RecoveryPeerNormsCard.jsx'
import { DailyScienceTipCard } from '@domains/articles/index.js'
import { sleepOf } from '../../lib/sleep/sleep-model.js'

export default function SleepTrendsTab({
  S,
  currentIso,
  setCurrentIso,
  effectiveMode,
  recordsData,
  sleepBadges = [],
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const dayRec = recordsData?.history?.[currentIso] || null
  const manualSleep = sleepOf(S, currentIso)
  const mins = Number(dayRec?.durationMinutes ?? (manualSleep?.recorded ? manualSleep.totalMinutes : 0))
  const liveSleepHours = mins > 0 ? Math.round((mins / 60) * 10) / 10 : null
  const liveEfficiency = Number(dayRec?.sleepEfficiency) > 0 ? Math.round(Number(dayRec.sleepEfficiency)) : null
  const liveRhr = Number(dayRec?.restingBpm) > 0 ? Math.round(Number(dayRec.restingBpm)) : null
  const liveHrv = Number(dayRec?.hrvMs) > 0 ? Math.round(Number(dayRec.hrvMs)) : null

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Smart 7-Day Sleep Stats & Insights Card */}
      <SleepStatsInsights S={S} currentIso={currentIso} />

      {/* 1b. Personalized Age & Sex Sleep / Recovery Peer Norms */}
      <RecoveryPeerNormsCard
        S={S}
        sleepHours={liveSleepHours}
        sleepEfficiencyPct={liveEfficiency}
        rhrBpm={liveRhr}
        hrvMs={liveHrv}
      />

      {/* 1c. Context-matched sleep recovery science note */}
      <DailyScienceTipCard entryId="sleep_recovery" label="پروتکل علمی خواب و ترمیم عضلانی" compact />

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
          title={t("Sleep & Recovery Badges")}
          titleClassName="text-[18px]"
          scopes={sleepBadges}
          accent="#9333EA"
          unitLabel={t("Badge")}
        />
      )}
    </div>
  )
}
