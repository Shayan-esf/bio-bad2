// Browsing the catalogue: the by-muscle explorer (the Library and every picker share one), the
// filter sheet, and the row/cards switch those lists share.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { MuscleExplorer, openExerciseFilterSheet } from '../components/exercises'
export { default as MuscleExplorer } from './MuscleExplorer.jsx'
export { default as ExerciseViewToggle } from './ExerciseViewToggle.jsx'
export { default as ExerciseFilterSheet, openExerciseFilterSheet, bodyPartIcon, equipmentIcon } from './ExerciseFilterSheet.jsx'
