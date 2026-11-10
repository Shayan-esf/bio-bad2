export {
  DEFAULT_GOALS,
  GOAL_TYPES,
  WEEKLY_PACE_OPTIONS,
  buildSyncedGoals,
  calculate1RMProgress,
  calculateDailyHabitsProgress,
  calculateGoalProgress,
  calculateMeasurementProgress,
  generateMilestones,
} from './lib/goals-model.js'

export {
  calculateCaloricPace,
  calculateGoalETA,
  getStrength1RMRating,
  getBfpClassification,
  calculateWHtR,
  MILESTONE_PHASES,
} from './lib/sports-science.js'

export { default as GoalSettingSheet } from './sheets/GoalSettingSheet.jsx'
export { default as GoalProximityOverview } from './components/GoalProximityOverview.jsx'
export { default as WeeklyPaceSelector } from './features/macro/WeeklyPaceSelector.jsx'
