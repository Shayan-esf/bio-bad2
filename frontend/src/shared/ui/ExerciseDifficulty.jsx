import './ExerciseDifficulty.css'

const LEVELS = {
  light: [1, 'سبک'], easy: [1, 'سبک'], beginner: [1, 'سبک'],
  medium: [2, 'متوسط'], moderate: [2, 'متوسط'], intermediate: [2, 'متوسط'],
  hard: [3, 'سخت'], advanced: [3, 'سخت'],
}

export default function ExerciseDifficulty({ level }) {
  const [count, label] = LEVELS[String(level || '').toLowerCase()] || [0, 'نامشخص']
  return (
    <span className={`exercise-difficulty exercise-difficulty--${count}`} aria-label={`سختی حرکت: ${label}`}>
      <span className="exercise-difficulty-bars" aria-hidden="true">
        {[1, 2, 3].map(bar => <span key={bar} className={bar <= count ? 'is-active' : ''} />)}
      </span>
      <span>{label}</span>
    </span>
  )
}
