import TodayWeightCard from './TodayWeightCard.jsx'

export default function DailyStatsCards({ S, nav }) {
  return (
    <div className="flex flex-col gap-3.5 mb-4">
      {/* Today Bodyweight & Goal Biometrics Card (synced with stats trend and goal tracking) */}
      <TodayWeightCard S={S} nav={nav} />
    </div>
  )
}
