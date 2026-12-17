import { useHistory } from './history/useHistory.js'
import HistoryHeader from './history/HistoryHeader.jsx'
import HistoryRecordsTab from './history/HistoryRecordsTab.jsx'
import HistorySessionsTab from './history/HistorySessionsTab.jsx'
import HistoryDialogs from './history/HistoryDialogs.jsx'
import { OneRepMaxCalculator } from '@domains/workout/index.js'

export { historyRows } from '@domains/stats/lib/history-records.js'

export default function History() {
  const {
    nav,
    isFa,
    unit,
    displayUnit,
    count,
    showShareDialog,
    setShowShareDialog,
    showInfoDialog,
    setShowInfoDialog,
    activeTab,
    switchTab,
    q,
    setQ,
    selectedMuscle,
    setSelectedMuscle,
    setSelectedExId,
    chartMetric,
    setChartMetric,
    progressionType,
    setProgressionType,
    rows,
    exerciseRecords,
    weightGainsCount,
    volumeGainsCount,
    maintainedCount,
    totalSetsSum,
    top1RM,
    topLiftRecord,
    filteredExercises,
    muscleChips,
    workoutPrBadgeScopes,
    currentChartExId,
    currentChartEx,
    historyData,
    chartPoints,
    num,
    weight,
  } = useHistory({})

  return (
    <div className="narrow pb-12 relative isolate min-h-screen">
      <HistoryHeader
        activeTab={activeTab}
        switchTab={switchTab}
        isFa={isFa}
        exerciseRecords={exerciseRecords}
        count={count}
        setShowShareDialog={setShowShareDialog}
        setShowInfoDialog={setShowInfoDialog}
        nav={nav}
      />

      <HistoryRecordsTab
        activeTab={activeTab}
        exerciseRecords={exerciseRecords}
        workoutPrBadgeScopes={workoutPrBadgeScopes}
        isFa={isFa}
        totalSetsSum={totalSetsSum}
        progressionType={progressionType}
        setProgressionType={setProgressionType}
        weightGainsCount={weightGainsCount}
        volumeGainsCount={volumeGainsCount}
        maintainedCount={maintainedCount}
        top1RM={top1RM}
        topLiftRecord={topLiftRecord}
        displayUnit={displayUnit}
        num={num}
        weight={weight}
        currentChartEx={currentChartEx}
        chartMetric={chartMetric}
        setChartMetric={setChartMetric}
        historyData={historyData}
        chartPoints={chartPoints}
        q={q}
        setQ={setQ}
        muscleChips={muscleChips}
        selectedMuscle={selectedMuscle}
        setSelectedMuscle={setSelectedMuscle}
        filteredExercises={filteredExercises}
        currentChartExId={currentChartExId}
        setSelectedExId={setSelectedExId}
        unit={unit}
        nav={nav}
      />

      <HistorySessionsTab
        activeTab={activeTab}
        isFa={isFa}
        rows={rows}
        nav={nav}
      />

      {activeTab === 'calculator' && (
        <OneRepMaxCalculator
          initialUnit={unit || 'kg'}
          initialWeight={topLiftRecord?.bestWeight || 100}
          initialReps={topLiftRecord?.bestReps || 5}
          exerciseName={topLiftRecord?.name || ''}
        />
      )}

      <HistoryDialogs
        showShareDialog={showShareDialog}
        setShowShareDialog={setShowShareDialog}
        isFa={isFa}
        count={count}
        totalSetsSum={totalSetsSum}
        exerciseRecords={exerciseRecords}
        topLiftRecord={topLiftRecord}
        top1RM={top1RM}
        displayUnit={displayUnit}
        showInfoDialog={showInfoDialog}
        setShowInfoDialog={setShowInfoDialog}
      />
    </div>
  )
}