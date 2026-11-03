import { useWorkoutHeartZones } from './heart-zones/useWorkoutHeartZones.js'
import { HeartZonesLoadingCard, HeartZonesUnsyncedCard } from './heart-zones/HeartZonesEmptyStates.jsx'
import { HeartZonesHeader, HeartZonesMetrics } from './heart-zones/HeartZonesSummary.jsx'
import { HeartZonesBreakdown, HeartZonesInsight } from './heart-zones/HeartZonesBreakdown.jsx'

export { WORKOUT_ZONES_DEF } from './heart-zones/workout-zones-def.js'

export default function WorkoutHeartZonesCard({ workout }) {
  const {
    isFa,
    loading,
    showConnectModal,
    setShowConnectModal,
    activeData,
    isMockActive,
    dominantZone,
    donutSegments,
  } = useWorkoutHeartZones({ workout })

  // If loading
  if (loading) {
    return <HeartZonesLoadingCard />
  }

  // UNSYNCED / NO HEALTH CONNECT PRODUCTION STATE
  if (!activeData) {
    return (
      <HeartZonesUnsyncedCard
        isFa={isFa}
        showConnectModal={showConnectModal}
        setShowConnectModal={setShowConnectModal}
      />
    )
  }

  // ACTIVE ZONES REPORT VIEW (REAL OR MOCK/ADMIN)
  return (
    <div className="card mb-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      {/* 1. Header Row */}
      <HeartZonesHeader isFa={isFa} isMockActive={isMockActive} />

      {/* 2. Donut Chart + Core Metrics */}
      <HeartZonesMetrics isFa={isFa} activeData={activeData} donutSegments={donutSegments} />

      {/* 3. Bar Chart Breakdown for each of 5 zones */}
      <HeartZonesBreakdown isFa={isFa} zones={activeData.zones} />

      {/* 4. Insight Footer */}
      <HeartZonesInsight isFa={isFa} dominantZone={dominantZone} />
    </div>
  )
}
