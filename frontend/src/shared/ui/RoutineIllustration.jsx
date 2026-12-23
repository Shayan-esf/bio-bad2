const BASE_ILLUSTRATIONS = [
  'figureStrength', 'arm', 'abs', 'legs', 'pullup',
  'dumbbell', 'barbell', 'kettlebell', 'plate', 'machine',
  'figureRun', 'bike', 'swim', 'boxing', 'timer',
  'stretch', 'moon', 'heart', 'flame', 'bolt',
]

const EXTRA_ILLUSTRATIONS = [
  'chest', 'back', 'shoulders', 'triceps', 'forearms',
  'glutes', 'quads', 'hamstrings', 'calves', 'traps',
  'pushup', 'squat', 'deadlift', 'benchPress', 'core',
]

export const ROUTINE_ILLUSTRATIONS = [...BASE_ILLUSTRATIONS, ...EXTRA_ILLUSTRATIONS]

export default function RoutineIllustration({ name, size = 36 }) {
  const baseIndex = BASE_ILLUSTRATIONS.indexOf(name)
  if (baseIndex >= 0) {
    return (
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: size,
          height: size,
          flex: 'none',
          backgroundImage: 'url(/assets/health-icons/routine-sprite.webp)',
          backgroundSize: '500% 400%',
          backgroundPosition: `${(baseIndex % 5) * 25}% ${(Math.floor(baseIndex / 5) * 100) / 3}%`,
          backgroundRepeat: 'no-repeat',
        }}
      />
    )
  }
  const extraIndex = EXTRA_ILLUSTRATIONS.indexOf(name)
  if (extraIndex >= 0) {
    return (
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: size,
          height: size,
          flex: 'none',
          backgroundImage: 'url(/assets/health-icons/routine-sprite-extra.webp)',
          backgroundSize: '500% 300%',
          backgroundPosition: `${(extraIndex % 5) * 25}% ${Math.floor(extraIndex / 5) * 50}%`,
          backgroundRepeat: 'no-repeat',
        }}
      />
    )
  }
  return null
}
