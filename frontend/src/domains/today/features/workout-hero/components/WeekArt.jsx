export function WeekArt({ kind, size = 32 }) {
  return (
    <img
      src={`/assets/workout-week/${kind}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className="week-art"
    />
  )
}
