export const ROUTINE_ILLUSTRATIONS = [
  'figureStrength', 'arm', 'abs', 'legs', 'pullup',
  'dumbbell', 'barbell', 'kettlebell', 'plate', 'machine',
  'figureRun', 'bike', 'swim', 'boxing', 'timer',
  'stretch', 'moon', 'heart', 'flame', 'bolt',
]

export default function RoutineIllustration({ name, size = 36 }) {
  const index = ROUTINE_ILLUSTRATIONS.indexOf(name)
  if (index < 0) return null
  return <span aria-hidden="true" style={{ display: 'inline-block', width: size, height: size, flex: 'none', backgroundImage: 'url(/assets/health-icons/routine-sprite.png)', backgroundSize: '500% 400%', backgroundPosition: `${(index % 5) * 25}% ${Math.floor(index / 5) * 100 / 3}%`, backgroundRepeat: 'no-repeat' }} />
}
