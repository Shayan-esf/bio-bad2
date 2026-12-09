import { useRef } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import StrengthTargetCard from '@domains/stats/features/performance/StrengthTargetCard.jsx'
import RecordsOverviewCard from './RecordsOverviewCard.jsx'
import ProgressionChartCard from './ProgressionChartCard.jsx'
import HistoryFilters from './HistoryFilters.jsx'
import ExerciseRecordsList from './ExerciseRecordsList.jsx'
import { PersonalRecordsCard, StrengthBalanceSummaryCard, WeeklyProgressCard } from './ExerciseProgressOverview.jsx'

export default function HistoryRecordsTab({
  activeTab,
  exerciseRecords,
  workoutPrBadgeScopes,
  isFa,
  totalSetsSum,
  progressionType,
  setProgressionType,
  weightGainsCount,
  volumeGainsCount,
  maintainedCount,
  top1RM,
  topLiftRecord,
  displayUnit,
  num,
  weight,
  currentChartEx,
  chartMetric,
  setChartMetric,
  historyData,
  chartPoints,
  q,
  setQ,
  muscleChips,
  selectedMuscle,
  setSelectedMuscle,
  filteredExercises,
  currentChartExId,
  setSelectedExId,
  unit,
  nav,
}) {
  const chartRef = useRef(null)
  const showStrength = id => {
    setSelectedExId(id)
    setChartMetric('e1rm')
    chartRef.current?.scrollIntoView?.({ block: 'nearest' })
  }

  return (
    <>
      {/* TAB 1: EXERCISE PROGRESSION & PRs */}
      {activeTab === 'records' && (
        <div className="rec-page">
          <div className="exercise-progress-stack">
            <WeeklyProgressCard records={exerciseRecords} isFa={isFa} num={num} onSelectExercise={showStrength} />
            <div ref={chartRef} className="exercise-progress-anchor">
              <ProgressionChartCard
                currentChartEx={currentChartEx}
                records={exerciseRecords}
                setSelectedExId={setSelectedExId}
                isFa={isFa}
                chartMetric={chartMetric}
                setChartMetric={setChartMetric}
                historyData={historyData}
                chartPoints={chartPoints}
                displayUnit={displayUnit}
                unit={unit}
                num={num}
                weight={weight}
              />
            </div>
            <StrengthBalanceSummaryCard isFa={isFa} num={num} weight={weight} displayUnit={displayUnit} />
            <PersonalRecordsCard records={exerciseRecords} isFa={isFa} num={num} weight={weight} displayUnit={displayUnit} />
          </div>
          <StrengthTargetCard />

          {/* Achievement Badges Card for PRs & Records */}
          {workoutPrBadgeScopes.length > 0 && (
            <div className="mb-4">
              <AchievementBadgesCard
                title={isFa ? 'نشان‌های رکوردشکنی و کلوب وزنه‌ها' : 'PR & Strength Badges'}
                scopes={workoutPrBadgeScopes}
                accent="#3B82F6"
                unitLabel={isFa ? 'نشان' : 'Badge'}
              />
            </div>
          )}

          {exerciseRecords.length > 0 && (
            <>
              {/* Overview: Three clearly separated metric dimensions */}
              <RecordsOverviewCard
                isFa={isFa}
                totalSetsSum={totalSetsSum}
                progressionType={progressionType}
                setProgressionType={setProgressionType}
                weightGainsCount={weightGainsCount}
                volumeGainsCount={volumeGainsCount}
                top1RM={top1RM}
                topLiftRecord={topLiftRecord}
                displayUnit={displayUnit}
                num={num}
                weight={weight}
              />

              {/* Search & Muscle Filters */}
              <HistoryFilters
                q={q}
                setQ={setQ}
                isFa={isFa}
                progressionType={progressionType}
                setProgressionType={setProgressionType}
                exerciseRecords={exerciseRecords}
                weightGainsCount={weightGainsCount}
                volumeGainsCount={volumeGainsCount}
                maintainedCount={maintainedCount}
                muscleChips={muscleChips}
                selectedMuscle={selectedMuscle}
                setSelectedMuscle={setSelectedMuscle}
              />

              {/* Exercise Progression Cards List */}
              <ExerciseRecordsList
                filteredExercises={filteredExercises}
                isFa={isFa}
                currentChartExId={currentChartExId}
                setSelectedExId={id => {
                  setSelectedExId(id)
                  chartRef.current?.scrollIntoView?.({ block: 'nearest' })
                }}
                weight={weight}
                displayUnit={displayUnit}
                num={num}
                unit={unit}
                nav={nav}
              />
            </>
          )}

          {exerciseRecords.length === 0 && (
            <div className="card card-spec">
              <div className="card-spec-empty">
                <div className="card-spec-empty-icon mint">
                  <Icon name="dumbbell" />
                </div>
                <div className="card-spec-empty-title">
                  {isFa ? 'هنوز رکوردی ثبت نشده است' : t('No exercise records yet')}
                </div>
                <div className="card-spec-empty-sub">
                  {isFa
                    ? 'با تکمیل اولین جلسه تمرین، بهترین وزنه‌ها، تخمین ۱RM و نمودار اضافه‌بار حرکات در اینجا محاسبه می‌شود.'
                    : t('Complete your first workout to see best weights, 1RM progression, and personal records here.')}
                </div>
                <button
                  type="button"
                  className="h-11 px-5 rounded-2xl font-black text-xs bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] shadow-sm active:scale-[0.98] transition-all cursor-pointer inline-flex items-center gap-2 border-0"
                  onClick={() => nav('/')}
                >
                  <Icon name="play" style={{ fontSize: 14 }} />
                  <span>{isFa ? 'رفتن به تمرین امروز' : t('Start workout')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
